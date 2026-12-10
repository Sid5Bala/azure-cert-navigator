import { useCallback, useMemo, useState } from "react";
import { slotNodes } from "../../lib/boards.js";
import { Icon } from "../ui.jsx";

// Curveballs: a requirement changes, and the player taps every slot that has to change.
export function useCurveballs(board, onFinish) {
  const balls = board.curveballs || [];
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(() => new Set());
  const [checked, setChecked] = useState(false);
  const [found, setFound] = useState({ hits: 0, total: 0, extras: 0 });
  const [finished, setFinished] = useState(false);
  const ball = balls[index];

  const reset = useCallback(() => {
    setIndex(0);
    setPicked(new Set());
    setChecked(false);
    setFound({ hits: 0, total: 0, extras: 0 });
    setFinished(false);
  }, []);

  const toggle = (nodeId) => {
    if (checked || finished) return;
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) next.delete(nodeId);
      else next.add(nodeId);
      return next;
    });
  };

  const result = useMemo(() => {
    if (!ball) return { hits: 0, extras: 0, missed: 0 };
    const hits = ball.affects.filter((n) => picked.has(n)).length;
    return { hits, extras: picked.size - hits, missed: ball.affects.length - hits };
  }, [ball, picked]);

  const check = () => {
    setChecked(true);
    setFound((f) => ({ hits: f.hits + result.hits, total: f.total + ball.affects.length, extras: f.extras + result.extras }));
  };

  const next = () => {
    if (index + 1 >= balls.length) {
      setFinished(true);
      onFinish?.();
      return;
    }
    setIndex(index + 1);
    setPicked(new Set());
    setChecked(false);
  };

  const marks = useMemo(() => {
    const m = {};
    if (!ball || finished) return m;
    if (!checked) {
      for (const n of picked) m[n] = "picked";
      return m;
    }
    for (const n of slotNodes(board)) {
      const hit = ball.affects.includes(n.id);
      if (picked.has(n.id)) m[n.id] = hit ? "hit" : "extra";
      else if (hit) m[n.id] = "missed";
    }
    return m;
  }, [ball, board, checked, finished, picked]);

  return { balls, index, ball, picked, checked, result, found, finished, marks, toggle, check, next, reset, clear: () => setPicked(new Set()) };
}

function BarTop({ label, onClose }) {
  return (
    <div className="bar-top">
      <span>{label}</span>
      <button type="button" className="icon-btn icon-btn--sm" onClick={onClose} aria-label="Close">
        <Icon name="x" size={18} />
      </button>
    </div>
  );
}

export function CurveballBar({ cb, onClose }) {
  if (cb.finished) {
    return (
      <div className="bar">
        <BarTop label="Curveballs done" onClose={onClose} />
        <p className="bar-main">
          You found {cb.found.hits} of {cb.found.total} slots that had to change
          {cb.found.extras ? `, with ${cb.found.extras} that did not need to` : ""}.
        </p>
        <div className="bar-nav">
          <button type="button" className="btn ghost" onClick={cb.reset}>Go again</button>
          <button type="button" className="btn primary" onClick={onClose}>Done</button>
        </div>
      </div>
    );
  }
  if (!cb.ball) return null;
  const last = cb.index + 1 >= cb.balls.length;
  return (
    <div className="bar">
      <BarTop label={`Curveball ${cb.index + 1} of ${cb.balls.length}`} onClose={onClose} />
      <p className="bar-main">{cb.ball.twist}</p>
      {!cb.checked ? (
        <>
          <p className="bar-hint">Tap every slot that has to change, then check.</p>
          <div className="bar-nav">
            <button type="button" className="btn ghost" onClick={cb.clear} disabled={cb.picked.size === 0}>Clear</button>
            <button type="button" className="btn primary" onClick={cb.check} disabled={cb.picked.size === 0}>Check</button>
          </div>
        </>
      ) : (
        <>
          <p className={`bar-result ${cb.result.missed === 0 && cb.result.extras === 0 ? "is-good" : "is-bad"}`} aria-live="polite">
            {cb.result.missed === 0 && cb.result.extras === 0
              ? "Exactly right."
              : [`${cb.result.hits} of ${cb.ball.affects.length} found`, cb.result.missed ? `${cb.result.missed} missed (dashed)` : "", cb.result.extras ? `${cb.result.extras} not needed (red)` : ""]
                  .filter(Boolean)
                  .join(", ") + "."}
          </p>
          <p className="bar-answer">{cb.ball.answer}</p>
          <div className="bar-nav bar-nav--single">
            <button type="button" className="btn primary" onClick={cb.next}>{last ? "Finish" : "Next curveball"}</button>
          </div>
        </>
      )}
    </div>
  );
}

