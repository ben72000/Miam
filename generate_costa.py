#!/usr/bin/env python3
"""Génère src/data/collections/davidcosta.js depuis costa_draft.json.
Métadonnées structurées uniquement (titres, ingrédients, attributs, page)."""
import json, re, unicodedata

d = json.load(open("/home/claude/costa_draft.json"))

# ── Référentiel ingrédients : mot-clé → id canonique (émis pour ingredients.js)
KW = {
    "crevette": "crevette", "gambas": "crevette", "crabe": "crabe",
    "saumon": "saumon", "thon": "thon", "cabillaud": "cabillaud", "colin": "cabillaud",
    "poulet": "poulet", "dinde": "dinde", "bœuf": "boeuf", "boeuf": "boeuf",
    "veau": "boeuf", "steak": "boeuf", "porc": "porc", "jambon": "porc", "lardon": "porc",
    "œuf": "oeuf", "oeuf": "oeuf", "avocat": "avocat", "concombre": "concombre",
    "mangue": "mangue", "tomate": "tomate", "courgette": "courgette",
    "aubergine": "aubergine", "poivron": "poivron", "patate douce": "patatedouce",
    "pomme de terre": "pommedeterre", "carotte": "carotte", "champignon": "champignon",
    "poireau": "poireau", "épinard": "epinard", "epinard": "epinard",
    "quinoa": "quinoa", "riz": "riz", "pâte": "pates", "spaghetti": "pates",
    "nouille": "pates", "lentille": "lentilles", "pois chiche": "poischiches",
    "avoine": "avoine", "banane": "banane", "pomme": "pomme", "chia": "chia",
    "lait": "lait", "yaourt": "yaourtgrec", "fromage blanc": "fromageblanc",
    "chèvre": "chevre", "feta": "feta", "mozzarella": "mozzarella",
    "parmesan": "parmesan", "emmental": "emmental", "crème": "creme",
    "oignon": "oignon", "salade": "salade", "roquette": "salade",
    "chocolat": "chocolat", "amande": "amande", "noix": "noix", "miel": "miel",
    "citron": "citron", "tofu": "tofu",
}
FISH = {"crevette", "crabe", "saumon", "thon", "cabillaud"}
MEAT = {"poulet", "dinde", "boeuf", "porc"}

def strip_accents(s):
    return "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn")

def clean_ing_line(line):
    """Coupe la contamination de la colonne préparation (verbes d'action)."""
    cut = re.split(r"\b(Lavez|Faites|Décortiquez|Réalisez|Pressez|Mélangez|Coupez|Épluchez|Ciselez|Dans|Ajoutez|Versez|Idem|réservez|Préchauffez|Disposez|Battez|Portez|Egouttez|Servez|Laissez|Remuez|Enfournez|Étalez|Saupoudrez|Incorporez|Répartissez|Placez|Mettez|Retirez|Pelez|Hachez|Fouettez|Émincez|Chauffez|Salez|Concassez|Cuisez|Déposez|Formez|Garnissez|Mixez|Rincez|Sortez|Tapissez|Transvasez|Écrasez)\b", line)[0]
    return re.sub(r"\s+", " ", cut).strip(" ,.;")

def refs_for(recipe):
    text = strip_accents(" ".join(recipe["ingredients_raw"]).lower())
    found, order = set(), []
    for kw, ref in KW.items():
        if strip_accents(kw) in text and ref not in found:
            found.add(ref); order.append(ref)
    return order[:7]

def protein_of(refs, cat):
    if any(r in FISH for r in refs): return "poisson"
    if any(r in MEAT for r in refs): return "viande"
    if "oeuf" in refs and cat in ("Les plats principaux", "Les entrées"): return "œufs"
    return "végétarien"

