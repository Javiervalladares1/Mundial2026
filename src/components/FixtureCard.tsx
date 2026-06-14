import { useState } from "react";
import { Link } from "react-router-dom";
import type { Fixture, Prediction, RealResult } from "../types";
import { TEAMS_BY_ID } from "../data/teams";
import { VENUES_BY_ID } from "../data/venues";
import { formatDate } from "../utils/format";
import ProbabilityBar from "./ProbabilityBar";
import PredictionExplanation from "./PredictionExplanation";
import RealResultInput from "./RealResultInput";

interface Props {
  fixture: Fixture;
  prediction: Prediction;
  realResult?: RealResult;
}

export default function FixtureCard({ fixture, prediction, realResult }: Props) {
  const [showExplanation, setShowExplanation] = useState(false);
  const home = TEAMS_BY_ID[fixture.homeTeamId];
  const away = TEAMS_BY_ID[fixture.awayTeamId];
  const venue = VENUES_BY_ID[fixture.venueId];

  return (
    <div className="card fixture-card">
      <div className="fixture-meta">
        <span className="fixture-group">Group {fixture.group} · Match {fixture.matchNumber}</span>
        <span>{formatDate(fixture.date)} · {fixture.timeLocal}</span>
      </div>
      <div className="fixture-venue">{venue.name}, {venue.city}</div>

      <div className="fixture-teams">
        <span className="fixture-team home">
          <span className="team-name">{home.name}</span>
          <span className="team-flag">{home.flag}</span>
        </span>
        <span className="fixture-score">
          {prediction.predictedHomeGoals} – {prediction.predictedAwayGoals}
          <small>predicted</small>
        </span>
        <span className="fixture-team away">
          <span className="team-flag">{away.flag}</span>
          <span className="team-name">{away.name}</span>
        </span>
      </div>

      {realResult && (
        <div className="fixture-real">
          Real result: <strong>{realResult.realHomeGoals} – {realResult.realAwayGoals}</strong>
        </div>
      )}

      <ProbabilityBar
        home={prediction.homeWinProbability}
        draw={prediction.drawProbability}
        away={prediction.awayWinProbability}
        homeLabel={home.id.toUpperCase()}
        awayLabel={away.id.toUpperCase()}
      />

      <div className="fixture-actions">
        <button className="btn btn-ghost" onClick={() => setShowExplanation((v) => !v)}>
          {showExplanation ? "Hide explanation" : "Why this prediction?"}
        </button>
        <Link className="btn btn-ghost" to={`/match/${fixture.id}`}>
          Match detail →
        </Link>
      </div>

      {showExplanation && (
        <PredictionExplanation prediction={prediction} homeTeam={home} awayTeam={away} />
      )}

      <RealResultInput fixtureId={fixture.id} realResult={realResult} compact />
    </div>
  );
}
