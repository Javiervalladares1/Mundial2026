import type { GroupId, Team } from "../types";
import { CONFEDERATION, WORLD_CUP_HISTORY } from "./worldCupHistory";
import { RATING_ADJUSTMENTS } from "./groupStageResults";
import { KNOCKOUT_RATING_ADJUSTMENTS, PENALTY_RATINGS } from "./knockoutStage";
import { SQUAD_NEWS } from "./injuries";

/**
 * Base team data. All ratings are ESTIMATED (no live API) and editable here.
 * Scores are 0-100 unless noted. FIFA ranking and Elo are approximations of
 * pre-tournament values; update them manually as real data becomes available.
 */
type TeamRow = [
  id: string,
  name: string,
  flag: string,
  group: GroupId,
  fifaRanking: number,
  eloRating: number,
  marketValueScore: number,
  attackScore: number,
  defenseScore: number,
  recentFormScore: number,
  playerQualityScore: number,
  chemistryScore: number,
  experienceScore: number,
  averageAge: number,
  climateAdaptation: number,
  altitudeAdaptation: number,
  keyPlayers: string[],
];

const ROWS: TeamRow[] = [
  // Group A
  ["mex", "Mexico", "🇲🇽", "A", 15, 1805, 55, 70, 68, 70, 68, 75, 80, 27.5, 75, 95, ["Santiago Giménez", "Edson Álvarez", "Raúl Jiménez"]],
  ["rsa", "South Africa", "🇿🇦", "A", 59, 1630, 25, 58, 60, 65, 52, 68, 55, 26.8, 70, 80, ["Percy Tau", "Ronwen Williams"]],
  ["kor", "South Korea", "🇰🇷", "A", 22, 1745, 60, 68, 64, 68, 70, 72, 75, 27.2, 65, 50, ["Son Heung-min", "Lee Kang-in", "Kim Min-jae"]],
  ["cze", "Czech Republic", "🇨🇿", "A", 41, 1705, 48, 62, 63, 62, 58, 65, 60, 26.9, 50, 45, ["Patrik Schick", "Tomáš Souček"]],
  // Group B
  ["can", "Canada", "🇨🇦", "B", 27, 1735, 50, 66, 65, 72, 64, 74, 60, 26.5, 55, 50, ["Alphonso Davies", "Jonathan David"]],
  ["bih", "Bosnia and Herzegovina", "🇧🇦", "B", 70, 1615, 30, 58, 56, 60, 54, 62, 58, 28.0, 55, 55, ["Edin Džeko", "Ermedin Demirović"]],
  ["qat", "Qatar", "🇶🇦", "B", 53, 1585, 18, 52, 52, 55, 48, 70, 55, 27.8, 90, 35, ["Akram Afif", "Almoez Ali"]],
  ["sui", "Switzerland", "🇨🇭", "B", 17, 1785, 65, 67, 70, 65, 66, 72, 75, 27.6, 50, 75, ["Granit Xhaka", "Dan Ndoye"]],
  // Group C
  ["bra", "Brazil", "🇧🇷", "C", 5, 2000, 90, 88, 80, 75, 90, 70, 90, 26.8, 85, 70, ["Vinícius Júnior", "Rodrygo", "Alisson"]],
  ["mar", "Morocco", "🇲🇦", "C", 11, 1855, 72, 74, 82, 85, 76, 85, 75, 26.5, 80, 60, ["Achraf Hakimi", "Brahim Díaz"]],
  ["hai", "Haiti", "🇭🇹", "C", 84, 1510, 10, 45, 42, 60, 40, 60, 35, 26.0, 85, 40, ["Duckens Nazon", "Danley Jean Jacques"]],
  ["sco", "Scotland", "🏴󠁧󠁢󠁳󠁣󠁴󠁿", "C", 38, 1700, 52, 60, 62, 66, 60, 74, 55, 27.9, 40, 40, ["Scott McTominay", "Andy Robertson", "John McGinn"]],
  // Group D
  ["usa", "United States", "🇺🇸", "D", 14, 1790, 62, 68, 67, 68, 66, 70, 70, 25.9, 70, 60, ["Christian Pulisic", "Weston McKennie"]],
  ["par", "Paraguay", "🇵🇾", "D", 43, 1715, 35, 58, 68, 72, 55, 76, 60, 27.3, 75, 65, ["Miguel Almirón", "Julio Enciso"]],
  ["aus", "Australia", "🇦🇺", "D", 25, 1720, 40, 60, 66, 68, 56, 74, 70, 27.4, 75, 45, ["Jackson Irvine", "Mathew Ryan"]],
  ["tur", "Turkey", "🇹🇷", "D", 26, 1765, 70, 72, 60, 72, 72, 66, 55, 26.2, 65, 50, ["Arda Güler", "Hakan Çalhanoğlu", "Kenan Yıldız"]],
  // Group E
  ["ger", "Germany", "🇩🇪", "E", 9, 1900, 85, 82, 76, 72, 84, 68, 90, 26.9, 50, 45, ["Jamal Musiala", "Florian Wirtz", "Joshua Kimmich"]],
  ["cuw", "Curaçao", "🇨🇼", "E", 82, 1500, 12, 46, 44, 65, 42, 65, 30, 27.5, 85, 35, ["Leandro Bacuna", "Tahith Chong"]],
  ["civ", "Ivory Coast", "🇨🇮", "E", 42, 1690, 45, 64, 64, 70, 60, 70, 60, 26.4, 88, 50, ["Franck Kessié", "Simon Adingra", "Sébastien Haller"]],
  ["ecu", "Ecuador", "🇪🇨", "E", 23, 1780, 55, 62, 76, 74, 64, 76, 55, 25.6, 78, 92, ["Moisés Caicedo", "Piero Hincapié"]],
  // Group F
  ["ned", "Netherlands", "🇳🇱", "F", 7, 1935, 84, 80, 78, 76, 80, 74, 82, 26.7, 45, 45, ["Virgil van Dijk", "Frenkie de Jong", "Cody Gakpo"]],
  ["jpn", "Japan", "🇯🇵", "F", 18, 1805, 66, 72, 70, 80, 70, 80, 72, 26.6, 70, 50, ["Takefusa Kubo", "Kaoru Mitoma", "Wataru Endo"]],
  ["swe", "Sweden", "🇸🇪", "F", 36, 1710, 60, 70, 60, 64, 68, 66, 60, 26.5, 40, 40, ["Alexander Isak", "Viktor Gyökeres", "Dejan Kulusevski"]],
  ["tun", "Tunisia", "🇹🇳", "F", 45, 1650, 28, 54, 64, 68, 50, 70, 62, 27.1, 85, 45, ["Hannibal Mejbri", "Elias Achouri"]],
  // Group G
  ["bel", "Belgium", "🇧🇪", "G", 8, 1865, 78, 78, 70, 70, 78, 65, 82, 27.4, 50, 45, ["Kevin De Bruyne", "Jérémy Doku", "Romelu Lukaku"]],
  ["egy", "Egypt", "🇪🇬", "G", 32, 1680, 42, 62, 66, 74, 62, 72, 65, 27.6, 88, 50, ["Mohamed Salah", "Omar Marmoush"]],
  ["irn", "Iran", "🇮🇷", "G", 20, 1725, 32, 60, 66, 68, 56, 74, 72, 28.3, 80, 70, ["Mehdi Taremi", "Sardar Azmoun"]],
  ["nzl", "New Zealand", "🇳🇿", "G", 86, 1505, 14, 48, 50, 66, 44, 70, 40, 26.3, 55, 40, ["Chris Wood", "Matthew Garbett"]],
  // Group H
  ["esp", "Spain", "🇪🇸", "H", 1, 2080, 95, 90, 84, 90, 92, 88, 85, 25.8, 70, 50, ["Lamine Yamal", "Pedri", "Rodri"]],
  ["cpv", "Cape Verde", "🇨🇻", "H", 68, 1560, 12, 50, 54, 72, 44, 72, 35, 27.7, 85, 45, ["Ryan Mendes", "Willy Semedo"]],
  ["ksa", "Saudi Arabia", "🇸🇦", "H", 58, 1580, 25, 52, 56, 60, 48, 68, 60, 27.5, 92, 50, ["Salem Al-Dawsari", "Firas Al-Buraikan"]],
  ["uru", "Uruguay", "🇺🇾", "H", 16, 1830, 70, 72, 78, 70, 74, 72, 78, 26.9, 70, 70, ["Federico Valverde", "Darwin Núñez", "Ronald Araújo"]],
  // Group I
  ["fra", "France", "🇫🇷", "I", 3, 2030, 97, 88, 84, 78, 92, 70, 90, 26.3, 60, 50, ["Kylian Mbappé", "Ousmane Dembélé", "Aurélien Tchouaméni"]],
  ["sen", "Senegal", "🇸🇳", "I", 19, 1760, 58, 68, 72, 76, 66, 76, 68, 26.7, 88, 50, ["Sadio Mané", "Pape Matar Sarr", "Nicolas Jackson"]],
  ["irq", "Iraq", "🇮🇶", "I", 57, 1565, 15, 50, 56, 62, 44, 68, 50, 27.0, 88, 45, ["Aymen Hussein", "Ali Jasim"]],
  ["nor", "Norway", "🇳🇴", "I", 29, 1800, 75, 80, 64, 84, 76, 72, 45, 26.0, 35, 40, ["Erling Haaland", "Martin Ødegaard", "Antonio Nusa"]],
  // Group J
  ["arg", "Argentina", "🇦🇷", "J", 2, 2050, 86, 86, 84, 86, 88, 90, 92, 28.0, 70, 75, ["Lionel Messi", "Julián Álvarez", "Enzo Fernández"]],
  ["alg", "Algeria", "🇩🇿", "J", 34, 1700, 44, 64, 62, 72, 60, 70, 60, 27.8, 88, 55, ["Riyad Mahrez", "Amine Gouiri"]],
  ["aut", "Austria", "🇦🇹", "J", 24, 1770, 62, 70, 68, 74, 64, 78, 58, 27.2, 45, 60, ["Marcel Sabitzer", "Christoph Baumgartner", "David Alaba"]],
  ["jor", "Jordan", "🇯🇴", "J", 64, 1550, 10, 48, 54, 66, 42, 70, 40, 27.3, 88, 60, ["Mousa Al-Taamari", "Yazan Al-Naimat"]],
  // Group K
  ["por", "Portugal", "🇵🇹", "K", 6, 1960, 92, 86, 78, 78, 88, 74, 85, 26.9, 70, 50, ["Cristiano Ronaldo", "Bruno Fernandes", "Bernardo Silva"]],
  ["cod", "DR Congo", "🇨🇩", "K", 56, 1640, 30, 58, 60, 74, 52, 68, 45, 26.8, 85, 60, ["Cédric Bakambu", "Yoane Wissa"]],
  ["uzb", "Uzbekistan", "🇺🇿", "K", 55, 1610, 22, 54, 60, 70, 48, 72, 45, 26.2, 75, 55, ["Abdukodir Khusanov", "Eldor Shomurodov"]],
  ["col", "Colombia", "🇨🇴", "K", 13, 1840, 68, 74, 72, 76, 72, 76, 70, 27.5, 80, 85, ["Luis Díaz", "James Rodríguez", "Jhon Durán"]],
  // Group L
  ["eng", "England", "🏴󠁧󠁢󠁥󠁮󠁧󠁿", "L", 4, 2010, 98, 86, 82, 82, 90, 72, 80, 26.2, 45, 45, ["Jude Bellingham", "Harry Kane", "Bukayo Saka"]],
  ["cro", "Croatia", "🇭🇷", "L", 10, 1830, 64, 70, 72, 72, 70, 80, 85, 28.6, 60, 50, ["Luka Modrić", "Joško Gvardiol"]],
  ["gha", "Ghana", "🇬🇭", "L", 73, 1630, 40, 62, 56, 68, 58, 64, 60, 25.9, 88, 55, ["Mohammed Kudus", "Thomas Partey"]],
  ["pan", "Panama", "🇵🇦", "L", 30, 1645, 18, 54, 60, 72, 46, 74, 50, 27.4, 85, 50, ["Adalberto Carrasquilla", "Michael Murillo"]],
];

