import { useState } from "react";
import { T, FONTS } from "../theme.js";
import { ScoreRing } from "./ScoreRing.jsx";
import { Chip } from "./Chip.jsx";
import { INGREDIENTS } from "../engine/index.js";

const DISHES_LABEL = ["mini", "raisonnable", "sportive"];

const lbl = (id) => INGREDIENTS[id]?.label || id;

function StockBadge({ match }) {
  // match null = stock vide → rien (silencieux total)
  if (!match) return null;
  let text, color, bg;
  if (match.missing.length === 0 && match.substitutable.length === 0 && match.available.length > 0) {
    text = "✓ Prêt avec ton stock"; color = "#2E5E1E"; bg = "#DCEBC8";
  } else if (match.coverable) {
    text = `≈ Presque — substitut : ${lbl(match.substitutable[0].by)}`; color = "#7A5A12"; bg = "#F6E7BE";
  } else if (match.missing.length > 0) {
    const names = match.missing.slice(0, 2).map(lbl).join(", ");
    text = `Il manque : ${names}${match.missing.length > 2 ? "…" : ""}`; color = "#8A2C1B"; bg = "#F3D9D2";
  } else {
    return null;
  }
  return (
    <span className="inline-flex items-center rounded-full" style={{
      background: bg, color, fontSize: 12, fontWeight: 700,
      padding: "4px 11px", marginTop: 8,
    }}>
      {text}
    </span>
  );
}

export function Verdict({ recipe, accepted, shuffling, onAccept, onReject }) {
  const [whyOpen, setWhyOpen] = useState(false);
  if (!recipe) return null;

  return (
    <div key={recipe.id} className="pop rounded-3xl p-5 mt-3"
      style={{
        background: T.card, border: `1.5px solid ${T.line}`,
        boxShadow: "0 8px 24px rgba(35,43,28,.08)",
        opacity: shuffling ? 0.4 : 1, transition: "opacity .2s",
      }}>
      <div className="flex items-start justify-between">
        <div style={{ fontSize: 52, lineHeight: 1 }}>{recipe.emoji}</div>
        <ScoreRing score={recipe.score} />
      </div>
      <h2 style={{ fontFamily: FONTS.display, fontSize: 24, fontWeight: 800, marginTop: 10, lineHeight: 1.15 }}>
        {recipe.name}
      </h2>
      {recipe.ref && (
        <p style={{ fontSize: 12.5, color: T.olive, fontWeight: 600, marginTop: 6 }}>
          {"\uD83D\uDCD6"} {recipe.ref.source} — p. {recipe.ref.page}
        </p>
      )}
      {recipe.stockMatch && (
        <StockBadge match={recipe.stockMatch} />
      )}

      <div className="flex flex-wrap mt-4">
        <Chip strong>{"\u23F1"} {recipe.time} min</Chip>
        <Chip>{"\uD83D\uDC4B"} {recipe.active} min actives</Chip>
        <Chip>{"\uD83D\uDCB6"} ~{recipe.cost.toFixed(2)} €/pers</Chip>
        <Chip>{"\uD83C\uDF7D"} vaisselle {DISHES_LABEL[recipe.dishes - 1]}</Chip>
      </div>

      {/* Arbitrage transparent : le moteur décide seul mais montre son raisonnement */}
      <button onClick={() => setWhyOpen(!whyOpen)}
        className="w-full text-left rounded-2xl px-4 py-3 mt-2"
        style={{ background: T.oliveLight, border: "none", cursor: "pointer", fontSize: 13, fontWeight: 600, color: T.olive }}>
        {whyOpen ? "\u25BE" : "\u25B8"} Pourquoi ce choix ?
      </button>
      {whyOpen && (
        <div className="pop px-4 pt-3 pb-1" style={{ fontSize: 13.5, color: T.inkSoft }}>
          {recipe.why.map((w, i) => (
            <p key={i} className="mb-2">{"\u2713"} {w.charAt(0).toUpperCase() + w.slice(1)}</p>
          ))}
          {recipe.trade.map((t, i) => (
            <p key={i} className="mb-2" style={{ color: T.tomate }}>{"\u2696"} Compromis accepté : {t}</p>
          ))}
          {recipe.why.length === 0 && (
            <p className="mb-2">{"\u2713"} Meilleur équilibre global sur ton contexte du moment.</p>
          )}
        </div>
      )}

      <div className="flex gap-3 mt-4">
        <button onClick={onAccept}
          className="flex-1 rounded-2xl py-4"
          style={{
            fontFamily: FONTS.display, background: accepted ? T.olive : T.tomate,
            color: "#fff", fontSize: 16, fontWeight: 800, border: "none",
            cursor: "pointer", transition: "background .2s",
          }}>
          {accepted ? "\u2713 C'est parti !" : "On cuisine ça"}
        </button>
        <button onClick={onReject} aria-label="Proposer autre chose"
          className="rounded-2xl px-5 py-4"
          style={{
            fontFamily: FONTS.display, background: T.card, color: T.ink,
            fontSize: 16, fontWeight: 800, border: `1.5px solid ${T.ink}`, cursor: "pointer",
          }}>
          Pas ce soir {"\uD83C\uDFB2"}
        </button>
      </div>
    </div>
  );
}
