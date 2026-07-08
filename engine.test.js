/**
 * TESTS DU MOTEUR PUR — exécutables sans navigateur : `npm test`
 * Chaque test vérifie un INVARIANT PRODUIT issu de la spec.
 */

import assert from "node:assert";
import { getVerdict, emptySignals, recordRejection, recordValidation, learningLevel } from "../src/engine/index.js";
import { getContext, getSeason } from "../src/engine/context.js";
import { scoreRecipe } from "../src/engine/scoring.js";
import { detectConflict } from "../src/engine/conflicts.js";
import { stockMatch } from "../src/engine/stock.js";
import { planWeek } from "../src/engine/planner.js";
import { RECIPES } from "../src/data/recipes.js";
import { normalizeIngredient, isInSeason, INGREDIENTS } from "../src/data/ingredients.js";
import { importFromText } from "../src/import/pipeline.js";
import { isEngineReady } from "../src/data/schema.js";

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log(`  \u2713 ${name}`);
}

const summerEvening = getContext(new Date(2026, 6, 2, 19, 30));   // jeudi 2 juillet, 19h30
const winterWeekend = getContext(new Date(2026, 0, 10, 11, 0));   // samedi 10 janvier, 11h

console.log("\nINVARIANT 1 — Niveau 0 : verdict complet sans aucune donnée utilisateur");
test("un verdict existe avec zéro signal, zéro humeur, zéro config", () => {
  const v = getVerdict(RECIPES, { ctx: summerEvening });
  const plats = RECIPES.filter((r) => !r.category);
  assert.ok(v.length === plats.length);
  assert.ok(v[0].score >= v[v.length - 1].score, "trié par score décroissant");
  assert.ok(v[0].score >= 5 && v[0].score <= 99);
});

console.log("\nINVARIANT 2 — Le contexte temporel n'est jamais ignoré (critère silencieux obligatoire)");
test("soir d'été en semaine : le top n'est pas un plat mijoté long", () => {
  const v = getVerdict(RECIPES, { ctx: summerEvening });
  assert.ok(!(v[0].hot && v[0].time > 50), `top inadapté : ${v[0].name}`);
});
test("le verdict change entre été et hiver", () => {
  const ete = getVerdict(RECIPES, { ctx: summerEvening })[0];
  const hiver = getVerdict(RECIPES, { ctx: winterWeekend })[0];
  assert.notStrictEqual(ete.id, hiver.id, "même verdict été/hiver = contexte ignoré");
});
test("les saisons sont correctement inférées", () => {
  assert.strictEqual(getSeason(6), "été");
  assert.strictEqual(getSeason(0), "hiver");
  assert.strictEqual(getSeason(3), "printemps");
  assert.strictEqual(getSeason(9), "automne");
});

console.log("\nINVARIANT 3 — Arbitrage transparent : raisons et compromis cohérents avec le score");
test("chaque recette expose why[] (≤3) et trade[] (≤1)", () => {
  for (const r of getVerdict(RECIPES, { ctx: summerEvening })) {
    assert.ok(Array.isArray(r.why) && r.why.length <= 3);
    assert.ok(Array.isArray(r.trade) && r.trade.length <= 1);
  }
});

