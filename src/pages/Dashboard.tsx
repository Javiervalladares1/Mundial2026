import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { FIXTURES } from "../data/fixtures";
import { QUARTERFINALS } from "../data/knockoutStage";
import { TEAMS, TEAMS_BY_ID } from "../data/teams";
import { aggregateComparisons, comparePrediction } from "../utils/comparison";
import { pct } from "../utils/format";
import StatCard from "../components/StatCard";

export default function Dashboard() {
  const { predictions, realResults, simulation } = useApp();

  const championRanking = useMemo(() => {
    if (!simulation) return [];
    return TEAMS
      .map((t) => ({ team: t, probs: simulation.teams[t.id] }))
      .filter((e) => e.probs)
      .sort((a, b) => b.probs.champion - a.probs.champion);
  }, [simulation]);

  const favorite = championRanking[0];
  const bestQualifier = useMemo(() => {
    if (!simulation) return null;
    return [...championRanking].sort((a, b) => b.probs.qualifyR32 - a.probs.qualifyR32)[0];
  }, [simulation, championRanking]);

  // Highlights look ahead: unplayed group fixtures plus upcoming knockout
  // matches; falls back to everything if nothing is pending.
  const upcoming = useMemo(() => {
    const open: { id: string }[] = [
      ...FIXTURES.filter((f) => !realResults[f.id]),
      ...QUARTERFINALS.filter((m) => !m.result),
    ];
    return open.length > 0 ? open : [...FIXTURES];
  }, [realResults]);

  const mostBalanced = useMemo(() => {
    let best = null as null | { fixtureId: string; spread: number };
    for (const f of upcoming) {
      const p = predictions[f.id];
      const spread = Math.max(p.homeWinProbability, p.drawProbability, p.awayWinProbability);
      if (!best || spread < best.spread) best = { fixtureId: f.id, spread };
    }
    return best;
  }, [predictions, upcoming]);

  const highestXg = useMemo(() => {
    let best = null as null | { fixtureId: string; xg: number };
    for (const f of upcoming) {
      const p = predictions[f.id];
      const xg = p.expectedGoalsHome + p.expectedGoalsAway;
      if (!best || xg > best.xg) best = { fixtureId: f.id, xg };
    }
    return best;
  }, [predictions, upcoming]);

  const summary = useMemo(() => {
    const comparisons = Object.values(realResults).map((r) =>
      comparePrediction(predictions[r.fixtureId], r),
    );
    return aggregateComparisons(comparisons);
  }, [realResults, predictions]);

  const fixtureLabel = (fixtureId: string) => {
    const f =
      FIXTURES.find((x) => x.id === fixtureId) ??
      QUARTERFINALS.find((x) => x.id === fixtureId)!;
    const home = TEAMS_BY_ID[f.homeTeamId];
    const away = TEAMS_BY_ID[f.awayTeamId];
    return `${home.flag} ${home.name} vs ${away.name} ${away.flag}`;
  };

  return (
    <div className="page">
      <h1 className="page-title">World Cup 2026 Simulator</h1>
      <p className="page-subtitle">
        48 teams · 12 groups · 104 matches across Mexico, the United States and Canada.
        Estimated probabilities from{" "}
        {simulation
          ? `${new Intl.NumberFormat("en-US").format(simulation.simulations)} Monte Carlo tournament simulations`
          : "Monte Carlo tournament simulations"}.
      </p>

      <div className="stat-grid">
        <StatCard
          label="Tournament favorite"
          accent="green"
          value={favorite ? `${favorite.team.flag} ${favorite.team.name}` : "Simulating…"}
          sub={favorite ? `${pct(favorite.probs.champion, 1)} estimated title probability` : undefined}
        />
        <StatCard
          label="Highest qualification probability"
          accent="blue"
          value={bestQualifier ? `${bestQualifier.team.flag} ${bestQualifier.team.name}` : "Simulating…"}
          sub={bestQualifier ? `${pct(bestQualifier.probs.qualifyR32, 1)} to reach the Round of 32` : undefined}
        />
        <StatCard
          label="Most balanced match"
          accent="yellow"
          value={mostBalanced ? <Link to={`/match/${mostBalanced.fixtureId}`}>{fixtureLabel(mostBalanced.fixtureId)}</Link> : "—"}
          sub={mostBalanced ? `Top outcome only ${pct(mostBalanced.spread * 100)} likely` : undefined}
        />
        <StatCard
          label="Highest expected goals"
          accent="red"
          value={highestXg ? <Link to={`/match/${highestXg.fixtureId}`}>{fixtureLabel(highestXg.fixtureId)}</Link> : "—"}
          sub={highestXg ? `${highestXg.xg.toFixed(2)} combined xG` : undefined}
        />
        <StatCard
          label="Prediction score"
          accent="neutral"
          value={summary.total > 0 ? `${summary.totalPoints} / ${summary.maxPoints} pts` : "No real results yet"}
          sub={
            summary.total > 0
              ? `${summary.exactScores} exact · ${pct(summary.accuracyPct)} outcome accuracy over ${summary.total} matches`
              : <Link to="/results">Enter real results →</Link>
          }
        />
      </div>

      <div className="card">
        <div className="card-title">Title contenders (estimated)</div>
        {championRanking.length === 0 ? (
          <p className="muted">Running the first tournament simulation…</p>
        ) : (
          <div className="champion-list">
            {championRanking.slice(0, 10).map(({ team, probs }) => (
              <div key={team.id} className="champion-row">
                <span className="champion-team">{team.flag} {team.name}</span>
                <div className="champion-bar-track">
                  <div
                    className="champion-bar"
                    style={{ width: `${Math.min(100, probs.champion * 3.2)}%` }}
                  />
                </div>
                <span className="champion-pct">{pct(probs.champion, 1)}</span>
              </div>
            ))}
          </div>
        )}
        <p className="muted small">
          Champion probabilities come from full-tournament simulations (group stage +
          provisional knockout bracket) and shift as you enter real results or adjust
          model weights.
        </p>
      </div>
    </div>
  );
}
