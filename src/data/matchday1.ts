/**
 * Matchday 1 of the 2026 World Cup (group stage, first round) — REAL results
 * and the rating recalibration they justify.
 *
 * Scores verified against multiple outlets (FIFA, ESPN, Yahoo Sports, NBC,
 * CBS, Al Jazeera) for matches played 11–18 June 2026.
 *
 * `RATING_ADJUSTMENTS` only lists fields that change after matchday 1. These
 * are measured analyst tweaks, not wholesale rewrites — one match is a small
 * sample, so form moves by single digits and attack/defense only shift for the
 * clearest blow-outs/clean sheets. Applied on top of the base data in teams.ts.
 */

export interface OfficialResult {
  fixtureId: string;
  homeGoals: number;
  awayGoals: number;
}

/** Scores oriented to each fixture's (home, away) as defined in fixtures.ts. */
export const OFFICIAL_RESULTS: OfficialResult[] = [
  { fixtureId: "m1", homeGoals: 2, awayGoals: 0 },   // Mexico 2-0 South Africa
  { fixtureId: "m2", homeGoals: 2, awayGoals: 1 },   // South Korea 2-1 Czech Republic
  { fixtureId: "m3", homeGoals: 1, awayGoals: 1 },   // Canada 1-1 Bosnia & Herzegovina
  { fixtureId: "m4", homeGoals: 4, awayGoals: 1 },   // United States 4-1 Paraguay
  { fixtureId: "m5", homeGoals: 0, awayGoals: 1 },   // Haiti 0-1 Scotland
  { fixtureId: "m6", homeGoals: 2, awayGoals: 0 },   // Australia 2-0 Turkey
  { fixtureId: "m7", homeGoals: 1, awayGoals: 1 },   // Brazil 1-1 Morocco
  { fixtureId: "m8", homeGoals: 1, awayGoals: 1 },   // Qatar 1-1 Switzerland
  { fixtureId: "m9", homeGoals: 1, awayGoals: 0 },   // Ivory Coast 1-0 Ecuador
  { fixtureId: "m10", homeGoals: 7, awayGoals: 1 },  // Germany 7-1 Curaçao
  { fixtureId: "m11", homeGoals: 2, awayGoals: 2 },  // Netherlands 2-2 Japan
  { fixtureId: "m12", homeGoals: 5, awayGoals: 1 },  // Sweden 5-1 Tunisia
  { fixtureId: "m13", homeGoals: 1, awayGoals: 1 },  // Saudi Arabia 1-1 Uruguay
  { fixtureId: "m14", homeGoals: 0, awayGoals: 0 },  // Spain 0-0 Cape Verde
  { fixtureId: "m15", homeGoals: 2, awayGoals: 2 },  // Iran 2-2 New Zealand
  { fixtureId: "m16", homeGoals: 1, awayGoals: 1 },  // Belgium 1-1 Egypt
  { fixtureId: "m17", homeGoals: 3, awayGoals: 1 },  // France 3-1 Senegal
  { fixtureId: "m18", homeGoals: 1, awayGoals: 4 },  // Iraq 1-4 Norway
  { fixtureId: "m19", homeGoals: 3, awayGoals: 0 },  // Argentina 3-0 Algeria
  { fixtureId: "m20", homeGoals: 3, awayGoals: 1 },  // Austria 3-1 Jordan
  { fixtureId: "m21", homeGoals: 1, awayGoals: 0 },  // Ghana 1-0 Panama
  { fixtureId: "m22", homeGoals: 4, awayGoals: 2 },  // England 4-2 Croatia
  { fixtureId: "m23", homeGoals: 1, awayGoals: 1 },  // Portugal 1-1 DR Congo
  { fixtureId: "m24", homeGoals: 1, awayGoals: 3 },  // Uzbekistan 1-3 Colombia
];

export interface RatingAdjustment {
  recentFormScore?: number;
  attackScore?: number;
  defenseScore?: number;
}

