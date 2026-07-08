/**
 * PONDÉRATIONS PAR DÉFAUT DU MOTEUR
 * ---------------------------------
 * Réponse à la question structurante : « d'où viennent les poids quand
 * l'utilisateur n'a rien exprimé ? » → d'ici, et de nulle part ailleurs.
 *
 * Chaque critère de la spec (16 familles) a une entrée, même s'il est
 * encore inactif (poids 0 = silencieux, prêt à être activé sans refonte).
 *
 * Les signaux appris (Niveau 1+) MODULENT ces poids, ils ne les remplacent pas.
 */

export const BASE_SCORE = 60;

export const WEIGHTS = {
  // ── 10. Température & contexte physique (critère silencieux OBLIGATOIRE, cf. spec)
  seasonColdDishInHeat: 14,     // plat froid quand il fait chaud
  seasonLongCookInHeat: -12,    // cuisson longue en canicule
  seasonComfortInCold: 10,      // réconfortant en hiver
  recipeInSeason: 8,            // recette conçue pour la saison en cours
  recipeOffSeason: -10,         // recette hors saison (silencieux : jamais bloquant)

  // ── 2. Temps & contexte temporel
  quickOnWeekdayEvening: 12,    // ≤ 30 min un soir de semaine
  longOnWeekdayEvening: -14,    // > 50 min un soir de semaine
  slowFoodOnWeekend: 6,         // > 45 min le week-end (le temps existe)

  // ── 3. Économie
  cheapPerPortion: 5,           // ≤ 2 €/portion

  // ── 11. Friction cognitive
  lowEffort: 4,                 // effort ≤ 1

  // ── 9. Temps de nettoyage
  minimalDishes: 3,             // vaisselle mini

  // ── 8. Qualité des restes (J+1)
  goodLeftoversOnWeekday: 4,    // restes ≥ 4/5 en semaine

  // ── 6. Variété & fatigue alimentaire (modulé par signaux + historique)
  proteinRejectPenalty: -9,     // par rejet récent de cette protéine
  proteinLikeBonus: 6,          // par validation récente
  repeatRecipePenalty: -20,     // même recette cuisinée il y a < 7 jours
  repeatProteinRecent: -6,      // par plat de même protéine cuisiné il y a < 2 jours

  // ── Humeurs (Niveau 1, un tap) — surcharges fortes, assumées
  mood: {
    rapide:    { under20: 22, under30: 8, over30: -25 },
    reconfort: { perComfortPoint: 12 },   // × (comfort − 3)
    leger:     { perLightPoint: 12 },     // × (light − 3)
    batch:     { compatible: 20, incompatible: -15 },
  },

  // ── Critères posés mais silencieux (poids 0) : activables sans refonte
  stockAvailability: 0,        // 1. Stock — s'activera avec l'inventaire (Niveau 3)
  socialContext: 0,            // 4. Seul/famille/invités
  equipment: 0,                // 5. Matériel
  textureVariety: 0,           // 7. Textures
  reliability: 0,              // 12. Fiabilité recette
  amortizedCost: 0,            // 14. Coût amorti multi-repas
  successHistory: 0,           // 15. Historique de réussite
};

export const SCORE_MIN = 5;
export const SCORE_MAX = 99;
