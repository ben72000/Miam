import { T, FONTS } from "../theme.js";

export function ScoreRing({ score }) {
  const R = 26, C = 2 * Math.PI * R;
  return (
    <div className="relative flex items-center justify-center" style={{ width: 68, height: 68 }}>
      <svg width="68" height="68" viewBox="0 0 68 68" aria-hidden="true">
        <circle cx="34" cy="34" r={R} fill="none" stroke={T.line} strokeWidth="6" />
        <circle cx="34" cy="34" r={R} fill="none" stroke={T.tomate} strokeWidth="6" strokeLinecap="round"
          strokeDasharray={C} strokeDashoffset={C - (C * score) / 100}
          transform="rotate(-90 34 34)" style={{ transition: "stroke-dashoffset .6s ease" }} />
      </svg>
      <div className="absolute text-center" style={{ fontFamily: FONTS.display }}>
        <div className="font-bold leading-none" style={{ fontSize: 18, color: T.ink }}>{score}</div>
        <div style={{ fontSize: 8, color: T.inkSoft, letterSpacing: 0.5 }}>MATCH</div>
      </div>
    </div>
  );
}
