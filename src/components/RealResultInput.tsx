import { useState } from "react";
import type { RealResult } from "../types";
import { useApp } from "../context/AppContext";

interface Props {
  fixtureId: string;
  realResult?: RealResult;
  compact?: boolean;
}

/** Inputs to enter or clear the real score of a match. */
export default function RealResultInput({ fixtureId, realResult, compact }: Props) {
  const { setRealResult, clearRealResult } = useApp();
  const [home, setHome] = useState<string>(realResult?.realHomeGoals.toString() ?? "");
  const [away, setAway] = useState<string>(realResult?.realAwayGoals.toString() ?? "");

  const canSave = home !== "" && away !== "" &&
    Number(home) >= 0 && Number(away) >= 0 &&
    Number.isInteger(Number(home)) && Number.isInteger(Number(away));

  return (
    <div className={compact ? "real-input compact" : "real-input"}>
      <span className="real-input-label">Real result</span>
      <input
        type="number"
        min={0}
        max={20}
        value={home}
        placeholder="H"
        onChange={(e) => setHome(e.target.value)}
        aria-label="Real home goals"
      />
      <span className="real-input-sep">–</span>
      <input
        type="number"
        min={0}
        max={20}
        value={away}
        placeholder="A"
        onChange={(e) => setAway(e.target.value)}
        aria-label="Real away goals"
      />
      <button
        className="btn btn-primary btn-sm"
        disabled={!canSave}
        onClick={() => setRealResult(fixtureId, Number(home), Number(away))}
      >
        Save
      </button>
      {realResult && (
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => {
            clearRealResult(fixtureId);
            setHome("");
            setAway("");
          }}
        >
          Clear
        </button>
      )}
    </div>
  );
}
