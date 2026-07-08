/**
 * CONTRAINTES DU NIVEAU 2 (optimisation)
 * ---------------------------------------
 * Contraintes explicites que l'utilisateur PEUT activer (temps max, budget
 * max, matériel dispo…). Principe directeur, conforme au contrat :
 *
 *   Une contrainte ne BLOQUE jamais une recette. Elle la pénalise fortement
 *   et l'explique. Si toutes les recettes la violent, le moteur propose quand
 *   même la moins pire — jamais de cul-de-sac, jamais d'écran vide.
 *
 * Toutes les contraintes sont silencieuses par défaut (constraints = {}).
 * Le moteur les pondère ; l'UI ne les montre que si l'utilisateur les ouvre.
 */

// Chaque contrainte : à quel point la recette la dépasse → pénalité proportionnelle,
// et un fact d'arbitrage. La pénalité est forte (relègue en bas) mais finie
// (le score reste calculé, la recette reste atteignable).
const CONSTRAINT_RULES = {
  // Temps total maximum (minutes)
  maxTime: (recipe, limit) => {
    if (recipe.time <= limit) return null;
    const over = recipe.time - limit;
    return { delta: -Math.min(45, 12 + over * 1.2), axis: "temps",
             fact: `${recipe.time} min, au-delà de ta limite de ${limit} min` };
  },
  // Budget maximum par portion (€)
  maxCost: (recipe, limit) => {
    if (recipe.cost <= limit) return null;
    const over = recipe.cost - limit;
    return { delta: -Math.min(40, 10 + over * 12), axis: "economie",
             fact: `~${recipe.cost.toFixed(2)} €/pers, au-dessus de ton budget de ${limit.toFixed(2)} €` };
  },
  // Sans four (ex. panne, canicule, studio) — dishes n'est pas le four : on cible le tag/temps de cuisson
  noOven: (recipe, active) => {
    if (!active) return null;
    const usesOven = (recipe.tags || []).includes("four") || (!recipe.hot ? false : recipe.time - recipe.active > 25);
    if (!usesOven) return null;
    return { delta: -30, axis: "effort", fact: "nécessite le four" };
  },
  // Effort maximal (1 = zéro effort … 3 = sportif)
  maxEffort: (recipe, limit) => {
    if (recipe.effort <= limit) return null;
    return { delta: -18 * (recipe.effort - limit), axis: "effort",
             fact: `plus exigeant que le niveau d'effort choisi` };
  },
};

/**
 * Produit les contributions de contrainte pour une recette.
 * @param constraints ex. { maxTime: 20, maxCost: 3, noOven: true }
 * @returns { contributions[], violated: bool } — violated = au moins une contrainte dépassée
 */
export function applyConstraints(recipe, constraints = {}) {
  const contributions = [];
  let violated = false;
  for (const [key, value] of Object.entries(constraints)) {
    const rule = CONSTRAINT_RULES[key];
    if (!rule || value == null || value === false) continue;
    const contrib = rule(recipe, value);
    if (contrib) {
      contributions.push({ ...contrib, constraint: key });
      violated = true;
    }
  }
  return { contributions, violated };
}

export const CONSTRAINT_KEYS = Object.keys(CONSTRAINT_RULES);
