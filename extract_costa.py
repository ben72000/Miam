#!/usr/bin/env python3
"""
Extraction structurée de l'ebook « 143 recettes plaisir » (David Costa).
Sortie : JSON de métadonnées (titre OCR, portions, temps, ingrédients, catégorie, page).
Aucune étape de préparation n'est extraite (respect du droit d'auteur).
"""
import json, re, subprocess, sys, warnings
from pathlib import Path

import pdfplumber
import pytesseract
from PIL import Image

warnings.filterwarnings("ignore")
PDF = "/mnt/user-data/uploads/05-David-Costa-143-recettes-plaisir-i7su7r.pdf"
OUT = Path("/home/claude/costa_draft.json")
TMP = Path("/home/claude/strips"); TMP.mkdir(exist_ok=True)

def collapse_doubles(s: str) -> str:
    """Corrige les artefacts de texte doublé («220000gg» → «200g»)."""
    out = []
    for tok in s.split(" "):
        if len(tok) >= 4 and len(tok) % 2 == 0 and tok[0::2] == tok[1::2]:
            out.append(tok[0::2])
        else:
            out.append(tok)
    return " ".join(out)

def ocr_title(page_no: int) -> str:
    """Rasterise le bandeau supérieur de la page et OCR le titre."""
    prefix = TMP / f"p{page_no:03d}"
    subprocess.run(
        ["pdftoppm", "-jpeg", "-r", "120", "-f", str(page_no), "-l", str(page_no), PDF, str(prefix)],
        check=True, capture_output=True,
    )
    imgs = sorted(TMP.glob(f"p{page_no:03d}*.jpg"))
    if not imgs:
        return ""
    im = Image.open(imgs[0])
    strip = im.crop((0, 0, im.width, int(im.height * 0.20)))
    txt = pytesseract.image_to_string(strip, config="--psm 6")
    for p in imgs:
        p.unlink()
    lines = [l.strip() for l in txt.splitlines() if len(l.strip()) > 3]
    lines = [l for l in lines if not re.match(r"^[/\\|_\-\s0-9]+$", l)]
    lines = [l for l in lines if not re.search(r"personnes|minutes|Les entr|Les plats|Les dessert", l, re.I)]
    return max(lines, key=len).strip() if lines else ""

def parse_page(pdf, n):
    t = pdf.pages[n - 1].extract_text() or ""
    t = collapse_doubles(t)
    cat = None
    m = re.search(r"//\s*(Les [A-Za-zéèêà' \-]+)", t)
    if m:
        cat = m.group(1).strip()
    pers = re.search(r"(\d+)\s*personnes?", t)
    mins = re.search(r"(\d+)\s*(?:minutes?|min\b)", t)
    if "Ingrédients" not in t:
        return None
    ing_zone = t.split("Ingrédients", 1)[1]
    ing_zone = ing_zone.split("Astuce", 1)[0]
    ing_lines = []
    for line in ing_zone.splitlines():
        line = line.strip()
        if re.match(r"^(\d|½|¼|¾|1/2|une?\b|quelques)", line, re.I) and len(line) > 4:
            ing_lines.append(re.sub(r"\s+", " ", line))
    return {
        "page": n,
        "category": cat,
        "servings": int(pers.group(1)) if pers else None,
        "minutes": int(mins.group(1)) if mins else None,
        "ingredients_raw": ing_lines[:12],
    }

def main():
    pdf = pdfplumber.open(PDF)
    total = len(pdf.pages)
    recipes, current_cat = [], None
    for n in range(6, total + 1):
        d = parse_page(pdf, n)
        if not d:
            continue
        if d["category"]:
            current_cat = d["category"]
        d["category"] = d["category"] or current_cat
        d["title_ocr"] = ocr_title(n)
        recipes.append(d)
        if len(recipes) % 25 == 0:
            print(f"  … {len(recipes)} fiches extraites (page {n}/{total})", file=sys.stderr)
    OUT.write_text(json.dumps(recipes, ensure_ascii=False, indent=1))
    print(f"{len(recipes)} fiches → {OUT}")
    cats = {}
    for r in recipes:
        cats[r["category"]] = cats.get(r["category"], 0) + 1
    print("Catégories :", cats)

if __name__ == "__main__":
    main()
