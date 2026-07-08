/** Core domain types for the World Cup 2026 simulator. */

export type GroupId =
  | "A" | "B" | "C" | "D" | "E" | "F"
  | "G" | "H" | "I" | "J" | "K" | "L";

/** How trustworthy a data point is. Shown in the UI. */
export type DataConfidence = "real" | "estimated" | "editable";

export type Confederation =
  | "UEFA" | "CONMEBOL" | "CONCACAF" | "CAF" | "AFC" | "OFC";

/**
 * Best World Cup result, ranked (1 = best). Older formats are mapped to the
 * nearest modern stage. 8 = never qualified before (tournament debutant).
 */
export type BestFinishRank = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

/** Real World Cup record through the 2022 tournament. Editable historical data. */
export interface WorldCupHistory {
  appearances: number;
  titles: number;
  titleYears: number[];
  bestFinishRank: BestFinishRank;
  bestFinishLabel: string;
  /** Year of most recent appearance, or null if a 2026 debutant. */
  lastAppearance: number | null;
  /** One-line human summary shown in the UI. */
  summary: string;
}

/** A single past World Cup meeting between two teams. */
export interface HeadToHeadMeeting {
  year: number;
  stage: string;
  teamAId: string;
  teamBId: string;
  goalsA: number;
  goalsB: number;
}

/** Head-to-head record oriented to a specific (home, away) pair. */
export interface HeadToHeadRecord {
  meetings: HeadToHeadMeeting[];
  homeWins: number;
  draws: number;
  awayWins: number;
  homeGoals: number;
  awayGoals: number;
}

export interface Team {
  id: string;
  name: string;
  flag: string;
  group: GroupId;
  confederation: Confederation;
  /** Real World Cup record (through 2022). */
  worldCup: WorldCupHistory;
  /** FIFA ranking position (1 = best). Editable base data. */
  fifaRanking: number;
  /** Elo-style rating, roughly 1450-2100. Estimated base data. */
  eloRating: number;
  /** 0-100 normalized squad market value. Estimated, low confidence. */
  marketValueScore: number;
  attackScore: number;
  defenseScore: number;
  recentFormScore: number;
  playerQualityScore: number;
  chemistryScore: number;
  experienceScore: number;
  averageAge: number;
  /** 0-100 shot-stopping quality of the first-choice keeper. Lowers opponent xG. */
  goalkeeperRating: number;
  /** 0-100 threat from corners/free kicks. Adds an independent xG component. */
  setPieceRating: number;
  /** 0-100 quality drop-off from starters to bench. Buffers fatigue over a tournament. */
  squadDepth: number;
  /** 0-100 manager/tactical quality. Feeds the weighted strength blend. */
  coachRating: number;
  /** 0-100 knockout/shootout temperament. Used in extra time and penalties. */
  bigGameExperience: number;
  /** 0-100 penalty-shootout ability (takers + keeper + composure). Decides ties. */
  penaltyRating: number;
  /** 0-100 tolerance to heat/humidity. */
  climateAdaptation: number;
  /** 0-100 tolerance to high-altitude venues. */
  altitudeAdaptation: number;
  keyPlayers: string[];
  /** Notable injured / unavailable players (real news, editable). */
  injuries: string[];
  /** 0-10 baseline squad weakening from injuries; user overrides take precedence. */
  baseInjuryImpact: number;
  /** FIFA fair play points (negative values are sanctions). Editable tiebreaker input. */
  fairPlayPoints: number;
}

export interface ClimateProfile {
  avgTempC: number;
  avgHumidityPct: number;
  isIndoor: boolean;
  confidence: DataConfidence;
}

export interface Venue {
  id: string;
  name: string;
  city: string;
  country: string;
  altitudeMeters: number;
  latitude: number;
  longitude: number;
  climateProfile: ClimateProfile;
}

export interface Fixture {
  id: string;
  matchNumber: number;
  group: GroupId;
  /** ISO date, local to the venue. */
  date: string;
  timeLocal: string;
  homeTeamId: string;
  awayTeamId: string;
  venueId: string;
}

export interface Scoreline {
  homeGoals: number;
  awayGoals: number;
  probability: number;
}

export interface FactorImpact {
  label: string;
  advantage: "home" | "away" | "neutral";
  /** 0-100 relative influence on the prediction. */
  impact: number;
  description: string;
}

