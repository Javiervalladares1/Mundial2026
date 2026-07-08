/**
 * REAL 2026 World Cup group-stage results and the rating recalibration they
 * justify. Scores verified against Wikipedia's per-group articles (cross-checked
 * with FIFA/ESPN/Yahoo) as of 26 June 2026.
 *
 * All 72 group matches are played (group stage completed 27 June 2026).
 * The knockout stage lives in knockoutStage.ts.
 *
 * `RATING_ADJUSTMENTS` recalibrates each team from its actual group form. These
 * are measured analyst tweaks layered on the base data in teams.ts; manual
 * edits there or in Settings still apply.
 */

/**
 * Bump this whenever OFFICIAL_RESULTS gains new matches so returning visitors
 * auto-seed the additions on their next load (non-destructive — see AppContext).
 * v2: added the six 27-June matchday-3 results (Groups J, K, L) — group stage complete.
 */
export const OFFICIAL_RESULTS_VERSION = 2;

export interface OfficialResult {
  fixtureId: string;
  homeGoals: number;
  awayGoals: number;
}

/** Scores oriented to each fixture's (home, away) as defined in fixtures.ts. */
export const OFFICIAL_RESULTS: OfficialResult[] = [
  // Group A — Mexico won 9, South Africa 4, South Korea 3, Czechia 1
  { fixtureId: "m1", homeGoals: 2, awayGoals: 0 },
  { fixtureId: "m2", homeGoals: 2, awayGoals: 1 },
  { fixtureId: "m25", homeGoals: 1, awayGoals: 1 },
  { fixtureId: "m28", homeGoals: 1, awayGoals: 0 },
  { fixtureId: "m53", homeGoals: 0, awayGoals: 3 },
  { fixtureId: "m54", homeGoals: 1, awayGoals: 0 },
  // Group B — Switzerland 7, Canada 4, Bosnia 4, Qatar 1
  { fixtureId: "m3", homeGoals: 1, awayGoals: 1 },
  { fixtureId: "m8", homeGoals: 1, awayGoals: 1 },
  { fixtureId: "m26", homeGoals: 4, awayGoals: 1 },
  { fixtureId: "m27", homeGoals: 6, awayGoals: 0 },
  { fixtureId: "m51", homeGoals: 2, awayGoals: 1 },
  { fixtureId: "m52", homeGoals: 3, awayGoals: 1 },
  // Group C — Brazil 7, Morocco 7, Scotland 3, Haiti 0
  { fixtureId: "m7", homeGoals: 1, awayGoals: 1 },
  { fixtureId: "m5", homeGoals: 0, awayGoals: 1 },
  { fixtureId: "m30", homeGoals: 0, awayGoals: 1 },
  { fixtureId: "m29", homeGoals: 3, awayGoals: 0 },
  { fixtureId: "m49", homeGoals: 0, awayGoals: 3 },
  { fixtureId: "m50", homeGoals: 4, awayGoals: 2 },
  // Group D — USA 6, Australia 4, Paraguay 4, Turkey 3
  { fixtureId: "m4", homeGoals: 4, awayGoals: 1 },
  { fixtureId: "m6", homeGoals: 2, awayGoals: 0 },
  { fixtureId: "m32", homeGoals: 2, awayGoals: 0 },
  { fixtureId: "m31", homeGoals: 0, awayGoals: 1 },
  { fixtureId: "m59", homeGoals: 3, awayGoals: 2 },
  { fixtureId: "m60", homeGoals: 0, awayGoals: 0 },
  // Group E — Germany 6, Ivory Coast 6, Ecuador 4 (best 3rd), Curaçao 1
  { fixtureId: "m10", homeGoals: 7, awayGoals: 1 },
  { fixtureId: "m9", homeGoals: 1, awayGoals: 0 },
  { fixtureId: "m33", homeGoals: 2, awayGoals: 1 },
  { fixtureId: "m34", homeGoals: 0, awayGoals: 0 },
  { fixtureId: "m55", homeGoals: 0, awayGoals: 2 },
  { fixtureId: "m56", homeGoals: 2, awayGoals: 1 },
  // Group F — Netherlands 7, Japan 5, Sweden 4, Tunisia 0
  { fixtureId: "m11", homeGoals: 2, awayGoals: 2 },
  { fixtureId: "m12", homeGoals: 5, awayGoals: 1 },
  { fixtureId: "m35", homeGoals: 5, awayGoals: 1 },
  { fixtureId: "m36", homeGoals: 0, awayGoals: 4 },
  { fixtureId: "m57", homeGoals: 1, awayGoals: 1 },
  { fixtureId: "m58", homeGoals: 1, awayGoals: 3 },
  // Group G — Belgium 5, Egypt 5, Iran 3, New Zealand 1
  { fixtureId: "m16", homeGoals: 1, awayGoals: 1 },
  { fixtureId: "m15", homeGoals: 2, awayGoals: 2 },
  { fixtureId: "m39", homeGoals: 0, awayGoals: 0 },
  { fixtureId: "m40", homeGoals: 1, awayGoals: 3 },
  { fixtureId: "m63", homeGoals: 1, awayGoals: 1 },
  { fixtureId: "m64", homeGoals: 1, awayGoals: 5 },
  // Group H — Spain 7, Cape Verde 3 (advanced without a win), Uruguay 2, Saudi Arabia 2
  { fixtureId: "m14", homeGoals: 0, awayGoals: 0 },
  { fixtureId: "m13", homeGoals: 1, awayGoals: 1 },
  { fixtureId: "m38", homeGoals: 4, awayGoals: 0 },
  { fixtureId: "m37", homeGoals: 2, awayGoals: 2 },
  { fixtureId: "m65", homeGoals: 0, awayGoals: 0 },
  { fixtureId: "m66", homeGoals: 0, awayGoals: 1 },
  // Group I — France 9, Norway 6, Senegal 3, Iraq 0
  { fixtureId: "m17", homeGoals: 3, awayGoals: 1 },
  { fixtureId: "m18", homeGoals: 1, awayGoals: 4 },
  { fixtureId: "m42", homeGoals: 3, awayGoals: 0 },
  { fixtureId: "m41", homeGoals: 3, awayGoals: 2 },
  { fixtureId: "m61", homeGoals: 1, awayGoals: 4 },
  { fixtureId: "m62", homeGoals: 5, awayGoals: 0 },
  // Group J — Argentina 9, Austria 4, Algeria 4 (best 3rd), Jordan 0
  { fixtureId: "m19", homeGoals: 3, awayGoals: 0 },
  { fixtureId: "m20", homeGoals: 3, awayGoals: 1 },
  { fixtureId: "m43", homeGoals: 2, awayGoals: 0 },
  { fixtureId: "m44", homeGoals: 1, awayGoals: 2 },
  { fixtureId: "m69", homeGoals: 3, awayGoals: 3 },
  { fixtureId: "m70", homeGoals: 1, awayGoals: 3 },
  // Group K — Colombia 7, Portugal 5, DR Congo 4 (best 3rd), Uzbekistan 0
  { fixtureId: "m23", homeGoals: 1, awayGoals: 1 },
  { fixtureId: "m24", homeGoals: 1, awayGoals: 3 },
  { fixtureId: "m47", homeGoals: 5, awayGoals: 0 },
  { fixtureId: "m48", homeGoals: 1, awayGoals: 0 },
  { fixtureId: "m71", homeGoals: 0, awayGoals: 0 },
  { fixtureId: "m72", homeGoals: 3, awayGoals: 1 },
  // Group L — England 7, Croatia 6, Ghana 4 (best 3rd), Panama 0
  { fixtureId: "m22", homeGoals: 4, awayGoals: 2 },
  { fixtureId: "m21", homeGoals: 1, awayGoals: 0 },
  { fixtureId: "m45", homeGoals: 0, awayGoals: 0 },
  { fixtureId: "m46", homeGoals: 0, awayGoals: 1 },
  { fixtureId: "m67", homeGoals: 0, awayGoals: 2 },
  { fixtureId: "m68", homeGoals: 2, awayGoals: 1 },
];