/**
 * Advanced attributes (all ESTIMATED, editable): goalkeeper, set-piece threat,
 * squad depth, coach quality, big-game experience. Kept in a separate map so
 * the base rows above stay readable. Tuple order:
 * [goalkeeperRating, setPieceRating, squadDepth, coachRating, bigGameExperience]
 */
const ADVANCED: Record<string, [number, number, number, number, number]> = {
  // Group A
  mex: [70, 66, 70, 70, 72], rsa: [62, 60, 52, 58, 45], kor: [66, 64, 64, 68, 66], cze: [72, 70, 60, 64, 60],
  // Group B
  can: [64, 62, 60, 66, 50], bih: [62, 64, 54, 58, 52], qat: [60, 58, 55, 64, 50], sui: [78, 68, 72, 72, 72],
  // Group C
  bra: [88, 74, 90, 74, 88], mar: [84, 76, 75, 80, 72], hai: [50, 50, 35, 50, 35], sco: [66, 72, 58, 66, 52],
  // Group D
  usa: [70, 64, 68, 66, 58], par: [66, 70, 60, 68, 60], aus: [72, 66, 60, 70, 60], tur: [70, 66, 66, 64, 56],
  // Group E
  ger: [80, 78, 84, 70, 86], cuw: [50, 52, 35, 52, 35], civ: [64, 66, 64, 66, 58], ecu: [70, 70, 60, 66, 58],
  // Group F
  ned: [80, 78, 80, 74, 80], jpn: [70, 68, 72, 74, 62], swe: [66, 70, 62, 64, 58], tun: [64, 64, 56, 64, 56],
  // Group G
  bel: [86, 72, 76, 66, 78], egy: [66, 68, 62, 66, 60], irn: [70, 70, 66, 66, 64], nzl: [56, 56, 42, 56, 40],
  // Group H
  esp: [80, 84, 88, 80, 82], cpv: [54, 56, 36, 56, 35], ksa: [58, 56, 55, 62, 50], uru: [72, 78, 70, 70, 78],
  // Group I
  fra: [86, 84, 92, 78, 88], sen: [84, 72, 70, 70, 66], irq: [56, 56, 50, 60, 45], nor: [70, 80, 64, 66, 50],
  // Group J
  arg: [88, 84, 86, 82, 92], alg: [66, 70, 62, 66, 58], aut: [70, 72, 66, 70, 58], jor: [56, 58, 45, 60, 45],
  // Group K
  por: [84, 78, 88, 72, 80], cod: [62, 64, 58, 62, 50], uzb: [60, 62, 55, 62, 48], col: [74, 74, 72, 72, 66],
  // Group L
  eng: [84, 84, 90, 72, 80], cro: [78, 72, 70, 70, 82], gha: [62, 64, 60, 62, 56], pan: [62, 62, 50, 62, 48],
};

