import { useMemo, useState } from "react";
import { useApp } from "../context/AppContext";
import { FIXTURES } from "../data/fixtures";
import { TEAMS, TEAMS_BY_ID } from "../data/teams";
import { GROUP_IDS } from "../data/groups";
import { computeTournamentStandings } from "../utils/standings";
import type { ScoreMap } from "../types";
import { pct } from "../utils/format";
import GroupTable from "../components/GroupTable";
import TeamBadge from "../components/TeamBadge";

type Mode = "projected" | "real";

export default function Groups() {
  const { predictions, realResults, simulation } = useApp();
  const [mode, setMode] = useState<Mode>("projected");

  const standings = useMemo(() => {
    const scores: ScoreMap = {};
    for (const f of FIXTURES) {
      const real = realResults[f.id];
      if (real) {
        scores[f.id] = { home: real.realHomeGoals, away: real.realAwayGoals };
      } else if (mode === "projected") {
        const p = predictions[f.id];
        scores[f.id] = { home: p.predictedHomeGoals, away: p.predictedAwayGoals };
      }
    }
    return computeTournamentStandings(TEAMS, FIXTURES, scores, TEAMS_BY_ID);
  }, [mode, predictions, realResults]);

  const realCount = Object.keys(realResults).length;

  return (
    <div className="page">
      <h1 className="page-title">Groups</h1>
      <div className="toolbar">
        <div className="toggle-group">
          <button
            className={mode === "projected" ? "toggle active" : "toggle"}
            onClick={() => setMode("projected")}
          >
            Projected standings
          </button>
          <button
            className={mode === "real" ? "toggle active" : "toggle"}
            onClick={() => setMode("real")}
          >
            Real standings ({realCount} results)
          </button>
        </div>
        <div className="legend">
          <span className="legend-item legend-green">Qualified (top 2)</span>
          <span className="legend-item legend-yellow">Best third</span>
          <span className="legend-item legend-red">Eliminated</span>
        </div>
      </div>
      {mode === "projected" ? (
        <p className="muted">
          Projection: real results where entered, model predictions for everything else.
        </p>
      ) : (
        <p className="muted">
          Only manually entered real results are counted. Positions are provisional
          until all group matches are played.
        </p>
      )}

      <div className="group-grid">
        {GROUP_IDS.map((g) => (
          <GroupTable
            key={g}
            group={g}
            standings={standings.byGroup[g]}
            probabilities={simulation?.teams}
          />
        ))}
      </div>

      <div className="card">
        <div className="card-title">Best third-placed teams ranking (top 8 qualify)</div>
        <table className="standings-table thirds-table">
          <thead>
            <tr>
              <th>#</th>
              <th className="col-team">Team</th>
              <th>Grp</th>
              <th>Pts</th>
              <th>GD</th>
              <th>GF</th>
              <th title="Estimated probability of qualifying as a best third">3rd Qual%</th>
            </tr>
          </thead>
          <tbody>
            {standings.thirdPlaceRanking.map((row, i) => {
              const team = TEAMS_BY_ID[row.teamId];
              return (
                <tr key={row.teamId} className={i < 8 ? "row-third" : "row-eliminated"}>
                  <td>{i + 1}</td>
                  <td className="col-team"><TeamBadge team={team} size="sm" /></td>
                  <td>{team.group}</td>
                  <td className="col-points">{row.points}</td>
                  <td>{row.goalDifference > 0 ? `+${row.goalDifference}` : row.goalDifference}</td>
                  <td>{row.goalsFor}</td>
                  <td className="col-qual">
                    {simulation ? pct(simulation.teams[row.teamId]?.bestThird ?? 0) : "…"}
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
