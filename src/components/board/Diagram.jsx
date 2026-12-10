import { useId, useMemo } from "react";
import { Icon } from "../ui.jsx";
import { SlotFace, slotState } from "./Cards.jsx";
import { NODE, U, V, edgeLine, placeGroupLabels } from "../../lib/geometry.js";

export function Diagram({ board, placed, targeting, highlight, flowing, shake, justPlaced, marks, onSlot }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const W = board.cols * U;
  const H = board.rows * V;
  const labels = useMemo(() => placeGroupLabels(board), [board]);
  const lit = (id) => !highlight || highlight.has(id);

  return (
    <div className={`diagram${flowing ? " is-flowing" : ""}`} style={{ aspectRatio: `${W} / ${H}`, "--ar": W / H }}>
      <svg className="diagram-svg" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        <defs>
          <marker id={`arrow-${uid}`} viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 1 L9 5 L0 9 z" className="edge-head" />
          </marker>
        </defs>
        {(board.groups || []).map((g, i) => (
          <g key={i} className={`group group--${g.style}`}>
            <rect x={g.x * U + 3} y={g.y * V + 3} width={g.w * U - 6} height={g.h * V - 6} rx={g.style === "zone" ? 8 : 12} />
            <text x={labels[i].x} y={labels[i].y} dy="0.35em" textAnchor={labels[i].anchor}>
              {g.label}
            </text>
          </g>
        ))}
        {board.edges.map((e, i) => {
          const g = edgeLine(board, e);
          if (!g) return null;
          const on = lit(e.from) && lit(e.to);
          return (
            <g key={i} className={`edge${e.dashed ? " edge--dashed" : ""}${on ? "" : " is-dim"}`}>
              <line x1={g.x1} y1={g.y1} x2={g.x2} y2={g.y2} markerEnd={`url(#arrow-${uid})`} markerStart={e.both ? `url(#arrow-${uid})` : undefined} />
              {flowing && on && <line className="edge-flow" x1={g.x1} y1={g.y1} x2={g.x2} y2={g.y2} />}
              {e.label && (
                <text className="edge-label" x={g.mx} y={g.my} dy="0.35em">
                  {e.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {board.nodes.map((n) => {
        const style = {
          left: `${((n.x + 0.5) / board.cols) * 100}%`,
          top: `${((n.y + 0.5) / board.rows) * 100}%`,
          width: `${(NODE / W) * 100}%`,
          height: `${(NODE / H) * 100}%`,
        };
        if (n.actor) {
          return (
            <div key={n.id} className={`node node--actor${lit(n.id) ? "" : " is-dim"}`} style={style}>
              <span className="node-glyph">
                <Icon name={n.actor} size={28} stroke={1.6} />
              </span>
              <span className="node-label">{n.role}</span>
            </div>
          );
        }
        const s = slotState({ board, node: n, placed, targeting, highlight, shake, justPlaced, marks });
        return (
          <button key={s.key} type="button" className={`node${s.cls}`} style={style} onClick={() => onSlot(n.id)} aria-label={s.label}>
            {s.cardId ? (
              <SlotFace board={board} cardId={s.cardId} />
            ) : (
              <>
                <span className="node-plus" aria-hidden="true">+</span>
                <span className="node-label">{n.role}</span>
              </>
            )}
          </button>
        );
      })}
    </div>
  );
}

// Small picture of a board for the home screen.
export function BoardThumb({ board, done }) {
  if (board.layout !== "diagram") {
    const rows = board.layout === "list" ? board.nodes.length : Math.min(7, board.code.split("\n").filter((l) => l.trim()).length);
    return (
      <svg className={`thumb${done ? " is-done" : ""}`} viewBox="0 0 100 120" aria-hidden="true">
        {Array.from({ length: rows }, (_, i) => {
          const y = 12 + (i * 96) / rows;
          const h = Math.min(11, 80 / rows);
          return board.layout === "list" ? (
            <g key={i}>
              <rect className="thumb-edge-box" x="8" y={y + h / 2 - 1.5} width="46" height="3" rx="1.5" />
              <rect className="thumb-node" x="64" y={y} width="28" height={h} rx="3" />
            </g>
          ) : (
            <g key={i}>
              <rect className="thumb-edge-box" x={8 + (i % 3) * 8} y={y + h / 2 - 1.5} width={30 + ((i * 7) % 22)} height="3" rx="1.5" />
              {i % 2 === 0 && <rect className="thumb-node" x={48 + ((i * 7) % 22) + (i % 3) * 8} y={y} width="24" height={h} rx="3" />}
            </g>
          );
        })}
      </svg>
    );
  }
  const W = board.cols * U;
  const H = board.rows * V;
  return (
    <svg className={`thumb${done ? " is-done" : ""}`} viewBox={`-10 -10 ${W + 20} ${H + 20}`} aria-hidden="true">
      {(board.groups || []).map((g, i) => (
        <rect key={i} className="thumb-group" x={g.x * U + 4} y={g.y * V + 4} width={g.w * U - 8} height={g.h * V - 8} rx={14} />
      ))}
      {board.edges.map((e, i) => {
        const g = edgeLine(board, e);
        return g ? <line key={i} className="thumb-edge" x1={g.x1} y1={g.y1} x2={g.x2} y2={g.y2} /> : null;
      })}
      {board.nodes.map((n) => (
        <rect key={n.id} className={n.actor ? "thumb-actor" : "thumb-node"} x={(n.x + 0.5) * U - 26} y={(n.y + 0.5) * V - 26} width={52} height={52} rx={n.actor ? 26 : 9} />
      ))}
    </svg>
  );
}