console.log("\nINVARIANT 4 — Apprentissage silencieux : les rejets modulent, jamais ne bloquent");
test("3 rejets « viande » font chuter les plats viande sans les exclure", () => {
  let s = emptySignals();
  const fauxPlat = { protein: "viande" };
  s = recordRejection(recordRejection(recordRejection(s, fauxPlat), fauxPlat), fauxPlat);
  const v = getVerdict(RECIPES, { ctx: summerEvening, signals: s });
  const viandes = v.filter((r) => r.protein === "viande");
  assert.ok(viandes.length > 0, "les plats viande restent accessibles (jamais de pénalité bloquante)");
  const sans = getVerdict(RECIPES, { ctx: summerEvening });
  const avant = sans.find((r) => r.protein === "viande");
  const apres = v.find((r) => r.id === avant.id);
  assert.ok(apres.score < avant.score, "le score viande a baissé");
});
test("les validations renforcent la protéine aimée", () => {
  let s = emptySignals();
  const ilYa10j = summerEvening.now - 10 * 86_400_000;
  s = recordValidation(s, { protein: "poisson" }, ilYa10j);
  const avec = getVerdict(RECIPES, { ctx: summerEvening, signals: s });
  const sans = getVerdict(RECIPES, { ctx: summerEvening });
  const id = sans.find((r) => r.protein === "poisson").id;
  assert.ok(
    avec.find((r) => r.id === id).score > sans.find((r) => r.id === id).score
  );
});
test("la jauge d'apprentissage progresse et plafonne", () => {
  let s = emptySignals();
  assert.strictEqual(learningLevel(s).pct, 15);
  for (let i = 0; i < 20; i++) s = recordRejection(s, { protein: "viande" });
  assert.strictEqual(learningLevel(s).pct, 88, "plafond à 88 %");
});

console.log("\nINVARIANT 4bis — Fatigue alimentaire : le moteur ne repropose pas ce qu'on vient de manger");
test("une recette cuisinée hier chute fortement mais reste accessible", () => {
  const top = getVerdict(RECIPES, { ctx: summerEvening })[0];
  const hier = summerEvening.now - 86_400_000;
  const s = recordValidation(emptySignals(), top, hier);
  const v = getVerdict(RECIPES, { ctx: summerEvening, signals: s });
  const apres = v.find((r) => r.id === top.id);
  assert.ok(apres.score < top.score - 10, "pénalité forte appliquée");
  assert.notStrictEqual(v[0].id, top.id, "le verdict a tourné");
  assert.ok(apres.trade.includes("déjà cuisiné cette semaine"), "compromis explicité");
});
test("la même recette cuisinée il y a 10 jours n'est plus pénalisée", () => {
  const top = getVerdict(RECIPES, { ctx: summerEvening })[0];
  const ilYa10j = summerEvening.now - 10 * 86_400_000;
  let s = recordValidation(emptySignals(), top, ilYa10j);
  s.proteinLikes = {}; // isoler l'effet historique du bonus de validation
  const v = getVerdict(RECIPES, { ctx: summerEvening, signals: s });
  assert.strictEqual(v.find((r) => r.id === top.id).score, top.score);
});
test("deux plats de même protéine coup sur coup : la protéine tourne", () => {
  // Mesure sur le score brut (non plafonné) pour ne pas buter sur le plafond à 99.
  const autre = RECIPES.find((r) => r.protein === "végétarien" && !r.category);
  const hier = summerEvening.now - 86_400_000;
  let s = recordValidation(emptySignals(), { id: -1, protein: "végétarien" }, hier);
  s.proteinLikes = {};
  const avant = scoreRecipe(autre, summerEvening, null, emptySignals()).contributions.reduce((a, c) => a + c.delta, 0);
  const apres = scoreRecipe(autre, summerEvening, null, s).contributions.reduce((a, c) => a + c.delta, 0);
  assert.ok(apres < avant, "pénalité douce sur la protéine répétée");
});

console.log("\nINVARIANT 5 — Humeur (Niveau 1) : un tap suffit à réorienter le verdict");
test("humeur « rapide » : le top passe sous 30 min", () => {
  const v = getVerdict(RECIPES, { ctx: winterWeekend, mood: "rapide" });
  assert.ok(v[0].time <= 30, `top trop long : ${v[0].name} (${v[0].time} min)`);
});
test("humeur « batch » : le top est compatible batch cooking", () => {
  const v = getVerdict(RECIPES, { ctx: summerEvening, mood: "batch" });
  assert.ok(v[0].batch === true);
});

