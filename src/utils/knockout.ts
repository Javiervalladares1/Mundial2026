import type { Standing, Team } from "../types";
import { GROUP_IDS } from "../data/groups";
import type { TournamentStandings } from "./standings";

/**
 * PROVISIONAL knockout bracket.
 *
 * FIFA's official Round of 32 grid (with its third-place allocation table) is
 * not implemented yet. Instead, the 32 qualifiers are seeded by group-stage
 * performance and paired with a standard bracket layout (seed 1 vs 32, etc.).
 * Replace `buildSeeds` / `seedPositions` with the official mapping later —
 * the simulation code only consumes the ordered list this module returns.
 */

export const KNOCKOUT_ROUNDS = ["R32", "R16", "QF", "SF", "F"] as const;

/** Round depth reached: 0 = lost in R32 ... 4 = lost final, 5 = champion. */
export type RoundDepth = 0 | 1 | 2 | 3 | 4 | 5;

function compareGroupPerformance(
  a: Standing,
  b: Standing,
  teamsById: Record<string, Team>,
): number {
  if (b.points !== a.points) return b.points - a.points;
  if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
  if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
  return teamsById[a.teamId].fifaRanking - teamsById[b.teamId].fifaRanking;
}

/**
 * 32 team ids in seed order: group winners (seeds 1-12), runners-up (13-24),
 * best third-placed teams (25-32), each tier sorted by group performance.
 */
export function buildSeeds(
  standings: TournamentStandings,
  teamsById: Record<string, Team>,
): string[] {
  const winners: Standing[] = [];
  const runners: Standing[] = [];
  for (const group of GROUP_IDS) {
    winners.push(standings.byGroup[group][0]);
    runners.push(standings.byGroup[group][1]);
  }
  winners.sort((a, b) => compareGroupPerformance(a, b, teamsById));
  runners.sort((a, b) => compareGroupPerformance(a, b, teamsById));
  const thirds = standings.thirdPlaceRanking.slice(0, 8);
  return [...winners, ...runners, ...thirds].map((s) => s.teamId);
}

/** Standard bracket seed layout so seeds 1 and 2 can only meet in the final. */
export function seedPositions(size: number): number[] {
  let order = [1];
  for (let s = 2; s <= size; s *= 2) {
    const next: number[] = [];
    for (const x of order) next.push(x, s + 1 - x);
    order = next;
  }
  return order;
}

export interface BracketMatch {
  round: (typeof KNOCKOUT_ROUNDS)[number];
  homeTeamId: string;
  awayTeamId: string;
}

/** First-round pairings for display or simulation. */
export function buildRoundOf32(seeds: string[]): BracketMatch[] {
  const order = seedPositions(32);
  const matches: BracketMatch[] = [];
  for (let i = 0; i < order.length; i += 2) {
    matches.push({
      round: "R32",
      homeTeamId: seeds[order[i] - 1],
      awayTeamId: seeds[order[i + 1] - 1],
    });
  }
  return matches;
}

/**
 * Play out the full knockout once. `decideWinner` must return one of the two
 * team ids (handling draws via extra time / penalties internally).
 */
export function simulateKnockout(
  seeds: string[],
  decideWinner: (teamA: string, teamB: string) => string,
): { champion: string; roundDepth: Record<string, RoundDepth> } {
  const order = seedPositions(32);
  let current = order.map((seed) => seeds[seed - 1]);

  const roundDepth: Record<string, RoundDepth> = {};
  for (const teamId of current) roundDepth[teamId] = 0;

  let depth: RoundDepth = 0;
  while (current.length > 1) {
    const next: string[] = [];
    for (let i = 0; i < current.length; i += 2) {
      next.push(decideWinner(current[i], current[i + 1]));
    }
    depth = (depth + 1) as RoundDepth;
    for (const teamId of next) roundDepth[teamId] = depth;
    current = next;
  }

  return { champion: current[0], roundDepth };
}
