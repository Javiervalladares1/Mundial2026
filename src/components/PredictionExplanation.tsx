import type { Prediction, Team } from "../types";

interface Props {
  prediction: Prediction;
  homeTeam: Team;
  awayTeam: Team;
}

/** Human-readable explanation of the most influential prediction factors. */
export default function PredictionExplanation({ prediction, homeTeam, awayTeam }: Props) {
  return (
    <div className="explanation">
      <ul className="explanation-list">
        {prediction.explanation.map((line, i) => (
          <li key={i}>{line}</li>
        ))}
      </ul>
      <div className="factor-chips">
        {prediction.factors.map((factor) => (
          <span
            key={factor.label}
            className={`factor-chip factor-${factor.advantage}`}
            title={factor.description}
          >
            {factor.label}
            {factor.advantage !== "neutral" && (
              <small>
                {" → "}
                {factor.advantage === "home" ? homeTeam.name : awayTeam.name}
              </small>
            )}
          </span>
        ))}
      </div>
      <p className="explanation-note">
        Estimated probabilities from the weighted model — not certainties.
        Confidence: <strong>{prediction.confidenceLabel}</strong> ({prediction.confidence}%).
      </p>
    </div>
  );
}
