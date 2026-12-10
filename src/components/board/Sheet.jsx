import { useEffect, useRef } from "react";
import { resolveCard } from "../../data/cards.js";
import { Icon } from "../ui.jsx";
import { CardIcon } from "./Cards.jsx";

// Bottom sheet: slides up over the board, closes on the backdrop, the close button or Escape.
export function Sheet({ open, onClose, title, children, className = "" }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    ref.current?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="sheet-wrap" onClick={onClose}>
      <div className={`sheet ${className}`} role="dialog" aria-modal="true" tabIndex={-1} ref={ref} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <div className="sheet-title">{title}</div>
          <button type="button" className="icon-btn icon-btn--sm" onClick={onClose} aria-label="Close">
            <Icon name="x" size={18} />
          </button>
        </div>
        <div className="sheet-content">{children}</div>
      </div>
    </div>
  );
}

// What a card is, in three short lines.
export function CardSheet({ board, target, onClose }) {
  const card = target ? resolveCard(board, target.id) : null;
  return (
    <Sheet
      open={!!card}
      onClose={onClose}
      title={
        card && (
          <span className="cardsheet-title">
            <CardIcon card={card} />
            <h2>{card.name}</h2>
          </span>
        )
      }
    >
      {card && (
        <>
          {card.what && <p className="cardsheet-what">{card.what}</p>}
          {card.pick && (
            <p className="cardsheet-line">
              <strong>Pick it when</strong> {card.pick}
            </p>
          )}
          {target.note && (
            <p className="cardsheet-line cardsheet-here">
              <strong>On this board</strong> {target.note}
            </p>
          )}
        </>
      )}
    </Sheet>
  );
}
