import type { ModelWeights } from "../types";

/**
 * Default model weights.
 *
 * The strength block (fifaRanking … coach) feeds the weighted team-strength
 * formula and is normalized internally, so only relative size matters.
 *
 * The context block (weather … age) scales how strongly each per-match factor
 * shifts expected goals: 0 disables it, 1 applies the full modeled effect.
 */
export const DEFAULT_WEIGHTS: ModelWeights = {
  // Weighted team-strength blend.
  fifaRanking: 0.2,
  eloRating: 0.18,
  marketValue: 0.14,
  recentForm: 0.11,
  playerQuality: 0.1,
  chemistry: 0.07,
  experience: 0.05,
  coach: 0.05,
  pedigree: 0.04,
  // Per-match context adjustments (0-1).
  weather: 0.5,
  altitude: 0.5,
  rest: 0.5,
  travel: 0.5,
  homeAdvantage: 0.6,
  goalkeeper: 0.5,
  setPiece: 0.45,
  squadDepth: 0.5,
  age: 0.4,
};
