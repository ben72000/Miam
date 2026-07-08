/**
 * PLANIFICATION HEBDOMADAIRE (Niveau 3 avancé)
 * ---------------------------------------------
 * Génère une semaine cohérente de dîners EN UN SEUL TAP, sans aucune question.
 * Conforme au contrat :
 *  - Zéro configuration requise : days=5 par défaut, aucun formulaire.
 *  - Réutilise le moteur (scoreRecipe) : le plan hérite du contexte, de la
 *    fatigue alimentaire, du stock et de l'arbitrage — pas de logique parallèle.
 *  - La variété est structurelle : le plan applique la non-répétition et la
 *    rotation des protéines au fil des jours (le contrat cite « variété »).
 *  - Optionnel : un mode batch privilégie les plats batch-compatibles et
 *    consolide les courses. Silencieux par défaut.
 *
 * Le planificateur ne remplace pas le verdict quotidien : c'est une vue
 * supplémentaire, que l'utilisateur ouvre s'il le souhaite.
 */

import { scoreRecipe } from "./scoring.js";
import { INGREDIENTS } from "../data/ingredients.js";

const DAY_MS = 86_400_000;
const DAY_NAMES = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];

/**
 * Génère un plan de `days` jours.
 * @param recipes base complète
 * @param opts { ctx, signals, stock, days=5, batchMode=false }
 * @returns { days:[{ dayName, recipe, why, trade }], shopping, batchCount }
 *
 * Algorithme glouton avec fatigue simulée : à chaque jour, on rejoue le
 * scoring en injectant les plats déjà planifiés comme « historique », de
 * sorte que la non-répétition et la rotation des protéines s'appliquent
 * exactement comme dans le verdict réel.
 */
export function planWeek(recipes, { ctx = {}, signals = { proteinRejects: {}, proteinLikes: {}, history: [] }, stock = [], days = 5, batchMode = false } = {}) {
  const pool = recipes.filter((r) => !r.category); // plats uniquement
  const baseHistory = signals.history || [];
  const chosen = [];
  const plannedHistory = []; // plats planifiés, injectés comme fatigue simulée

  for (let d = 0; d < days; d++) {
    // Contexte du jour : on décale la date pour que saison/jour restent cohérents.
    const dayCtx = { ...ctx, now: (ctx.now ?? Date.now()) + d * DAY_MS, weekend: false };
    const simSignals = {
      ...signals,
      history: [...baseHistory, ...plannedHistory],
    };

    const ranked = pool
      .filter((r) => !chosen.some((x) => x.id === r.id)) // jamais deux fois le même plat
      .map((r) => {
        const { score } = scoreRecipe(r, dayCtx, batchMode ? "batch" : null, simSignals, {}, stock);
        return { recipe: r, score };
      })
      .sort((a, b) => b.score - a.score);

    if (ranked.length === 0) break;
    const pick = ranked[0].recipe;
    chosen.push(pick);
    // Injecter le choix dans la fatigue simulée (daté « aujourd'hui + d »).
    plannedHistory.push({ id: pick.id, protein: pick.protein, ts: dayCtx.now });
  }

  return {
    days: chosen.map((recipe, i) => ({ dayName: DAY_NAMES[i], recipe })),
    shopping: consolidateShopping(chosen),
    batchCount: chosen.filter((r) => r.batch).length,
    proteinSpread: proteinSpread(chosen),
  };
}

/**
 * Consolide la liste de courses : regroupe les ingrédients signifiants du plan,
 * compte combien de recettes utilisent chacun (mutualisation → moins de gaspillage).
 * Le garde-manger n'est pas listé (inutile de racheter sel/huile/riz).
 */
const PANTRY = new Set(["creme", "riz", "pates", "oeuf", "lait", "miel", "citron", "chocolat", "amande", "noix", "quinoa", "avoine", "oignon", "chia"]);

function consolidateShopping(recipes) {
  const counts = {};
  for (const r of recipes) {
    for (const { ref } of r.ingredients || []) {
      if (!ref || PANTRY.has(ref)) continue;
      counts[ref] = (counts[ref] || 0) + 1;
    }
  }
  return Object.entries(counts)
    .map(([ref, n]) => ({ ref, label: INGREDIENTS[ref]?.label || ref, usedIn: n }))
    .sort((a, b) => b.usedIn - a.usedIn);
}

/** Répartition des protéines sur la semaine (mesure de variété). */
function proteinSpread(recipes) {
  const s = {};
  for (const r of recipes) s[r.protein] = (s[r.protein] || 0) + 1;
  return s;
}