// Meets the goal? Judge statements about someone's version of the solution, one at a time.
export function useReview(board, onFinish) {
  const claims = board.review || [];
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState(() => claims.map(() => null));
  const [finished, setFinished] = useState(false);
  const claim = claims[index];
  const answer = answers[index] ?? null;

  const reset = useCallback(() => {
    setIndex(0);
    setAnswers(claims.map(() => null));
    setFinished(false);
  }, [claims]);

  const judge = (saysFlaw) => {
    if (answer !== null) return;
    setAnswers((a) => a.map((v, i) => (i === index ? saysFlaw : v)));
  };

  const next = () => {
    if (index + 1 >= claims.length) {
      setFinished(true);
      onFinish?.();
      return;
    }
    setIndex(index + 1);
  };

  const right = claims.filter((c, i) => answers[i] !== null && answers[i] === !!c.flaw).length;
  return { claims, index, claim, answer, finished, right, judge, next, reset };
}

export function ReviewBar({ rv, board, onClose }) {
  if (rv.finished) {
    return (
      <div className="bar">
        <BarTop label="Review done" onClose={onClose} />
        <p className="bar-main">
          You judged {rv.right} of {rv.claims.length} correctly.
        </p>
        <div className="bar-nav">
          <button type="button" className="btn ghost" onClick={rv.reset}>Go again</button>
          <button type="button" className="btn primary" onClick={onClose}>Done</button>
        </div>
      </div>
    );
  }
  if (!rv.claim) return null;
  const node = board.nodes.find((n) => n.id === rv.claim.node);
  const isFlaw = !!rv.claim.flaw;
  const correct = rv.answer !== null && rv.answer === isFlaw;
  const last = rv.index + 1 >= rv.claims.length;
  return (
    <div className="bar">
      <BarTop label={`Does this meet the goal? ${rv.index + 1} of ${rv.claims.length}`} onClose={onClose} />
      <p className="bar-main">{rv.claim.text}</p>
      {rv.answer === null ? (
        <div className="bar-nav">
          <button type="button" className="btn btn--yes" onClick={() => rv.judge(false)}>Meets the goal</button>
          <button type="button" className="btn btn--no" onClick={() => rv.judge(true)}>Does not</button>
        </div>
      ) : (
        <>
          <p className={`bar-result ${correct ? "is-good" : "is-bad"}`} aria-live="polite">
            {correct ? "Right." : "Not quite."} {isFlaw ? "This does not meet the goal." : "This part is fine."}
          </p>
          {rv.claim.flaw && (
            <>
              <p className="bar-answer">{rv.claim.flaw.why}</p>
              <p className="bar-answer">
                <strong>Fix:</strong> {rv.claim.flaw.fix}
              </p>
            </>
          )}
          {!rv.claim.flaw && node && board.notes[node.id] && <p className="bar-answer">{board.notes[node.id]}</p>}
          <div className="bar-nav bar-nav--single">
            <button type="button" className="btn primary" onClick={rv.next}>{last ? "Finish" : "Next"}</button>
          </div>
        </>
      )}
    </div>
  );
}
