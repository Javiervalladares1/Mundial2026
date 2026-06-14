import { SCORE_MATRIX_MAX } from "../utils/predictionModel";

interface Props {
  matrix: number[][];
  homeName: string;
  awayName: string;
  highlightHome: number;
  highlightAway: number;
}

/** Heatmap of score probabilities from 0-0 to 6-6. */
export default function ScoreMatrix({ matrix, homeName, awayName, highlightHome, highlightAway }: Props) {
  const max = Math.max(...matrix.flat());
  return (
    <div className="score-matrix-wrap">
      <div className="score-matrix-axis">
        Rows: {homeName} goals · Columns: {awayName} goals
      </div>
      <table className="score-matrix">
        <thead>
          <tr>
            <th />
            {Array.from({ length: SCORE_MATRIX_MAX + 1 }, (_, a) => (
              <th key={a}>{a}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {matrix.map((row, h) => (
            <tr key={h}>
              <th>{h}</th>
              {row.map((p, a) => (
                <td
                  key={a}
                  className={h === highlightHome && a === highlightAway ? "cell-best" : ""}
                  style={{ backgroundColor: `rgba(34, 211, 167, ${(p / max) * 0.75})` }}
                  title={`${h}-${a}: ${(p * 100).toFixed(1)}%`}
                >
                  {(p * 100).toFixed(1)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
