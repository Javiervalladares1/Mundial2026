import { useMemo, useState } from "react";
import { useApp } from "../context/AppContext";
import { FIXTURES } from "../data/fixtures";
import { TEAMS } from "../data/teams";
import { VENUES } from "../data/venues";
import { GROUP_IDS } from "../data/groups";
import { formatDate } from "../utils/format";
import FixtureCard from "../components/FixtureCard";

export default function Calendar() {
  const { predictions, realResults } = useApp();
  const [group, setGroup] = useState("all");
  const [date, setDate] = useState("all");
  const [team, setTeam] = useState("all");
  const [venue, setVenue] = useState("all");

  const dates = useMemo(
    () => [...new Set(FIXTURES.map((f) => f.date))].sort(),
    [],
  );

  const filtered = useMemo(() => {
    return FIXTURES.filter((f) => {
      if (group !== "all" && f.group !== group) return false;
      if (date !== "all" && f.date !== date) return false;
      if (team !== "all" && f.homeTeamId !== team && f.awayTeamId !== team) return false;
      if (venue !== "all" && f.venueId !== venue) return false;
      return true;
    }).sort((a, b) =>
      a.date === b.date ? a.timeLocal.localeCompare(b.timeLocal) : a.date.localeCompare(b.date),
    );
  }, [group, date, team, venue]);

  const byDate = useMemo(() => {
    const map = new Map<string, typeof filtered>();
    for (const f of filtered) {
      const list = map.get(f.date) ?? [];
      list.push(f);
      map.set(f.date, list);
    }
    return [...map.entries()];
  }, [filtered]);

  const sortedTeams = useMemo(
    () => [...TEAMS].sort((a, b) => a.name.localeCompare(b.name)),
    [],
  );

  return (
    <div className="page">
      <h1 className="page-title">Group-stage calendar</h1>
      <div className="toolbar filters">
        <select value={group} onChange={(e) => setGroup(e.target.value)} aria-label="Filter by group">
          <option value="all">All groups</option>
          {GROUP_IDS.map((g) => (
            <option key={g} value={g}>Group {g}</option>
          ))}
        </select>
        <select value={date} onChange={(e) => setDate(e.target.value)} aria-label="Filter by date">
          <option value="all">All dates</option>
          {dates.map((d) => (
            <option key={d} value={d}>{formatDate(d)}</option>
          ))}
        </select>
        <select value={team} onChange={(e) => setTeam(e.target.value)} aria-label="Filter by team">
          <option value="all">All teams</option>
          {sortedTeams.map((t) => (
            <option key={t.id} value={t.id}>{t.name}</option>
          ))}
        </select>
        <select value={venue} onChange={(e) => setVenue(e.target.value)} aria-label="Filter by venue">
          <option value="all">All venues</option>
          {VENUES.map((v) => (
            <option key={v.id} value={v.id}>{v.name} ({v.city})</option>
          ))}
        </select>
        <span className="muted">{filtered.length} matches</span>
      </div>

      {byDate.map(([day, fixtures]) => (
        <section key={day}>
          <h2 className="date-heading">{formatDate(day)}</h2>
          <div className="fixture-grid">
            {fixtures.map((f) => (
              <FixtureCard
                key={f.id}
                fixture={f}
                prediction={predictions[f.id]}
                realResult={realResults[f.id]}
              />
            ))}
          </div>
        </section>
      ))}
      {filtered.length === 0 && <p className="muted">No matches found for those filters.</p>}
    </div>
  );
}
