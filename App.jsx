import { useState, useEffect } from "react";
import { T, FONTS } from "./theme.js";
import { useEngine } from "./hooks/useEngine.js";
import { ContextLine } from "./components/ContextLine.jsx";
import { MoodBar } from "./components/MoodBar.jsx";
import { RefinePanel } from "./components/RefinePanel.jsx";
import { FridgePanel } from "./components/FridgePanel.jsx";
import { PlannerPanel } from "./components/PlannerPanel.jsx";
import { Verdict } from "./components/Verdict.jsx";
import { Alternatives } from "./components/Alternatives.jsx";
import { LearnMeter } from "./components/LearnMeter.jsx";
import { Toast } from "./components/Toast.jsx";

const REROLL_LINES = [
  (p) => `Noté. Le moteur lève un sourcil sur « ${p} » \uD83D\uDC40`,
  (p) => `Compris, on tourne la page « ${p} » pour ce soir.`,
  (p) => `Signal enregistré — moins de « ${p} » dans le mix.`,
  () => `OK chef, on brasse les cartes \uD83C\uDFB2`,
];

export default function App() {
  const engine = useEngine();
  const [toast, setToast] = useState(null);
  const [shuffling, setShuffling] = useState(false);
  const [accepted, setAccepted] = useState(false);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const handleReject = () => {
    if (!engine.top) return;
    setShuffling(true);
    setAccepted(false);
    const line = REROLL_LINES[Math.floor(Math.random() * REROLL_LINES.length)](engine.top.protein);
    setTimeout(() => {
      engine.reject(engine.top);
      setToast(line);
      setShuffling(false);
    }, 350);
  };

  const handleAccept = () => {
    if (!engine.top) return;
    setAccepted(true);
    engine.validate(engine.top);
    setToast("Bon appétit ! Le moteur retient ce choix \uD83E\uDDE0");
  };

  const handlePickAlt = () => {
    engine.promote(engine.top.id);
    setAccepted(false);
  };

  return (
    <div className="min-h-screen flex justify-center" style={{ background: T.bg, color: T.ink, fontFamily: FONTS.body }}>
      <div className="w-full px-5 pb-16 pt-8" style={{ maxWidth: 480 }}>

        <ContextLine ctx={engine.ctx} />

        <h1 style={{ fontFamily: FONTS.display, fontSize: 34, fontWeight: 800, lineHeight: 1.05, marginTop: 6 }}>
          Ce soir, tu ne<br />décides <span style={{ color: T.tomate }}>rien.</span>
        </h1>
        <p style={{ fontSize: 14, color: T.inkSoft, marginTop: 8 }}>
          Le moteur a arbitré {engine.recipeCount} recettes selon ton contexte. Voici son verdict.
        </p>

        <MoodBar mood={engine.mood} onPick={(m) => { engine.setMood(m); setAccepted(false); }} />

        <div className="flex" style={{ alignItems: "baseline" }}>
          <RefinePanel
            constraints={engine.constraints}
            onSet={(k, v) => { engine.setConstraint(k, v); setAccepted(false); }}
            onClear={() => { engine.clearConstraints(); setAccepted(false); }}
          />
          <FridgePanel
            stock={engine.stock}
            onToggle={(id) => { engine.toggleStock(id); setAccepted(false); }}
            onClear={() => { engine.clearStock(); setAccepted(false); }}
          />
          <PlannerPanel onGenerate={engine.generatePlan} />
        </div>

        {engine.allViolate && (
          <div className="rounded-2xl px-4 py-3 mt-4" style={{ background: T.oliveLight, color: T.olive, fontSize: 13, fontWeight: 600 }}>
            Aucune recette ne coche tout ce soir — voici la plus proche de tes critères. Assouplis un réglage pour élargir le choix.
          </div>
        )}

        <Verdict
          recipe={engine.top}
          accepted={accepted}
          shuffling={shuffling}
          onAccept={handleAccept}
          onReject={handleReject}
        />

        <Alternatives items={engine.alternatives} onPick={handlePickAlt} />

        <LearnMeter learning={engine.learning} />

        {/* Teaser Niveaux 2-3 : optionnel, jamais bloquant */}
        <div className="rounded-3xl p-5 mt-4" style={{ background: T.card, border: `1.5px dashed ${T.line}` }}>
          <p style={{ fontFamily: FONTS.display, fontSize: 15, fontWeight: 800 }}>Aller plus loin (100 % optionnel)</p>
          <p style={{ fontSize: 13, color: T.inkSoft, marginTop: 6 }}>
            {"\uD83D\uDCE6"} Photographie ton frigo → mode vide-frigo &nbsp;·&nbsp; {"\uD83D\uDCC4"} Importe tes
            recettes PDF &nbsp;·&nbsp; {"\uD83D\uDCC5"} Planifie ta semaine en un geste. Le moteur devient plus
            précis, jamais plus exigeant.
          </p>
        </div>

        <Toast message={toast} />
      </div>
    </div>
  );
}
