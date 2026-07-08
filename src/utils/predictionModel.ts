import type {
  FactorImpact,
  Fixture,
  MatchContext,
  ModelWeights,
  Prediction,
  Scoreline,
  Team,
  TeamOverrides,
  Venue,
} from "../types";
import { HOST_TEAM_COUNTRY } from "../data/teams";
import { getHeadToHead } from "../data/headToHead";

export const SCORE_MATRIX_MAX = 6;

/** Average goals per team per match used as the xG baseline. */
const BASE_GOALS = 1.28;

/** Rest days assumed for a team's first match of the tournament. */
const DEFAULT_REST_DAYS = 6;

/** Squad age where legs and experience are best balanced. */
const PEAK_AGE = 27;

/**
 * Dixon-Coles low-score dependence parameter (negative inflates 0-0 / 1-1).
 * Corrects the well-known tendency of independent Poisson to under-predict
 * draws and very low scores in football.
 */
const DIXON_COLES_RHO = -0.08;

const FACTORIALS = [1, 1, 2, 6, 24, 120, 720];

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

/** FIFA ranking position (1 = best) mapped to a 0-100 score. */
export function fifaRankingToScore(rank: number): number {
  return clamp(100 - (rank - 1) * 0.85, 0, 100);
}

/** Elo rating (~1450-2100) mapped to a 0-100 score. */
export function eloToScore(elo: number): number {
  return clamp(((elo - 1450) / 650) * 100, 0, 100);
}

/** Normalize the nine strength weights so they sum to 1. */
export function normalizeStrengthWeights(w: ModelWeights) {
  const sum =
    w.fifaRanking + w.eloRating + w.marketValue + w.recentForm +
    w.playerQuality + w.chemistry + w.experience + w.coach + w.pedigree;
  const safe = sum > 0 ? sum : 1;
  return {
    fifaRanking: w.fifaRanking / safe,
    eloRating: w.eloRating / safe,
    marketValue: w.marketValue / safe,
    recentForm: w.recentForm / safe,
    playerQuality: w.playerQuality / safe,
    chemistry: w.chemistry / safe,
    experience: w.experience / safe,
    coach: w.coach / safe,
    pedigree: w.pedigree / safe,
  };
}

/**
 * World Cup pedigree score (0-100) from real history: titles, best-ever finish
 * and number of appearances. Correlates with current ratings, so it carries a
 * deliberately small weight to avoid double-counting or over-fitting to the past.
 */
const FINISH_BONUS: Record<number, number> = {
  1: 26, 2: 18, 3: 13, 4: 10, 5: 6, 6: 4, 7: 1, 8: 0,
};
export function worldCupPedigreeScore(team: Team): number {
  const wc = team.worldCup;
  const raw =
    28 +
    wc.titles * 9 +
    (FINISH_BONUS[wc.bestFinishRank] ?? 0) +
    Math.min(wc.appearances, 22) * 0.7;
  return clamp(raw, 0, 100);
}

/** Small penalty for squads far from peak age (legs vs maturity). */
function agePenalty(team: Team, weights: ModelWeights): number {
  const deviation = Math.max(0, Math.abs(team.averageAge - PEAK_AGE) - 1.5);
  return weights.age * 1.2 * Math.min(deviation, 5);
}

/** Weighted overall team strength, 0-100. */
export function computeTeamStrength(
  team: Team,
  weights: ModelWeights,
  overrides?: Record<string, TeamOverrides>,
): number {
  const n = normalizeStrengthWeights(weights);
  // User override wins; otherwise fall back to the data-driven baseline.
  const injuryImpact = overrides?.[team.id]?.injuryImpact ?? team.baseInjuryImpact;
  const strength =
    n.fifaRanking * fifaRankingToScore(team.fifaRanking) +
    n.eloRating * eloToScore(team.eloRating) +
    n.marketValue * team.marketValueScore +
    n.recentForm * team.recentFormScore +
    n.playerQuality * team.playerQualityScore +
    n.chemistry * team.chemistryScore +
    n.experience * team.experienceScore +
    n.coach * team.coachRating +
    n.pedigree * worldCupPedigreeScore(team);
  return clamp(strength - injuryImpact * 0.8 - agePenalty(team, weights), 0, 100);
}

