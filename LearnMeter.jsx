import { T, FONTS } from "../theme.js";

/** Gamification de la progression Niveau 0-3 : la précision comme récompense. */
export function LearnMeter({ learning }) {
  return (
    <div className="rounded-3xl p-5 mt-6" style={{ background: T.ink, color: T.card }}>
      <div className="flex items-center justify-between">
        <p style={{ fontFamily: FONTS.display, fontSize: 15, fontWeight: 800 }}>{"\uD83E\uDDE0"} Le moteur te connaît à</p>
        <p style={{ fontFamily: FONTS.display, fontSize: 22, fontWeight: 800, color: T.beurre }}>{learning.pct}%</p>
      </div>
      <div className="rounded-full mt-3" style={{ height: 8, background: "rgba(255,255,255,.15)" }}>
        <div className="rounded-full" style={{ height: 8, width: `${learning.pct}%`, background: T.beurre, transition: "width .5s ease" }} />
      </div>
      <p style={{ fontSize: 12.5, marginTop: 10, opacity: 0.75 }}>
        Statut : {learning.label}. Chaque « pas ce soir », chaque plat validé affine le verdict — sans jamais te demander de formulaire.
      </p>
    </div>
  );
}
