import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { FIXTURES } from "../data/fixtures";
import { TEAMS_BY_ID } from "../data/teams";
import { aggregateComparisons, comparePrediction } from "../utils/comparison";
import { formatDate, pct } from "../utils/format";
import StatCard from "../components/StatCard";
import RealResultInput from "../components/RealResultInput";

const OUTCOME_LABEL = { home: "Home win", draw: "Draw", away: "Away win" } as const;

export default function Results() {
  const { predictions, realResults } = useApp();

  const comparisons = useMemo(() => {
    const map = new Map(
      Object.values(realResults).map((r) => [
        r.fixtureId,
        comparePrediction(predictions[r.fixtureId], r),
      ]),
    );
    return map;
  }, [realResults, predictions]);

  const summary = useMemo(
    () => aggregateComparisons([...comparisons.values()]),
    [comparisons],
  );

  const sortedFixtures = useMemo(
    () =>
      [...FIXTURES].sort((a, b) =>
        a.date === b.date ? a.timeLocal.localeCompare(b.timeLocal) : a.date.localeCompare(b.date),
      ),
    [],
  );

  return (
    <div className="page">
      <h1 className="page-title">Real results & prediction accuracy</h1>
      <p className="page-subtitle">
        Enter real scores as matches are played. Predictions are never deleted, so
        you can always measure how the model performed. Scoring: 3 points for the
        exact score, 1 point for the correct winner or draw, 0 otherwise.
      </p>

      <div className="stat-grid">
        <StatCard
          label="Prediction points"
          accent="green"
          value={`${summary.totalPoints} / ${summary.maxPoints}`}
          sub={`${summary.total} matches evaluated`}
        />
        <StatCard
          label="Exact scores"
          accent="blue"
          value={summary.exactScores}
          sub={summary.total > 0 ? pct((summary.exactScores / summary.total) * 100) : "—"}
        />
        <StatCard
          label="Outcome accuracy"
          accent="yellow"
          value={pct(summary.accuracyPct)}
          sub={`${summary.correctOutcomes} correct (${summary.correctDraws} draws)`}
        />
        <StatCard
          label="Avg goal-difference error"
          accent="red"
          value={summary.avgGoalDifferenceError.toFixed(2)}
          sub="Lower is better"
        />
      </div>

      <div className="card">
        <table className="results-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Match</th>
              <th>Predicted</th>
              <th>Real</th>
              <th>Verdict</th>
              <th>Pts</th>
              <th>Enter / edit result</th>
            </tr>
          </thead>
          <tbody>
            {sortedFixtures.map((f) => {
              const p = predictions[f.id];
              const real = realResults[f.id];
              const cmp = comparisons.get(f.id);
              const home = TEAMS_BY_ID[f.homeTeamId];
              const away = TEAMS_BY_ID[f.awayTeamId];
              return (
                <tr key={f.id} className={cmp ? (cmp.points === 3 ? "row-qualified" : cmp.points === 1 ? "row-third" : "row-eliminated") : ""}>
                  <td className="col-date">{formatDate(f.date)}</td>
                  <td className="col-match">
                    <Link to={`/match/${f.id}`}>
                      {home.flag} {home.name} vs {away.name} {away.flag}
                    </Link>
                  </td>
                  <td className="col-score">{p.predictedHomeGoals} – {p.predictedAwayGoals}</td>
                  <td className="col-score">
                    {real ? `${real.realHomeGoals} – ${real.realAwayGoals}` : "—"}
                  </td>
                  <td className="col-verdict">
                    {cmp ? (
                      cmp.exactScore ? (
                        <span className="verdict verdict-exact">Exact score ✓</span>
                      ) : cmp.correctOutcome ? (
                        <span className="verdict verdict-outcome">
                          {OUTCOME_LABEL[cmp.realOutcome]} ✓ (GD err {cmp.goalDifferenceError})
                        </span>
                      ) : (
                        <span className="verdict verdict-miss">
                          Predicted {OUTCOME_LABEL[cmp.predictedOutcome]}, was {OUTCOME_LABEL[cmp.realOutcome]}
                        </span>
                      )
                    ) : (
                      <span className="muted">pending</span>
                    )}
                  </td>
                  <td className="col-points">{cmp ? cmp.points : "—"}</td>
                  <td className="col-input">
                    <RealResultInput fixtureId={f.id} realResult={real} compact />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