export function poissonPmf(lambda: number, k: number): number {
  return (Math.exp(-lambda) * Math.pow(lambda, k)) / FACTORIALS[k];
}

/** Dixon-Coles tau correction for the four lowest-score cells. */
function dixonColesTau(h: number, a: number, xgHome: number, xgAway: number): number {
  const rho = DIXON_COLES_RHO;
  if (h === 0 && a === 0) return 1 - xgHome * xgAway * rho;
  if (h === 0 && a === 1) return 1 + xgHome * rho;
  if (h === 1 && a === 0) return 1 + xgAway * rho;
  if (h === 1 && a === 1) return 1 - rho;
  return 1;
}

/**
 * Normalized P(home=i, away=j) for i,j in 0..SCORE_MATRIX_MAX, using a
 * Dixon-Coles-adjusted bivariate distribution (better calibrated draws).
 */
export function buildScoreMatrix(xgHome: number, xgAway: number): number[][] {
  const matrix: number[][] = [];
  let total = 0;
  for (let h = 0; h <= SCORE_MATRIX_MAX; h++) {
    const row: number[] = [];
    for (let a = 0; a <= SCORE_MATRIX_MAX; a++) {
      const tau = Math.max(0.0001, dixonColesTau(h, a, xgHome, xgAway));
      const p = poissonPmf(xgHome, h) * poissonPmf(xgAway, a) * tau;
      row.push(p);
      total += p;
    }
    matrix.push(row);
  }
  // Renormalize for the correction and the truncation above the max score.
  return matrix.map((row) => row.map((p) => p / total));
}

export function outcomeProbabilities(matrix: number[][]) {
  let home = 0;
  let draw = 0;
  let away = 0;
  for (let h = 0; h <= SCORE_MATRIX_MAX; h++) {
    for (let a = 0; a <= SCORE_MATRIX_MAX; a++) {
      if (h > a) home += matrix[h][a];
      else if (h === a) draw += matrix[h][a];
      else away += matrix[h][a];
    }
  }
  return { home, draw, away };
}

