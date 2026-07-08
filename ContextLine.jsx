import { T } from "../theme.js";

/** La preuve visible du Niveau 0 : le contexte que le moteur a inféré seul. */
export function ContextLine({ ctx }) {
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  return (
    <p style={{ fontSize: 13, color: T.inkSoft, fontWeight: 500 }}>
      {cap(ctx.dayName)} · {ctx.meal} · {ctx.season} · {ctx.weatherLabel}
    </p>
  );
}