export interface RatingAdjustment {
  recentFormScore?: number;
  attackScore?: number;
  defenseScore?: number;
}

/**
 * Post-group-stage recalibration, keyed by team id, from each side's actual
 * three (or two, for J/K/L) group games.
 */
export const RATING_ADJUSTMENTS: Record<string, RatingAdjustment> = {
  // Group A
  mex: { recentFormScore: 82, defenseScore: 72 }, // won all 3, no goals conceded
  rsa: { recentFormScore: 66 },                    // advanced 2nd on 4 pts
  kor: { recentFormScore: 62 },                    // 3 pts, eliminated
  cze: { recentFormScore: 52 },                    // 1 pt, bottom
  // Group B
  can: { recentFormScore: 78, attackScore: 73 },   // 8 goals incl. 6-0 Qatar
  bih: { recentFormScore: 60 },                    // 4 pts but 3rd on GD
  qat: { recentFormScore: 48, defenseScore: 42 },  // conceded 10
  sui: { recentFormScore: 74, attackScore: 70 },   // won the group
  // Group C
  bra: { recentFormScore: 78 },                    // group winners, GA 1
  mar: { recentFormScore: 88 },                    // level on points with Brazil
  hai: { recentFormScore: 48, defenseScore: 38 },  // 0 pts, GA 8
  sco: { recentFormScore: 62 },                    // 3 pts
  // Group D
  usa: { recentFormScore: 80, attackScore: 73, defenseScore: 69 }, // topped a tight group
  par: { recentFormScore: 66 },                    // out on tiebreak
  aus: { recentFormScore: 70 },                    // advanced 2nd
  tur: { recentFormScore: 60, attackScore: 66 },   // beat USA but went out
  // Group E
  ger: { recentFormScore: 78, attackScore: 85 },   // won group despite losing to Ecuador
  cuw: { recentFormScore: 48, defenseScore: 38 },  // GA 9
  civ: { recentFormScore: 72 },                    // 6 pts, advanced
  ecu: { recentFormScore: 70 },                    // best 3rd, beat Germany
  // Group F
  ned: { recentFormScore: 78 },                    // won group, GF 10
  jpn: { recentFormScore: 82 },                    // strong 2nd
  swe: { recentFormScore: 74 },                    // best 3rd
  tun: { recentFormScore: 48, defenseScore: 50 },  // 0 pts, GA 12
  // Group G
  bel: { recentFormScore: 70 },                    // edged the group
  egy: { recentFormScore: 76 },                    // excellent, 5 pts
  irn: { recentFormScore: 62 },                    // three draws
  nzl: { recentFormScore: 58, defenseScore: 42 },  // GA 10
  // Group H
  esp: { recentFormScore: 80, attackScore: 87 },   // recovered to win group
  cpv: { recentFormScore: 78, defenseScore: 60 },  // advanced unbeaten without a win
  uru: { recentFormScore: 58 },                    // eliminated, underwhelming
  ksa: { recentFormScore: 58 },                    // eliminated
  // Group I
  fra: { recentFormScore: 86 },                    // 9 pts, GD +8
  nor: { recentFormScore: 88, attackScore: 83 },   // Haaland firing, 8 goals
  sen: { recentFormScore: 70 },                    // 3rd, beat Iraq 5-0
  irq: { recentFormScore: 48, defenseScore: 46 },  // 0 pts, GA 12
  // Group J (2 games)
  arg: { recentFormScore: 88 },                    // qualified, GA 0
  aut: { recentFormScore: 77 },                    // 3 pts
  alg: { recentFormScore: 64 },                    // 3 pts
  jor: { recentFormScore: 56 },                    // 0 pts
  // Group K (2 games)
  col: { recentFormScore: 80, attackScore: 76 },   // 2 wins, qualified
  por: { recentFormScore: 74 },                    // 5-0 Uzbekistan
  cod: { recentFormScore: 74 },                    // point off Portugal
  uzb: { recentFormScore: 56, defenseScore: 52 },  // GA 8
  // Group L (2 games)
  eng: { recentFormScore: 86, attackScore: 88, defenseScore: 80 },
  gha: { recentFormScore: 74 },                    // unbeaten, clean sheets
  cro: { recentFormScore: 68 },                    // beat Panama, lost to England
  pan: { recentFormScore: 62 },                    // 0 pts
};
