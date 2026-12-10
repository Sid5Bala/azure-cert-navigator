import { useEffect, useMemo, useState } from "react";
import { resolveCard } from "../data/cards.js";
import { boardsFor, findBoard, nextBoard, slotNodes } from "../lib/boards.js";
import { go, link } from "../lib/route.js";
import { keys, useStored } from "../lib/storage.js";
import { useBoardGame } from "../game/useBoardGame.js";
import { Icon } from "../components/ui.jsx";
import { HandCard } from "../components/board/Cards.jsx";
import { Diagram } from "../components/board/Diagram.jsx";
import { CodeBoard, ListBoard } from "../components/board/ListBoard.jsx";
import { CardSheet, Sheet } from "../components/board/Sheet.jsx";
import { CurveballBar, ReviewBar, useCurveballs, useReview } from "../components/board/Practice.jsx";

export default function BoardPlay({ exam, id, build }) {
  const board = findBoard(exam.id, id);
  if (!board) {
    return (
      <main className="page">
        <h1>Board not found</h1>
        <p className="muted">It may have been renamed.</p>
        <a className="btn primary" href={link(exam.id)}>Back to boards</a>
      </main>
    );
  }
  return <BoardSession key={`${exam.id}:${id}`} exam={exam} board={board} start={build ? "build" : "brief"} />;
}

