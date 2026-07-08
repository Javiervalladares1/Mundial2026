import type { KnockoutMatch } from "../types";

/**
 * REAL 2026 World Cup knockout stage, verified against ESPN, FIFA, Al Jazeera,
 * Yahoo and Olympics.com as of 8 July 2026 (eve of the quarterfinals).
 *
 * Scores and winners are verified. A few venues/dates of early knockout games
 * were not explicitly confirmed by sources and are marked ESTIMATED — they only
 * influence rest-day/travel context marginally. Penalty shootout scores are
 * included only where confirmed.
 *
 * Bump KNOCKOUT_DATA_VERSION when results are added so cached simulations are
 * invalidated (it feeds the simulation config key).
 */
export const KNOCKOUT_DATA_VERSION = 1;

/** Round of 32 (28 June – 3 July) and Round of 16 (4–7 July), all played. */
export const KNOCKOUT_RESULTS: KnockoutMatch[] = [
  // ===== Round of 32 =====
  { id: "r32-1", round: "R32", date: "2026-06-28", timeLocal: "15:00", homeTeamId: "can", awayTeamId: "rsa", venueId: "sofi",
    result: { homeGoals: 1, awayGoals: 0, winnerTeamId: "can" } },
  { id: "r32-2", round: "R32", date: "2026-06-29", timeLocal: "18:00", homeTeamId: "bra", awayTeamId: "jpn", venueId: "nrg",
    result: { homeGoals: 2, awayGoals: 1, winnerTeamId: "bra" } },
  { id: "r32-3", round: "R32", date: "2026-06-29", timeLocal: "15:00", homeTeamId: "ger", awayTeamId: "par", venueId: "gillette",
    result: { homeGoals: 1, awayGoals: 1, decidedBy: "penalties", penaltyScore: "3-4", winnerTeamId: "par" } },
  { id: "r32-4", round: "R32", date: "2026-06-29", timeLocal: "20:00", homeTeamId: "ned", awayTeamId: "mar", venueId: "bbva",
    result: { homeGoals: 1, awayGoals: 1, decidedBy: "penalties", winnerTeamId: "mar" } },
  { id: "r32-5", round: "R32", date: "2026-06-30", timeLocal: "19:00", homeTeamId: "mex", awayTeamId: "ecu", venueId: "azteca",
    result: { homeGoals: 2, awayGoals: 0, winnerTeamId: "mex" } },
  // ESTIMATED venue/date
  { id: "r32-6", round: "R32", date: "2026-06-30", timeLocal: "16:00", homeTeamId: "fra", awayTeamId: "swe", venueId: "lincoln",
    result: { homeGoals: 3, awayGoals: 0, winnerTeamId: "fra" } },
  // ESTIMATED venue/date
  { id: "r32-7", round: "R32", date: "2026-06-30", timeLocal: "12:00", homeTeamId: "usa", awayTeamId: "cod", venueId: "levis",
    result: { homeGoals: 2, awayGoals: 0, winnerTeamId: "usa" } },
  { id: "r32-8", round: "R32", date: "2026-07-01", timeLocal: "12:00", homeTeamId: "bel", awayTeamId: "sen", venueId: "lumen",
    result: { homeGoals: 4, awayGoals: 0, winnerTeamId: "bel" } },
  { id: "r32-9", round: "R32", date: "2026-07-01", timeLocal: "16:00", homeTeamId: "eng", awayTeamId: "bih", venueId: "mercedes",
    result: { homeGoals: 3, awayGoals: 0, winnerTeamId: "eng" } },
  // ESTIMATED venue/date
  { id: "r32-10", round: "R32", date: "2026-07-01", timeLocal: "19:00", homeTeamId: "nor", awayTeamId: "civ", venueId: "metlife",
    result: { homeGoals: 2, awayGoals: 1, winnerTeamId: "nor" } },
  { id: "r32-11", round: "R32", date: "2026-07-02", timeLocal: "18:00", homeTeamId: "esp", awayTeamId: "aut", venueId: "sofi",
    result: { homeGoals: 1, awayGoals: 0, winnerTeamId: "esp" } },
  { id: "r32-12", round: "R32", date: "2026-07-02", timeLocal: "15:00", homeTeamId: "sui", awayTeamId: "alg", venueId: "bcplace",
    result: { homeGoals: 2, awayGoals: 0, winnerTeamId: "sui" } },
  // ESTIMATED venue/date
  { id: "r32-13", round: "R32", date: "2026-07-02", timeLocal: "12:00", homeTeamId: "egy", awayTeamId: "aus", venueId: "levis",
    result: { homeGoals: 1, awayGoals: 1, decidedBy: "penalties", penaltyScore: "4-2", winnerTeamId: "egy" } },
  // ESTIMATED date
  { id: "r32-14", round: "R32", date: "2026-07-02", timeLocal: "18:00", homeTeamId: "por", awayTeamId: "cro", venueId: "att",
    result: { homeGoals: 2, awayGoals: 1, winnerTeamId: "por" } },
  { id: "r32-15", round: "R32", date: "2026-07-03", timeLocal: "17:00", homeTeamId: "col", awayTeamId: "gha", venueId: "arrowhead",
    result: { homeGoals: 1, awayGoals: 0, winnerTeamId: "col" } },
  { id: "r32-16", round: "R32", date: "2026-07-03", timeLocal: "19:00", homeTeamId: "arg", awayTeamId: "cpv", venueId: "hardrock",
    result: { homeGoals: 3, awayGoals: 2, decidedBy: "extra-time", winnerTeamId: "arg" } },

  // ===== Round of 16 =====
  { id: "r16-1", round: "R16", date: "2026-07-04", timeLocal: "16:00", homeTeamId: "mar", awayTeamId: "can", venueId: "nrg",
    result: { homeGoals: 3, awayGoals: 0, winnerTeamId: "mar" } },
  { id: "r16-2", round: "R16", date: "2026-07-04", timeLocal: "19:00", homeTeamId: "fra", awayTeamId: "par", venueId: "gillette",
    result: { homeGoals: 1, awayGoals: 0, winnerTeamId: "fra" } },
  { id: "r16-3", round: "R16", date: "2026-07-05", timeLocal: "15:00", homeTeamId: "nor", awayTeamId: "bra", venueId: "metlife",
    result: { homeGoals: 2, awayGoals: 1, winnerTeamId: "nor" } },
  // ESTIMATED venue
  { id: "r16-4", round: "R16", date: "2026-07-05", timeLocal: "19:00", homeTeamId: "eng", awayTeamId: "mex", venueId: "azteca",
    result: { homeGoals: 3, awayGoals: 2, winnerTeamId: "eng" } },
  // ESTIMATED venue
  { id: "r16-5", round: "R16", date: "2026-07-06", timeLocal: "17:00", homeTeamId: "esp", awayTeamId: "por", venueId: "att",
    result: { homeGoals: 1, awayGoals: 0, winnerTeamId: "esp" } },
  { id: "r16-6", round: "R16", date: "2026-07-06", timeLocal: "13:00", homeTeamId: "bel", awayTeamId: "usa", venueId: "lumen",
    result: { homeGoals: 4, awayGoals: 1, winnerTeamId: "bel" } },
  // ESTIMATED venue
  { id: "r16-7", round: "R16", date: "2026-07-07", timeLocal: "17:00", homeTeamId: "arg", awayTeamId: "egy", venueId: "hardrock",
    result: { homeGoals: 3, awayGoals: 2, winnerTeamId: "arg" } },
  { id: "r16-8", round: "R16", date: "2026-07-07", timeLocal: "14:00", homeTeamId: "sui", awayTeamId: "col", venueId: "bcplace",
    result: { homeGoals: 0, awayGoals: 0, decidedBy: "penalties", penaltyScore: "4-3", winnerTeamId: "sui" } },
];

