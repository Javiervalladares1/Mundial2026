import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { FIXTURES_BY_ID } from "../data/fixtures";
import { TEAMS_BY_ID } from "../data/teams";
import { VENUES_BY_ID } from "../data/venues";
import { KNOCKOUT_MATCHES_BY_ID } from "../data/knockoutStage";
import { samplePoisson, simulateMatchMany } from "../utils/monteCarlo";
import { formatDate, pct, prob } from "../utils/format";
import ProbabilityBar from "../components/ProbabilityBar";
import ScoreMatrix from "../components/ScoreMatrix";
import PredictionExplanation from "../components/PredictionExplanation";
import TeamProfileComparison from "../components/TeamProfileComparison";
import WorldCupHistoryCompare from "../components/WorldCupHistoryCompare";
import RealResultInput from "../components/RealResultInput";

const ROUND_LABEL: Record<string, string> = {
  R32: "Round of 32",
  R16: "Round of 16",
  QF: "Quarter-final",
  SF: "Semi-final",
  F: "Final",
};

export default function MatchDetail() {
  const { fixtureId } = useParams<{ fixtureId: string }>();
  const { predictions, realResults } = useApp();
  const [singleSim, setSingleSim] = useState<{ home: number; away: number } | null>(null);
  const [manySim, setManySim] = useState<ReturnType<typeof simulateMatchMany> | null>(null);

  const groupFixture = fixtureId ? FIXTURES_BY_ID[fixtureId] : undefined;
  const knockoutMatch = fixtureId ? KNOCKOUT_MATCHES_BY_ID[fixtureId] : undefined;
  const fixture = groupFixture ?? knockoutMatch;
  if (!fixture) {
    return (
      <div className="page">
        <p>Match not found.</p>
        <Link className="btn btn-ghost" to="/calendar">← Back to calendar</Link>
      </div>
    );
  }

  const prediction = predictions[fixture.id];
  const home = TEAMS_BY_ID[fixture.homeTeamId];
  const away = TEAMS_BY_ID[fixture.awayTeamId];
  const venue = VENUES_BY_ID[fixture.venueId];
  // Group fixtures use user-entered results; knockout results come from data.
  const real = groupFixture
    ? realResults[fixture.id]
    : knockoutMatch?.result
      ? {
          fixtureId: fixture.id,
          realHomeGoals: knockoutMatch.result.homeGoals,
          realAwayGoals: knockoutMatch.result.awayGoals,
          resultEnteredDate: "",
        }
      : undefined;
  const headerLabel = groupFixture
    ? `Group ${groupFixture.group} · Match ${groupFixture.matchNumber}`
    : ROUND_LABEL[knockoutMatch!.round];
  const backTo = groupFixture ? "/calendar" : "/knockout";
  const backLabel = groupFixture ? "← Back to calendar" : "← Back to bracket";

  const runOnce = () =>
    setSingleSim({
      home: samplePoisson(prediction.expectedGoalsHome),
      away: samplePoisson(prediction.expectedGoalsAway),
    });

  const runMany = () =>
    setManySim(
      simulateMatchMany(prediction.expectedGoalsHome, prediction.expectedGoalsAway, 10_000),
    );

  return (
    <div className="page">
      <Link className="btn btn-ghost" to={backTo}>{backLabel}</Link>

      <div className="card match-hero">
        <div className="fixture-meta">
          <span>{headerLabel}</span>
          <span>{formatDate(fixture.date)} · {fixture.timeLocal} local</span>
        </div>
        <div className="match-hero-teams">
          <div className="match-hero-team">
            <span className="hero-flag">{home.flag}</span>
            <strong>{home.name}</strong>
            <small>FIFA #{home.fifaRanking} · Elo {home.eloRating}</small>
          </div>
          <div className="match-hero-score">
            <span className="hero-score">
              {prediction.predictedHomeGoals} – {prediction.predictedAwayGoals}
            </span>
            <small>most likely score ({prob(prediction.topScorelines[0].probability, 1)})</small>
            {real && (
              <span className="fixture-real">
                Real: <strong>{real.realHomeGoals} – {real.realAwayGoals}</strong>
                {knockoutMatch?.result?.decidedBy === "penalties" &&
                  ` (${TEAMS_BY_ID[knockoutMatch.result.winnerTeamId].name} on pens)`}
                {knockoutMatch?.result?.decidedBy === "extra-time" && " (a.e.t.)"}
              </span>
            )}
          </div>
          <div className="match-hero-team">
            <span className="hero-flag">{away.flag}</span>
            <strong>{away.name}</strong>
            <small>FIFA #{away.fifaRanking} · Elo {away.eloRating}</small>
          </div>
        </div>
        <ProbabilityBar
          home={prediction.homeWinProbability}
          draw={prediction.drawProbability}
          away={prediction.awayWinProbability}
          homeLabel={home.name}
          awayLabel={away.name}
        />
      </div>

      <div className="detail-grid">
        <div className="card">
          <div className="card-title">Expected goals (xG)</div>
          <div className="xg-row">
            <span>{home.name}</span>
            <strong>{prediction.expectedGoalsHome.toFixed(2)}</strong>
          </div>
          <div className="xg-row">
            <span>{away.name}</span>
            <strong>{prediction.expectedGoalsAway.toFixed(2)}</strong>
          </div>
          <div className="card-title" style={{ marginTop: "1rem" }}>Alternative scorelines</div>
          <ul className="scoreline-list">
            {prediction.topScorelines.map((s, i) => (
              <li key={`${s.homeGoals}-${s.awayGoals}`}>
                <strong>{s.homeGoals} – {s.awayGoals}</strong>
                <span>{prob(s.probability, 1)}</span>
                {i === 0 && <em>most likely</em>}
              </li>
            ))}
          </ul>
        </div>

        <div className="card">
          <div className="card-title">Venue & conditions</div>
          <dl className="venue-facts">
            <div><dt>Stadium</dt><dd>{venue.name}</dd></div>
            <div><dt>City</dt><dd>{venue.city}, {venue.country}</dd></div>
            <div><dt>Altitude</dt><dd>~{venue.altitudeMeters} m</dd></div>
            <div>
              <dt>June temperature</dt>
              <dd>~{venue.climateProfile.avgTempC}°C <em>(estimated)</em></dd>
            </div>
            <div>
              <dt>Humidity</dt>
              <dd>~{venue.climateProfile.avgHumidityPct}% <em>(estimated)</em></dd>
            </div>
            <div>
              <dt>Feels like at kickoff</dt>
              <dd>~{prediction.context.feelsLikeC}°C ({prediction.context.kickoffHour}:00)</dd>
            </div>
            <div><dt>Roof</dt><dd>{venue.climateProfile.isIndoor ? "Indoor / covered" : "Open air"}</dd></div>
            <div><dt>Rest days</dt><dd>{home.name}: {prediction.context.homeRestDays} · {away.name}: {prediction.context.awayRestDays}</dd></div>
            <div><dt>Travel since last match</dt><dd>{home.name}: ~{prediction.context.homeTravelKm} km · {away.name}: ~{prediction.context.awayTravelKm} km</dd></div>
            <div><dt>Total tournament travel</dt><dd>{home.name}: ~{prediction.context.homeTripTotalKm} km · {away.name}: ~{prediction.context.awayTripTotalKm} km</dd></div>
          </dl>
        </div>
      </div>

      <div className="card">
        <div className="card-title">World Cup history & head-to-head</div>
        <WorldCupHistoryCompare home={home} away={away} />
      </div>

      <div className="card">
        <div className="card-title">Team profiles (model inputs)</div>
        <TeamProfileComparison home={home} away={away} />
      </div>

      <div className="card">
        <div className="card-title">Most influential factors</div>
        <PredictionExplanation prediction={prediction} homeTeam={home} awayTeam={away} />
      </div>

      <div className="card">
        <div className="card-title">Score probability matrix</div>
        <ScoreMatrix
          matrix={prediction.scoreMatrix}
          homeName={home.name}
          awayName={away.name}
          highlightHome={prediction.predictedHomeGoals}
          highlightAway={prediction.predictedAwayGoals}
        />
      </div>

      <div className="card">
        <div className="card-title">Run your own simulations</div>
        <div className="sim-buttons">
          <button className="btn btn-primary" onClick={runOnce}>Simulate once</button>
          <button className="btn btn-primary" onClick={runMany}>Simulate 10,000 times</button>
        </div>
        {singleSim && (
          <p className="sim-result">
            Single simulation: <strong>{home.name} {singleSim.home} – {singleSim.away} {away.name}</strong>
          </p>
        )}
        {manySim && (
          <div className="sim-result">
            <p>Across 10,000 simulated matches:</p>
            <ul>
              <li>{home.name} wins: <strong>{pct((manySim.homeWins / 10_000) * 100, 1)}</strong></li>
              <li>Draws: <strong>{pct((manySim.draws / 10_000) * 100, 1)}</strong></li>
              <li>{away.name} wins: <strong>{pct((manySim.awayWins / 10_000) * 100, 1)}</strong></li>
              <li>Average goals: {manySim.avgHomeGoals.toFixed(2)} – {manySim.avgAwayGoals.toFixed(2)}</li>
              <li>
                Most frequent score: <strong>{manySim.mostCommonScore.home} – {manySim.mostCommonScore.away}</strong>
                {" "}({pct((manySim.mostCommonScore.count / 10_000) * 100, 1)})
              </li>
            </ul>
          </div>
        )}
      </div>

      {groupFixture ? (
        <div className="card">
          <div className="card-title">Real result</div>
          <RealResultInput fixtureId={fixture.id} realResult={real} />
        </div>
      ) : (
        <div className="card">
          <div className="card-title">Real result</div>
          <p className="muted small">
            Knockout results are maintained in <code>src/data/knockoutStage.ts</code>.
          </p>
        </div>
      )}
    </div>
  );
}
