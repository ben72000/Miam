/**
 * NORMALISATION DES INGRÉDIENTS
 * Le maillon critique identifié en analyse : sans référentiel normalisé,
 * pas de matching stock, pas de substitutions, pas de consolidation de courses.
 *
 * Chaque ingrédient a : un id canonique, des alias (variantes de libellés
 * rencontrées dans les PDF/scans), une saisonnalité, des substituts.
 */

export const INGREDIENTS = {
  courgette:   { label: "Courgette", aliases: ["courgettes", "zucchini"], season: [5, 6, 7, 8, 9], substitutes: ["aubergine"] },
  tomate:      { label: "Tomate", aliases: ["tomates", "tomates grappe", "tomates cerises"], season: [5, 6, 7, 8, 9], substitutes: ["tomate pelée (conserve)"] },
  creme:       { label: "Crème fraîche", aliases: ["crème", "creme fraiche", "crème liquide", "crème entière"], season: null, substitutes: ["crème de coco", "yaourt grec"] },
  parmesan:    { label: "Parmesan", aliases: ["parmigiano", "parmesan râpé", "grana padano"], season: null, substitutes: ["pecorino", "comté râpé"] },
  poulet:      { label: "Poulet", aliases: ["blanc de poulet", "filet de poulet", "escalope de poulet", "cuisse de poulet"], season: null, substitutes: ["dinde"] },
  saumon:      { label: "Saumon", aliases: ["pavé de saumon", "filet de saumon"], season: null, substitutes: ["truite"] },
  lentilles:   { label: "Lentilles corail", aliases: ["lentilles", "lentilles rouges"], season: null, substitutes: ["pois cassés"] },
  poischiches: { label: "Pois chiches", aliases: ["pois chiche", "chickpeas"], season: null, substitutes: ["haricots blancs"] },
  riz:         { label: "Riz", aliases: ["riz basmati", "riz rond", "riz thaï"], season: null, substitutes: ["quinoa", "boulgour"] },
  oeuf:        { label: "Œuf", aliases: ["oeufs", "œufs", "oeuf"], season: null, substitutes: [] },
  // ── Ajouts pour la collection Free the Pickle (hiver)
  potimarron:  { label: "Potimarron", aliases: ["purée de potimarron", "courge"], season: [8, 9, 10, 11, 0], substitutes: ["butternut", "potiron"] },
  navet:       { label: "Navet", aliases: ["navets"], season: [9, 10, 11, 0, 1, 2], substitutes: ["panais"] },
  chouchinois: { label: "Chou chinois", aliases: ["chou chinois", "pak choï"], season: [9, 10, 11, 0, 1], substitutes: ["chou blanc"] },
  choufrise:   { label: "Chou frisé", aliases: ["chou frisé", "chou vert", "kale"], season: [10, 11, 0, 1, 2], substitutes: ["chou blanc"] },
  poireau:     { label: "Poireau", aliases: ["poireaux", "blanc de poireau"], season: [8, 9, 10, 11, 0, 1, 2, 3], substitutes: ["oignon doux"] },
  champignon:  { label: "Champignon de Paris", aliases: ["champignons", "champignons de paris"], season: null, substitutes: ["pleurotes"] },
  pommedeterre:{ label: "Pomme de terre", aliases: ["pommes de terre", "patates"], season: null, substitutes: ["patate douce"] },
  carotte:     { label: "Carotte", aliases: ["carottes", "carottes râpées"], season: null, substitutes: ["panais"] },
  tofu:        { label: "Tofu fumé", aliases: ["tofu", "lardons de tofu"], season: null, substitutes: ["tempeh"] },
  quinoa:      { label: "Quinoa", aliases: [], season: null, substitutes: ["boulgour"] },
  pates:       { label: "Pâtes", aliases: ["spaghetti", "nouilles", "nouilles de riz", "tagliatelles"], season: null, substitutes: ["riz"] },
  pomme:       { label: "Pomme", aliases: ["pommes"], season: [8, 9, 10, 11, 0, 1, 2, 3], substitutes: ["poire"] },
  chevre:      { label: "Fromage de chèvre", aliases: ["chèvre frais", "bûche de chèvre", "chèvre"], season: null, substitutes: ["feta", "ricotta"] },
  yaourtgrec:  { label: "Yaourt grec", aliases: ["yaourt", "yaourt à la grecque"], season: null, substitutes: ["fromage blanc"] },
  emmental:    { label: "Emmental râpé", aliases: ["emmental", "fromage râpé"], season: null, substitutes: ["comté râpé"] },
  oignon:      { label: "Oignon", aliases: ["oignons", "oignon jaune", "oignon rouge", "oignon doux"], season: null, substitutes: ["échalote"] },
  salade:      { label: "Salade verte", aliases: ["feuille de chêne", "roquette", "salade"], season: null, substitutes: ["mâche", "jeunes pousses"] },
  // ── Ajouts pour la collection David Costa (143 recettes plaisir)
  crevette:    { label: "Crevettes", aliases: ["crevette", "gambas"], season: null, substitutes: ["cabillaud"] },
  crabe:       { label: "Chair de crabe", aliases: ["crabe"], season: null, substitutes: ["crevette"] },
  thon:        { label: "Thon", aliases: ["thon en boîte"], season: null, substitutes: ["saumon"] },
  cabillaud:   { label: "Cabillaud", aliases: ["colin", "poisson blanc"], season: null, substitutes: ["lieu"] },
  dinde:       { label: "Dinde", aliases: ["escalope de dinde"], season: null, substitutes: ["poulet"] },
  boeuf:       { label: "Bœuf", aliases: ["boeuf", "steak", "veau"], season: null, substitutes: ["dinde"] },
  porc:        { label: "Porc", aliases: ["jambon", "lardons"], season: null, substitutes: ["dinde"] },
  avocat:      { label: "Avocat", aliases: ["avocats"], season: null, substitutes: [] },
  concombre:   { label: "Concombre", aliases: ["concombres"], season: [4, 5, 6, 7, 8], substitutes: ["courgette crue"] },
  mangue:      { label: "Mangue", aliases: ["mangues"], season: null, substitutes: ["pêche"] },
  poivron:     { label: "Poivron", aliases: ["poivrons"], season: [5, 6, 7, 8, 9], substitutes: ["tomate"] },
  aubergine:   { label: "Aubergine", aliases: ["aubergines"], season: [5, 6, 7, 8, 9], substitutes: ["courgette"] },
  patatedouce: { label: "Patate douce", aliases: ["patates douces"], season: [9, 10, 11, 0, 1], substitutes: ["potimarron"] },
  epinard:     { label: "Épinards", aliases: ["pousses d'épinards", "epinards"], season: null, substitutes: ["salade"] },
  avoine:      { label: "Flocons d'avoine", aliases: ["avoine", "porridge"], season: null, substitutes: ["muesli"] },
  banane:      { label: "Banane", aliases: ["bananes"], season: null, substitutes: ["pomme"] },
  chia:        { label: "Graines de chia", aliases: ["chia"], season: null, substitutes: ["graines de lin"] },
  lait:        { label: "Lait", aliases: ["lait végétal", "lait d'amande", "lait de soja"], season: null, substitutes: ["lait végétal"] },
  fromageblanc:{ label: "Fromage blanc", aliases: ["fromage frais", "cream cheese", "skyr"], season: null, substitutes: ["yaourt grec"] },
  feta:        { label: "Feta", aliases: [], season: null, substitutes: ["chèvre frais"] },
  mozzarella:  { label: "Mozzarella", aliases: [], season: null, substitutes: ["burrata"] },
  chocolat:    { label: "Chocolat noir", aliases: ["pépites de chocolat", "cacao"], season: null, substitutes: [] },
  amande:      { label: "Amandes", aliases: ["amandes effilées", "poudre d'amande"], season: null, substitutes: ["noisettes"] },
  noix:        { label: "Noix", aliases: ["noix de pécan", "noisettes"], season: null, substitutes: ["amandes"] },
  miel:        { label: "Miel", aliases: ["sirop d'agave", "sirop d'érable"], season: null, substitutes: ["sirop d'agave"] },
  citron:      { label: "Citron", aliases: ["citrons", "jus de citron", "citron vert"], season: null, substitutes: ["vinaigre"] },
};

/** Résout un libellé libre (issu d'un PDF, d'un scan…) vers un id canonique. */
export function normalizeIngredient(rawLabel) {
  const needle = rawLabel.trim().toLowerCase();
  for (const [id, ing] of Object.entries(INGREDIENTS)) {
    if (ing.label.toLowerCase() === needle) return id;
    if (ing.aliases.some((a) => a.toLowerCase() === needle)) return id;
  }
  // Matching partiel prudent (le libellé contient l'alias entier)
  for (const [id, ing] of Object.entries(INGREDIENTS)) {
    if (needle.includes(ing.label.toLowerCase())) return id;
    if (ing.aliases.some((a) => needle.includes(a.toLowerCase()))) return id;
  }
  return null; // inconnu → à enrichir dans le référentiel
}

/** L'ingrédient est-il de saison pour un mois donné (0-11) ? null = toujours. */
export function isInSeason(id, month) {
  const ing = INGREDIENTS[id];
  if (!ing || ing.season === null) return true;
  return ing.season.includes(month);
}