CULINARY = set("""salade salades soupe veloute creme tarte tartine tartines quiche gratin curry risotto
omelette oeufs oeuf brouillade pancakes pancake crepe crepes gaufre gaufres smoothie porridge muffins muffin
cake cakes madeleine madeleines cookie cookies brownie barre barres energy bowl buddha wrap wraps sandwich
burger pizza lasagnes pates spaghetti nouilles riz quinoa lentilles poulet dinde boeuf porc veau jambon
saumon thon crabe crevette crevettes cabillaud colin poisson papillote tartare carpaccio brochette brochettes
tofu legumes courgette courgettes aubergine aubergines poivron poivrons tomate tomates carotte carottes
champignon champignons poireau poireaux epinard epinards avocat concombre mangue banane pomme pommes poire
fraise fraises framboise framboises fruits chocolat vanille cannelle miel citron orange coco amande amandes
noix noisette pistache chevre feta mozzarella parmesan fromage yaourt chia avoine granola energie
farcies farcis roule roules saute sautee sautees mijote grille grillee grillees roti rotie vapeur
sirop erable sauce pesto basilic menthe coriandre curry compote confiture pain perdu
proteine proteinee proteines glace sorbet mousse tiramisu cheesecake flan clafoutis crumble
lait boisson jus the cafe chaud froid hiver ete express maison chef leger legere gourmand gourmande
de du des le la les au aux a et ou sans avec en facon petit petits petite petites grand mini""".split())

def title_of(recipe, refs):
    t = strip_accents(recipe["title_ocr"].lower())
    t = re.sub(r"[^a-z' \-]", " ", t)
    raw_words = [w.strip("-'") for w in t.split() if len(w) > 1]
    kept = [w for w in raw_words if w in CULINARY]
    CONN = {"de","du","des","le","la","les","au","aux","a","et","ou","en","avec","sans"}
    while kept and kept[0] in CONN: kept.pop(0)
    while kept and kept[-1] in CONN: kept.pop()
    substantive = [w for w in kept if len(w) > 3 and w not in CONN]
    ok = len(substantive) >= 2 or (len(substantive) == 1 and len(substantive[0]) >= 9)
    if ok and kept and len(kept) >= 0.6 * len(raw_words):
        ACCENT = {"legumes":"légumes","pates":"pâtes","boeuf":"bœuf","oeufs":"œufs","oeuf":"œuf",
            "chevre":"chèvre","creme":"crème","erable":"érable","proteine":"protéiné","proteinee":"protéinée",
            "epinards":"épinards","epinard":"épinard","saute":"sauté","sautee":"sautée","mijote":"mijoté",
            "grillee":"grillée","roti":"rôti","rotie":"rôtie","facon":"façon","veloute":"velouté",
            "leger":"léger","legere":"légère","the":"thé","cafe":"café","ete":"été","a":"à","energie":"énergie"}
        words = [ACCENT.get(w, w) for w in kept]
        return " ".join(words).capitalize(), False
    # Titre descriptif depuis les ingrédients principaux
    LBL = {"crevette":"crevettes","crabe":"crabe","saumon":"saumon","thon":"thon","cabillaud":"cabillaud",
        "poulet":"poulet","dinde":"dinde","boeuf":"bœuf","porc":"porc","oeuf":"œufs","avocat":"avocat",
        "concombre":"concombre","mangue":"mangue","tomate":"tomate","courgette":"courgettes","aubergine":"aubergines",
        "poivron":"poivrons","patatedouce":"patate douce","pommedeterre":"pommes de terre","carotte":"carottes",
        "champignon":"champignons","poireau":"poireaux","epinard":"épinards","quinoa":"quinoa","riz":"riz",
        "pates":"pâtes","lentilles":"lentilles","poischiches":"pois chiches","avoine":"avoine","banane":"banane",
        "pomme":"pomme","chia":"graines de chia","lait":"lait","yaourtgrec":"yaourt","fromageblanc":"fromage blanc",
        "chevre":"chèvre","feta":"feta","mozzarella":"mozzarella","parmesan":"parmesan","emmental":"emmental",
        "creme":"crème","oignon":"oignons","salade":"salade","chocolat":"chocolat","amande":"amandes",
        "noix":"noix","miel":"miel","citron":"citron","tofu":"tofu"}
    kind = {"Les entrées": "Entrée", "Les plats principaux": "Plat", "Les desserts": "Dessert",
            "Les petits déjeuners": "Petit-déj", "Les snacks et en cas": "Snack", "Les boissons": "Boisson"}.get(recipe["category"], "Recette")
    main = [LBL[r] for r in refs[:3] if r in LBL]
    label = f"{kind} {', '.join(main)}" if main else f"{kind} du chef"
    return label, True

