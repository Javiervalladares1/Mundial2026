import type {
  Fixture,
  KnockoutMatch,
  ModelWeights,
  Prediction,
  RealResult,
  ScoreMap,
  SimulationResult,
  Team,
  TeamOverrides,
  TeamTournamentProbabilities,
  Venue,
} from "../types";
import {
  buildScoreMatrix,
  computeNeutralXg,
  knockoutTieBreak,
  outcomeProbabilities,
} from "./predictionModel";
import { computeTournamentStandings } from "./standings";
import { simulateKnockout, buildSeeds } from "./knockout";

/** Knuth's algorithm; fast for small lambdas like football xG. */
export function samplePoisson(lambda: number): number {
  const limit = Math.exp(-lambda);
  let k = 0;
  let p = 1;
  do {
    k++;
    p *= Math.random();
  } while (p > limit);
  return k - 1;
}

/** Real knockout state: played rounds fixed, quarterfinals onward sampled. */
export interface LiveKnockout {
  /** Played knockout matches (R32, R16) with results. */
  results: KnockoutMatch[];
  /** The four quarterfinals in bracket order [qf1..qf4]. */
  quarterfinals: KnockoutMatch[];
}

export interface SimulationInput {
  fixtures: Fixture[];
  teams: Team[];
  teamsById: Record<string, Team>;
  venues: Venue[];
  weights: ModelWeights;
  overrides: Record<string, TeamOverrides>;
  realResults: Record<string, RealResult>;
  predictions: Record<string, Prediction>;
  configKey: string;
  /** When present, the simulation follows the real bracket instead of a provisional one. */
  liveKnockout?: LiveKnockout;
}

interface Counters {
  first: number;
  second: number;
  third: number;
  r16: number;
  qf: number;
  sf: number;
  final: number;
  champion: number;
}

/** Knockout match decider with cached neutral xG and tie-break win odds. */
function makeKnockoutDecider(input: SimulationInput) {
  const cache = new Map<string, { xgA: number; xgB: number; tieWinA: number }>();
  return (teamA: string, teamB: string): string => {
    const key = `${teamA}|${teamB}`;
    let entry = cache.get(key);
    if (!entry) {
      const { xgHome, xgAway } = computeNeutralXg(
        input.teamsById[teamA],
        input.teamsById[teamB],
        input.weights,
        input.overrides,
      );
      const probs = outcomeProbabilities(buildScoreMatrix(xgHome, xgAway));
      entry = {
        xgA: xgHome,
        xgB: xgAway,
        tieWinA: knockoutTieBreak(
          probs.home,
          probs.away,
          input.teamsById[teamA],
          input.teamsById[teamB],
        ),
      };
      cache.set(key, entry);
    }
    const goalsA = samplePoisson(entry.xgA);
    const goalsB = samplePoisson(entry.xgB);
    if (goalsA > goalsB) return teamA;
    if (goalsB > goalsA) return teamB;
    return Math.random() < entry.tieWinA ? teamA : teamB;
  };
}

/**
 * Full-tournament Monte Carlo (synchronous core). Group matches with a real
 * result entered are fixed; everything else is sampled from each fixture's
 * expected goals. This runs a tight loop, so it is meant to be driven from a
 * Web Worker (see simulationClient.ts) to keep the UI thread responsive — even
 * at one million iterations. `onProgress` is called ~200 times for the bar.
 */
