import type { Fixture, GroupId } from "../types";

/** Official group-stage schedule. Times are local to each venue. */
type FixtureRow = [
  matchNumber: number,
  group: GroupId,
  date: string,
  timeLocal: string,
  homeTeamId: string,
  awayTeamId: string,
  venueId: string,
];

const ROWS: FixtureRow[] = [
  // Group A
  [1, "A", "2026-06-11", "13:00", "mex", "rsa", "azteca"],
  [2, "A", "2026-06-11", "20:00", "kor", "cze", "akron"],
  [25, "A", "2026-06-18", "12:00", "cze", "rsa", "mercedes"],
  [28, "A", "2026-06-18", "19:00", "mex", "kor", "akron"],
  [53, "A", "2026-06-24", "19:00", "cze", "mex", "azteca"],
  [54, "A", "2026-06-24", "19:00", "rsa", "kor", "bbva"],
  // Group B
  [3, "B", "2026-06-12", "15:00", "can", "bih", "bmo"],
  [8, "B", "2026-06-13", "12:00", "qat", "sui", "levis"],
  [26, "B", "2026-06-18", "12:00", "sui", "bih", "sofi"],
  [27, "B", "2026-06-18", "15:00", "can", "qat", "bcplace"],
  [51, "B", "2026-06-24", "12:00", "sui", "can", "bcplace"],
  [52, "B", "2026-06-24", "12:00", "bih", "qat", "lumen"],
  // Group C
  [7, "C", "2026-06-13", "18:00", "bra", "mar", "metlife"],
  [5, "C", "2026-06-13", "21:00", "hai", "sco", "gillette"],
  [30, "C", "2026-06-19", "18:00", "sco", "mar", "gillette"],
  [29, "C", "2026-06-19", "20:30", "bra", "hai", "lincoln"],
  [49, "C", "2026-06-24", "18:00", "sco", "bra", "hardrock"],
  [50, "C", "2026-06-24", "18:00", "mar", "hai", "mercedes"],
  // Group D
  [4, "D", "2026-06-12", "18:00", "usa", "par", "sofi"],
  [6, "D", "2026-06-13", "21:00", "aus", "tur", "bcplace"],
  [32, "D", "2026-06-19", "12:00", "usa", "aus", "lumen"],
  [31, "D", "2026-06-19", "20:00", "tur", "par", "levis"],
  [59, "D", "2026-06-25", "19:00", "tur", "usa", "sofi"],
  [60, "D", "2026-06-25", "19:00", "par", "aus", "levis"],
  // Group E
  [10, "E", "2026-06-14", "12:00", "ger", "cuw", "nrg"],
  [9, "E", "2026-06-14", "19:00", "civ", "ecu", "lincoln"],
  [33, "E", "2026-06-20", "16:00", "ger", "civ", "bmo"],
  [34, "E", "2026-06-20", "19:00", "ecu", "cuw", "arrowhead"],
  [55, "E", "2026-06-25", "16:00", "cuw", "civ", "lincoln"],
  [56, "E", "2026-06-25", "16:00", "ecu", "ger", "metlife"],
  // Group F
  [11, "F", "2026-06-14", "15:00", "ned", "jpn", "att"],
  [12, "F", "2026-06-14", "20:00", "swe", "tun", "bbva"],
  [35, "F", "2026-06-20", "12:00", "ned", "swe", "nrg"],
  [36, "F", "2026-06-20", "22:00", "tun", "jpn", "bbva"],
  [57, "F", "2026-06-25", "18:00", "jpn", "swe", "att"],
  [58, "F", "2026-06-25", "18:00", "tun", "ned", "arrowhead"],
  // Group G
  [16, "G", "2026-06-15", "12:00", "bel", "egy", "lumen"],
  [15, "G", "2026-06-15", "18:00", "irn", "nzl", "sofi"],
  [39, "G", "2026-06-21", "12:00", "bel", "irn", "sofi"],
  [40, "G", "2026-06-21", "18:00", "nzl", "egy", "bcplace"],
  [63, "G", "2026-06-26", "20:00", "egy", "irn", "lumen"],
  [64, "G", "2026-06-26", "20:00", "nzl", "bel", "bcplace"],
  // Group H
  [14, "H", "2026-06-15", "12:00", "esp", "cpv", "mercedes"],
  [13, "H", "2026-06-15", "18:00", "ksa", "uru", "hardrock"],
  [38, "H", "2026-06-21", "12:00", "esp", "ksa", "mercedes"],
  [37, "H", "2026-06-21", "18:00", "uru", "cpv", "hardrock"],
  [65, "H", "2026-06-26", "19:00", "cpv", "ksa", "nrg"],
  [66, "H", "2026-06-26", "18:00", "uru", "esp", "akron"],
  // Group I
  [17, "I", "2026-06-16", "15:00", "fra", "sen", "metlife"],
  [18, "I", "2026-06-16", "18:00", "irq", "nor", "gillette"],
  [42, "I", "2026-06-22", "17:00", "fra", "irq", "lincoln"],
  [41, "I", "2026-06-22", "20:00", "nor", "sen", "metlife"],
  [61, "I", "2026-06-26", "15:00", "nor", "fra", "gillette"],
  [62, "I", "2026-06-26", "15:00", "sen", "irq", "bmo"],
  // Group J
  [19, "J", "2026-06-16", "20:00", "arg", "alg", "arrowhead"],
  [20, "J", "2026-06-16", "21:00", "aut", "jor", "levis"],
  [43, "J", "2026-06-22", "12:00", "arg", "aut", "att"],
  [44, "J", "2026-06-22", "20:00", "jor", "alg", "levis"],
  [69, "J", "2026-06-27", "21:00", "alg", "aut", "arrowhead"],
  [70, "J", "2026-06-27", "21:00", "jor", "arg", "att"],
  // Group K
  [23, "K", "2026-06-17", "12:00", "por", "cod", "nrg"],
  [24, "K", "2026-06-17", "20:00", "uzb", "col", "azteca"],
  [47, "K", "2026-06-23", "12:00", "por", "uzb", "nrg"],
  [48, "K", "2026-06-23", "20:00", "col", "cod", "akron"],
  [71, "K", "2026-06-27", "19:30", "col", "por", "hardrock"],
  [72, "K", "2026-06-27", "19:30", "cod", "uzb", "mercedes"],
  // Group L
  [22, "L", "2026-06-17", "15:00", "eng", "cro", "att"],
  [21, "L", "2026-06-17", "19:00", "gha", "pan", "bmo"],
  [45, "L", "2026-06-23", "16:00", "eng", "gha", "gillette"],
  [46, "L", "2026-06-23", "19:00", "pan", "cro", "bmo"],
  [67, "L", "2026-06-27", "17:00", "pan", "eng", "metlife"],
  [68, "L", "2026-06-27", "17:00", "cro", "gha", "lincoln"],
];

export const FIXTURES: Fixture[] = ROWS.map((r) => ({
  id: `m${r[0]}`,
  matchNumber: r[0],
  group: r[1],
  date: r[2],
  timeLocal: r[3],
  homeTeamId: r[4],
  awayTeamId: r[5],
  venueId: r[6],
}));

export const FIXTURES_BY_ID: Record<string, Fixture> = Object.fromEntries(
  FIXTURES.map((f) => [f.id, f]),
);