export interface MatchContext {
  homeRestDays: number;
  awayRestDays: number;
  homeTravelKm: number;
  awayTravelKm: number;
  /** Cumulative travel across the tournament so far (tournament fatigue). */
  homeTripTotalKm: number;
  awayTripTotalKm: number;
  homeIsHostNation: boolean;
  awayIsHostNation: boolean;
  /** Local kickoff hour (0-23), parsed from the fixture time. */
  kickoffHour: number;
  /** Apparent temperature at kickoff (°C): temp + humidity + time-of-day, indoor-adjusted. */
  feelsLikeC: number;
  /** Accumulated extra-time minutes this tournament (fatigue from 120' games). */
  homeExtraTimeMin: number;
  awayExtraTimeMin: number;
}

/* ===== Knockout stage ===== */

export type KnockoutRoundId = "R32" | "R16" | "QF" | "SF" | "F";

export interface KnockoutResultDetail {
  homeGoals: number;
  awayGoals: number;
  /** Undefined = decided in 90 minutes. */
  decidedBy?: "extra-time" | "penalties";
  /** e.g. "4-3", oriented home-away. Only when decidedBy = "penalties". */
  penaltyScore?: string;
  winnerTeamId: string;
}

/** A real knockout match: played (with result) or upcoming (without). */
export interface KnockoutMatch {
  id: string;
  round: KnockoutRoundId;
  date: string;
  timeLocal: string;
  homeTeamId: string;
  awayTeamId: string;
  venueId: string;
  result?: KnockoutResultDetail;
}

export interface Prediction {
  fixtureId: string;
  predictedHomeGoals: number;
  predictedAwayGoals: number;
  homeWinProbability: number;
  drawProbability: number;
  awayWinProbability: number;
  expectedGoalsHome: number;
  expectedGoalsAway: number;
  /** 0-100, probability of the most likely 1X2 outcome. */
  confidence: number;
  confidenceLabel: "low" | "medium" | "high";
  explanation: string[];
  factors: FactorImpact[];
  /** Most likely scoreline first, then alternatives. */
  topScorelines: Scoreline[];
  /** P(home=i, away=j) for i,j in 0..6, normalized. */
  scoreMatrix: number[][];
  context: MatchContext;
  predictionDate: string;
}

export interface RealResult {
  fixtureId: string;
  realHomeGoals: number;
  realAwayGoals: number;
  resultEnteredDate: string;
}

export type QualificationStatus =
  | "winner"
  | "runner-up"
  | "best-third"
  | "eliminated"
  | "pending";

export interface Standing {
  teamId: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
  position: number;
  qualificationStatus: QualificationStatus;
}

/**
 * Model weights.
 * The `strength*` group drives the weighted team-strength formula and is
 * normalized internally (only relative size matters). The `context*` group
 * scales per-match adjustments (0 = ignore, 1 = full effect).
 */
export interface ModelWeights {
  // Weighted team-strength blend (normalized).
  fifaRanking: number;
  eloRating: number;
  marketValue: number;
  recentForm: number;
  playerQuality: number;
  chemistry: number;
  experience: number;
  coach: number;
  pedigree: number;
  // Per-match context adjustments (0-1).
  weather: number;
  altitude: number;
  rest: number;
  travel: number;
  homeAdvantage: number;
  goalkeeper: number;
  setPiece: number;
  squadDepth: number;
  age: number;
}

export interface TeamTournamentProbabilities {
  teamId: string;
  groupFirst: number;
  groupSecond: number;
  bestThird: number;
  qualifyR32: number;
  reachR16: number;
  reachQF: number;
  reachSF: number;
  reachFinal: number;
  champion: number;
  eliminatedGroupStage: number;
}

export interface SimulationResult {
  simulations: number;
  generatedAt: string;
  /** Hash of weights + real results used, to detect staleness. */
  configKey: string;
  teams: Record<string, TeamTournamentProbabilities>;
}

export interface PredictionComparison {
  fixtureId: string;
  exactScore: boolean;
  correctOutcome: boolean;
  predictedOutcome: "home" | "draw" | "away";
  realOutcome: "home" | "draw" | "away";
  goalDifferenceError: number;
  points: 0 | 1 | 3;
}

/** Manual per-team adjustments persisted in localStorage. */
export interface TeamOverrides {
  /** 0-10: how much current injuries/absences weaken the squad. */
  injuryImpact: number;
  injuryNotes: string;
}

export type ScoreMap = Record<string, { home: number; away: number }>;
