import type { Team } from "../types";
import { getHeadToHead } from "../data/headToHead";
import { worldCupPedigreeScore } from "../utils/predictionModel";

interface Props {
  home: Team;
  away: Team;
}

function HistoryColumn({ team }: { team: Team }) {
  const wc = team.worldCup;
  return (
    <div className="wc-history-col">
      <div className="wc-history-head">
        <span className="hero-flag-sm">{team.flag}</span>
        <strong>{team.name}</strong>
        <small>{team.confederation}</small>
      </div>
      <dl className="wc-history-facts">
        <div><dt>Appearances</dt><dd>{wc.appearances === 0 ? "Debut in 2026" : wc.appearances}</dd></div>
        <div><dt>Titles</dt><dd>{wc.titles > 0 ? `${wc.titles} 🏆` : "—"}</dd></div>
        <div><dt>Best finish</dt><dd>{wc.bestFinishLabel}</dd></div>
        <div><dt>Last finals</dt><dd>{wc.lastAppearance ?? "—"}</dd></div>
        <div><dt>Pedigree score</dt><dd>{Math.round(worldCupPedigreeScore(team))}/100</dd></div>
      </dl>
      <p className="wc-history-summary">{wc.summary}</p>
    </div>
  );
}

export default function WorldCupHistoryCompare({ home, away }: Props) {
  const h2h = getHeadToHead(home.id, away.id);

  return (
    <div className="wc-history">
      <div className="wc-history-cols">
        <HistoryColumn team={home} />
        <HistoryColumn team={away} />
      </div>

      <div className="wc-h2h">
        <div className="wc-h2h-title">Head-to-head at the World Cup</div>
        {h2h.meetings.length === 0 ? (
          <p className="muted small">
            No recorded World Cup meetings between {home.name} and {away.name}.
          </p>
        ) : (
          <>
            <div className="wc-h2h-summary">
              <span className="wc-h2h-side">{home.name}</span>
              <span className="wc-h2h-record">
                {h2h.homeWins} – {h2h.draws} – {h2h.awayWins}
                <small>W · D · L</small>
              </span>
              <span className="wc-h2h-side right">{away.name}</span>
            </div>
            <ul className="wc-h2h-list">
              {h2h.meetings.map((m, i) => {
                const homeIsA = m.teamAId === home.id;
                const hg = homeIsA ? m.goalsA : m.goalsB;
                const ag = homeIsA ? m.goalsB : m.goalsA;
                return (
                  <li key={i}>
                    <span className="wc-h2h-year">{m.year}</span>
                    <span className="wc-h2h-stage">{m.stage}</span>
                    <span className="wc-h2h-score">
                      {home.flag} {hg} – {ag} {away.flag}
                    </span>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
