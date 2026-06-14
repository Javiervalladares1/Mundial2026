import type { GroupId, Standing, TeamTournamentProbabilities } from "../types";
import { TEAMS_BY_ID } from "../data/teams";
import { pct } from "../utils/format";
import TeamBadge from "./TeamBadge";

interface Props {
  group: GroupId;
  standings: Standing[];
  probabilities?: Record<string, TeamTournamentProbabilities>;
}

const STATUS_CLASS: Record<Standing["qualificationStatus"], string> = {
  winner: "row-qualified",
  "runner-up": "row-qualified",
  "best-third": "row-third",
  eliminated: "row-eliminated",
  pending: "",
};

const STATUS_LABEL: Record<Standing["qualificationStatus"], string> = {
  winner: "1st",
  "runner-up": "2nd",
  "best-third": "Best 3rd",
  eliminated: "Out",
  pending: "—",
};

export default function GroupTable({ group, standings, probabilities }: Props) {
  return (
    <div className="card group-card">
      <div className="card-title">Group {group}</div>
      <table className="standings-table">
        <thead>
          <tr>
            <th>#</th>
            <th className="col-team">Team</th>
            <th>P</th>
            <th>W</th>
            <th>D</th>
            <th>L</th>
            <th>GF</th>
            <th>GA</th>
            <th>GD</th>
            <th>Pts</th>
            <th title="Estimated probability of reaching the Round of 32">Qual%</th>
          </tr>
        </thead>
        <tbody>
          {standings.map((row) => {
            const team = TEAMS_BY_ID[row.teamId];
            const qual = probabilities?.[row.teamId]?.qualifyR32;
            return (
              <tr key={row.teamId} className={STATUS_CLASS[row.qualificationStatus]}>
                <td>{row.position}</td>
                <td className="col-team">
                  <TeamBadge team={team} size="sm" />
                  <span className="status-tag">{STATUS_LABEL[row.qualificationStatus]}</span>
                </td>
                <td>{row.played}</td>
                <td>{row.won}</td>
                <td>{row.drawn}</td>
                <td>{row.lost}</td>
                <td>{row.goalsFor}</td>
                <td>{row.goalsAgainst}</td>
                <td>{row.goalDifference > 0 ? `+${row.goalDifference}` : row.goalDifference}</td>
                <td className="col-points">{row.points}</td>
                <td className="col-qual">{qual !== undefined ? pct(qual) : "…"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
