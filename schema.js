/**
 * SCHÉMA RECETTE — contrat unique du système.
 * C'est la CIBLE du pipeline d'import (PDF/scan/image/texte) :
 * toute source, une fois importée, doit produire cet objet.
 *
 * Sections conformes à la spec :
 *  - extraites  : lisibles directement dans la source
 *  - enrichies  : calculées/estimées par le moteur
 */

export const RECIPE_SCHEMA = {
  // ── Identité
  id: "number",
  name: "string",
  emoji: "string",              // illustration légère (photo réelle à terme)
  source: "string?",            // 'manuel' | 'pdf' | 'scan' | 'image' | 'texte'

  // ── Données extraites
  ingredients: "Ingredient[]?", // { ref: id normalisé, qty, unit } — cf. data/ingredients.js
  steps: "string[]?",
  time: "number",               // temps total (min)
  active: "number",             // temps actif (min)
  portions: "number?",
  category: "string?",

  // ── Données enrichies
  protein: "'viande'|'poisson'|'œufs'|'végétarien'",
  cost: "number",               // €/portion estimé
  effort: "1-5",                // friction cognitive
  comfort: "1-5",
  light: "1-5",
  hot: "boolean",               // plat chaud vs froid
  j1: "1-5",                    // qualité des restes le lendemain
  dishes: "1-3",                // vaisselle générée (mini/raisonnable/sportive)
  batch: "boolean",             // compatibilité batch cooking
  tags: "string[]",
};

/** Validation minimale : une recette est exploitable par le moteur si… */
export function isEngineReady(r) {
  return (
    typeof r.id === "number" &&
    typeof r.name === "string" &&
    typeof r.time === "number" &&
    typeof r.cost === "number" &&
    ["viande", "poisson", "œufs", "végétarien"].includes(r.protein) &&
    [r.effort, r.comfort, r.light, r.j1].every((v) => v >= 1 && v <= 5) &&
    typeof r.hot === "boolean" &&
    typeof r.batch === "boolean"
  );
}
