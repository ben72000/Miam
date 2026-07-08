/** Base de recettes de démarrage — toutes conformes au schéma (voir schema.js). */

import { FREETHEPICKLE } from "./collections/freethepickle.js";
import { DAVIDCOSTA } from "./collections/davidcosta.js";

const BASE = [
  { id: 1, name: "Poulet rôti citron & thym", emoji: "🍗", protein: "viande", time: 75, active: 15, cost: 3.2, effort: 2, comfort: 4, light: 2, hot: true, j1: 5, dishes: 2, batch: true, tags: ["four", "week-end"] },
  { id: 2, name: "Salade de pois chiches, feta, menthe", emoji: "🥗", protein: "végétarien", time: 15, active: 15, cost: 2.1, effort: 1, comfort: 2, light: 5, hot: false, j1: 4, dishes: 1, batch: false, tags: ["sans cuisson", "frais"] },
  { id: 3, name: "Pâtes crémeuses courgette-parmesan", emoji: "🍝", protein: "végétarien", time: 25, active: 20, cost: 1.9, effort: 2, comfort: 4, light: 3, hot: true, j1: 3, dishes: 2, batch: false, tags: ["rapide", "réconfort"] },
  { id: 4, name: "Saumon teriyaki, riz & brocoli", emoji: "🐟", protein: "poisson", time: 30, active: 20, cost: 4.5, effort: 2, comfort: 3, light: 4, hot: true, j1: 3, dishes: 2, batch: false, tags: ["équilibré"] },
  { id: 5, name: "Chili sin carne géant", emoji: "🌶️", protein: "végétarien", time: 50, active: 20, cost: 1.6, effort: 2, comfort: 5, light: 2, hot: true, j1: 5, dishes: 2, batch: true, tags: ["batch", "congelable"] },
  { id: 6, name: "Bowl thon, avocat, riz vinaigré", emoji: "🥑", protein: "poisson", time: 20, active: 20, cost: 3.4, effort: 1, comfort: 3, light: 5, hot: false, j1: 2, dishes: 1, batch: false, tags: ["frais", "rapide"] },
  { id: 7, name: "Omelette champignons-chèvre", emoji: "🍳", protein: "œufs", time: 12, active: 12, cost: 1.8, effort: 1, comfort: 3, light: 3, hot: true, j1: 1, dishes: 1, batch: false, tags: ["express"] },
  { id: 8, name: "Curry de lentilles corail coco", emoji: "🍛", protein: "végétarien", time: 35, active: 15, cost: 1.4, effort: 2, comfort: 5, light: 3, hot: true, j1: 5, dishes: 2, batch: true, tags: ["batch", "économique"] },
  { id: 9, name: "Tacos de poulet croustillant", emoji: "🌮", protein: "viande", time: 30, active: 25, cost: 2.8, effort: 3, comfort: 4, light: 2, hot: true, j1: 2, dishes: 3, batch: false, tags: ["fun", "convivial"] },
  { id: 10, name: "Gaspacho & tartines de chèvre frais", emoji: "🍅", protein: "végétarien", time: 15, active: 15, cost: 2.0, effort: 1, comfort: 2, light: 5, hot: false, j1: 4, dishes: 1, batch: true, tags: ["été", "sans cuisson"] },
  { id: 11, name: "Bœuf sauté sésame & légumes croquants", emoji: "🥢", protein: "viande", time: 25, active: 25, cost: 4.0, effort: 3, comfort: 3, light: 3, hot: true, j1: 3, dishes: 2, batch: false, tags: ["wok"] },
  { id: 12, name: "Gratin dauphinois & salade verte", emoji: "🧀", protein: "végétarien", time: 70, active: 20, cost: 1.7, effort: 2, comfort: 5, light: 1, hot: true, j1: 4, dishes: 2, batch: true, tags: ["four", "réconfort"] },
];

export const RECIPES = [...BASE, ...FREETHEPICKLE, ...DAVIDCOSTA];
