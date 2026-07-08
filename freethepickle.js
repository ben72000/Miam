/**
 * COLLECTION « Free the Pickle — 3 semaines de Batch Cooking (hiver) »
 * Ebook personnel de l'utilisateur.
 *
 * RESPECT DU DROIT D'AUTEUR :
 * On ne stocke ici QUE des données structurées (titres, ingrédients,
 * attributs calculés pour le moteur) et un renvoi vers la page de
 * l'ebook. Aucune étape de préparation n'est reproduite : au moment
 * de cuisiner, l'app renvoie vers l'ebook de l'utilisateur.
 *
 * Modèle temporel : `time` = effort du jour J (les plats sont préparés
 * en session batch le dimanche). `batchSession` documente la session.
 */

const SRC = "Free the Pickle — Batch Cooking hiver";
const HIVER = ["automne", "hiver"];

const ref = (page) => ({ source: SRC, page });
const ing = (...refs) => refs.map((r) => ({ ref: r }));

export const FREETHEPICKLE = [
  // ── Menu 1 : Free the Potimarron (p. 6-18)
  { id: 101, name: "Flans de potimarron, chèvre & salade", emoji: "🎃", protein: "œufs", time: 10, active: 10, cost: 1.8, effort: 1, comfort: 3, light: 4, hot: false, j1: 4, dishes: 1, batch: true, seasons: HIVER, ref: ref(12), ingredients: ing("potimarron", "oeuf", "creme", "chevre", "salade", "lentilles"), tags: ["batch", "lunchbox"] },
  { id: 102, name: "Riz sauté potimarron, chou & amandes", emoji: "🍚", protein: "végétarien", time: 10, active: 10, cost: 1.6, effort: 1, comfort: 3, light: 3, hot: true, j1: 4, dishes: 1, batch: true, seasons: HIVER, ref: ref(13), ingredients: ing("riz", "chouchinois", "potimarron", "navet", "oignon", "yaourtgrec"), tags: ["batch", "lunchbox"] },
  { id: 103, name: "Buddha bowl potimarron & lentilles", emoji: "🥣", protein: "végétarien", time: 5, active: 5, cost: 1.7, effort: 1, comfort: 2, light: 5, hot: false, j1: 4, dishes: 1, batch: true, seasons: HIVER, ref: ref(15), ingredients: ing("riz", "lentilles", "potimarron", "salade", "oignon", "yaourtgrec"), tags: ["batch", "lunchbox"] },
  { id: 104, name: "Tartines de chèvre, légumes rôtis & salade", emoji: "🥖", protein: "végétarien", time: 10, active: 10, cost: 1.9, effort: 1, comfort: 3, light: 4, hot: false, j1: 2, dishes: 1, batch: true, seasons: HIVER, ref: ref(17), ingredients: ing("chevre", "potimarron", "navet", "salade", "lentilles"), tags: ["batch", "express"] },
  { id: 105, name: "Curry coco de chou chinois & potimarron", emoji: "🍛", protein: "végétarien", time: 10, active: 10, cost: 1.8, effort: 1, comfort: 5, light: 3, hot: true, j1: 5, dishes: 1, batch: true, seasons: HIVER, ref: ref(11), ingredients: ing("chouchinois", "potimarron", "navet", "creme", "riz", "oignon"), tags: ["batch", "réconfort"] },
  { id: 106, name: "Cake au potimarron & chocolat", emoji: "🍰", category: "dessert", protein: "œufs", time: 10, active: 5, cost: 1.2, effort: 1, comfort: 5, light: 2, hot: false, j1: 5, dishes: 1, batch: true, seasons: HIVER, ref: ref(14), ingredients: ing("potimarron", "yaourtgrec", "oeuf"), tags: ["batch", "dessert"] },

  // ── Menu 2 : Free the Chou Frisé (p. 19-30)
  { id: 111, name: "Galettes de légumes & salade", emoji: "🥞", protein: "œufs", time: 10, active: 10, cost: 1.5, effort: 1, comfort: 3, light: 3, hot: true, j1: 4, dishes: 1, batch: true, seasons: HIVER, ref: ref(26), ingredients: ing("choufrise", "carotte", "oignon", "oeuf", "salade"), tags: ["batch", "lunchbox"] },
  { id: 112, name: "Potée de chou aux lardons de tofu", emoji: "🍲", protein: "végétarien", time: 10, active: 10, cost: 1.6, effort: 1, comfort: 5, light: 3, hot: true, j1: 5, dishes: 1, batch: true, seasons: HIVER, ref: ref(25), ingredients: ing("choufrise", "pommedeterre", "carotte", "oignon", "tofu"), tags: ["batch", "réconfort"] },
  { id: 113, name: "Chaussons légumes-curry & salade", emoji: "🥟", protein: "végétarien", time: 30, active: 10, cost: 1.8, effort: 2, comfort: 4, light: 2, hot: true, j1: 3, dishes: 2, batch: true, seasons: HIVER, ref: ref(24), ingredients: ing("choufrise", "carotte", "oignon", "salade"), tags: ["batch", "four"] },
  { id: 114, name: "Spaghetti façon carbo au tofu fumé", emoji: "🍝", protein: "végétarien", time: 15, active: 15, cost: 1.7, effort: 2, comfort: 5, light: 2, hot: true, j1: 3, dishes: 2, batch: true, seasons: HIVER, ref: ref(28), ingredients: ing("pates", "tofu", "creme", "emmental", "salade"), tags: ["batch", "réconfort"] },
  { id: 115, name: "Gratin de chou & pommes de terre", emoji: "🧀", protein: "végétarien", time: 10, active: 5, cost: 1.5, effort: 1, comfort: 5, light: 1, hot: true, j1: 4, dishes: 1, batch: true, seasons: HIVER, ref: ref(27), ingredients: ing("choufrise", "pommedeterre", "oignon", "creme", "emmental"), tags: ["batch", "réconfort"] },
  { id: 116, name: "Muffins façon carrot cake", emoji: "🧁", category: "dessert", protein: "œufs", time: 5, active: 5, cost: 1.3, effort: 1, comfort: 5, light: 2, hot: false, j1: 5, dishes: 1, batch: true, seasons: HIVER, ref: ref(23), ingredients: ing("carotte", "oeuf"), tags: ["batch", "dessert"] },

  // ── Menu 3 : Free the Poireau (p. 31-43)
  { id: 121, name: "Nouilles sautées poireaux & champignons", emoji: "🍜", protein: "végétarien", time: 5, active: 5, cost: 1.6, effort: 1, comfort: 4, light: 3, hot: true, j1: 4, dishes: 1, batch: true, seasons: HIVER, ref: ref(42), ingredients: ing("pates", "poireau", "champignon"), tags: ["batch", "express"] },
  { id: 122, name: "Minis quiches poireaux-chèvre & salade", emoji: "🥧", protein: "œufs", time: 10, active: 10, cost: 1.7, effort: 1, comfort: 3, light: 3, hot: false, j1: 4, dishes: 1, batch: true, seasons: HIVER, ref: ref(40), ingredients: ing("poireau", "chevre", "oeuf", "creme", "salade"), tags: ["batch", "lunchbox"] },
  { id: 123, name: "Salade composée en bocal (poireau, quinoa, chèvre, pomme)", emoji: "🫙", protein: "végétarien", time: 5, active: 5, cost: 1.8, effort: 1, comfort: 2, light: 5, hot: false, j1: 3, dishes: 1, batch: true, seasons: HIVER, ref: ref(41), ingredients: ing("poireau", "quinoa", "chevre", "pomme", "salade"), tags: ["batch", "lunchbox"] },
  { id: 124, name: "Soupe de champignons, quinoa & croûtons", emoji: "🍄", protein: "végétarien", time: 10, active: 10, cost: 1.4, effort: 1, comfort: 4, light: 4, hot: true, j1: 4, dishes: 1, batch: true, seasons: HIVER, ref: ref(35), ingredients: ing("champignon", "oignon", "quinoa"), tags: ["batch", "réconfort"] },
  { id: 125, name: "Sandwich chèvre, champignons & oignons caramélisés", emoji: "🥪", protein: "végétarien", time: 10, active: 10, cost: 1.9, effort: 1, comfort: 4, light: 2, hot: false, j1: 2, dishes: 1, batch: true, seasons: HIVER, ref: ref(38), ingredients: ing("chevre", "champignon", "oignon", "salade"), tags: ["batch", "lunchbox"] },
  { id: 126, name: "Crumbars pomme-cannelle", emoji: "🍎", category: "dessert", protein: "végétarien", time: 5, active: 5, cost: 1.2, effort: 1, comfort: 5, light: 2, hot: false, j1: 5, dishes: 1, batch: true, seasons: HIVER, ref: ref(36), ingredients: ing("pomme"), tags: ["batch", "dessert"] },
];
