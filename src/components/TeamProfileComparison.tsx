import type { Team } from "../types";
import { worldCupPedigreeScore } from "../utils/predictionModel";

interface Props {
  home: Team;
  away: Team;
}

type Row = { label: string; get: (t: Team) => number; suffix?: string };

/** Side-by-side comparison of the per-team numeric model inputs. */
const ROWS: Row[] = [
  { label: "Attack", get: (t) => t.attackScore },
  { label: "Defense", get: (t) => t.defenseScore },
  { label: "Goalkeeper", get: (t) => t.goalkeeperRating },
  { label: "Set pieces", get: (t) => t.setPieceRating },
  { label: "Player quality", get: (t) => t.playerQualityScore },
  { label: "Recent form", get: (t) => t.recentFormScore },
  { label: "Chemistry", get: (t) => t.chemistryScore },
  { label: "Experience", get: (t) => t.experienceScore },
  { label: "Coach", get: (t) => t.coachRating },
  { label: "Squad depth", get: (t) => t.squadDepth },
  { label: "Big-game temperament", get: (t) => t.bigGameExperience },
  { label: "World Cup pedigree", get: (t) => Math.round(worldCupPedigreeScore(t)) },
  { label: "Climate adaptation", get: (t) => t.climateAdaptation },
  { label: "Altitude adaptation", get: (t) => t.altitudeAdaptation },
  { label: "Average age", get: (t) => t.averageAge, suffix: "y" },
];

export default function TeamProfileComparison({ home, away }: Props) {
  return (
    <div className="profile-compare">
      <div className="profile-head">
        <span className="profile-side left">{home.flag} {home.name}</span>
        <span className="profile-metric-label" />
        <span className="profile-side right">{away.name} {away.flag}</span>
      </div>
      {ROWS.map((row) => {
        const h = row.get(home);
        const a = row.get(away);
        // For age, neither side is "better"; for the rest, higher is better.
        const isAge = row.label === "Average age";
        const max = Math.max(h, a, 1);
        const homeBetter = !isAge && h > a;
        const awayBetter = !isAge && a > h;
        return (
          <div className="profile-row" key={row.label}>
            <div className="profile-bar-cell left">
              <span className={`profile-num ${homeBetter ? "better" : ""}`}>
                {h}{row.suffix ?? ""}
              </span>
              <div className="profile-track">
                <div
                  className={`profile-bar home ${homeBetter ? "better" : ""}`}
                  style={{ width: `${(h / max) * 100}%` }}
                />
              </div>
            </div>
            <div className="profile-metric">{row.label}</div>
            <div className="profile-bar-cell right">
              <div className="profile-track">
                <div
                  className={`profile-bar away ${awayBetter ? "better" : ""}`}
                  style={{ width: `${(a / max) * 100}%` }}
                />
              </div>
              <span className={`profile-num ${awayBetter ? "better" : ""}`}>
                {a}{row.suffix ?? ""}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