export function runTournamentSimulationSync(
  input: SimulationInput,
  simulations: number,
  onProgress?: (done: number, total: number) => void,
): SimulationResult {
  if (input.liveKnockout) {
    return simulateLiveBracket(input, input.liveKnockout, simulations, onProgress);
  }
  const { fixtures, teams, teamsById, realResults, predictions } = input;

  const matchPlan = fixtures.map((f) => {
    const real = realResults[f.id];
    const prediction = predictions[f.id];
    return {
      fixtureId: f.id,
      real: real ? { home: real.realHomeGoals, away: real.realAwayGoals } : null,
      xgHome: prediction.expectedGoalsHome,
      xgAway: prediction.expectedGoalsAway,
    };
  });

  const counters = new Map<string, Counters>(
    teams.map((t) => [
      t.id,
      { first: 0, second: 0, third: 0, r16: 0, qf: 0, sf: 0, final: 0, champion: 0 },
    ]),
  );

  const decideWinner = makeKnockoutDecider(input);
  const reportEvery = Math.max(1, Math.floor(simulations / 200));

  for (let done = 0; done < simulations; done++) {
    const scores: ScoreMap = {};
    for (const m of matchPlan) {
      scores[m.fixtureId] = m.real ?? {
        home: samplePoisson(m.xgHome),
        away: samplePoisson(m.xgAway),
      };
    }

    const standings = computeTournamentStandings(teams, fixtures, scores, teamsById);
    for (const group of Object.values(standings.byGroup)) {
      counters.get(group[0].teamId)!.first++;
      counters.get(group[1].teamId)!.second++;
    }
    for (const teamId of standings.qualification.bestThirdIds) {
      counters.get(teamId)!.third++;
    }

    const seeds = buildSeeds(standings, teamsById);
    const { roundDepth } = simulateKnockout(seeds, decideWinner);
    for (const teamId in roundDepth) {
      const depth = roundDepth[teamId];
      const c = counters.get(teamId)!;
      if (depth >= 1) c.r16++;
      if (depth >= 2) c.qf++;
      if (depth >= 3) c.sf++;
      if (depth >= 4) c.final++;
      if (depth >= 5) c.champion++;
    }

    if (onProgress && (done + 1) % reportEvery === 0) onProgress(done + 1, simulations);
  }
  onProgress?.(simulations, simulations);

  const pct = (n: number) => (n / simulations) * 100;
  const teamResults: Record<string, TeamTournamentProbabilities> = {};
  for (const [teamId, c] of counters) {
    const qualify = pct(c.first + c.second + c.third);
    teamResults[teamId] = {
      teamId,
      groupFirst: pct(c.first),
      groupSecond: pct(c.second),
      bestThird: pct(c.third),
      qualifyR32: qualify,
      reachR16: pct(c.r16),
      reachQF: pct(c.qf),
      reachSF: pct(c.sf),
      reachFinal: pct(c.final),
      champion: pct(c.champion),
      eliminatedGroupStage: 100 - qualify,
    };
  }

  return {
    simulations,
    generatedAt: new Date().toISOString(),
    configKey: input.configKey,
    teams: teamResults,
  };
}

/**
 * Live-bracket mode: the group stage and the played knockout rounds are fixed
 * facts, so only the remaining real bracket is sampled — quarterfinals with
 * their venue-adjusted predictions, then semifinals and the final at neutral
 * strength. Champion odds therefore exist only for teams still alive.
 */
