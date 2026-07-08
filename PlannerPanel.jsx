import { useState } from "react";
import { T, FONTS } from "../theme.js";

/**
 * Niveau 3 avancé — « Ma semaine » : génère 5 dîners cohérents EN UN TAP.
 * Aucune question posée avant de produire de la valeur. Le mode batch et le
 * regénérer sont optionnels, offerts APRÈS le premier plan.
 */

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export function PlannerPanel({ onGenerate }) {
  const [open, setOpen] = useState(false);
  const [plan, setPlan] = useState(null);
  const [batch, setBatch] = useState(false);
  const [showShopping, setShowShopping] = useState(false);

  const run = (batchMode) => { setBatch(batchMode); setPlan(onGenerate(batchMode)); };

  if (!open) {
    return (
      <button onClick={() => { setOpen(true); setPlan(onGenerate(false)); }}
        style={{
          fontFamily: FONTS.body, fontSize: 13, fontWeight: 600, cursor: "pointer",
          background: "transparent", border: "none", color: T.inkSoft,
          marginTop: 10, marginLeft: 16, padding: 0, textDecoration: "underline", textUnderlineOffset: 3,
        }}>
        Planifier ma semaine
      </button>
    );
  }

  return (
    <div className="rounded-3xl p-5 mt-4" style={{ background: T.ink, color: T.card }}>
      <div className="flex items-center justify-between">
        <p style={{ fontFamily: FONTS.display, fontSize: 16, fontWeight: 800 }}>Ma semaine</p>
        <button onClick={() => setOpen(false)}
          style={{ background: "none", border: "none", cursor: "pointer", color: T.card, opacity: .7, fontSize: 13, fontWeight: 600 }}>
          Fermer
        </button>
      </div>
      <p style={{ fontSize: 12.5, opacity: .75, marginTop: 4 }}>
        5 dîners variés, composés selon ta saison et sans répétition. Généré d'un tap — rien à régler.
      </p>

      {plan && (
        <div style={{ marginTop: 14 }}>
          {plan.days.map((d) => (
            <div key={d.dayName} className="flex items-center" style={{ padding: "8px 0", borderBottom: `1px solid rgba(255,255,255,.12)` }}>
              <span style={{ width: 74, fontSize: 12.5, fontWeight: 700, opacity: .7 }}>{cap(d.dayName)}</span>
              <span style={{ fontSize: 18, marginRight: 8 }}>{d.recipe.emoji}</span>
              <span style={{ fontSize: 13.5, fontWeight: 600 }}>{d.recipe.name}</span>
            </div>
          ))}

          <div className="flex flex-wrap" style={{ gap: 8, marginTop: 14 }}>
            <button onClick={() => run(!batch)}
              style={{
                fontFamily: FONTS.body, fontSize: 12.5, fontWeight: 700, cursor: "pointer",
                padding: "7px 14px", borderRadius: 9999,
                background: batch ? T.beurre : "transparent", color: batch ? T.ink : T.card,
                border: `1.5px solid ${batch ? T.beurre : "rgba(255,255,255,.4)"}`,
              }}>
              🍱 Optimiser batch cooking{batch ? ` (${plan.batchCount}/5)` : ""}
            </button>
            <button onClick={() => setShowShopping((v) => !v)}
              style={{
                fontFamily: FONTS.body, fontSize: 12.5, fontWeight: 700, cursor: "pointer",
                padding: "7px 14px", borderRadius: 9999, background: "transparent", color: T.card,
                border: `1.5px solid rgba(255,255,255,.4)`,
              }}>
              🛒 Liste de courses ({plan.shopping.length})
            </button>
          </div>

          {showShopping && (
            <div style={{ marginTop: 12, fontSize: 13 }}>
              <p style={{ fontSize: 11.5, fontWeight: 700, opacity: .6, letterSpacing: .8, textTransform: "uppercase", marginBottom: 6 }}>
                Courses consolidées
              </p>
              {plan.shopping.map((item) => (
                <div key={item.ref} className="flex items-center justify-between" style={{ padding: "3px 0" }}>
                  <span>{item.label}</span>
                  {item.usedIn > 1 && (
                    <span style={{ fontSize: 11, color: T.beurre, fontWeight: 700 }}>
                      × {item.usedIn} plats
                    </span>
                  )}
                </div>
              ))}
              <p style={{ fontSize: 11.5, opacity: .6, marginTop: 8 }}>
                Les ingrédients partagés par plusieurs plats limitent le gaspillage. Le garde-manger de base n'est pas listé.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
