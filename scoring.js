/**
 * SCORING MULTICRITÈRE
 * Chaque règle produit une contribution { delta, fact } :
 * le delta ajuste le score, le fact alimente l'explication d'arbitrage.
 * → le score et son explication sont mécaniquement toujours cohérents.
 */

import { WEIGHTS as W, BASE_SCORE, SCORE_MIN, SCORE_MAX } from "./weights.js";
import { applyConstraints } from "./constraints.js";
import { stockContributions } from "./stock.js";

export function scoreRecipe(recipe, ctx, mood, signals, constraints = {}, stock = []) {
  const c = []; // contributions

  // 10. Température & saison (silencieux obligatoire)
  if (ctx.hot && !recipe.hot)
    c.push({ delta: W.seasonColdDishInHeat, axis: "saison", fact: "plat froid, parfait par cette chaleur" });
  if (ctx.hot && recipe.hot && recipe.time > 45)
    c.push({ delta: W.seasonLongCookInHeat, axis: "saison", fact: "cuisson longue par temps chaud" });
  if (!ctx.hot && ctx.season === "hiver" && recipe.comfort >= 4)
    c.push({ delta: W.seasonComfortInCold, axis: "plaisir", fact: "réconfortant, idéal en hiver" });
  if (recipe.seasons) {
    if (recipe.seasons.includes(ctx.season))
      c.push({ delta: W.recipeInSeason, axis: "saison", fact: "recette de pleine saison" });
    else
      c.push({ delta: W.recipeOffSeason, axis: "saison", fact: `recette pensée pour ${recipe.seasons.join(" / ")}` });
  }

  // 2. Temps
  if (!ctx.weekend && ctx.evening && recipe.time <= 30)
    c.push({ delta: W.quickOnWeekdayEvening, axis: "temps", fact: `prêt en ${recipe.time} min un soir de semaine` });
  if (!ctx.weekend && ctx.evening && recipe.time > 50)
    c.push({ delta: W.longOnWeekdayEvening, axis: "temps", fact: "long pour un soir de semaine" });
  if (ctx.weekend && recipe.time > 45)
    c.push({ delta: W.slowFoodOnWeekend, axis: "temps", fact: "le week-end laisse le temps de cuisiner" });

  // 3. Économie
  if (recipe.cost <= 2)
    c.push({ delta: W.cheapPerPortion, axis: "economie", fact: `économique (~${recipe.cost.toFixed(2)} €/portion)` });

  // 11. Friction cognitive
  if (recipe.effort <= 1) c.push({ delta: W.lowEffort, axis: "effort", fact: "quasi zéro effort" });

  // 9. Nettoyage
  if (recipe.dishes <= 1) c.push({ delta: W.minimalDishes, axis: "effort", fact: "presque pas de vaisselle" });

  // 8. Restes J+1
  if (!ctx.weekend && recipe.j1 >= 4)
    c.push({ delta: W.goodLeftoversOnWeekday, axis: "economie", fact: "excellents restes pour demain midi" });

  // 6. Variété & fatigue alimentaire — historique des plats cuisinés
  const DAY = 86_400_000;
  const history = signals.history || [];
  const now = ctx.now ?? Date.now();
  if (history.some((h) => h.id === recipe.id && now - h.ts < 7 * DAY))
    c.push({ delta: W.repeatRecipePenalty, fact: "déjà cuisiné cette semaine" });
  const sameProteinRecent = history.filter(
    (h) => h.protein === recipe.protein && h.id !== recipe.id && now - h.ts < 2 * DAY
  ).length;
  if (sameProteinRecent > 0)
    c.push({
      delta: sameProteinRecent * W.repeatProteinRecent,
      fact: `« ${recipe.protein} » déjà au menu ces derniers jours`,
    });

  // 6. Variété — signaux appris
  const rej = signals.proteinRejects[recipe.protein] || 0;
  if (rej > 0)
    c.push({
      delta: rej * W.proteinRejectPenalty,
      fact: rej >= 2 ? `tu as écarté ${rej} plats « ${recipe.protein} » récemment` : null,
    });
  const likes = signals.proteinLikes[recipe.protein] || 0;
  if (likes > 0)
    c.push({ delta: likes * W.proteinLikeBonus, fact: `tu valides souvent les plats « ${recipe.protein} »` });

  // Humeurs (Niveau 1)
  if (mood === "rapide") {
    const m = W.mood.rapide;
    const delta = recipe.time <= 20 ? m.under20 : recipe.time <= 30 ? m.under30 : m.over30;
    c.push({ delta, axis: "temps", fact: recipe.time <= 20 ? "ultra rapide, comme demandé" : null, priority: delta > 10 });
  }
  if (mood === "reconfort") {
    const delta = (recipe.comfort - 3) * W.mood.reconfort.perComfortPoint;
    c.push({ delta, axis: "plaisir", fact: recipe.comfort >= 4 ? "dose de réconfort maximale" : null, priority: delta > 10 });
  }
  if (mood === "leger") {
    const delta = (recipe.light - 3) * W.mood.leger.perLightPoint;
    c.push({ delta, axis: "sante", fact: recipe.light >= 4 ? "léger, comme demandé" : null, priority: delta > 10 });
  }
  if (mood === "batch") {
    const m = W.mood.batch;
    const delta = recipe.batch ? m.compatible : m.incompatible;
    c.push({ delta, axis: "batch", fact: recipe.batch ? "parfait pour cuisiner en grande quantité" : null, priority: delta > 10 });
  }

  // ── Signaux d'axe intrinsèques (indépendants du contexte) : ils donnent
  //    au moteur de quoi détecter les tensions même sans humeur ni historique.
  if (recipe.comfort >= 4) c.push({ delta: recipe.comfort - 3, axis: "plaisir", fact: null });
  if (recipe.light >= 4)   c.push({ delta: recipe.light - 3, axis: "sante", fact: null });
  if (recipe.light <= 2)   c.push({ delta: -(3 - recipe.light) * 3, axis: "sante", fact: null });
  if (recipe.cost >= 3.5)  c.push({ delta: -Math.round((recipe.cost - 2) * 3), axis: "economie", fact: null });
  if (recipe.time <= 20)   c.push({ delta: 3, axis: "temps", fact: null });
  if (recipe.time >= 45)   c.push({ delta: -6, axis: "temps", fact: null });
  if (recipe.effort >= 3)  c.push({ delta: -6, axis: "effort", fact: null });
  if (recipe.batch)        c.push({ delta: 4, axis: "batch", fact: null });

  // ── Niveau 2 : contraintes explicites (silencieuses par défaut).
  //    Pénalités douces — relèguent sans bloquer.
  const { contributions: constraintContribs, violated } = applyConstraints(recipe, constraints);
  c.push(...constraintContribs);

  // ── Niveau 3 : compatibilité stock (silencieuse si stock vide).
  const { contributions: stockContribs, match: stockMatchResult } = stockContributions(recipe, stock);
  c.push(...stockContribs);

  const raw = BASE_SCORE + c.reduce((s, x) => s + x.delta, 0);
  return {
    score: Math.max(SCORE_MIN, Math.min(SCORE_MAX, Math.round(raw))),
    contributions: c,
    violatesConstraints: violated,
    stock: stockMatchResult,
  };
}
