import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { TEAMS_BY_ID } from "../data/teams";
import { VENUES_BY_ID } from "../data/venues";
import {
  FINAL_PLAN,
  KNOCKOUT_RESULTS,
  QUARTERFINALS,
  SEMIFINAL_PLAN,
} from "../data/knockoutStage";
import { advanceProbabilities } from "../utils/predictionModel";
import { formatDate, pct, prob } from "../utils/format";
import type { KnockoutMatch } from "../types";
import ProbabilityBar from "../components/ProbabilityBar";

const ROUND_LABEL: Record<string, string> = {
  R32: "Round of 32",
  R16: "Round of 16",
  QF: "Quarter-final",
  SF: "Semi-final",
  F: "Final",
};

function ResultRow({ match }: { match: KnockoutMatch }) {
  const home = TEAMS_BY_ID[match.homeTeamId];
  const away = TEAMS_BY_ID[match.awayTeamId];
  const r = match.result!;
  const homeWon = r.winnerTeamId === home.id;
  const note =
    r.decidedBy === "penalties"
      ? ` · ${TEAMS_BY_ID[r.winnerTeamId].name} win${r.penaltyScore ? ` ${r.penaltyScore}` : ""} on pens`
      : r.decidedBy === "extra-time"
        ? " · a.e.t."
        : "";
  return (
    <li className="ko-result-row">
      <span className={`ko-side ${homeWon ? "winner" : ""}`}>{home.flag} {home.name}</span>
      <span className="ko-score">{r.homeGoals} – {r.awayGoals}</span>
      <span className={`ko-side right ${!homeWon ? "winner" : ""}`}>{away.name} {away.flag}</span>
      <span className="ko-note">{formatDate(match.date)}{note}</span>
    </li>
  );
}

export default function Knockout() {
  const { predictions, simulation } = useApp();

  const aliveRanking = useMemo(() => {
    if (!simulation) return [];
    return QUARTERFINALS.flatMap((m) => [m.homeTeamId, m.awayTeamId])
      .map((id) => ({ team: TEAMS_BY_ID[id], probs: simulation.teams[id] }))
      .filter((e) => e.probs)
      .sort((a, b) => b.probs.champion - a.probs.champion);
  }, [simulation]);

  const r32 = KNOCKOUT_RESULTS.filter((m) => m.round === "R32");
  const r16 = KNOCKOUT_RESULTS.filter((m) => m.round === "R16");

  return (
    <div className="page">
      <h1 className="page-title">Knockout bracket</h1>
      <p className="page-subtitle">
        Real bracket through the Round of 16. Quarterfinal predictions use each
        match's actual venue, rest days, travel and accumulated extra-time load;
        tied games are resolved with penalty-shootout and big-game ratings.
      </p>

      <h2 className="date-heading">Quarterfinals · 9–11 July</h2>
      <div className="fixture-grid">
        {QUARTERFINALS.map((m) => {
          const home = TEAMS_BY_ID[m.homeTeamId];
          const away = TEAMS_BY_ID[m.awayTeamId];
          const p = predictions[m.id];
          const venue = VENUES_BY_ID[m.venueId];
          const adv = advanceProbabilities(p, home, away);
          return (
            <div className="card fixture-card" key={m.id}>
              <div className="fixture-meta">
                <span className="fixture-group">{ROUND_LABEL[m.round]}</span>
                <span>{formatDate(m.date)} · {m.timeLocal}</span>
              </div>
              <div className="fixture-venue">{venue.name}, {venue.city}</div>
              <div className="fixture-teams">
                <span className="fixture-team home">
                  <span className="team-name">{home.name}</span>
                  <span className="team-flag">{home.flag}</span>
                </span>
                <span className="fixture-score">
                  {p.predictedHomeGoals} – {p.predictedAwayGoals}
                  <small>predicted</small>
                </span>
                <span className="fixture-team away">
                  <span className="team-flag">{away.flag}</span>
                  <span className="team-name">{away.name}</span>
                </span>
              </div>
              <ProbabilityBar
                home={p.homeWinProbability}
                draw={p.drawProbability}
                away={p.awayWinProbability}
                homeLabel={home.id.toUpperCase()}
                awayLabel={away.id.toUpperCase()}
              />
              <div className="ko-advance">
                Advance (incl. extra time & pens):{" "}
                <strong>{home.name} {prob(adv.home)}</strong> ·{" "}
                <strong>{away.name} {prob(adv.away)}</strong>
              </div>
              <div className="fixture-actions">
                <Link className="btn btn-ghost" to={`/match/${m.id}`}>Match detail →</Link>
              </div>
            </div>
          );
        })}
      </div>

      <h2 className="date-heading">Road to the final</h2>
      <div className="detail-grid">
        <div className="card">
          <div className="card-title">Remaining bracket</div>
          <ul className="ko-plan">
            {SEMIFINAL_PLAN.map((sf, i) => (
              <li key={sf.id}>
                <strong>Semi-final {i + 1}</strong> — winner QF{i * 2 + 1} vs winner QF{i * 2 + 2}
                <span className="muted"> · {VENUES_BY_ID[sf.venueId].city}, {formatDate(sf.date)}</span>
              </li>
            ))}
            <li>
              <strong>Final</strong>
              <span className="muted"> · {VENUES_BY_ID[FINAL_PLAN.venueId].name}, {formatDate(FINAL_PLAN.date)}</span>
            </li>
          </ul>
          <p className="muted small">
            Semifinals and the final are simulated at neutral strength (both
            venues are climate-controlled or temperate in the evening).
          </p>
        </div>

        <div className="card">
          <div className="card-title">Title odds — teams still alive</div>
          <table className="standings-table">
            <thead>
              <tr>
                <th className="col-team">Team</th>
                <th title="Win the quarterfinal">Reach SF</th>
                <th>Reach Final</th>
                <th>Champion</th>
              </tr>
            </thead>
            <tbody>
              {aliveRanking.map(({ team, probs }) => (
                <tr key={team.id}>
                  <td className="col-team">{team.flag} {team.name}</td>
                  <td>{pct(probs.reachSF)}</td>
                  <td>{pct(probs.reachFinal)}</td>
                  <td className="col-qual">{pct(probs.champion, 1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {aliveRanking.length === 0 && <p className="muted">Run the simulation to see title odds.</p>}
        </div>
      </div>

      <h2 className="date-heading">Completed rounds</h2>
      <div className="detail-grid">
        <div className="card">
          <div className="card-title">Round of 16</div>
          <ul className="ko-results">{r16.map((m) => <ResultRow key={m.id} match={m} />)}</ul>
        </div>
        <div className="card">
          <div className="card-title">Round of 32</div>
          <ul className="ko-results">{r32.map((m) => <ResultRow key={m.id} match={m} />)}</ul>
        </div>
      </div>
      <p className="muted small">
        Knockout results are maintained in <code>src/data/knockoutStage.ts</code>.
        A few early-round venues/dates are estimated (marked in the file); they
        only affect rest/travel context marginally.
      </p>
    </div>
  );
}