CAT = {"Les entrées": ("plat", "entrée"), "Les plats principaux": ("plat", None),
       "Les desserts": ("dessert", None), "Les petits déjeuners": ("petit-déjeuner", None),
       "Les snacks et en cas": ("snack", None), "Les boissons": ("boisson", None)}
EMOJI = {"poisson": "🐟", "viande": "🍗", "œufs": "🍳", "végétarien": "🥗"}
E_CAT = {"dessert": "🍰", "petit-déjeuner": "🥣", "snack": "🥨", "boisson": "🥤"}

out, auto_count, refs_used = [], 0, set()
for i, r in enumerate(d):
    r["category"] = r["category"].replace("Les plats principau", "Les plats principaux").replace("Les plats principauxx", "Les plats principaux")
    refs = refs_for(r)
    refs_used.update(refs)
    cat, tag = CAT.get(r["category"], ("plat", None))
    prot = protein_of(refs, r["category"])
    title, is_auto = title_of(r, refs)
    auto_count += is_auto
    mins = r["minutes"] or 25
    is_cold = cat in ("petit-déjeuner", "snack", "boisson") or "salade" in title.lower() or tag == "entrée" and mins <= 15
    ing_clean = [clean_ing_line(l) for l in r["ingredients_raw"]]
    rec = {
        "id": 200 + i, "name": title, "titleAuto": is_auto,
        "emoji": E_CAT.get(cat, EMOJI[prot]),
        "category": None if cat == "plat" else cat,
        "protein": prot, "time": mins, "active": min(mins, 25),
        "cost": 4.0 if any(x in refs for x in ("crevette", "saumon", "boeuf", "crabe")) else 2.5,
        "effort": 1 if mins <= 15 else 2 if mins <= 35 else 3,
        "comfort": 5 if cat == "dessert" else 2 if tag == "entrée" else 3,
        "light": 2 if cat == "dessert" else 4 if tag == "entrée" else 4,
        "hot": not is_cold, "j1": 2 if tag == "entrée" else 3,
        "dishes": 1 if mins <= 15 else 2, "batch": mins >= 40,
        "ref": {"source": "David Costa — 143 recettes plaisir", "page": r["page"]},
        "ingredients": [{"ref": x} for x in refs],
        "tags": [t for t in ("fitness", tag) if t],
    }
    out.append(rec)

def js_val(v):
    if isinstance(v, bool): return "true" if v else "false"
    if v is None: return None
    if isinstance(v, (int, float)): return str(v)
    if isinstance(v, str): return json.dumps(v, ensure_ascii=False)
    if isinstance(v, list): return "[" + ", ".join(js_val(x) for x in v) + "]"
    if isinstance(v, dict): return "{ " + ", ".join(f"{k}: {js_val(x)}" for k, x in v.items() if x is not None or k == "category") + " }"

lines = ["/**",
" * COLLECTION « David Costa — 143 recettes plaisir » (ebook personnel).",
" * Métadonnées structurées uniquement + renvoi de page — aucune étape reproduite.",
" * Généré par tools/generate_costa.py. `titleAuto: true` = titre descriptif",
" * dérivé des ingrédients (titre original en police script non extractible),",
" * corrigeable librement dans ce fichier.",
" */", "", "export const DAVIDCOSTA = ["]
for rec in out:
    entries = []
    for k, v in rec.items():
        if v is None: continue
        if k == "titleAuto" and v is False: continue
        entries.append(f"{k}: {js_val(v)}")
    lines.append("  { " + ", ".join(entries) + " },")
lines.append("];")
open("/home/claude/miam/src/data/collections/davidcosta.js", "w").write("\n".join(lines) + "\n")

plats = sum(1 for r in out if r["category"] is None)
print(f"{len(out)} recettes | plats au verdict: {plats} | titres auto: {auto_count}")
print("refs utilisées:", sorted(refs_used))
EOF_MARKER_NOT_USED = None
