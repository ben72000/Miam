/**
 * COMPATIBILITÉ STOCK (Niveau 3)
 * -------------------------------
 * Calcule, pour une recette, ce qui est disponible dans le stock déclaré,
 * ce qui peut être remplacé par un substitut en stock, et ce qui manque.
 *
 * Principes du contrat :
 *  - Le stock est FACULTATIF. Stock vide → aucune contribution, aucun impact
 *    (l'app fonctionne exactement comme aux niveaux précédents).
 *  - Une recette avec ingrédients manquants n'est JAMAIS bloquée : elle est
 *    reléguée par une pénalité douce et l'app dit ce qui manque.
 *  - Les ingrédients de base (sel, huile, farine…) ne sont pas comptés :
 *    les vérifier ajouterait de la charge mentale pour aucune valeur.
 */

import { INGREDIENTS } from "../data/ingredients.js";

// Garde-manger : supposés toujours là. Ne créent jamais de « manquant ».
const PANTRY = new Set([
  "creme", "riz", "pates", "oeuf", "lait", "miel", "citron", "chocolat",
  "amande", "noix", "quinoa", "avoine", "oignon", "chia",
]);

/**
 * @param recipe recette avec recipe.ingredients = [{ ref }]
 * @param stock  Set|array d'ids canoniques présents (ex. ["potimarron","chevre"])
 * @returns { available, substitutable, missing, ratio, coverable }
 *   available     : ids en stock direct
 *   substitutable : [{ ref, by }] manquants mais dont un substitut est en stock
 *   missing       : ids réellement manquants (hors garde-manger, hors substitut)
 *   ratio         : couverture 0..1 des ingrédients signifiants
 *   coverable     : true si tout est couvrable (stock direct + substituts)
 */
export function stockMatch(recipe, stock) {
  const have = stock instanceof Set ? stock : new Set(stock || []);
  const ingredients = (recipe.ingredients || []).map((i) => i.ref).filter(Boolean);
  // On ne juge que les ingrédients « signifiants » : hors garde-manger.
  const significant = ingredients.filter((ref) => !PANTRY.has(ref));

  const available = [];
  const substitutable = [];
  const missing = [];

  for (const ref of significant) {
    if (have.has(ref)) {
      available.push(ref);
      continue;
    }
    const subs = INGREDIENTS[ref]?.substitutes || [];
    // Un substitut est utilisable s'il correspond à un id en stock.
    const bySub = subs.map(labelToId).find((id) => id && have.has(id));
    if (bySub) substitutable.push({ ref, by: bySub });
    else missing.push(ref);
  }

  const denom = significant.length || 1;
  const ratio = (available.length + substitutable.length) / denom;
  return {
    available,
    substitutable,
    missing,
    ratio,
    coverable: missing.length === 0 && significant.length > 0,
  };
}

/** Retrouve l'id canonique d'un substitut donné par son libellé. */
function labelToId(label) {
  const needle = label.trim().toLowerCase();
  for (const [id, ing] of Object.entries(INGREDIENTS)) {
    if (ing.label.toLowerCase() === needle) return id;
    if (ing.aliases.some((a) => a.toLowerCase() === needle)) return id;
  }
  return null;
}

/**
 * Contribution stock au scoring (pénalité douce, jamais bloquante).
 * Stock vide → [] (silencieux total).
 */
export function stockContributions(recipe, stock) {
  const have = stock instanceof Set ? stock : new Set(stock || []);
  if (have.size === 0) return { contributions: [], match: null };

  const match = stockMatch(recipe, stock);
  const c = [];

  if (match.available.length > 0 && match.missing.length === 0 && match.substitutable.length === 0) {
    c.push({ delta: 16, axis: "stock", fact: "tous les ingrédients sont dans ton stock" });
  } else if (match.coverable) {
    const s = match.substitutable[0];
    c.push({ delta: 8, axis: "stock",
             fact: `réalisable avec un substitut (${label(s.ref)} → ${label(s.by)})` });
  } else if (match.missing.length === 1) {
    c.push({ delta: -10, axis: "stock", fact: `il te manque : ${label(match.missing[0])}` });
  } else if (match.missing.length >= 2) {
    c.push({ delta: -10 - Math.min(20, (match.missing.length - 1) * 6), axis: "stock",
             fact: `il te manque ${match.missing.length} ingrédients (${match.missing.slice(0, 2).map(label).join(", ")}…)` });
  }

  return { contributions: c, match };
}

function label(id) {
  return INGREDIENTS[id]?.label || id;
}
