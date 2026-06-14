import type {
  Fixture,
  GroupId,
  ScoreMap,
  Standing,
  Team,
} from "../types";
import { GROUP_IDS } from "../data/groups";

/**
 * Group standings and qualification logic.
 *
 * The tiebreaker order is intentionally isolated in DEFAULT_TIEBREAKERS so it
 * can be swapped out if FIFA publishes updated rules for 2026.
 */

export interface TiebreakerContext {
  teamsById: Record<string, Team>;
  groupFixtures: Fixture[];
  scores: ScoreMap;
}

export interface Tiebreaker {
  name: string;
  compare: (a: Standing, b: Standing, ctx: TiebreakerContext) => number;
}

/** Head-to-head points between exactly two tied teams, if that match was played. */
function headToHead(a: Standing, b: Standing, ctx: TiebreakerContext): number {
  for (const f of ctx.groupFixtures) {
    const score = ctx.scores[f.id];
    if (!score) continue;
    const isAB = f.homeTeamId === a.teamId && f.awayTeamId === b.teamId;
    const isBA = f.homeTeamId === b.teamId && f.awayTeamId === a.teamId;
    if (!isAB && !isBA) continue;
    const aGoals = isAB ? score.home : score.away;
    const bGoals = isAB ? score.away : score.home;
    return bGoals - aGoals; // fewer goals conceded head-to-head sorts later
  }
  return 0;
}

export const DEFAULT_TIEBREAKERS: Tiebreaker[] = [
  { name: "Points", compare: (a, b) => b.points - a.points },
  { name: "Goal difference", compare: (a, b) => b.goalDifference - a.goalDifference },
  { name: "Goals scored", compare: (a, b) => b.goalsFor - a.goalsFor },
  { name: "Head-to-head", compare: headToHead },
  {
    name: "Fair play",
    compare: (a, b, ctx) =>
      ctx.teamsById[b.teamId].fairPlayPoints - ctx.teamsById[a.teamId].fairPlayPoints,
  },
  {
    name: "FIFA ranking",
    compare: (a, b, ctx) =>
      ctx.teamsById[a.teamId].fifaRanking - ctx.teamsById[b.teamId].fifaRanking,
  },
];

function emptyStanding(teamId: string): Standing {
  return {
    teamId,
    played: 0,
    won: 0,
    drawn: 0,
    lost: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    goalDifference: 0,
    points: 0,
    position: 0,
    qualificationStatus: "pending",
  };
}

export function sortStandings(
  rows: Standing[],
  ctx: TiebreakerContext,
  tiebreakers: Tiebreaker[] = DEFAULT_TIEBREAKERS,
): Standing[] {
  const sorted = [...rows].sort((a, b) => {
    for (const tb of tiebreakers) {
      const cmp = tb.compare(a, b, ctx);
      if (cmp !== 0) return cmp;
    }
    return 0;
  });
  sorted.forEach((row, i) => (row.position = i + 1));
  return sorted;
}

export function computeGroupStandings(
  groupTeams: Team[],
  groupFixtures: Fixture[],
  scores: ScoreMap,
  teamsById: Record<string, Team>,
  tiebreakers: Tiebreaker[] = DEFAULT_TIEBREAKERS,
): Standing[] {
  const rows = new Map<string, Standing>(
    groupTeams.map((t) => [t.id, emptyStanding(t.id)]),
  );

  for (const f of groupFixtures) {
    const score = scores[f.id];
    if (!score) continue;
    const home = rows.get(f.homeTeamId)!;
    const away = rows.get(f.awayTeamId)!;
    home.played++;
    away.played++;
    home.goalsFor += score.home;
    home.goalsAgainst += score.away;
    away.goalsFor += score.away;
    away.goalsAgainst += score.home;
    if (score.home > score.away) {
      home.won++;
      away.lost++;
      home.points += 3;
    } else if (score.home < score.away) {
      away.won++;
      home.lost++;
      away.points += 3;
    } else {
      home.drawn++;
      away.drawn++;
      home.points++;
      away.points++;
    }
  }

  for (const row of rows.values()) {
    row.goalDifference = row.goalsFor - row.goalsAgainst;
  }

  return sortStandings([...rows.values()], { teamsById, groupFixtures, scores }, tiebreakers);
}

export interface TournamentStandings {
  byGroup: Record<GroupId, Standing[]>;
  /** All 12 third-placed teams, ranked. The top 8 qualify. */
  thirdPlaceRanking: Standing[];
  qualification: {
    winners: Record<GroupId, string>;
    runnersUp: Record<GroupId, string>;
    bestThirdIds: string[];
  };
}

/** Ranking criteria for the best third-placed teams table. */
function compareThirds(a: Standing, b: Standing, teamsById: Record<string, Team>): number {
  if (b.points !== a.points) return b.points - a.points;
  if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
  if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
  const fairPlay = teamsById[b.teamId].fairPlayPoints - teamsById[a.teamId].fairPlayPoints;
  if (fairPlay !== 0) return fairPlay;
  return teamsById[a.teamId].fifaRanking - teamsById[b.teamId].fifaRanking;
}

export function computeTournamentStandings(
  teams: Team[],
  fixtures: Fixture[],
  scores: ScoreMap,
  teamsById: Record<string, Team>,
  tiebreakers: Tiebreaker[] = DEFAULT_TIEBREAKERS,
): TournamentStandings {
  const byGroup = {} as Record<GroupId, Standing[]>;
  const winners = {} as Record<GroupId, string>;
  const runnersUp = {} as Record<GroupId, string>;
  const thirds: Standing[] = [];

  for (const group of GROUP_IDS) {
    const groupTeams = teams.filter((t) => t.group === group);
    const groupFixtures = fixtures.filter((f) => f.group === group);
    const table = computeGroupStandings(groupTeams, groupFixtures, scores, teamsById, tiebreakers);
    byGroup[group] = table;
    winners[group] = table[0].teamId;
    runnersUp[group] = table[1].teamId;
    thirds.push(table[2]);
  }

  thirds.sort((a, b) => compareThirds(a, b, teamsById));
  const bestThirdIds = thirds.slice(0, 8).map((s) => s.teamId);
  const bestThirdSet = new Set(bestThirdIds);

  for (const group of GROUP_IDS) {
    const table = byGroup[group];
    const anyPlayed = table.some((row) => row.played > 0);
    table.forEach((row, i) => {
      if (!anyPlayed) {
        row.qualificationStatus = "pending";
      } else if (i === 0) {
        row.qualificationStatus = "winner";
      } else if (i === 1) {
        row.qualificationStatus = "runner-up";
      } else if (i === 2 && bestThirdSet.has(row.teamId)) {
        row.qualificationStatus = "best-third";
      } else {
        row.qualificationStatus = "eliminated";
      }
    });
  }

  return {
    byGroup,
    thirdPlaceRanking: thirds,
    qualification: { winners, runnersUp, bestThirdIds },
  };
}
