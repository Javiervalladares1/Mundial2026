/**
 * Real squad-availability news for the 2026 World Cup, per injury trackers
 * (ESPN, Sports Injury Central, FOX, sportsgambler.com) as of 8 July 2026 —
 * the eve of the quarterfinals. Quarterfinalists carry current news; entries
 * for eliminated teams are historical and no longer affect live predictions.
 *
 * `injuryImpact` is a 0-10 estimate of how much the absences weaken the squad
 * (10 = severely weakened). It feeds the strength model as a baseline; a manual
 * override in Settings always takes precedence. Editable as news develops.
 */

export interface SquadNews {
  injuries: string[];
  injuryImpact: number;
}

export const SQUAD_NEWS: Record<string, SquadNews> = {
  // ===== Quarterfinalists (current, 8 July) =====
  // Tchouaméni major doubt (adductor/thigh muscle tear); Ekitike (Achilles) out.
  fra: {
    injuries: ["Aurélien Tchouaméni (muscle tear, major doubt)", "Hugo Ekitike (Achilles, out)"],
    injuryImpact: 3,
  },
  // Saibari major doubt after a hamstring injury vs Canada.
  mar: {
    injuries: ["Ismael Saibari (hamstring, major doubt)"],
    injuryImpact: 2,
  },
  // Onana ruled out for the tournament (ACL vs USA).
  bel: {
    injuries: ["Amadou Onana (ACL, out for tournament)"],
    injuryImpact: 3,
  },
  // Pino recovered; Fermín López (metatarsal) still out.
  esp: {
    injuries: ["Fermín López (metatarsal, out)", "Yeremy Pino (recovered, available)"],
    injuryImpact: 1,
  },
  // Henderson out (broken arm); Reece James still working back from a hamstring strain.
  eng: {
    injuries: ["Jordan Henderson (broken arm, out)", "Reece James (hamstring, doubt)"],
    injuryImpact: 2,
  },
  // No reported absences for Argentina, Norway or Switzerland.

  // ===== Eliminated teams (historical) =====
  // Rodrygo (ACL) and Militão (hamstring) out for the tournament; Estêvão off
  // the squad; Neymar (calf) sidelined ~3 weeks and missed the opener.
  bra: {
    injuries: ["Rodrygo (ACL, out)", "Éder Militão (hamstring, out)", "Estêvão (hamstring, out)", "Neymar (calf)"],
    injuryImpact: 5,
  },
  // de Ligt (back surgery) and Timber out; Xavi Simons unavailable.
  ned: {
    injuries: ["Matthijs de Ligt (back, out)", "Jurriën Timber (out)", "Xavi Simons (out)"],
    injuryImpact: 4,
  },
  // Talisman Kudus ruled out — a major blow for Ghana.
  gha: {
    injuries: ["Mohammed Kudus (out)"],
    injuryImpact: 4,
  },
  // Mitoma (hamstring) off the squad; Minamino (ACL) out.
  jpn: {
    injuries: ["Kaoru Mitoma (hamstring, out)", "Takumi Minamino (ACL, out)"],
    injuryImpact: 3.5,
  },
  // Star left-back Davies in doubt; missed the opener vs Bosnia.
  can: {
    injuries: ["Alphonso Davies (doubt)"],
    injuryImpact: 3.5,
  },
  // Gnabry (adductor) and Karl (thigh) ruled out.
  ger: {
    injuries: ["Serge Gnabry (adductor, out)", "Lennart Karl (thigh, out)"],
    injuryImpact: 2,
  },
};
