import type { Prediction, PredictionComparison, RealResult } from "../types";

export function outcomeOf(home: number, away: number): "home" | "draw" | "away" {
  if (home > away) return "home";
  if (home < away) return "away";
  return "draw";
}

/**
 * The outcome the model actually favours, from its 1X2 probabilities.
 *
 * This is NOT the same as the outcome implied by the single most-likely
 * scoreline: a clear favourite can have "1-1" as its single most-probable exact
 * score while still being the most-likely *winner* (the win region spans many
 * scorelines). Judging the model on its 1X2 call is the honest measure of skill.
 */
export function favoredOutcome(prediction: Prediction): "home" | "draw" | "away" {
  const { homeWinProbability: h, drawProbability: d, awayWinProbability: a } = prediction;
  if (h >= d && h >= a) return "home";
  if (a >= d && a >= h) return "away";
  return "draw";
}

/**
 * Score prediction vs real result. 3 pts for the exact scoreline, otherwise
 * 1 pt if the model's favoured 1X2 outcome was correct, else 0.
 */
export function comparePrediction(
  prediction: Prediction,
  real: RealResult,
): PredictionComparison {
  const predictedOutcome = favoredOutcome(prediction);
  const realOutcome = outcomeOf(real.realHomeGoals, real.realAwayGoals);

  const exactScore =
    prediction.predictedHomeGoals === real.realHomeGoals &&
    prediction.predictedAwayGoals === real.realAwayGoals;
  const correctOutcome = predictedOutcome === realOutcome;

  const predictedDiff = prediction.predictedHomeGoals - prediction.predictedAwayGoals;
  const realDiff = real.realHomeGoals - real.realAwayGoals;

  return {
    fixtureId: prediction.fixtureId,
    exactScore,
    correctOutcome,
    predictedOutcome,
    realOutcome,
    goalDifferenceError: Math.abs(predictedDiff - realDiff),
    points: exactScore ? 3 : correctOutcome ? 1 : 0,
  };
}

export interface ComparisonSummary {
  total: number;
  exactScores: number;
  correctOutcomes: number;
  correctDraws: number;
  avgGoalDifferenceError: number;
  accuracyPct: number;
  totalPoints: number;
  maxPoints: number;
}

export function aggregateComparisons(list: PredictionComparison[]): ComparisonSummary {
  const total = list.length;
  const exactScores = list.filter((c) => c.exactScore).length;
  const correctOutcomes = list.filter((c) => c.correctOutcome).length;
  const correctDraws = list.filter(
    (c) => c.correctOutcome && c.realOutcome === "draw",
  ).length;
  const totalGdError = list.reduce((sum, c) => sum + c.goalDifferenceError, 0);
  const totalPoints = list.reduce((sum, c) => sum + c.points, 0);

  return {
    total,
    exactScores,
    correctOutcomes,
    correctDraws,
    avgGoalDifferenceError: total > 0 ? totalGdError / total : 0,
    accuracyPct: total > 0 ? (correctOutcomes / total) * 100 : 0,
    totalPoints,
    maxPoints: total * 3,
  };
}
