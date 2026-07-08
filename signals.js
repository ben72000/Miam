/**
 * APPRENTISSAGE SILENCIEUX (Niveau 1)
 * Zéro formulaire : chaque « pas ce soir » et chaque plat validé
 * est un signal. Les signaux modulent les poids, jamais l'accès.
 */

export function emptySignals() {
  return { proteinRejects: {}, proteinLikes: {}, interactions: 0, history: [] };
}

export function recordRejection(signals, recipe) {
  return {
    ...signals,
    interactions: signals.interactions + 1,
    proteinRejects: {
      ...signals.proteinRejects,
      [recipe.protein]: (signals.proteinRejects[recipe.protein] || 0) + 1,
    },
  };
}

export function recordValidation(signals, recipe, ts = Date.now()) {
  return {
    ...signals,
    interactions: signals.interactions + 1,
    proteinLikes: {
      ...signals.proteinLikes,
      [recipe.protein]: (signals.proteinLikes[recipe.protein] || 0) + 1,
    },
    history: [
      ...(signals.history || []),
      { id: recipe.id, protein: recipe.protein, ts },
    ].slice(-14),
  };
}

/** Jauge « le moteur te connaît à X % » — gamification de la progression 0→3 */
export function learningLevel(signals) {
  const pct = Math.min(88, 15 + signals.interactions * 8);
  const label =
    pct < 25 ? "contexte seul"
    : pct < 50 ? "premiers signaux"
    : pct < 75 ? "ça se précise"
    : "il te connaît bien";
  return { pct, label };
}
