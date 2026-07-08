import { useState } from "react";
import { T, FONTS } from "../theme.js";
import { INGREDIENTS } from "../engine/index.js";

/**
 * Niveau 3 — « Mon frigo » : stock SILENCIEUX par défaut (replié = simple lien).
 * Saisie par tap sur des ingrédients fréquents, jamais un champ texte à remplir.
 * Le stock n'est jamais requis : il n'améliore que la précision du verdict.
 */

// Ingrédients frais les plus fréquents (ceux dont la présence change vraiment
// le verdict). Le garde-manger n'apparaît pas : inutile de le déclarer.
const FRIDGE_SUGGESTIONS = [
  "potimarron", "chevre", "champignon", "poireau", "courgette", "carotte",
  "tomate", "avocat", "poivron", "epinard", "pommedeterre", "tofu",
  "saumon", "poulet", "salade", "lentilles", "poischiches", "banane", "pomme",
];

export function FridgePanel({ stock, onToggle, onClear }) {
  const [open, setOpen] = useState(false);
  const count = stock.length;

  if (!open) {
    return (
      <button onClick={() => setOpen(true)}
        style={{
          fontFamily: FONTS.body, fontSize: 13, fontWeight: 600, cursor: "pointer",
          background: "transparent", border: "none", color: T.inkSoft,
          marginTop: 10, marginLeft: 16, padding: 0, textDecoration: "underline", textUnderlineOffset: 3,
        }}>
        {count > 0 ? `Mon frigo (${count})` : "J'ai quoi dans le frigo ?"}
      </button>
    );
  }

  return (
    <div className="rounded-3xl p-5 mt-4" style={{ background: T.card, border: `1.5px solid ${T.line}` }}>
      <div className="flex items-center justify-between">
        <p style={{ fontFamily: FONTS.display, fontSize: 15, fontWeight: 800 }}>Mon frigo</p>
        <button onClick={() => setOpen(false)}
          style={{ background: "none", border: "none", cursor: "pointer", color: T.inkSoft, fontSize: 13, fontWeight: 600 }}>
          Replier
        </button>
      </div>
      <p style={{ fontSize: 12.5, color: T.inkSoft, marginTop: 4 }}>
        Tape ce que tu as sous la main — juste ce qui te vient. Le moteur privilégiera ce que tu peux cuisiner maintenant. Rien n'est obligatoire.
      </p>

      <div className="flex flex-wrap" style={{ marginTop: 14 }}>
        {FRIDGE_SUGGESTIONS.map((id) => {
          const active = stock.includes(id);
          return (
            <button key={id} onClick={() => onToggle(id)}
              style={{
                fontFamily: FONTS.body, fontSize: 13, fontWeight: 600, cursor: "pointer",
                padding: "6px 13px", marginRight: 8, marginBottom: 8, borderRadius: 9999,
                background: active ? T.olive : T.card,
                color: active ? "#fff" : T.ink,
                border: `1.5px solid ${active ? T.olive : T.line}`,
                transition: "all .15s ease",
              }}>
              {active ? "✓ " : ""}{INGREDIENTS[id]?.label || id}
            </button>
          );
        })}
      </div>

      {count > 0 && (
        <button onClick={onClear}
          style={{
            fontFamily: FONTS.body, fontSize: 13, fontWeight: 600, cursor: "pointer",
            background: "none", border: "none", color: T.tomate, marginTop: 8, padding: 0,
          }}>
          Vider le frigo
        </button>
      )}
    </div>
  );
}