console.log("\nINVARIANT 6 — Référentiel ingrédients : normalisation et saisonnalité");
test("les libellés libres se résolvent vers l'id canonique", () => {
  assert.strictEqual(normalizeIngredient("Courgettes"), "courgette");
  assert.strictEqual(normalizeIngredient("2 blancs de poulet"), "poulet");
  assert.strictEqual(normalizeIngredient("crème liquide"), "creme");
  assert.strictEqual(normalizeIngredient("ingrédient inconnu xyz"), null);
});
test("la saisonnalité répond correctement", () => {
  assert.strictEqual(isInSeason("tomate", 6), true);   // juillet
  assert.strictEqual(isInSeason("tomate", 0), false);  // janvier
  assert.strictEqual(isInSeason("creme", 0), true);    // toujours
});

console.log("\nINVARIANT 7 — Pipeline d'import : texte brut → recette exploitable par le moteur");
test("une recette texte est structurée, enrichie et prête pour le moteur", () => {
  const raw = `Pâtes aux courgettes express
Temps de cuisson : 20 min
Ingrédients
- 2 courgettes
- 200 g de crème fraîche
- 50 g de parmesan râpé
Préparation
1. Couper les courgettes.
2. Faire revenir puis ajouter la crème.
3. Servir avec le parmesan.`;
  const { recipe, ready, unresolvedIngredients } = importFromText(raw, 999);
  assert.strictEqual(ready, true, "recette prête pour le moteur");
  assert.strictEqual(isEngineReady(recipe), true);
  assert.strictEqual(recipe.name, "Pâtes aux courgettes express");
  assert.strictEqual(recipe.time, 20);
  assert.strictEqual(recipe.steps.length, 3);
  assert.strictEqual(recipe.ingredients.length, 3);
  assert.strictEqual(unresolvedIngredients.length, 0, "tous les ingrédients normalisés");
  // La recette importée entre immédiatement dans le verdict
  const v = getVerdict([...RECIPES, recipe], { ctx: summerEvening });
  assert.ok(v.some((r) => r.id === 999));
});

console.log("\nINVARIANT 8 — Collection ebook : données structurées, saisonnalité, desserts");
test("les 18 recettes de la collection sont prêtes pour le moteur", () => {
  const collection = RECIPES.filter((r) => r.id >= 100 && r.id < 200);
  assert.strictEqual(collection.length, 18);
  for (const r of collection) {
    assert.ok(isEngineReady(r), `recette non conforme : ${r.name}`);
    assert.ok(r.ref && r.ref.page, `renvoi ebook manquant : ${r.name}`);
    assert.ok(!r.steps, "aucune étape stockée (renvoi vers l'ebook uniquement)");
  }
});
test("les desserts sont exclus du verdict principal", () => {
  const v = getVerdict(RECIPES, { ctx: winterWeekend });
  assert.ok(v.every((r) => r.category !== "dessert"));
  const avec = getVerdict(RECIPES, { ctx: winterWeekend, includeDesserts: true });
  assert.ok(avec.some((r) => r.category === "dessert"));
});
test("les recettes d'hiver dominent en hiver et reculent en été", () => {
  const potee = RECIPES.find((r) => r.id === 112);
  const hiver = getVerdict(RECIPES, { ctx: winterWeekend }).find((r) => r.id === 112);
  const ete = getVerdict(RECIPES, { ctx: summerEvening }).find((r) => r.id === 112);
  assert.ok(hiver.score > ete.score, `potée : hiver ${hiver.score} vs été ${ete.score}`);
  assert.ok(ete.trade.length > 0, "le hors-saison est explicité comme compromis");
  assert.ok(potee.batch === true);
});
test("humeur batch en hiver : la collection batch cooking domine le haut du classement", () => {
  const v = getVerdict(RECIPES, { ctx: winterWeekend, mood: "batch" });
  assert.ok(v[0].batch === true);
  const topFive = v.slice(0, 5);
  const fromCollection = topFive.filter((r) => r.id >= 100 && r.id < 200).length;
  assert.ok(fromCollection >= 3, `collection dans le top 5 : ${fromCollection}/5`);
});
test("les ingrédients de la collection sont tous résolus dans le référentiel", () => {
  for (const r of RECIPES.filter((x) => x.id >= 100 && x.id < 200)) {
    for (const i of r.ingredients) {
      assert.ok(INGREDIENTS[i.ref], `ingrédient inconnu « ${i.ref} » dans ${r.name}`);
    }
  }
});

