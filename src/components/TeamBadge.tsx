import type { Team } from "../types";

interface Props {
  team: Team;
  size?: "sm" | "md" | "lg";
  showName?: boolean;
}

export default function TeamBadge({ team, size = "md", showName = true }: Props) {
  return (
    <span className={`team-badge team-badge-${size}`} title={team.name}>
      <span className="team-flag">{team.flag}</span>
      {showName && <span className="team-name">{team.name}</span>}
    </span>
  );
}
