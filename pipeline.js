/**
 * PIPELINE D'IMPORT (spec : Import → Extraction → Nettoyage → Structuration
 * → Analyse nutritionnelle → Enrichissement → Indexation → Disponibilité)
 *
 * Squelette branché : chaque étape est une fonction pure remplaçable.
 * L'étape d'extraction texte (OCR/PDF parsing) sera fournie par un service
 * dédié ; tout le reste du pipeline est déjà opérationnel sur du texte brut.
 */

import { normalizeIngredient } from "../data/ingredients.js";
import { isEngineReady } from "../data/schema.js";

/** 1-2. Extraction + nettoyage : texte brut → lignes exploitables */
export function cleanRawText(raw) {
  return raw
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

/** 3. Structuration : heuristiques simples sur texte de recette francophone */
export function structureRecipe(lines) {
  const draft = { name: lines[0] || "Recette sans titre", ingredients: [], steps: [], source: "texte" };
  let section = null;

  for (const line of lines.slice(1)) {
    const low = line.toLowerCase();
    if (/ingr[ée]dients?/.test(low)) { section = "ingredients"; continue; }
    if (/pr[ée]paration|[ée]tapes?|instructions?/.test(low)) { section = "steps"; continue; }

    const timeMatch = low.match(/(\d+)\s*(min|minutes)/);
    if (timeMatch && /temps|cuisson|pr[ée]pa/.test(low)) {
      draft.time = Math.max(draft.time || 0, parseInt(timeMatch[1], 10));
      continue;
    }

    if (section === "ingredients") {
      const qtyMatch = line.match(/^(\d+[.,]?\d*)\s*(g|kg|ml|cl|l|c\.à\.s|c\.à\.c|cs|cc)?\s*(?:de |d')?(.+)$/i);
      const label = qtyMatch ? qtyMatch[3] : line.replace(/^[-•*]\s*/, "");
      draft.ingredients.push({
        raw: line,
        ref: normalizeIngredient(label),          // null → à réviser manuellement
        qty: qtyMatch ? parseFloat(qtyMatch[1].replace(",", ".")) : null,
        unit: qtyMatch?.[2] || null,
      });
    } else if (section === "steps") {
      draft.steps.push(line.replace(/^\d+[.)]\s*/, ""));
    }
  }
  return draft;
}

/** 4-5. Enrichissement : estimations par défaut, révisables par l'utilisateur */
export function enrichRecipe(draft, nextId) {
  return {
    id: nextId,
    emoji: "🍽️",
    protein: "végétarien",       // défaut prudent — l'inférence viendra du référentiel
    time: draft.time ?? 30,
    active: Math.min(draft.time ?? 30, 20),
    cost: 2.5,
    effort: draft.steps.length > 8 ? 3 : draft.steps.length > 4 ? 2 : 1,
    comfort: 3,
    light: 3,
    hot: true,
    j1: 3,
    dishes: 2,
    batch: false,
    tags: ["importée"],
    ...draft,
  };
}

/** Pipeline complet texte → recette prête pour le moteur */
export function importFromText(raw, nextId) {
  const recipe = enrichRecipe(structureRecipe(cleanRawText(raw)), nextId);
  return {
    recipe,
    ready: isEngineReady(recipe),
    unresolvedIngredients: recipe.ingredients.filter((i) => i.ref === null).map((i) => i.raw),
  };
}
