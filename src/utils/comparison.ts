import type { Prediction, PredictionComparison, RealResult } from "../types";

export function outcomeOf(home: number, away: number): "home" | "draw" | "away" {
  if (home > away) return "home";
  if (home < away) return "away";
  return "draw";
}

/** Score prediction vs real result. 3 pts exact score, 1 pt correct outcome. */
export function comparePrediction(
  prediction: Prediction,
  real: RealResult,
): PredictionComparison {
  const predictedOutcome = outcomeOf(
    prediction.predictedHomeGoals,
    prediction.predictedAwayGoals,
  );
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
