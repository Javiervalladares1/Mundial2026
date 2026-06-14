import { prob } from "../utils/format";

interface Props {
  home: number;
  draw: number;
  away: number;
  homeLabel: string;
  awayLabel: string;
}

/** Stacked 1X2 probability bar (values are 0-1). */
export default function ProbabilityBar({ home, draw, away, homeLabel, awayLabel }: Props) {
  return (
    <div className="prob-bar-wrap">
      <div className="prob-bar">
        <div className="prob-seg prob-home" style={{ width: `${home * 100}%` }} />
        <div className="prob-seg prob-draw" style={{ width: `${draw * 100}%` }} />
        <div className="prob-seg prob-away" style={{ width: `${away * 100}%` }} />
      </div>
      <div className="prob-labels">
        <span className="prob-label-home">{homeLabel} {prob(home)}</span>
        <span className="prob-label-draw">Draw {prob(draw)}</span>
        <span className="prob-label-away">{awayLabel} {prob(away)}</span>
      </div>
    </div>
  );
}
