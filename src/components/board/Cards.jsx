import { resolveCard } from "../../data/cards.js";

// Official vendor icons are shown exactly as published, with the product name beside them.
export function CardIcon({ card, className = "" }) {
  if (!card.iconId) return null;
  return <img className={`svc-icon ${className}`} src={`./icons/${card.vendor || "azure"}/${card.iconId}.svg`} alt="" draggable="false" loading="lazy" />;
}

export function cardKind(card) {
  return card.code ? "code" : card.iconId ? "icon" : "text";
}

// A card in the hand. Tap to pick it up, tap the small "i" to read about it.
export function HandCard({ board, cardId, selected, onSelect, onInfo }) {
  const card = resolveCard(board, cardId);
  const kind = cardKind(card);
  return (
    <div className={`hcard hcard--${kind}${selected ? " is-selected" : ""}`}>
      <button type="button" className="hcard-face" onClick={onSelect} aria-pressed={selected} aria-label={`${card.name}${selected ? ", selected" : ""}`}>
        <CardIcon card={card} />
        <span className="hcard-name">{card.short}</span>
      </button>
      {kind !== "code" && (
        <button type="button" className="hcard-info" onClick={onInfo} aria-label={`About ${card.name}`}>
          i
        </button>
      )}
    </div>
  );
}

// What a slot shows once a card is in it.
export function SlotFace({ board, cardId }) {
  const card = resolveCard(board, cardId);
  return (
    <>
      <CardIcon card={card} className="node-icon" />
      <span className={card.iconId ? "node-name" : "node-name node-name--solo"}>{card.short}</span>
    </>
  );
}

// Shared slot state for all three layouts.
export function slotState({ board, node, placed, targeting, highlight, shake, justPlaced, marks }) {
  const cardId = placed[node.id];
  const mark = marks?.[node.id];
  const shaking = shake?.node === node.id;
  const dim = highlight && !highlight.has(node.id);
  let cls = cardId ? " is-filled" : " is-empty";
  if (!cardId && targeting) cls += " is-target";
  if (cardId && justPlaced === node.id) cls += " is-new";
  if (dim) cls += " is-dim";
  if (highlight && !dim) cls += " is-lit";
  if (shaking) cls += " is-shaking";
  if (marks) cls += " is-pickable";
  if (mark) cls += ` mark-${mark}`;
  let label;
  if (marks) label = `${node.role}. ${MARK_LABEL[mark] || "Tap to select."}`;
  else if (cardId) label = `${node.role}: ${resolveCard(board, cardId).name}. Tap for details.`;
  else label = targeting ? `Place the selected card on ${node.role}` : `${node.role}: empty slot. Tap for a hint.`;
  return { cardId, mark, cls, label, key: shaking ? `${node.id}-${shake.n}` : node.id };
}

const MARK_LABEL = {
  picked: "Selected.",
  hit: "Correct: this changes.",
  extra: "Not needed: this stays as it is.",
  missed: "Missed: this also changes.",
};