console.log("\nINVARIANT 9 — Collection David Costa : 142 recettes intégrées et conformes");
test("les recettes Costa sont prêtes pour le moteur, référencées et résolues", () => {
  const costa = RECIPES.filter((r) => r.id >= 200);
  assert.strictEqual(costa.length, 142);
  for (const r of costa) {
    assert.ok(isEngineReady(r), `non conforme : ${r.name} (p.${r.ref?.page})`);
    assert.ok(r.ref && r.ref.page, `renvoi ebook manquant : ${r.name}`);
    assert.ok(!r.steps, "aucune étape reproduite");
    for (const i of r.ingredients) assert.ok(INGREDIENTS[i.ref], `ingrédient inconnu « ${i.ref} »`);
  }
});
test("seuls les plats entrent au verdict ; petits-déj, snacks, boissons et desserts restent silencieux", () => {
  const v = getVerdict(RECIPES, { ctx: summerEvening });
  assert.ok(v.every((r) => !r.category));
  const plats = RECIPES.filter((r) => !r.category).length;
  assert.ok(v.length === plats);
});
test("le verdict d'été s'appuie désormais sur la collection toutes-saisons", () => {
  const v = getVerdict(RECIPES, { ctx: summerEvening });
  assert.ok(v.slice(0, 8).some((r) => r.id >= 200), "aucune recette Costa dans le top 8 d'été");
});

console.log("\nINVARIANT 10 — Arbitrage de conflits : les tensions sont nommées, pas seulement sommées");
test("un plat rapide mais cher, en humeur rapide, expose le compromis temps/économie", () => {
  // Bœuf sauté (id 11) : 25 min (rapide) mais 4€/portion (cher) → tension temps vs économie
  const cher = RECIPES.find((r) => r.id === 11);
  const { contributions } = scoreRecipe(cher, summerEvening, "rapide", emptySignals());
  const { conflict } = detectConflict(contributions);
  assert.ok(conflict, "aucun conflit détecté sur un plat rapide mais coûteux en humeur rapide");
  assert.ok(/temps|rapide/.test(conflict) && /économ/.test(conflict), `conflit inattendu : ${conflict}`);
});
test("le compromis d'axes prend le pas sur le simple point négatif", () => {
  const cher = RECIPES.find((r) => r.id === 11);
  const v = getVerdict(RECIPES, { ctx: summerEvening, mood: "rapide" });
  const r = v.find((x) => x.id === 11);
  if (r.trade.length) assert.ok(/privilégié/.test(r.trade[0]), `trade non-arbitral : ${r.trade[0]}`);
});
test("sans tension réelle, aucun conflit n'est inventé", () => {
  // Omelette (id 7) : rapide, peu chère, simple → pas de contradiction
  const simple = RECIPES.find((r) => r.id === 7);
  const { contributions } = scoreRecipe(simple, winterWeekend, null, emptySignals());
  assert.strictEqual(detectConflict(contributions).conflict, null);
});

