import { useState } from "react";
import { SIMULATION_COUNT_OPTIONS, useApp } from "../context/AppContext";
import { TEAMS } from "../data/teams";
import { normalizeStrengthWeights } from "../utils/predictionModel";
import type { ModelWeights } from "../types";
import WeightSlider from "../components/WeightSlider";

const numberFmt = new Intl.NumberFormat("en-US");

const STRENGTH_SLIDERS: { key: keyof ModelWeights; label: string }[] = [
  { key: "fifaRanking", label: "FIFA ranking" },
  { key: "eloRating", label: "Elo rating" },
  { key: "marketValue", label: "Squad market value" },
  { key: "recentForm", label: "Recent form" },
  { key: "playerQuality", label: "Key player quality" },
  { key: "chemistry", label: "Team chemistry" },
  { key: "experience", label: "International experience" },
  { key: "coach", label: "Coach / tactics" },
  { key: "pedigree", label: "World Cup pedigree" },
];

const CONTEXT_SLIDERS: { key: keyof ModelWeights; label: string; hint: string }[] = [
  { key: "homeAdvantage", label: "Home advantage", hint: "Host-nation boost" },
  { key: "goalkeeper", label: "Goalkeeper", hint: "Keeper suppresses opponent xG" },
  { key: "setPiece", label: "Set pieces", hint: "Corners & free-kick threat" },
  { key: "weather", label: "Weather / heat", hint: "Feels-like temperature penalty" },
  { key: "altitude", label: "Altitude", hint: "0 = ignore altitude, 1 = full penalty" },
  { key: "rest", label: "Rest days", hint: "Short-recovery penalty" },
  { key: "travel", label: "Travel distance", hint: "Per-leg + tournament fatigue" },
  { key: "squadDepth", label: "Squad depth", hint: "Buffers rest & travel fatigue" },
  { key: "age", label: "Squad age curve", hint: "Penalty far from peak age (~27)" },
];

export default function Settings() {
  const {
    weights, setWeights, resetWeights, runSimulation, cancelSimulation,
    simulationProgress, simulationCount, setSimulationCount,
    overrides, setTeamOverride,
  } = useApp();
  const [selectedTeam, setSelectedTeam] = useState(TEAMS[0].id);
  const isRunning = simulationProgress !== null;

  const normalized = normalizeStrengthWeights(weights);
  const update = (key: keyof ModelWeights) => (value: number) =>
    setWeights({ ...weights, [key]: value });

  const team = TEAMS.find((t) => t.id === selectedTeam)!;
  const override = overrides[selectedTeam] ?? { injuryImpact: 0, injuryNotes: "" };

  return (
    <div className="page">
      <h1 className="page-title">Model settings</h1>
      <p className="page-subtitle">
        Predictions recalculate instantly when you move a slider. Tournament
        probabilities (qualification & champion) need a new Monte Carlo run —
        use “Recalculate everything”.
      </p>

      <div className="detail-grid">
        <div className="card">
          <div className="card-title">Team strength weights</div>
          <p className="muted small">
            Normalized internally to sum to 100% — only relative size matters.
          </p>
          {STRENGTH_SLIDERS.map(({ key, label }) => (
            <WeightSlider
              key={key}
              label={label}
              value={weights[key]}
              onChange={update(key)}
              display={`${weights[key].toFixed(2)} (${(
                (normalized as unknown as Record<string, number>)[key] * 100
              ).toFixed(0)}%)`}
            />
          ))}
        </div>

        <div className="card">
          <div className="card-title">Match context adjustments</div>
          <p className="muted small">
            How strongly venue and schedule conditions shift expected goals.
          </p>
          {CONTEXT_SLIDERS.map(({ key, label, hint }) => (
            <WeightSlider
              key={key}
              label={label}
              hint={hint}
              value={weights[key]}
              min={0}
              max={1}
              step={0.05}
              onChange={update(key)}
            />
          ))}
          <label className="sim-count-field">
            <span>Simulation depth</span>
            <select
              value={simulationCount}
              onChange={(e) => setSimulationCount(Number(e.target.value))}
              disabled={isRunning}
            >
              {SIMULATION_COUNT_OPTIONS.map((n) => (
                <option key={n} value={n}>
                  {numberFmt.format(n)} simulations
                </option>
              ))}
            </select>
            <small className="muted">
              More simulations = smoother probabilities, longer runtime. Runs off
              the main thread, so the app stays responsive.
            </small>
          </label>
          <div className="settings-actions">
            <button
              className="btn btn-primary"
              onClick={runSimulation}
              disabled={isRunning}
            >
              {isRunning
                ? `Recalculating… ${simulationProgress}%`
                : `Recalculate everything (${numberFmt.format(simulationCount)} sims)`}
            </button>
            {isRunning && (
              <button className="btn btn-ghost" onClick={cancelSimulation}>
                Cancel
              </button>
            )}
            <button className="btn btn-ghost" onClick={resetWeights} disabled={isRunning}>
              Restore default weights
            </button>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">Team adjustments — injuries & absences (editable)</div>
        <div className="team-adjust">
          <select value={selectedTeam} onChange={(e) => setSelectedTeam(e.target.value)}>
            {[...TEAMS].sort((a, b) => a.name.localeCompare(b.name)).map((t) => (
              <option key={t.id} value={t.id}>{t.flag} {t.name}</option>
            ))}
          </select>
          <div className="team-adjust-info">
            <p><strong>Key players:</strong> {team.keyPlayers.join(", ")}</p>
            {team.injuries.length > 0 && (
              <p className="injury-note">
                <strong>Reported out / doubtful:</strong> {team.injuries.join(", ")}
                {" "}<em>(baseline impact {team.baseInjuryImpact}/10)</em>
              </p>
            )}
            <label className="team-adjust-field">
              Injury / absence impact (0 = full squad, 10 = severely weakened).
              Blank uses the data baseline ({team.baseInjuryImpact}).
              <input
                type="number"
                min={0}
                max={10}
                value={override.injuryImpact}
                onChange={(e) =>
                  setTeamOverride(selectedTeam, {
                    ...override,
                    injuryImpact: Math.max(0, Math.min(10, Number(e.target.value))),
                  })
                }
              />
            </label>
            <label className="team-adjust-field">
              Notes (who is injured / absent)
              <textarea
                rows={2}
                value={override.injuryNotes}
                placeholder="e.g. Star striker doubtful with hamstring issue"
                onChange={(e) =>
                  setTeamOverride(selectedTeam, { ...override, injuryNotes: e.target.value })
                }
              />
            </label>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">Data confidence</div>
        <ul className="muted">
          <li><strong>Real:</strong> groups, fixtures, venues, stadium locations and altitudes; World Cup history (titles, best finishes, appearances through 2022) and confederations; recorded head-to-head World Cup meetings.</li>
          <li><strong>Estimated:</strong> team ratings, Elo, market values, goalkeeper / set-piece / squad-depth / coach / big-game ratings, and June weather profiles — no live API connected; update them in <code>src/data/</code>.</li>
          <li><strong>Editable:</strong> model weights, injury impacts and real results (saved in your browser's localStorage). Head-to-head data is intentionally conservative — add confirmed meetings in <code>src/data/headToHead.ts</code>.</li>
        </ul>
      </div>
    </div>
  );
}
