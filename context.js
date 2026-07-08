/**
 * NIVEAU 0 — Contexte inféré, zéro saisie.
 * Socle de signaux disponibles « à froid » : heure, jour, saison,
 * météo (dérivée de la saison en attendant une API météo réelle).
 */

const DAYS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];

export function getSeason(month) {
  if (month >= 5 && month <= 8) return "été";
  if (month >= 2 && month <= 4) return "printemps";
  if (month >= 9 && month <= 10) return "automne";
  return "hiver";
}

export function getContext(now = new Date()) {
  const h = now.getHours();
  const day = now.getDay();
  const season = getSeason(now.getMonth());
  const hot = season === "été";

  return {
    now: now.getTime(),
    hour: h,
    meal:
      h < 11 ? "déjeuner (à préparer)"
      : h < 15 ? "déjeuner"
      : h < 22 ? "dîner"
      : "dîner tardif",
    dayName: DAYS[day],
    weekend: day === 0 || day === 6,
    evening: h >= 17,
    season,
    hot,
    weatherLabel: hot ? "il fait chaud" : season === "hiver" ? "il fait froid" : "météo douce",
  };
}
