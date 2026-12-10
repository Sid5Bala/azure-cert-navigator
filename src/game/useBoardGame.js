import { useCallback, useMemo, useState } from "react";
import { resolveCard } from "../data/cards.js";
import { slotNodes } from "../lib/boards.js";
import { shuffle } from "../lib/text.js";

// One hand of cards, one set of slots. Pick a card, tap a slot: it snaps in or bounces back with a reason.
export function deal(board) {
  const cards = [...Object.values(board.slots), ...board.decoys.map((d) => d.card)];
  return shuffle(cards).map((card, i) => ({ key: `${card}#${i}`, card }));
}

// A short buzz on phones that support it: one tick for a snap, two for a bounce.
const buzz = (pattern) => {
  try {
    navigator.vibrate?.(pattern);
  } catch {}
};

export function useBoardGame(board, startPhase = "brief") {
  const [hand, setHand] = useState(() => deal(board));
  const [placed, setPlaced] = useState({});
  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [phase, setPhase] = useState(startPhase);
  const [bounces, setBounces] = useState(0);
  const [shake, setShake] = useState(null);

  const required = useMemo(() => slotNodes(board).map((n) => n.id), [board]);
  const remaining = required.filter((n) => !(n in placed)).length;

  const selectCard = useCallback((key) => setSelected((cur) => (cur === key ? null : key)), []);

  const tapSlot = useCallback(
    (nodeId) => {
      const node = board.nodes.find((n) => n.id === nodeId);
      if (!node || node.actor || placed[nodeId]) return;
      const held = hand.find((c) => c.key === selected);
      if (!held) {
        setFeedback({ kind: "hint", node: nodeId, text: node.hint });
        return;
      }
      if (board.slots[nodeId] === held.card) {
        const next = { ...placed, [nodeId]: held.card };
        setPlaced(next);
        setHand((h) => h.filter((c) => c.key !== held.key));
        setSelected(null);
        setShake(null);
        setFeedback({ kind: "right", node: nodeId, card: held.card, text: board.notes[nodeId] });
        buzz(12);
        if (required.every((n) => n in next)) setPhase("done");
        return;
      }
      setBounces((b) => b + 1);
      buzz([18, 40, 18]);
      setShake((s) => ({ node: nodeId, n: (s?.n ?? 0) + 1 }));
      const decoy = board.decoys.find((d) => d.card === held.card);
      if (decoy) {
        // Decoys stay in the hand, so they keep tempting until the board is done.
        setFeedback({ kind: "decoy", node: nodeId, card: held.card, text: decoy.why });
        // Put the decoy down: it belongs nowhere, so there is no slot left to try.
        setSelected(null);
        return;
      }
      setFeedback({
        kind: "misplaced",
        node: nodeId,
        card: held.card,
        text: `${resolveCard(board, held.card).short} belongs somewhere else on this board. This slot needs: ${node.hint}`,
      });
    },
    [board, placed, hand, selected, required]
  );

  const reset = useCallback(
    (to = "build") => {
      setHand(deal(board));
      setPlaced({});
      setSelected(null);
      setFeedback(null);
      setBounces(0);
      setShake(null);
      setPhase(to);
    },
    [board]
  );

  // Fill every slot at once: used to look at a board you have already built.
  const reveal = useCallback(() => {
    setPlaced({ ...board.slots });
    setHand([]);
    setSelected(null);
    setFeedback(null);
    setPhase("done");
  }, [board]);

  return { hand, placed, selected, feedback, phase, bounces, shake, remaining, total: required.length, setPhase, setFeedback, selectCard, tapSlot, reset, reveal };
}
