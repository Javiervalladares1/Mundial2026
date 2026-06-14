import type {
  Fixture,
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

/** Weight of big-game temperament (vs raw strength) in tie resolution. */
const BIG_GAME_TIE_WEIGHT = 0.35;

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
      const decided = probs.home + probs.away;
      const strengthWinA = decided > 0 ? probs.home / decided : 0.5;
      // Extra time / penalties blend raw strength with big-game temperament.
      const expA = input.teamsById[teamA].bigGameExperience;
      const expB = input.teamsById[teamB].bigGameExperience;
      const expWinA = expA + expB > 0 ? expA / (expA + expB) : 0.5;
      entry = {
        xgA: xgHome,
        xgB: xgAway,
        tieWinA: (1 - BIG_GAME_TIE_WEIGHT) * strengthWinA + BIG_GAME_TIE_WEIGHT * expWinA,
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