/** Quarterfinals — real matchups, venues and dates (9–11 July). */
export const QUARTERFINALS: KnockoutMatch[] = [
  { id: "qf1", round: "QF", date: "2026-07-09", timeLocal: "16:00", homeTeamId: "fra", awayTeamId: "mar", venueId: "gillette" },
  { id: "qf2", round: "QF", date: "2026-07-10", timeLocal: "12:00", homeTeamId: "esp", awayTeamId: "bel", venueId: "sofi" },
  { id: "qf3", round: "QF", date: "2026-07-11", timeLocal: "17:00", homeTeamId: "nor", awayTeamId: "eng", venueId: "hardrock" },
  { id: "qf4", round: "QF", date: "2026-07-11", timeLocal: "20:00", homeTeamId: "arg", awayTeamId: "sui", venueId: "arrowhead" },
];

/**
 * Bracket structure for the remaining rounds (official FIFA schedule):
 * SF1 = winner QF1 vs winner QF2 (Arlington, 14 July)
 * SF2 = winner QF3 vs winner QF4 (Atlanta, 15 July)
 * Final at MetLife (19 July).
 */
export const SEMIFINAL_PLAN = [
  { id: "sf1", from: ["qf1", "qf2"] as const, venueId: "att", date: "2026-07-14" },
  { id: "sf2", from: ["qf3", "qf4"] as const, venueId: "mercedes", date: "2026-07-15" },
];
export const FINAL_PLAN = { id: "final", venueId: "metlife", date: "2026-07-19" };