export const TEAMS: Team[] = ROWS.map((r) => {
  const adv = ADVANCED[r[0]] ?? [60, 60, 55, 60, 50];
  // Recalibration layers: group-stage form, then knockout-stage form on top.
  const groupAdj = RATING_ADJUSTMENTS[r[0]] ?? {};
  const md1 = { ...groupAdj, ...KNOCKOUT_RATING_ADJUSTMENTS[r[0]] };
  return {
    id: r[0],
    name: r[1],
    flag: r[2],
    group: r[3],
    confederation: CONFEDERATION[r[0]],
    worldCup: WORLD_CUP_HISTORY[r[0]],
    fifaRanking: r[4],
    eloRating: r[5],
    marketValueScore: r[6],
    attackScore: md1.attackScore ?? r[7],
    defenseScore: md1.defenseScore ?? r[8],
    recentFormScore: md1.recentFormScore ?? r[9],
    playerQualityScore: r[10],
    chemistryScore: r[11],
    experienceScore: r[12],
    averageAge: r[13],
    goalkeeperRating: adv[0],
    setPieceRating: adv[1],
    squadDepth: adv[2],
    coachRating: adv[3],
    bigGameExperience: adv[4],
    penaltyRating: PENALTY_RATINGS[r[0]] ?? 60,
    climateAdaptation: r[14],
    altitudeAdaptation: r[15],
    keyPlayers: r[16],
    injuries: SQUAD_NEWS[r[0]]?.injuries ?? [],
    baseInjuryImpact: SQUAD_NEWS[r[0]]?.injuryImpact ?? 0,
    fairPlayPoints: 0,
  };
});

export const TEAMS_BY_ID: Record<string, Team> = Object.fromEntries(
  TEAMS.map((t) => [t.id, t]),
);

/** Host nations get a home-advantage boost when playing in their own country. */
export const HOST_TEAM_COUNTRY: Record<string, string> = {
  mex: "Mexico",
  usa: "United States",
  can: "Canada",
};