/** Post-matchday-1 overrides, keyed by team id. Rationale in the comments. */
export const RATING_ADJUSTMENTS: Record<string, RatingAdjustment> = {
  // Group A
  mex: { recentFormScore: 73 },                       // controlled 2-0 over South Africa
  rsa: { recentFormScore: 62 },                       // beaten by the hosts
  kor: { recentFormScore: 72 },                       // came from behind to win 2-1
  cze: { recentFormScore: 58 },                       // lost a winnable game
  // Group B
  can: { recentFormScore: 69 },                       // only drew at home vs Bosnia
  bih: { recentFormScore: 63 },                       // earned a road point
  qat: { recentFormScore: 62 },                       // big overperformance holding Switzerland
  sui: { recentFormScore: 60 },                       // flat, dropped points vs Qatar
  // Group C
  bra: { recentFormScore: 71 },                       // favourites held to a draw
  mar: { recentFormScore: 87 },                       // strong point against Brazil
  hai: { recentFormScore: 58 },                       // narrow loss
  sco: { recentFormScore: 70 },                       // ground out a 1-0 win
  // Group D
  usa: { recentFormScore: 76, attackScore: 72 },      // emphatic 4-1, attack clicked
  par: { recentFormScore: 64 },                       // overrun by USA
  aus: { recentFormScore: 74 },                       // upset Turkey 2-0
  tur: { recentFormScore: 64 },                       // disappointing loss
  // Group E
  ger: { recentFormScore: 78, attackScore: 85 },      // ruthless 7-1, attack elite
  cuw: { recentFormScore: 52, defenseScore: 38 },     // shipped seven goals
  civ: { recentFormScore: 74 },                       // beat higher-rated Ecuador
  ecu: { recentFormScore: 69 },                       // off-colour defeat
  // Group F
  ned: { recentFormScore: 73 },                       // only drew with Japan
  jpn: { recentFormScore: 82 },                       // excellent point vs Netherlands
  swe: { recentFormScore: 74, attackScore: 74 },      // five-goal statement
  tun: { recentFormScore: 58, defenseScore: 58 },     // conceded five
  // Group G
  bel: { recentFormScore: 66 },                       // underwhelming draw with Egypt
  egy: { recentFormScore: 76 },                       // earned point vs Belgium
  irn: { recentFormScore: 63 },                       // dropped points vs New Zealand
  nzl: { recentFormScore: 70 },                       // big point on debut group game
  // Group H
  esp: { recentFormScore: 82, attackScore: 87 },      // stunned 0-0, attack misfired
  cpv: { recentFormScore: 78, defenseScore: 60 },     // heroic clean sheet vs Spain
  ksa: { recentFormScore: 66 },                       // held Uruguay
  uru: { recentFormScore: 64 },                       // underperformed, only a draw
  // Group I
  fra: { recentFormScore: 82 },                       // convincing 3-1
  sen: { recentFormScore: 70 },                       // beaten by France
  irq: { recentFormScore: 54, defenseScore: 50 },     // conceded four
  nor: { recentFormScore: 88, attackScore: 83 },      // Haaland & co. ran riot, 4-1
  // Group J
  arg: { recentFormScore: 88 },                       // comfortable 3-0
  alg: { recentFormScore: 64 },                       // shut out by Argentina
  aut: { recentFormScore: 77 },                       // solid 3-1
  jor: { recentFormScore: 60 },                       // beaten on debut game
  // Group K
  por: { recentFormScore: 72 },                       // held by DR Congo, flat display
  cod: { recentFormScore: 78 },                       // first-ever WC point vs Portugal
  uzb: { recentFormScore: 64 },                       // lost on debut
  col: { recentFormScore: 80, attackScore: 76 },      // controlled 3-1
  // Group L
  eng: { recentFormScore: 86, attackScore: 88, defenseScore: 80 }, // 4-2 thriller, leaky but lethal
  cro: { recentFormScore: 68 },                       // conceded four
  gha: { recentFormScore: 72 },                       // last-gasp winner
  pan: { recentFormScore: 68 },                       // narrow late loss
};
