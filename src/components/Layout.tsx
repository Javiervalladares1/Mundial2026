import { NavLink, Outlet } from "react-router-dom";
import { useApp } from "../context/AppContext";

const LINKS = [
  { to: "/", label: "Dashboard" },
  { to: "/groups", label: "Groups" },
  { to: "/calendar", label: "Calendar" },
  { to: "/knockout", label: "Bracket" },
  { to: "/results", label: "Results" },
  { to: "/settings", label: "Settings" },
];

const numberFmt = new Intl.NumberFormat("en-US");

export default function Layout() {
  const { simulationProgress, simulationStale, runSimulation, simulationCount } = useApp();

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-inner">
          <NavLink to="/" className="brand">
            <span className="brand-icon">⚽</span>
            <span>
              <strong>World Cup 2026</strong>
              <small>Simulator</small>
            </span>
          </NavLink>
          <nav className="main-nav">
            {LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === "/"}
                className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          <div className="sim-status">
            {simulationProgress !== null ? (
              <span className="chip chip-running">
                Simulating {numberFmt.format(simulationCount)}… {simulationProgress}%
              </span>
            ) : simulationStale ? (
              <button className="chip chip-stale" onClick={runSimulation}>
                ↻ Recalculate probabilities
              </button>
            ) : (
              <span className="chip chip-fresh">Simulation up to date</span>
            )}
          </div>
        </div>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
      <footer className="app-footer">
        All probabilities are estimates produced by a simulation model with
        manually curated base data — never certainties.
      </footer>
    </div>
  );
}
