import { T } from "../theme.js";

/** Le SEUL filtre visible du Mode Instant : un tap, optionnel, désactivable. */
const MOODS = [
  { id: "rapide", label: "\u26A1 Rapide" },
  { id: "reconfort", label: "\uD83C\uDF72 Réconfort" },
  { id: "leger", label: "\uD83C\uDF3F Léger" },
  { id: "batch", label: "\uD83C\uDF71 Batch" },
];

export function MoodBar({ mood, onPick }) {
  return (
    <div className="flex flex-wrap mt-5" role="group" aria-label="Humeur du moment (optionnel)">
      {MOODS.map((m) => (
        <button key={m.id} onClick={() => onPick(m.id)}
          className="rounded-full px-4 py-2 mr-2 mb-2"
          style={{
            fontSize: 13, fontWeight: 600, cursor: "pointer",
            background: mood === m.id ? T.ink : T.card,
            color: mood === m.id ? T.card : T.ink,
            border: `1.5px solid ${mood === m.id ? T.ink : T.line}`,
            transition: "all .15s ease",
          }}>
          {m.label}
        </button>
      ))}
    </div>
  );
}
