import { useState } from "react";
import { T, FONTS } from "../theme.js";

/**
 * Niveau 2 — « Affiner » : contraintes explicites, SILENCIEUSES par défaut.
 * Replié, c'est un simple lien discret : zéro charge mentale.
 * Déplié, des réglages optionnels ; aucun n'est requis, chacun se désactive
 * d'un tap (retour à l'état silencieux).
 */

const TIME_STEPS = [15, 20, 30, 45];
const COST_STEPS = [2, 3, 4];

function Pill({ active, onClick, children }) {
  return (
    <button onClick={onClick}
      style={{
        fontFamily: FONTS.body, fontSize: 13, fontWeight: 600, cursor: "pointer",
        padding: "6px 13px", marginRight: 8, marginBottom: 8, borderRadius: 9999,
        background: active ? T.olive : T.card,
        color: active ? "#fff" : T.ink,
        border: `1.5px solid ${active ? T.olive : T.line}`,
        transition: "all .15s ease",
      }}>
      {children}
    </button>
  );
}

export function RefinePanel({ constraints, onSet, onClear }) {
  const [open, setOpen] = useState(false);
  const activeCount = Object.keys(constraints).length;

  if (!open) {
    return (
      <button onClick={() => setOpen(true)}
        style={{
          fontFamily: FONTS.body, fontSize: 13, fontWeight: 600, cursor: "pointer",
          background: "transparent", border: "none", color: T.inkSoft,
          marginTop: 14, padding: 0, textDecoration: "underline", textUnderlineOffset: 3,
        }}>
        {activeCount > 0 ? `Affiner (${activeCount} actif${activeCount > 1 ? "s" : ""})` : "Affiner ce soir"}
      </button>
    );
  }

  return (
    <div className="rounded-3xl p-5 mt-4" style={{ background: T.card, border: `1.5px solid ${T.line}` }}>
      <div className="flex items-center justify-between">
        <p style={{ fontFamily: FONTS.display, fontSize: 15, fontWeight: 800 }}>Affiner ce soir</p>
        <button onClick={() => setOpen(false)}
          style={{ background: "none", border: "none", cursor: "pointer", color: T.inkSoft, fontSize: 13, fontWeight: 600 }}>
          Replier
        </button>
      </div>
      <p style={{ fontSize: 12.5, color: T.inkSoft, marginTop: 4 }}>
        Tout est optionnel. Rien ici n'est jamais obligatoire.
      </p>

      <p style={{ fontSize: 12, fontWeight: 700, color: T.inkSoft, letterSpacing: .8, textTransform: "uppercase", marginTop: 16, marginBottom: 8 }}>
        Temps max
      </p>
      <div className="flex flex-wrap">
        {TIME_STEPS.map((t) => (
          <Pill key={t} active={constraints.maxTime === t}
            onClick={() => onSet("maxTime", constraints.maxTime === t ? null : t)}>
            ≤ {t} min
          </Pill>
        ))}
      </div>

      <p style={{ fontSize: 12, fontWeight: 700, color: T.inkSoft, letterSpacing: .8, textTransform: "uppercase", marginTop: 12, marginBottom: 8 }}>
        Budget max / pers
      </p>
      <div className="flex flex-wrap">
        {COST_STEPS.map((c) => (
          <Pill key={c} active={constraints.maxCost === c}
            onClick={() => onSet("maxCost", constraints.maxCost === c ? null : c)}>
            ≤ {c} €
          </Pill>
        ))}
      </div>

      <p style={{ fontSize: 12, fontWeight: 700, color: T.inkSoft, letterSpacing: .8, textTransform: "uppercase", marginTop: 12, marginBottom: 8 }}>
        Contraintes
      </p>
      <div className="flex flex-wrap">
        <Pill active={!!constraints.noOven} onClick={() => onSet("noOven", !constraints.noOven || null)}>
          🔥 Sans four
        </Pill>
        <Pill active={constraints.maxEffort === 1} onClick={() => onSet("maxEffort", constraints.maxEffort === 1 ? null : 1)}>
          😌 Zéro effort
        </Pill>
      </div>

      {activeCount > 0 && (
        <button onClick={onClear}
          style={{
            fontFamily: FONTS.body, fontSize: 13, fontWeight: 600, cursor: "pointer",
            background: "none", border: "none", color: T.tomate, marginTop: 12, padding: 0,
          }}>
          Tout réinitialiser
        </button>
      )}
    </div>
  );
}
