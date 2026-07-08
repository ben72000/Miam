/**
 * ARBITRAGE TRANSPARENT
 * Transforme les contributions brutes du scoring en :
 *  - why  : les 3 raisons dominantes (les plus fortes contributions positives)
 *  - trade: le compromis accepté (la plus forte contribution négative)
 * Règle produit : le moteur décide seul, mais montre toujours son raisonnement.
 */

import { detectConflict } from "./conflicts.js";

export function explain(contributions) {
  const positives = contributions
    .filter((c) => c.delta > 0 && c.fact)
    .sort((a, b) => (b.priority ? 1000 : b.delta) - (a.priority ? 1000 : a.delta));

  const negatives = contributions
    .filter((c) => c.delta < 0 && c.fact)
    .sort((a, b) => a.delta - b.delta);

  const { conflict } = detectConflict(contributions);

  // Le compromis affiché : d'abord le conflit d'axes nommé (plus parlant),
  // sinon le point négatif dominant.
  const trade = conflict ? [conflict] : negatives.slice(0, 1).map((c) => c.fact);

  return {
    why: positives.slice(0, 3).map((c) => c.fact),
    trade,
  };
}