function simulateLiveBracket(
  input: SimulationInput,
  live: LiveKnockout,
  simulations: number,
  onProgress?: (done: number, total: number) => void,
): SimulationResult {
  const { fixtures, teams, teamsById, realResults, predictions } = input;

  // Deterministic part: final group standings from the real results.
  const scores: ScoreMap = {};
  for (const f of fixtures) {
    const real = realResults[f.id];
    if (real) scores[f.id] = { home: real.realHomeGoals, away: real.realAwayGoals };
  }
  const standings = computeTournamentStandings(teams, fixtures, scores, teamsById);

  // Deterministic knockout depth: 0 = played R32, 1 = played R16, 2 = played QF.
  const depth = new Map<string, number>();
  for (const group of Object.values(standings.byGroup)) {
    depth.set(group[0].teamId, 0);
    depth.set(group[1].teamId, 0);
  }
  for (const teamId of standings.qualification.bestThirdIds) depth.set(teamId, 0);
  for (const m of live.results) {
    if (!m.result) continue;
    depth.set(m.result.winnerTeamId, m.round === "R32" ? 1 : 2);
  }
  const alive = new Set(live.quarterfinals.flatMap((m) => [m.homeTeamId, m.awayTeamId]));

  // Per-QF sampler using the venue-adjusted prediction (falls back to neutral).
  const qfSamplers = live.quarterfinals.map((m) => {
    const p = predictions[m.id];
    const home = teamsById[m.homeTeamId];
    const away = teamsById[m.awayTeamId];
    const xgHome = p?.expectedGoalsHome ?? computeNeutralXg(home, away, input.weights, input.overrides).xgHome;
    const xgAway = p?.expectedGoalsAway ?? computeNeutralXg(home, away, input.weights, input.overrides).xgAway;
    const tieHome = knockoutTieBreak(
      p?.homeWinProbability ?? 0.5,
      p?.awayWinProbability ?? 0.5,
      home,
      away,
    );
    return () => {
      const h = samplePoisson(xgHome);
      const a = samplePoisson(xgAway);
      if (h > a) return m.homeTeamId;
      if (a > h) return m.awayTeamId;
      return Math.random() < tieHome ? m.homeTeamId : m.awayTeamId;
    };
  });

  const decideNeutral = makeKnockoutDecider(input);
  const sfWins = new Map<string, number>();
  const finalAppearances = new Map<string, number>();
  const titles = new Map<string, number>();
  const reportEvery = Math.max(1, Math.floor(simulations / 100));

  for (let done = 0; done < simulations; done++) {
    // Sample the four quarterfinals with real venues/context.
    const qfWinners = qfSamplers.map((sample) => sample());
    for (const w of qfWinners) sfWins.set(w, (sfWins.get(w) ?? 0) + 1);
    // Real semifinal structure: W(QF1) vs W(QF2), W(QF3) vs W(QF4).
    const finalist1 = decideNeutral(qfWinners[0], qfWinners[1]);
    const finalist2 = decideNeutral(qfWinners[2], qfWinners[3]);
    finalAppearances.set(finalist1, (finalAppearances.get(finalist1) ?? 0) + 1);
    finalAppearances.set(finalist2, (finalAppearances.get(finalist2) ?? 0) + 1);
    const champion = decideNeutral(finalist1, finalist2);
    titles.set(champion, (titles.get(champion) ?? 0) + 1);
    if (onProgress && (done + 1) % reportEvery === 0) onProgress(done + 1, simulations);
  }
  onProgress?.(simulations, simulations);

  const pct = (n: number | undefined) => ((n ?? 0) / simulations) * 100;
  const teamResults: Record<string, TeamTournamentProbabilities> = {};
  for (const team of teams) {
    const id = team.id;
    const d = depth.get(id);
    const qualified = d !== undefined;
    const group = standings.byGroup[team.group];
    const isAlive = alive.has(id);
    teamResults[id] = {
      teamId: id,
      groupFirst: group[0].teamId === id ? 100 : 0,
      groupSecond: group[1].teamId === id ? 100 : 0,
      bestThird: standings.qualification.bestThirdIds.includes(id) ? 100 : 0,
      qualifyR32: qualified ? 100 : 0,
      reachR16: qualified && d! >= 1 ? 100 : 0,
      reachQF: qualified && d! >= 2 ? 100 : 0,
      reachSF: isAlive ? pct(sfWins.get(id)) : 0,
      reachFinal: isAlive ? pct(finalAppearances.get(id)) : 0,
      champion: isAlive ? pct(titles.get(id)) : 0,
      eliminatedGroupStage: qualified ? 0 : 100,
    };
  }

  return {
    simulations,
    generatedAt: new Date().toISOString(),
    configKey: input.configKey,
    teams: teamResults,
  };
}

/** Quick single-match Monte Carlo for the match-detail page. */
export function simulateMatchMany(
  xgHome: number,
  xgAway: number,
  runs: number,
): {
  homeWins: number;
  draws: number;
  awayWins: number;
  avgHomeGoals: number;
  avgAwayGoals: number;
  mostCommonScore: { home: number; away: number; count: number };
} {
  let homeWins = 0;
  let draws = 0;
  let awayWins = 0;
  let totalHome = 0;
  let totalAway = 0;
  const scoreCounts = new Map<string, number>();

  for (let i = 0; i < runs; i++) {
    const h = samplePoisson(xgHome);
    const a = samplePoisson(xgAway);
    totalHome += h;
    totalAway += a;
    if (h > a) homeWins++;
    else if (h === a) draws++;
    else awayWins++;
    const key = `${h}-${a}`;
    scoreCounts.set(key, (scoreCounts.get(key) ?? 0) + 1);
  }

  let bestKey = "0-0";
  let bestCount = 0;
  for (const [key, count] of scoreCounts) {
    if (count > bestCount) {
      bestKey = key;
      bestCount = count;
    }
  }
  const [bh, ba] = bestKey.split("-").map(Number);

  return {
    homeWins,
    draws,
    awayWins,
    avgHomeGoals: totalHome / runs,
    avgAwayGoals: totalAway / runs,
    mostCommonScore: { home: bh, away: ba, count: bestCount },
  };
}