export const ALL_KNOCKOUT_MATCHES: KnockoutMatch[] = [...KNOCKOUT_RESULTS, ...QUARTERFINALS];

export const KNOCKOUT_MATCHES_BY_ID: Record<string, KnockoutMatch> = Object.fromEntries(
  ALL_KNOCKOUT_MATCHES.map((m) => [m.id, m]),
);

/**
 * Penalty-shootout ability, 0-100 (takers + keeper + composure). ESTIMATED from
 * shootout history and this tournament's shootouts; editable. Teams not listed
 * default to 60.
 */
export const PENALTY_RATINGS: Record<string, number> = {
  arg: 88, // Martínez; won the 2022 final and 2024 Copa shootouts
  mar: 84, // won shootouts vs Spain (2022) and Netherlands (2026 R32)
  sui: 82, // beat Colombia on penalties in the R16; Sommer elite
  egy: 74, // beat Australia on penalties in the R32
  par: 76, // beat Germany on penalties in the R32
  esp: 74,
  fra: 72, // lost the 2022 final shootout
  eng: 72, // improved record since 2018
  ger: 70, // historically elite, but lost to Paraguay this tournament
  col: 70,
  bel: 68,
  nor: 66, // no shootout pedigree
};

export interface KnockoutRatingAdjustment {
  recentFormScore?: number;
  attackScore?: number;
  defenseScore?: number;
}

/**
 * Post-R32/R16 recalibration from actual knockout form; layered after the
 * group-stage adjustments in teams.ts. Focused on the eight teams still alive
 * plus the most notable eliminated sides (for honest display data).
 */
export const KNOCKOUT_RATING_ADJUSTMENTS: Record<string, KnockoutRatingAdjustment> = {
  // ===== Quarterfinalists =====
  fra: { recentFormScore: 88 },                    // 3-0 Sweden, controlled 1-0 vs Paraguay
  mar: { recentFormScore: 90, defenseScore: 84 },  // eliminated Netherlands, 3-0 Canada
  esp: { recentFormScore: 84, defenseScore: 86 },  // back-to-back 1-0 wins, four straight clean sheets
  bel: { recentFormScore: 84, attackScore: 82 },   // 4-0 Senegal, 4-1 USA — flying
  nor: { recentFormScore: 90 },                    // beat Ivory Coast and BRAZIL (Haaland brace)
  eng: { recentFormScore: 85, defenseScore: 78 },  // 3-0 Bosnia, but leaky 3-2 vs Mexico
  arg: { recentFormScore: 84 },                    // needed ET vs Cape Verde, late drama vs Egypt
  sui: { recentFormScore: 80, defenseScore: 74 },  // 2-0 Algeria, 120' shutout of Colombia
  // ===== Notable eliminated =====
  bra: { recentFormScore: 74 },                    // fell to Norway in the R16
  mex: { recentFormScore: 76 },                    // hosts out 3-2 vs England
  usa: { recentFormScore: 70, defenseScore: 66 },  // dismantled 4-1 by Belgium
  por: { recentFormScore: 72 },                    // shut out by Spain
  col: { recentFormScore: 74 },                    // out on penalties after 0-0
  can: { recentFormScore: 70 },                    // 3-0 defeat to Morocco
  egy: { recentFormScore: 78 },                    // pushed Argentina to the wire
  ger: { recentFormScore: 68 },                    // shootout exit vs Paraguay in the R32
  ned: { recentFormScore: 70 },                    // shootout exit vs Morocco in the R32
};