function BoardSession({ exam, board, start }) {
  const [progress, setProgress] = useStored(keys.boards(exam.id), {});
  const mine = progress[board.id] || {};
  const game = useBoardGame(board, start);
  const [sheet, setSheet] = useState(null);
  const [debrief, setDebrief] = useState(false);
  const [walk, setWalk] = useState(null);
  const [practice, setPractice] = useState(null);
  const [revealed, setRevealed] = useState(false);

  const save = (patch) => setProgress((p) => ({ ...p, [board.id]: { ...(p[board.id] || {}), ...patch } }));
  const cb = useCurveballs(board, () => save({ cb: true }));
  const rv = useReview(board, () => save({ rv: true }));

  // Record the build once. Looking at a finished board again does not overwrite the score.
  useEffect(() => {
    if (game.phase === "done" && !revealed) {
      setProgress((p) => {
        const old = p[board.id] || {};
        const best = old.done ? Math.min(old.bounces ?? Infinity, game.bounces) : game.bounces;
        return { ...p, [board.id]: { ...old, done: true, bounces: best, at: new Date().toISOString() } };
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game.phase]);

  const highlight = useMemo(() => {
    if (walk !== null) return new Set(board.walkthrough[walk]?.nodes || []);
    if (practice === "review" && !rv.finished && rv.claim) return new Set([rv.claim.node]);
    return null;
  }, [walk, board, practice, rv.finished, rv.claim]);

  const openPractice = (view) => {
    game.setFeedback(null);
    setWalk(null);
    if (view === "curveballs") cb.reset();
    if (view === "review") rv.reset();
    setPractice(view);
  };

  const onSlot = (nodeId) => {
    if (practice === "curveballs") return cb.toggle(nodeId);
    if (practice === "review" || walk !== null) return;
    const placedCard = game.placed[nodeId];
    if (placedCard) return setSheet({ id: placedCard, note: board.notes[nodeId] });
    game.tapSlot(nodeId);
  };

  const built = Object.keys(game.placed).length;
  const closeBrief = () => game.setPhase(built === game.total ? "done" : "build");
  const justPlaced = game.feedback?.kind === "right" ? game.feedback.node : null;
  const domain = exam.domains.find((d) => d.id === board.domain);
  const boardProps = {
    board,
    placed: game.placed,
    targeting: !!game.selected && practice === null && walk === null,
    highlight,
    shake: game.shake,
    justPlaced,
    marks: practice === "curveballs" ? cb.marks : undefined,
    onSlot,
  };
  const flowing = game.phase === "done" && walk === null && practice === null;

  return (
    <div className={`play play--${board.layout}`}>
      <header className="play-head">
        <button type="button" className="icon-btn" onClick={() => go(exam.id)} aria-label="Back to boards">
          <Icon name="back" />
        </button>
        <div className="play-title">
          <span className="play-meta">
            {exam.code} · Board {board.num} · {domain?.short}
          </span>
          <h1>{board.title}</h1>
        </div>
        <button type="button" className="brief-pill" onClick={() => game.setPhase("brief")}>
          Brief
        </button>
      </header>

      <div className="play-stage">
        {board.layout === "diagram" ? <Diagram {...boardProps} flowing={flowing} /> : board.layout === "list" ? <ListBoard {...boardProps} /> : <CodeBoard {...boardProps} />}
      </div>

      <div className="dock">
        {practice === "curveballs" ? (
          <CurveballBar cb={cb} onClose={() => setPractice(null)} />
        ) : practice === "review" ? (
          <ReviewBar rv={rv} board={board} onClose={() => setPractice(null)} />
        ) : walk !== null ? (
          <WalkBar board={board} step={walk} onStep={setWalk} onClose={() => setWalk(null)} />
        ) : (
          <>
            {game.feedback && game.phase !== "done" && (
              <FeedbackStrip feedback={game.feedback} board={board} hasSelection={!!game.selected} onClose={() => game.setFeedback(null)} onMore={(cardId) => setSheet({ id: cardId })} />
            )}
            {game.phase === "done" ? (
              <DonePanel
                exam={exam}
                board={board}
                total={game.total}
                bounces={game.bounces}
                revealed={revealed}
                mine={mine}
                progress={progress}
                onWalk={() => setWalk(0)}
                onDebrief={() => setDebrief(true)}
                onPractice={openPractice}
                onReplay={() => {
                  setRevealed(false);
                  game.reset("build");
                }}
              />
            ) : game.phase === "build" ? (
              <div className="tray">
                <div className="tray-head" aria-live="polite">
                  <span>{game.selected ? "Now tap the slot it belongs in" : "Pick a card, then tap its slot"}</span>
                  <span className="tray-count">{game.remaining} left</span>
                </div>
                <div className={`tray-cards${board.layout === "code" ? " tray-cards--code" : ""}`}>
                  {game.hand.map((c) => (
                    <HandCard key={c.key} board={board} cardId={c.card} selected={game.selected === c.key} onSelect={() => game.selectCard(c.key)} onInfo={() => setSheet({ id: c.card })} />
                  ))}
                </div>
              </div>
            ) : null}
          </>
        )}
      </div>

      <Sheet open={game.phase === "brief"} onClose={closeBrief} title={<h2>{board.title}</h2>} className="brief">
        <p className="brief-tagline">{board.tagline}</p>
        <p>{board.brief}</p>
        <h3>The solution must</h3>
        <ul className="reqs">
          {board.requirements.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
        <div className="brief-actions">
          <button type="button" className="btn primary btn--big" onClick={closeBrief}>
            {built ? "Back to the board" : "Start building"}
          </button>
          {mine.done && built === 0 && (
            <button
              type="button"
              className="btn ghost"
              onClick={() => {
                setRevealed(true);
                game.reveal();
              }}
            >
              Show the finished board
            </button>
          )}
        </div>
        <p className="muted small brief-meta">
          {slotNodes(board).length} slots · about {Math.max(2, Math.round(slotNodes(board).length / 3))} minutes
          {mine.done ? " · built before" : ""}
        </p>
      </Sheet>

      <CardSheet board={board} target={sheet} onClose={() => setSheet(null)} />

      <Sheet open={debrief} onClose={() => setDebrief(false)} title={<h2>Debrief</h2>} className="debrief">
        <div className="trap-box">
          <strong>Exam trap</strong>
          <p>{board.trap}</p>
        </div>
        <h3>Say it in one line</h3>
        <ul className="takeaways">
          {board.takeaways.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <h3>Why each card</h3>
        <ul className="whys">
          {slotNodes(board).map((n) => {
            const card = resolveCard(board, board.slots[n.id]);
            return (
              <li key={n.id}>
                <button type="button" onClick={() => setSheet({ id: card.id, note: board.notes[n.id] })}>
                  <strong>{card.short}</strong>
                  <span>{board.notes[n.id]}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <h3>Cards that did not belong</h3>
        <ul className="whys whys--decoy">
          {board.decoys.map((d) => (
            <li key={d.card}>
              <div>
                <strong>{resolveCard(board, d.card).short}</strong>
                <span>{d.why}</span>
              </div>
            </li>
          ))}
        </ul>
        <div className="brief-actions">
          <a className="btn" href={link(`${exam.id}/library/domains/${board.domain}`)}>Read the {domain?.short} notes</a>
          <a className="btn" href={link(`${exam.id}/drill/quick`, { domain: board.domain })}>Quick 5 on {domain?.short}</a>
        </div>
      </Sheet>
    </div>
  );
}

function FeedbackStrip({ feedback: f, board, hasSelection, onClose, onMore }) {
  const node = board.nodes.find((n) => n.id === f.node);
  const card = f.card ? resolveCard(board, f.card) : null;
  let title = node?.role;
  let tone = "info";
  if (f.kind === "right") {
    title = card.name;
    tone = "good";
  } else if (f.kind === "decoy") {
    title = `Not ${card.short}`;
    tone = "bad";
  } else if (f.kind === "misplaced") {
    title = "Right card, wrong slot";
    tone = "bad";
  }
  return (
    <div className={`feedback feedback--${tone}`} role="status" key={`${f.kind}-${f.node}-${f.card || ""}`}>
      <div className="feedback-text">
        <strong>{title}</strong>
        <p>
          {f.text}
          {f.kind === "hint" && !hasSelection ? " Pick a card, then tap this slot." : ""}
        </p>
      </div>
      <div className="feedback-actions">
        {card && !card.code && (
          <button type="button" className="icon-btn icon-btn--sm" onClick={() => onMore(card.id)} aria-label="About this card">
            <Icon name="info" size={18} />
          </button>
        )}
        <button type="button" className="icon-btn icon-btn--sm" onClick={onClose} aria-label="Dismiss">
          <Icon name="x" size={18} />
        </button>
      </div>
    </div>
  );
}

function DonePanel({ exam, board, total, bounces, revealed, mine, progress, onWalk, onDebrief, onPractice, onReplay }) {
  const next = nextBoard(exam.id, { ...progress, [board.id]: { done: true } }, board.id);
  const all = boardsFor(exam.id);
  // A board that was only shown, never built, does not count.
  const built = (b) => !!progress[b.id]?.done || (b.id === board.id && !revealed);
  const builtCount = all.filter(built).length;
  const peeked = revealed && !progress[board.id]?.done;
  const tick = (flag) =>
    flag ? (
      <span className="tick" aria-label="done">
        <Icon name="check" size={12} stroke={3} />
      </span>
    ) : null;
  return (
    <div className="done">
      <div className="done-head">
        <span className="done-badge" aria-hidden="true">
          <Icon name="check" size={20} stroke={3} />
        </span>
        <div>
          <strong>{revealed ? "Finished board" : "Board built"}</strong>
          <span>
            {revealed
              ? peeked
                ? `Shown, not built. Build it yourself to count it.`
                : `You have built this one before.`
              : bounces === 0
                ? `Clean build: all ${total} cards placed first time.`
                : `${total} cards placed, ${bounces} bounced back.`}
          </span>
        </div>
        <button type="button" className="icon-btn icon-btn--sm" onClick={onReplay} aria-label="Build it again">
          <Icon name="flip" size={18} />
        </button>
      </div>
      <div className="done-pips" role="img" aria-label={`${builtCount} of ${all.length} boards built`}>
        <div className="pips">
          {all.map((x) => (
            <span key={x.id} className={built(x) ? "is-done" : ""} />
          ))}
        </div>
        <span>
          {builtCount} of {all.length}
        </span>
      </div>
      <p className="done-trap">
        <strong>Exam trap:</strong> {board.trap}
      </p>
      {peeked ? (
        <button type="button" className="btn primary btn--big done-next" onClick={onReplay}>
          Build it yourself <Icon name="chevron" size={16} />
        </button>
      ) : next ? (
        <a className="btn primary btn--big done-next" href={link(`${exam.id}/board/${next.id}`)}>
          Next board: {next.title} <Icon name="chevron" size={16} />
        </a>
      ) : (
        <a className="btn primary btn--big done-next" href={link(exam.id)}>
          All {exam.code} boards built <Icon name="chevron" size={16} />
        </a>
      )}
      <div className="done-more">
        {board.walkthrough?.length > 0 && (
          <button type="button" className="btn sm" onClick={onWalk}>
            <Icon name="play" size={13} /> Flow
          </button>
        )}
        <button type="button" className="btn sm" onClick={() => onPractice("curveballs")}>
          Curveballs {tick(mine.cb)}
        </button>
        <button type="button" className="btn sm" onClick={() => onPractice("review")}>
          Meets the goal? {tick(mine.rv)}
        </button>
        <button type="button" className="btn sm" onClick={onDebrief}>
          Debrief
        </button>
      </div>
    </div>
  );
}

function WalkBar({ board, step, onStep, onClose }) {
  const last = step === board.walkthrough.length - 1;
  return (
    <div className="bar">
      <div className="bar-top">
        <span>
          Step {step + 1} of {board.walkthrough.length}
        </span>
        <button type="button" className="icon-btn icon-btn--sm" onClick={onClose} aria-label="Close walkthrough">
          <Icon name="x" size={18} />
        </button>
      </div>
      <p className="bar-main" aria-live="polite">{board.walkthrough[step].text}</p>
      <div className="bar-nav">
        <button type="button" className="btn ghost" disabled={step === 0} onClick={() => onStep(step - 1)}>
          <Icon name="back" size={16} /> Back
        </button>
        <button type="button" className="btn primary" onClick={() => (last ? onClose() : onStep(step + 1))}>
          {last ? "Done" : "Next"} {!last && <Icon name="chevron" size={16} />}
        </button>
      </div>
    </div>
  );
}