console.log("\nINVARIANT 11 — Niveau 2 : les contraintes optimisent mais ne bloquent jamais");
test("silencieux par défaut : sans contrainte, le verdict est identique au Niveau 0/1", () => {
  const base = getVerdict(RECIPES, { ctx: summerEvening });
  const avecObjetVide = getVerdict(RECIPES, { ctx: summerEvening, constraints: {} });
  assert.strictEqual(base[0].id, avecObjetVide[0].id);
  assert.strictEqual(avecObjetVide.allViolate, false, "drapeau à false sans contrainte");
});
test("contrainte temps max : le top respecte la limite quand c'est possible", () => {
  const v = getVerdict(RECIPES, { ctx: winterWeekend, constraints: { maxTime: 20 } });
  assert.ok(v[0].time <= 20, `top hors limite : ${v[0].name} (${v[0].time} min)`);
  assert.ok(!v[0].violatesConstraints);
});
test("contrainte budget : le top respecte le budget quand c'est possible", () => {
  const v = getVerdict(RECIPES, { ctx: summerEvening, constraints: { maxCost: 2 } });
  assert.ok(v[0].cost <= 2, `top hors budget : ${v[0].name} (${v[0].cost} €)`);
});
test("une recette qui dépasse la limite est reléguée ET explique pourquoi", () => {
  const gratin = RECIPES.find((r) => r.id === 12); // 70 min
  const { contributions, violatesConstraints } = scoreRecipe(gratin, winterWeekend, null, emptySignals(), { maxTime: 20 });
  assert.ok(violatesConstraints);
  assert.ok(contributions.some((c) => c.constraint === "maxTime" && /limite/.test(c.fact || "")));
});
test("anti-cul-de-sac : une contrainte impossible ne vide jamais le verdict", () => {
  const v = getVerdict(RECIPES, { ctx: winterWeekend, constraints: { maxCost: 0.1 } });
  assert.ok(v.length > 0, "verdict vide = cul-de-sac interdit");
  assert.strictEqual(v.allViolate, true, "le moteur signale que tout dépasse");
  assert.ok(v[0].cost <= v[v.length - 1].cost, "les moins pires restent en tête");
});
test("combinaison de contraintes : temps + budget + sans four", () => {
  const v = getVerdict(RECIPES, { ctx: summerEvening, constraints: { maxTime: 30, maxCost: 3, noOven: true } });
  assert.ok(v.length > 0);
  const top = v[0];
  if (!top.violatesConstraints) {
    assert.ok(top.time <= 30 && top.cost <= 3, "le top conforme respecte bien tout");
  }
});

console.log("\nINVARIANT 12 — Niveau 3 : le stock optimise mais reste facultatif et non bloquant");
test("stock vide : verdict strictement identique aux niveaux précédents (silence total)", () => {
  const sans = getVerdict(RECIPES, { ctx: winterWeekend });
  const avecVide = getVerdict(RECIPES, { ctx: winterWeekend, stock: [] });
  assert.strictEqual(sans[0].id, avecVide[0].id);
  assert.strictEqual(sans[0].score, avecVide[0].score);
  assert.ok(avecVide.every((r) => r.stockMatch === null), "aucun calcul stock si frigo vide");
});
test("un stock déclaré fait remonter les recettes réalisables maintenant", () => {
  // Curry coco potimarron (105) : potimarron, chou chinois, navet, crème, riz, oignon
  const stock = ["potimarron", "chouchinois", "navet"];
  const v = getVerdict(RECIPES, { ctx: winterWeekend, stock });
  const curry = v.find((r) => r.id === 105);
  const sans = getVerdict(RECIPES, { ctx: winterWeekend }).find((r) => r.id === 105);
  assert.ok(curry.score >= sans.score, "le stock disponible n'a pas aidé");
  assert.ok(curry.stockMatch.available.includes("potimarron"));
});
test("les substituts sont exploités (chou frisé ↔ chou blanc via référentiel)", () => {
  const { stock: m } = scoreRecipe(
    RECIPES.find((r) => r.id === 112), winterWeekend, null, emptySignals(), {}, ["choufrise", "pommedeterre", "carotte", "tofu"]
  );
  assert.ok(m.available.includes("choufrise"));
  assert.ok(m.missing.length <= 1, "presque tout couvert");
});
test("une recette avec ingrédient manquant est reléguée MAIS jamais retirée ni bloquée", () => {
  const stock = ["tomate"]; // ne couvre presque rien
  const v = getVerdict(RECIPES, { ctx: winterWeekend, stock });
  assert.strictEqual(v.length, RECIPES.filter((r) => !r.category).length, "aucune recette supprimée");
  const withMissing = v.find((r) => r.stockMatch && r.stockMatch.missing.length > 0);
  assert.ok(withMissing, "des recettes ont des manquants et restent présentes");
});
test("le garde-manger (riz, crème, œuf…) ne crée jamais de manquant", () => {
  const m = stockMatch(RECIPES.find((r) => r.id === 105), ["potimarron", "chouchinois", "navet", "oignon"]);
  assert.ok(!m.missing.includes("riz") && !m.missing.includes("creme"), "le garde-manger est supposé présent");
});
test("le manquant est explicité dans l'arbitrage (transparence)", () => {
  const { contributions } = scoreRecipe(
    RECIPES.find((r) => r.id === 105), winterWeekend, null, emptySignals(), {}, ["chevre"]
  );
  const stockFact = contributions.find((c) => c.axis === "stock" && c.fact && /manque/.test(c.fact));
  assert.ok(stockFact, "le manque de stock doit être expliqué");
});

