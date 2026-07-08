/**
 * API PUBLIQUE DU MOTEUR
 * L'interface ne connaît que ce fichier. Tout le reste peut évoluer
 * (nouveaux critères, stock, planification) sans toucher à l'UI.
 */

import { getContext } from "./context.js";
import { scoreRecipe } from "./scoring.js";
import { explain } from "./arbitrage.js";
import { emptySignals, recordRejection, recordValidation, learningLevel } from "./signals.js";

/**
 * Verdict : classement complet des recettes candidates.
 * @param constraints (Niveau 2, optionnel) ex. { maxTime: 20, maxCost: 3, noOven: true }
 * @returns [{ ...recipe, score, why, trade, violatesConstraints }] trié par score décroissant
 *
 * Principe anti-cul-de-sac : si TOUTES les recettes violent les contraintes,
 * on ne renvoie pas une liste vide — on classe quand même les moins pires,
 * et `allViolate` permet à l'UI de le dire honnêtement.
 */
export function getVerdict(recipes, { ctx = getContext(), mood = null, signals = emptySignals(), excluded = [], includeDesserts = false, constraints = {}, stock = [] } = {}) {
  const ranked = recipes
    .filter((r) => !excluded.includes(r.id))
    .filter((r) => includeDesserts || !r.category)
    .map((r) => {
      const { score, contributions, violatesConstraints, stock: stockMatch } = scoreRecipe(r, ctx, mood, signals, constraints, stock);
      const { why, trade } = explain(contributions);
      return { ...r, score, why, trade, violatesConstraints, stockMatch };
    })
    .sort((a, b) => b.score - a.score);

  const hasConstraints = Object.keys(constraints).length > 0;
  ranked.allViolate = hasConstraints && ranked.every((r) => r.violatesConstraints);
  return ranked;
}

export { getContext, emptySignals, recordRejection, recordValidation, learningLevel };
export { CONSTRAINT_KEYS } from "./constraints.js";
export { stockMatch } from "./stock.js";
export { planWeek } from "./planner.js";
export { INGREDIENTS } from "../data/ingredients.js";
