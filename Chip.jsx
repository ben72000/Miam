import { T } from "../theme.js";

export function Chip({ children, strong }) {
  return (
    <span className="inline-flex items-center rounded-full px-3 py-1 mr-2 mb-2"
      style={{ background: strong ? T.ink : T.oliveLight, color: strong ? T.card : T.inkSoft, fontSize: 12, fontWeight: 500 }}>
      {children}
    </span>
  );
}