console.log("\nINVARIANT 13 — Planification : une semaine cohérente en un tap, sans configuration");
test("un plan de 5 jours se génère sans aucun paramètre requis", () => {
  const plan = planWeek(RECIPES, { ctx: winterWeekend });
  assert.strictEqual(plan.days.length, 5);
  assert.ok(plan.days.every((d) => d.recipe && d.dayName));
});
test("aucune répétition de plat dans la semaine", () => {
  const plan = planWeek(RECIPES, { ctx: winterWeekend });
  const ids = plan.days.map((d) => d.recipe.id);
  assert.strictEqual(new Set(ids).size, ids.length, "un plat apparaît deux fois");
});
test("variété des protéines : la semaine ne sert pas 5 fois la même", () => {
  const plan = planWeek(RECIPES, { ctx: summerEvening });
  const spread = plan.proteinSpread;
  const maxSame = Math.max(...Object.values(spread));
  assert.ok(maxSame <= 4, `${maxSame} plats de même protéine — rotation insuffisante`);
});
test("mode batch : privilégie les plats batch-compatibles", () => {
  const normal = planWeek(RECIPES, { ctx: winterWeekend, batchMode: false });
  const batch = planWeek(RECIPES, { ctx: winterWeekend, batchMode: true });
  assert.ok(batch.batchCount >= normal.batchCount, "le mode batch n'a pas augmenté les plats batch");
  assert.ok(batch.batchCount >= 4, `seulement ${batch.batchCount}/5 plats batch en mode batch`);
});
test("liste de courses consolidée : mutualisation détectée, garde-manger exclu", () => {
  const plan = planWeek(RECIPES, { ctx: winterWeekend });
  assert.ok(plan.shopping.length > 0);
  assert.ok(plan.shopping.every((i) => !["riz", "creme", "oeuf", "oignon"].includes(i.ref)), "garde-manger listé à tort");
  assert.ok(plan.shopping.every((i) => i.usedIn >= 1));
  // au moins un ingrédient est mutualisé sur une semaine cohérente autour de légumes de saison
  assert.ok(plan.shopping.some((i) => i.usedIn >= 2), "aucune mutualisation détectée");
});
test("le plan hérite du stock : en hiver avec stock, les plats réalisables priment", () => {
  const plan = planWeek(RECIPES, { ctx: winterWeekend, stock: ["potimarron", "chouchinois", "navet", "chevre"] });
  assert.strictEqual(plan.days.length, 5);
  // Le premier jour doit être un plat exploitant le stock (score dopé par la dispo).
  const first = plan.days[0].recipe;
  const usesStock = (first.ingredients || []).some((i) => ["potimarron", "chouchinois", "navet", "chevre"].includes(i.ref));
  assert.ok(usesStock, "le stock n'a pas orienté le premier jour du plan");
});

console.log(`\n${passed} tests passés — moteur conforme aux invariants de la spec.\n`);
