import { resolveCard } from "../../data/cards.js";
import { highlight as highlightCode } from "../Code.jsx";
import { CardIcon, slotState } from "./Cards.jsx";

// "Which one?" boards: each row is a requirement with a slot beside it.
export function ListBoard({ board, placed, targeting, highlight, shake, justPlaced, marks, onSlot }) {
  return (
    <ol className="lboard">
      {board.nodes.map((n, i) => {
        const s = slotState({ board, node: n, placed, targeting, highlight, shake, justPlaced, marks });
        const card = s.cardId ? resolveCard(board, s.cardId) : null;
        return (
          <li key={s.key}>
            <button type="button" className={`lrow${s.cls}`} onClick={() => onSlot(n.id)} aria-label={s.label}>
              <span className="lrow-num" aria-hidden="true">{i + 1}</span>
              <span className="lrow-text">{n.role}</span>
              <span className="lrow-slot">
                {card ? (
                  <>
                    <CardIcon card={card} />
                    <span>{card.short}</span>
                  </>
                ) : (
                  <span className="lrow-plus" aria-hidden="true">+</span>
                )}
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

// Code boards: a short snippet with blanks to fill.
export function CodeBoard({ board, placed, targeting, highlight, shake, justPlaced, marks, onSlot }) {
  const parts = board.code.split(/(\{\{[a-z0-9-]+\}\})/g);
  const byId = Object.fromEntries(board.nodes.map((n, i) => [n.id, { node: n, index: i + 1 }]));
  return (
    <pre className="cboard">
      <code>
        {parts.map((part, i) => {
          const m = part.match(/^\{\{([a-z0-9-]+)\}\}$/);
          if (!m) return <span key={i}>{highlightCode(part)}</span>;
          const { node, index } = byId[m[1]];
          const s = slotState({ board, node, placed, targeting, highlight, shake, justPlaced, marks });
          return (
            <button key={s.key} type="button" className={`blank${s.cls}`} onClick={() => onSlot(node.id)} aria-label={s.label}>
              {s.cardId ? resolveCard(board, s.cardId).short : <span className="blank-num">{index}</span>}
            </button>
          );
        })}
      </code>
    </pre>
  );
}
