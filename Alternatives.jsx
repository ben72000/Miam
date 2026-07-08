import { T, FONTS } from "../theme.js";

export function Alternatives({ items, onPick }) {
  if (!items.length) return null;
  return (
    <div className="mt-5">
      <p style={{ fontSize: 12, fontWeight: 600, color: T.inkSoft, letterSpacing: 1, textTransform: "uppercase" }}>
        Sinon, en embuscade
      </p>
      {items.map((a) => (
        <button key={a.id} onClick={() => onPick(a)}
          className="w-full flex items-center justify-between rounded-2xl px-4 py-3 mt-2 text-left"
          style={{ background: T.card, border: `1.5px solid ${T.line}`, cursor: "pointer" }}>
          <span style={{ fontSize: 14, fontWeight: 600 }}>{a.emoji}&nbsp;&nbsp;{a.name}</span>
          <span style={{ fontFamily: FONTS.display, fontSize: 14, fontWeight: 800, color: T.olive }}>{a.score}</span>
        </button>
      ))}
    </div>
  );
}
