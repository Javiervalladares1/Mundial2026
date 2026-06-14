import type { HeadToHeadMeeting, HeadToHeadRecord } from "../types";

/**
 * Previous World Cup meetings between the 2026 group-stage opponents.
 *
 * Only matchups that are historically verified are listed here; every other
 * pair defaults to "no recorded World Cup meetings". This data is real but
 * intentionally conservative — add meetings as you confirm them. `goalsA`/
 * `goalsB` are oriented to `teamAId`/`teamBId` (90-minute scores).
 */
export const HEAD_TO_HEAD: HeadToHeadMeeting[] = [
  // Mexico beat South Korea 3-1 at France 1998.
  { year: 1998, stage: "Group stage", teamAId: "mex", teamBId: "kor", goalsA: 3, goalsB: 1 },
  // Brazil beat Morocco 3-0 at France 1998.
  { year: 1998, stage: "Group stage", teamAId: "bra", teamBId: "mar", goalsA: 3, goalsB: 0 },
  // Brazil's three wins over Scotland.
  { year: 1982, stage: "Group stage", teamAId: "bra", teamBId: "sco", goalsA: 4, goalsB: 1 },
  { year: 1990, stage: "Group stage", teamAId: "bra", teamBId: "sco", goalsA: 1, goalsB: 0 },
  { year: 1998, stage: "Group stage", teamAId: "bra", teamBId: "sco", goalsA: 2, goalsB: 1 },
  // Morocco beat Scotland 3-0 at France 1998.
  { year: 1998, stage: "Group stage", teamAId: "mar", teamBId: "sco", goalsA: 3, goalsB: 0 },
  // Netherlands beat Japan 1-0 at South Africa 2010.
  { year: 2010, stage: "Group stage", teamAId: "ned", teamBId: "jpn", goalsA: 1, goalsB: 0 },
  // Senegal stunned holders France 1-0 in the 2002 opener.
  { year: 2002, stage: "Group stage", teamAId: "sen", teamBId: "fra", goalsA: 1, goalsB: 0 },
  // Croatia beat England 2-1 (a.e.t.) in the 2018 semi-final.
  { year: 2018, stage: "Semi-final", teamAId: "cro", teamBId: "eng", goalsA: 2, goalsB: 1 },
];

/**
 * Head-to-head World Cup record between two teams, oriented so that wins/goals
 * are reported from `homeId`'s perspective.
 */
export function getHeadToHead(homeId: string, awayId: string): HeadToHeadRecord {
  const record: HeadToHeadRecord = {
    meetings: [],
    homeWins: 0,
    draws: 0,
    awayWins: 0,
    homeGoals: 0,
    awayGoals: 0,
  };

  for (const m of HEAD_TO_HEAD) {
    const involvesPair =
      (m.teamAId === homeId && m.teamBId === awayId) ||
      (m.teamAId === awayId && m.teamBId === homeId);
    if (!involvesPair) continue;

    // Orient the score to the queried home team.
    const homeIsA = m.teamAId === homeId;
    const homeGoals = homeIsA ? m.goalsA : m.goalsB;
    const awayGoals = homeIsA ? m.goalsB : m.goalsA;

    record.meetings.push(m);
    record.homeGoals += homeGoals;
    record.awayGoals += awayGoals;
    if (homeGoals > awayGoals) record.homeWins++;
    else if (homeGoals < awayGoals) record.awayWins++;
    else record.draws++;
  }

  record.meetings.sort((a, b) => a.year - b.year);
  return record;
}
