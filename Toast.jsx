import { T } from "../theme.js";

export function Toast({ message }) {
  if (!message) return null;
  return (
    <div className="toast fixed left-1/2 rounded-full px-5 py-3" role="status"
      style={{ bottom: 24, transform: "translateX(-50%)", background: T.ink, color: T.card, fontSize: 13.5, fontWeight: 600, boxShadow: "0 8px 24px rgba(0,0,0,.25)", zIndex: 50, whiteSpace: "nowrap", maxWidth: "92vw", overflow: "hidden", textOverflow: "ellipsis" }}>
      {message}
    </div>
  );
}
