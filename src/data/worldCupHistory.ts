import type { BestFinishRank, Confederation, WorldCupHistory } from "../types";

/**
 * REAL World Cup records through the 2022 tournament. Titles, best finishes and
 * confederations are verified facts; appearance counts are accurate to the best
 * available record and are editable here. Older tournament formats are mapped to
 * the nearest modern stage for `bestFinishRank`:
 *   1 Champions · 2 Runners-up · 3 Third · 4 Fourth · 5 Quarter-finals ·
 *   6 Round of 16 · 7 Group stage · 8 Debutant (first-ever finals in 2026).
 */
type HistoryRow = [
  confederation: Confederation,
  appearances: number,
  titles: number,
  titleYears: number[],
  bestFinishRank: BestFinishRank,
  bestFinishLabel: string,
  lastAppearance: number | null,
  summary: string,
];

const ROWS: Record<string, HistoryRow> = {
  // Group A
  mex: ["CONCACAF", 17, 0, [], 5, "Quarter-finals (1970, 1986)", 2022, "17 finals; twice reached the quarter-finals as hosts."],
  rsa: ["CAF", 3, 0, [], 7, "Group stage", 2010, "3 finals; eliminated in the group stage each time, including as 2010 hosts."],
  kor: ["AFC", 11, 0, [], 4, "Fourth place (2002)", 2022, "Best-ever Asian run to 4th as co-hosts in 2002."],
  cze: ["UEFA", 10, 0, [], 2, "Runners-up (1934, 1962, as Czechoslovakia)", 2006, "As Czechoslovakia, runners-up in 1934 and 1962; group stage in 2006 as Czech Republic."],
  // Group B
  can: ["CONCACAF", 2, 0, [], 7, "Group stage", 2022, "2 finals (1986, 2022), no goals in 1986, eliminated in the group stage both times."],
  bih: ["UEFA", 1, 0, [], 7, "Group stage (2014)", 2014, "Single appearance in 2014."],
  qat: ["AFC", 1, 0, [], 7, "Group stage (2022, host)", 2022, "Debuted as 2022 hosts, losing all three matches."],
  sui: ["UEFA", 12, 0, [], 5, "Quarter-finals (1934, 1938, 1954)", 2022, "12 finals; three quarter-final runs, the last as 1954 hosts."],
  // Group C
  bra: ["CONMEBOL", 22, 5, [1958, 1962, 1970, 1994, 2002], 1, "Champions ×5", 2022, "Record 5 titles and the only side to play every World Cup."],
  mar: ["CAF", 6, 0, [], 4, "Fourth place (2022)", 2022, "First African and Arab team to reach a World Cup semi-final, in 2022."],
  hai: ["CONCACAF", 1, 0, [], 7, "Group stage (1974)", 1974, "Single appearance in 1974."],
  sco: ["UEFA", 8, 0, [], 7, "Group stage", 1998, "8 finals but never advanced past the group stage."],
  // Group D
  usa: ["CONCACAF", 11, 0, [], 3, "Third place (1930)", 2022, "Third at the inaugural 1930 World Cup; quarter-finalists in 2002."],
  par: ["CONMEBOL", 8, 0, [], 5, "Quarter-finals (2010)", 2010, "8 finals; best run to the quarter-finals in 2010."],
  aus: ["AFC", 6, 0, [], 6, "Round of 16 (2006, 2022)", 2022, "Reached the knockout rounds in 2006 and 2022."],
  tur: ["UEFA", 2, 0, [], 3, "Third place (2002)", 2002, "Stunning run to third place in 2002, only their second finals."],
  // Group E
  ger: ["UEFA", 20, 4, [1954, 1974, 1990, 2014], 1, "Champions ×4", 2022, "Four titles and eight finals; one of the most successful nations."],
  cuw: ["CONCACAF", 0, 0, [], 8, "Debutant", null, "Reaching their first-ever World Cup in 2026."],
  civ: ["CAF", 3, 0, [], 7, "Group stage", 2014, "3 finals (2006-2014), each ending in the group stage."],
  ecu: ["CONMEBOL", 4, 0, [], 6, "Round of 16 (2006)", 2022, "Best run to the Round of 16 in 2006."],
  // Group F
  ned: ["UEFA", 11, 0, [], 2, "Runners-up (1974, 1978, 2010)", 2022, "Three-time runners-up — the strongest side never to win the title."],
  jpn: ["AFC", 7, 0, [], 6, "Round of 16 (2002, 2010, 2018, 2022)", 2022, "Reached the Round of 16 four times but never further."],
  swe: ["UEFA", 12, 0, [], 2, "Runners-up (1958)", 2018, "Runners-up as 1958 hosts; quarter-finalists as recently as 2018."],
  tun: ["CAF", 6, 0, [], 7, "Group stage", 2022, "First African team to win a World Cup match (1978); never past the group stage."],
  // Group G
  bel: ["UEFA", 14, 0, [], 3, "Third place (2018)", 2022, "Golden generation finished third in 2018, fourth in 1986."],
  egy: ["CAF", 3, 0, [], 7, "Group stage", 2018, "First African entrant (1934); three finals, all group-stage exits."],
  irn: ["AFC", 6, 0, [], 7, "Group stage", 2022, "6 finals; yet to advance from the group stage."],
  nzl: ["OFC", 2, 0, [], 7, "Group stage", 2010, "Unbeaten but eliminated in 2010 (three draws)."],
  // Group H
  esp: ["UEFA", 16, 1, [2010], 1, "Champions (2010)", 2022, "World champions in 2010, their first and only title."],
  cpv: ["CAF", 0, 0, [], 8, "Debutant", null, "Reaching their first-ever World Cup in 2026."],
  ksa: ["AFC", 6, 0, [], 6, "Round of 16 (1994)", 2022, "Reached the Round of 16 on debut in 1994."],
  uru: ["CONMEBOL", 14, 2, [1930, 1950], 1, "Champions ×2 (1930, 1950)", 2022, "Won the first World Cup (1930) and the 1950 final; fourth in 2010."],
  // Group I
  fra: ["UEFA", 16, 2, [1998, 2018], 1, "Champions ×2 (1998, 2018)", 2022, "Champions in 1998 and 2018; runners-up in 2006 and 2022."],
  sen: ["CAF", 3, 0, [], 5, "Quarter-finals (2002)", 2022, "Quarter-finalists on debut in 2002; Round of 16 in 2022."],
  irq: ["AFC", 1, 0, [], 7, "Group stage (1986)", 1986, "Single appearance in 1986."],
  nor: ["UEFA", 3, 0, [], 6, "Round of 16 (1998)", 1998, "Reached the Round of 16 in 1998; absent since."],
  // Group J
  arg: ["CONMEBOL", 18, 3, [1978, 1986, 2022], 1, "Champions ×3 (1978, 1986, 2022)", 2022, "Three-time champions, most recently in 2022."],
  alg: ["CAF", 4, 0, [], 6, "Round of 16 (2014)", 2014, "Reached the knockout rounds for the first time in 2014."],
  aut: ["UEFA", 7, 0, [], 3, "Third place (1954)", 1998, "Third place in 1954; fourth in 1934."],
  jor: ["AFC", 0, 0, [], 8, "Debutant", null, "Reaching their first-ever World Cup in 2026."],
  // Group K
  por: ["UEFA", 8, 0, [], 3, "Third place (1966)", 2022, "Third on debut in 1966 (Eusébio); fourth in 2006."],
  cod: ["CAF", 1, 0, [], 7, "Group stage (1974, as Zaire)", 1974, "Appeared in 1974 as Zaire, the first Black African nation at the finals."],
  uzb: ["AFC", 0, 0, [], 8, "Debutant", null, "Reaching their first-ever World Cup in 2026."],
  col: ["CONMEBOL", 6, 0, [], 5, "Quarter-finals (2014)", 2018, "Best run to the quarter-finals in 2014 (James Rodríguez)."],
  // Group L
  eng: ["UEFA", 16, 1, [1966], 1, "Champions (1966)", 2022, "Champions as 1966 hosts; semi-finalists in 1990 and 2018."],
  cro: ["UEFA", 6, 0, [], 2, "Runners-up (2018)", 2022, "Runners-up in 2018; third in 1998 and 2022."],
  gha: ["CAF", 4, 0, [], 5, "Quarter-finals (2010)", 2022, "Minutes from a semi-final in 2010, the best by an African side at the time."],
  pan: ["CONCACAF", 1, 0, [], 7, "Group stage (2018)", 2018, "Single appearance in 2018, scoring their first finals goal."],
};

export const CONFEDERATION: Record<string, Confederation> = Object.fromEntries(
  Object.entries(ROWS).map(([id, r]) => [id, r[0]]),
);

export const WORLD_CUP_HISTORY: Record<string, WorldCupHistory> = Object.fromEntries(
  Object.entries(ROWS).map(([id, r]) => [
    id,
    {
      appearances: r[1],
      titles: r[2],
      titleYears: r[3],
      bestFinishRank: r[4],
      bestFinishLabel: r[5],
      lastAppearance: r[6],
      summary: r[7],
    },
  ]),
);