export function topScorelines(matrix: number[][], count: number): Scoreline[] {
  const all: Scoreline[] = [];
  for (let h = 0; h <= SCORE_MATRIX_MAX; h++) {
    for (let a = 0; a <= SCORE_MATRIX_MAX; a++) {
      all.push({ homeGoals: h, awayGoals: a, probability: matrix[h][a] });
    }
  }
  all.sort((x, y) => y.probability - x.probability);
  return all.slice(0, count);
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

function daysBetween(isoA: string, isoB: string): number {
  const a = new Date(`${isoA}T12:00:00`).getTime();
  const b = new Date(`${isoB}T12:00:00`).getTime();
  return Math.round((b - a) / 86_400_000);
}

/**
 * Anything that can anchor rest/travel context: group fixtures and knockout
 * matches both satisfy this shape. Played knockout matches may carry a result,
 * used to accumulate extra-time minutes.
 */
export interface MatchHistoryItem {
  id: string;
  date: string;
  timeLocal: string;
  venueId: string;
  homeTeamId: string;
  awayTeamId: string;
  result?: { decidedBy?: "extra-time" | "penalties" };
}

/** All of a team's matches strictly before the given one, oldest first. */
function priorMatches(
  teamId: string,
  match: MatchHistoryItem,
  history: MatchHistoryItem[],
): MatchHistoryItem[] {
  return history
    .filter(
      (f) =>
        f.id !== match.id &&
        f.date < match.date &&
        (f.homeTeamId === teamId || f.awayTeamId === teamId),
    )
    .sort((a, b) => a.date.localeCompare(b.date));
}

/** Apparent kickoff temperature: humidity + time-of-day, indoor-controlled. */
function feelsLikeTemperature(venue: Venue, kickoffHour: number): number {
  const { avgTempC, avgHumidityPct, isIndoor } = venue.climateProfile;
  if (isIndoor) return 22;
  // Midday kickoffs are hotter; evenings cool off.
  const timeBump = kickoffHour <= 13 ? 3 : kickoffHour <= 16 ? 2 : kickoffHour <= 18 ? 1 : 0;
  return Math.round(avgTempC + 0.08 * (avgHumidityPct - 50) + timeBump);
}

export function buildMatchContext(
  fixture: MatchHistoryItem,
  matchHistory: MatchHistoryItem[],
  venuesById: Record<string, Venue>,
): MatchContext {
  const venue = venuesById[fixture.venueId];
  const kickoffHour = Number(fixture.timeLocal.split(":")[0]) || 18;

  const sideContext = (teamId: string) => {
    const history = priorMatches(teamId, fixture, matchHistory);
    const prev = history[history.length - 1] ?? null;
    let tripTotal = 0;
    let extraTimeMin = 0;
    for (let i = 0; i < history.length; i++) {
      if (i > 0) {
        const from = venuesById[history[i - 1].venueId];
        const to = venuesById[history[i].venueId];
        tripTotal += haversineKm(from.latitude, from.longitude, to.latitude, to.longitude);
      }
      // Each match that went past 90 minutes adds 30' of accumulated load.
      if (history[i].result?.decidedBy) extraTimeMin += 30;
    }
    if (!prev) return { restDays: DEFAULT_REST_DAYS, travelKm: 0, tripTotal: 0, extraTimeMin };
    const prevVenue = venuesById[prev.venueId];
    const legKm = haversineKm(prevVenue.latitude, prevVenue.longitude, venue.latitude, venue.longitude);
    return {
      restDays: daysBetween(prev.date, fixture.date),
      travelKm: legKm,
      tripTotal: tripTotal + legKm,
      extraTimeMin,
    };
  };

  const home = sideContext(fixture.homeTeamId);
  const away = sideContext(fixture.awayTeamId);
  return {
    homeRestDays: home.restDays,
    awayRestDays: away.restDays,
    homeTravelKm: Math.round(home.travelKm),
    awayTravelKm: Math.round(away.travelKm),
    homeTripTotalKm: Math.round(home.tripTotal),
    awayTripTotalKm: Math.round(away.tripTotal),
    homeIsHostNation: HOST_TEAM_COUNTRY[fixture.homeTeamId] === venue.country,
    awayIsHostNation: HOST_TEAM_COUNTRY[fixture.awayTeamId] === venue.country,
    kickoffHour,
    feelsLikeC: feelsLikeTemperature(venue, kickoffHour),
    homeExtraTimeMin: home.extraTimeMin,
    awayExtraTimeMin: away.extraTimeMin,
  };
}

interface XgInputs {
  attacker: Team;
  defender: Team;
  attackerStrength: number;
  defenderStrength: number;
}

/** Base open-play xG from attack vs defense profiles plus the strength gap. */
function baseExpectedGoals({ attacker, defender, attackerStrength, defenderStrength }: XgInputs): number {
  const attackFactor = 0.55 + 0.009 * attacker.attackScore;
  const defenseFactor = 1.45 - 0.009 * defender.defenseScore;
  const strengthGap = (attackerStrength - defenderStrength) / 100;
  return BASE_GOALS * attackFactor * defenseFactor * Math.exp(1.1 * strengthGap);
}

/** Extra xG from set-piece threat (can be slightly negative for poor sides). */
function setPieceComponent(team: Team, weights: ModelWeights): number {
  return clamp(weights.setPiece * 0.3 * ((team.setPieceRating - 55) / 45), -0.2, 0.35);
}

/** Opponent-keeper multiplier: a strong keeper suppresses your xG. */
function goalkeeperMultiplier(opponent: Team, weights: ModelWeights): number {
  const effect = weights.goalkeeper * 0.2 * ((opponent.goalkeeperRating - 60) / 40);
  return 1 - clamp(effect, -0.22, 0.22);
}

/** How much deeper squads absorb fatigue (0 = none, ~0.5 = halve the penalty). */
function depthMitigation(team: Team): number {
  return 0.5 * (team.squadDepth / 100);
}

interface XgPair {
  xgHome: number;
  xgAway: number;
  strengthHome: number;
  strengthAway: number;
}

/** Context-free xG pair (strength + set-piece + goalkeeper), pre-venue. */
function rawExpectedGoals(
  home: Team,
  away: Team,
  weights: ModelWeights,
  overrides?: Record<string, TeamOverrides>,
): XgPair {
  const strengthHome = computeTeamStrength(home, weights, overrides);
  const strengthAway = computeTeamStrength(away, weights, overrides);

  let xgHome =
    baseExpectedGoals({ attacker: home, defender: away, attackerStrength: strengthHome, defenderStrength: strengthAway }) +
    setPieceComponent(home, weights);
  let xgAway =
    baseExpectedGoals({ attacker: away, defender: home, attackerStrength: strengthAway, defenderStrength: strengthHome }) +
    setPieceComponent(away, weights);

  xgHome *= goalkeeperMultiplier(away, weights);
  xgAway *= goalkeeperMultiplier(home, weights);
  return { xgHome, xgAway, strengthHome, strengthAway };
}

/** Neutral-venue xG used by the knockout simulation. */
export function computeNeutralXg(
  home: Team,
  away: Team,
  weights: ModelWeights,
  overrides?: Record<string, TeamOverrides>,
): { xgHome: number; xgAway: number } {
  const { xgHome, xgAway } = rawExpectedGoals(home, away, weights, overrides);
  return { xgHome: clamp(xgHome, 0.15, 4), xgAway: clamp(xgAway, 0.15, 4) };
}

/**
 * Probability that the home side advances a tied knockout game (extra time +
 * penalties): blends residual strength, penalty-shootout ability and big-game
 * temperament.
 */
export function knockoutTieBreak(
  pHomeWin: number,
  pAwayWin: number,
  home: Team,
  away: Team,
): number {
  const decided = pHomeWin + pAwayWin;
  const strength = decided > 0 ? pHomeWin / decided : 0.5;
  const pens = 0.5 + (home.penaltyRating - away.penaltyRating) / 250;
  const nerve = 0.5 + (home.bigGameExperience - away.bigGameExperience) / 250;
  return clamp(0.4 * strength + 0.35 * pens + 0.25 * nerve, 0.1, 0.9);
}

/** P(advance) for a knockout match: win in 90' plus draw resolved by tie-break. */
export function advanceProbabilities(prediction: Prediction, home: Team, away: Team) {
  const tieHome = knockoutTieBreak(
    prediction.homeWinProbability,
    prediction.awayWinProbability,
    home,
    away,
  );
  return {
    home: prediction.homeWinProbability + prediction.drawProbability * tieHome,
    away: prediction.awayWinProbability + prediction.drawProbability * (1 - tieHome),
    tieHome,
  };
}

/**
 * Full match prediction with venue/context adjustments and explanations.
 * Works for group fixtures and knockout matches alike — pass the combined
 * match history (group + played knockouts) for accurate rest/travel/fatigue.
 */
export function predictFixture(
  fixture: MatchHistoryItem,
  teamsById: Record<string, Team>,
  venuesById: Record<string, Venue>,
  allFixtures: MatchHistoryItem[],
  weights: ModelWeights,
  overrides?: Record<string, TeamOverrides>,
): Prediction {
  const home = teamsById[fixture.homeTeamId];
  const away = teamsById[fixture.awayTeamId];
  const venue = venuesById[fixture.venueId];
  const context = buildMatchContext(fixture, allFixtures, venuesById);

  const raw = rawExpectedGoals(home, away, weights, overrides);
  let xgHome = raw.xgHome;
  let xgAway = raw.xgAway;
  const sHome = raw.strengthHome;
  const sAway = raw.strengthAway;

  const factors: FactorImpact[] = [];
  const explanation: string[] = [];

  // Overall weighted rating gap.
  const ratingGap = sHome - sAway;
  if (Math.abs(ratingGap) >= 1) {
    const stronger = ratingGap > 0 ? home : away;
    factors.push({
      label: "Overall rating",
      advantage: ratingGap > 0 ? "home" : "away",
      impact: clamp(Math.abs(ratingGap) * 2.5, 0, 100),
      description: `${stronger.name} leads the weighted rating model (${sHome.toFixed(1)} vs ${sAway.toFixed(1)}).`,
    });
    explanation.push(
      `${stronger.name} has an estimated edge from the weighted rating model, driven mainly by ranking, Elo, squad quality and coaching (${sHome.toFixed(1)} vs ${sAway.toFixed(1)}).`,
    );
  } else {
    factors.push({
      label: "Overall rating",
      advantage: "neutral",
      impact: 10,
      description: `Both squads rate almost identically in the weighted model (${sHome.toFixed(1)} vs ${sAway.toFixed(1)}).`,
    });
    explanation.push("The weighted rating model sees this as a near-even contest.");
  }

  // Goalkeeper quality gap.
  const gkGap = home.goalkeeperRating - away.goalkeeperRating;
  if (Math.abs(gkGap) >= 8) {
    const better = gkGap > 0 ? home : away;
    factors.push({
      label: "Goalkeeper",
      advantage: gkGap > 0 ? "home" : "away",
      impact: clamp(Math.abs(gkGap) * weights.goalkeeper * 1.4, 0, 55),
      description: `${better.name} has the stronger keeper (${home.goalkeeperRating} vs ${away.goalkeeperRating}), suppressing opponent xG.`,
    });
    explanation.push(`${better.name}'s goalkeeping edge lowers the opponent's estimated goal output.`);
  }

  // Set-piece threat gap.
  const spGap = home.setPieceRating - away.setPieceRating;
  if (Math.abs(spGap) >= 8) {
    const better = spGap > 0 ? home : away;
    factors.push({
      label: "Set pieces",
      advantage: spGap > 0 ? "home" : "away",
      impact: clamp(Math.abs(spGap) * weights.setPiece * 1.2, 0, 45),
      description: `${better.name} carries a bigger set-piece threat (${home.setPieceRating} vs ${away.setPieceRating}).`,
    });
  }

  // Recent form gap.
  const formGap = home.recentFormScore - away.recentFormScore;
  if (Math.abs(formGap) >= 6) {
    const inForm = formGap > 0 ? home : away;
    factors.push({
      label: "Recent form",
      advantage: formGap > 0 ? "home" : "away",
      impact: clamp(Math.abs(formGap) * 1.5, 0, 60),
      description: `${inForm.name} arrives in better recent form (${home.recentFormScore} vs ${away.recentFormScore}).`,
    });
  }

  // World Cup pedigree gap (real history; small, weighted influence on strength).
  const pedHome = worldCupPedigreeScore(home);
  const pedAway = worldCupPedigreeScore(away);
  const pedGap = pedHome - pedAway;
  if (Math.abs(pedGap) >= 12) {
    const richer = pedGap > 0 ? home : away;
    factors.push({
      label: "World Cup pedigree",
      advantage: pedGap > 0 ? "home" : "away",
      impact: clamp(Math.abs(pedGap) * weights.pedigree * 4, 0, 40),
      description: `${richer.name} has the deeper World Cup history (${richer.worldCup.bestFinishLabel}).`,
    });
  }

  // Head-to-head World Cup history (informational; does not alter the xG).
  const h2h = getHeadToHead(home.id, away.id);
  if (h2h.meetings.length > 0) {
    const leader =
      h2h.homeWins > h2h.awayWins ? home.name :
      h2h.awayWins > h2h.homeWins ? away.name : null;
    const recordText = `${home.name} ${h2h.homeWins}W-${h2h.draws}D-${h2h.awayWins}L`;
    explanation.push(
      leader
        ? `Head-to-head: these teams have met ${h2h.meetings.length} time(s) at the World Cup — ${leader} leads (${recordText}).`
        : `Head-to-head: ${h2h.meetings.length} previous World Cup meeting(s), honours even (${recordText}).`,
    );
  }

  // Host-nation home advantage.
  const homeBonus = 1 + 0.25 * weights.homeAdvantage;
  const visitorPenalty = 1 - 0.1 * weights.homeAdvantage;
  if (context.homeIsHostNation) {
    xgHome *= homeBonus;
    xgAway *= visitorPenalty;
    factors.push({
      label: "Home advantage",
      advantage: "home",
      impact: clamp(35 * weights.homeAdvantage, 0, 60),
      description: `${home.name} plays as host nation at ${venue.name}.`,
    });
    explanation.push(`Playing at home in ${venue.city} gives ${home.name} an estimated boost in expected goals.`);
  } else if (context.awayIsHostNation) {
    xgAway *= homeBonus;
    xgHome *= visitorPenalty;
    factors.push({
      label: "Home advantage",
      advantage: "away",
      impact: clamp(35 * weights.homeAdvantage, 0, 60),
      description: `${away.name} plays as host nation at ${venue.name}.`,
    });
    explanation.push(`Playing at home in ${venue.city} gives ${away.name} an estimated boost in expected goals.`);
  }

  // Altitude: penalize poorly adapted teams at venues above 800 m.
  if (venue.altitudeMeters > 800) {
    const severity = clamp((venue.altitudeMeters - 800) / 2000, 0, 1);
    const homeGap = (100 - home.altitudeAdaptation) / 100;
    const awayGap = (100 - away.altitudeAdaptation) / 100;
    xgHome *= 1 - 0.3 * weights.altitude * severity * homeGap;
    xgAway *= 1 - 0.3 * weights.altitude * severity * awayGap;
    const adaptDiff = home.altitudeAdaptation - away.altitudeAdaptation;
    if (Math.abs(adaptDiff) >= 10) {
      const adapted = adaptDiff > 0 ? home : away;
      factors.push({
        label: "Altitude",
        advantage: adaptDiff > 0 ? "home" : "away",
        impact: clamp(Math.abs(adaptDiff) * severity * weights.altitude * 1.6, 0, 60),
        description: `${venue.name} sits at ~${venue.altitudeMeters} m; ${adapted.name} is better adapted to altitude.`,
      });
      explanation.push(`Altitude (~${venue.altitudeMeters} m) slightly favors ${adapted.name} thanks to better geographic adaptation.`);
    }
  }

  // Heat: apparent (feels-like) temperature factoring humidity and kickoff time.
  if (!venue.climateProfile.isIndoor && context.feelsLikeC > 28) {
    const heatLevel = clamp((context.feelsLikeC - 28) / 12, 0, 1);
    const homeGap = (100 - home.climateAdaptation) / 100;
    const awayGap = (100 - away.climateAdaptation) / 100;
    xgHome *= 1 - 0.25 * weights.weather * heatLevel * homeGap;
    xgAway *= 1 - 0.25 * weights.weather * heatLevel * awayGap;
    const adaptDiff = home.climateAdaptation - away.climateAdaptation;
    factors.push({
      label: "Heat",
      advantage: Math.abs(adaptDiff) >= 10 ? (adaptDiff > 0 ? "home" : "away") : "neutral",
      impact: clamp(heatLevel * weights.weather * 50, 0, 50),
      description: `Feels like ~${context.feelsLikeC}°C at a ${context.kickoffHour}:00 kickoff in ${venue.city}; heat may reduce the match tempo.`,
    });
    explanation.push(`Estimated heat in ${venue.city} (feels like ~${context.feelsLikeC}°C at kickoff) may slightly reduce the expected match tempo.`);
  }

  // Rest: penalize short recovery, softened by squad depth.
  const restPenalty = (restDays: number, team: Team) =>
    1 - 0.06 * weights.rest * clamp((4 - restDays) / 3, 0, 1) * (1 - depthMitigation(team));
  xgHome *= restPenalty(context.homeRestDays, home);
  xgAway *= restPenalty(context.awayRestDays, away);
  const restDiff = context.homeRestDays - context.awayRestDays;
  if (Math.abs(restDiff) >= 2) {
    const fresher = restDiff > 0 ? home : away;
    factors.push({
      label: "Rest",
      advantage: restDiff > 0 ? "home" : "away",
      impact: clamp(Math.abs(restDiff) * 8 * weights.rest, 0, 40),
      description: `${fresher.name} has ${Math.abs(restDiff)} more rest day(s) (${context.homeRestDays} vs ${context.awayRestDays}).`,
    });
  }

  // Travel fatigue: this leg plus accumulated tournament travel, softened by depth.
  const travelPenalty = (legKm: number, totalKm: number, team: Team) => {
    const load = clamp(legKm / 3500, 0, 1) * 0.7 + clamp(totalKm / 9000, 0, 1) * 0.3;
    return 1 - 0.06 * weights.travel * load * (1 - depthMitigation(team));
  };
  xgHome *= travelPenalty(context.homeTravelKm, context.homeTripTotalKm, home);
  xgAway *= travelPenalty(context.awayTravelKm, context.awayTripTotalKm, away);
  const travelDiff = context.awayTravelKm - context.homeTravelKm;
  if (Math.abs(travelDiff) >= 800) {
    const lessTravel = travelDiff > 0 ? home : away;
    factors.push({
      label: "Travel",
      advantage: travelDiff > 0 ? "home" : "away",
      impact: clamp((Math.abs(travelDiff) / 3500) * 35 * weights.travel, 0, 35),
      description: `${lessTravel.name} traveled ~${Math.abs(Math.round(travelDiff))} km less since its previous match.`,
    });
  }

  // Accumulated extra-time load (120-minute knockout games), buffered by depth.
  const etPenalty = (etMin: number, team: Team) =>
    1 - 0.04 * weights.rest * clamp(etMin / 60, 0, 1.5) * (1 - depthMitigation(team));
  xgHome *= etPenalty(context.homeExtraTimeMin, home);
  xgAway *= etPenalty(context.awayExtraTimeMin, away);
  const etDiff = context.awayExtraTimeMin - context.homeExtraTimeMin;
  if (Math.abs(etDiff) >= 30) {
    const fresher = etDiff > 0 ? home : away;
    factors.push({
      label: "Extra-time load",
      advantage: etDiff > 0 ? "home" : "away",
      impact: clamp((Math.abs(etDiff) / 30) * 12 * weights.rest, 0, 30),
      description: `${fresher.name} has played ${Math.abs(etDiff)} fewer extra-time minutes this tournament (${context.homeExtraTimeMin}' vs ${context.awayExtraTimeMin}').`,
    });
  }

  xgHome = clamp(xgHome, 0.15, 4);
  xgAway = clamp(xgAway, 0.15, 4);

  const matrix = buildScoreMatrix(xgHome, xgAway);
  const probs = outcomeProbabilities(matrix);
  const best = topScorelines(matrix, 4);
  const confidence = Math.round(Math.max(probs.home, probs.draw, probs.away) * 100);

  factors.sort((a, b) => b.impact - a.impact);

  return {
    fixtureId: fixture.id,
    predictedHomeGoals: best[0].homeGoals,
    predictedAwayGoals: best[0].awayGoals,
    homeWinProbability: probs.home,
    drawProbability: probs.draw,
    awayWinProbability: probs.away,
    expectedGoalsHome: xgHome,
    expectedGoalsAway: xgAway,
    confidence,
    confidenceLabel: confidence >= 55 ? "high" : confidence >= 42 ? "medium" : "low",
    explanation,
    factors,
    topScorelines: best,
    scoreMatrix: matrix,
    context,
    predictionDate: new Date().toISOString(),
  };
}
