/**
 * ARBITRAGE DE CONFLITS MULTICRITÈRES
 * ------------------------------------
 * Le contrat exige que le moteur arbitre entre contraintes CONTRADICTOIRES
 * (rapide vs économique, sain vs gourmand, simple vs batch…).
 *
 * Chaque contribution du scoring porte un `axis`. Un conflit existe sur une
 * recette quand un axe pousse fort dans un sens pendant qu'un axe opposé
 * pousse dans l'autre. On ne se contente pas d'additionner : on NOMME la
 * tension et on dit ce que le moteur a privilégié — c'est ce qui transforme
 * une somme pondérée en arbitrage lisible.
 */

// Axes opposables : chaque paire est une tension classique en cuisine du quotidien.
const OPPOSING_PAIRS = [
  ["temps", "economie",  "rapide", "économique"],
  ["sante", "plaisir",   "léger", "gourmand"],
  ["effort", "batch",    "simple", "batch cooking"],
  ["temps", "plaisir",   "rapide", "gourmand"],
];

const POS = 6;  // seuil : au-delà, un axe « tire » nettement dans un sens

/** Regroupe les deltas par axe. */
function byAxis(contributions) {
  const m = {};
  for (const c of contributions) {
    if (!c.axis) continue;
    m[c.axis] = (m[c.axis] || 0) + c.delta;
  }
  return m;
}

/**
 * Détecte le conflit dominant d'une recette et formule l'arbitrage rendu.
 * @returns { conflict: string|null } phrase du type
 *   « compromis rapide / économique : le moteur a privilégié rapide »
 */
export function detectConflict(contributions) {
  const axes = byAxis(contributions);
  let best = null;

  for (const [a, b, labelA, labelB] of OPPOSING_PAIRS) {
    const va = axes[a] || 0;
    const vb = axes[b] || 0;
    // Vraie tension : un axe positif franc, l'autre négatif franc.
    if (va >= POS && vb <= -POS) {
      const strength = va - vb;
      if (!best || strength > best.strength)
        best = { strength, kept: labelA, dropped: labelB };
    } else if (vb >= POS && va <= -POS) {
      const strength = vb - va;
      if (!best || strength > best.strength)
        best = { strength, kept: labelB, dropped: labelA };
    }
  }

  if (!best) return { conflict: null };
  return { conflict: `compromis ${best.kept} / ${best.dropped} : le moteur a privilégié « ${best.kept} »` };
}
