import { useEffect, useState } from "react";
import { exams } from "../data/index.js";
import { boardsFor, nextBoard, shakiestBoard, slotNodes } from "../lib/boards.js";
import { link } from "../lib/route.js";
import { keys, useStored } from "../lib/storage.js";
import { Icon } from "../components/ui.jsx";
import { BoardThumb } from "../components/board/Diagram.jsx";

const LAYOUT_LABEL = { diagram: "Diagram", list: "Match", code: "Code" };

export function ExamSwitch({ exam, to = (e) => e.id }) {
  return (
    <div className={`exam-seg${exams.length > 4 ? " exam-seg--many" : ""}`} role="radiogroup" aria-label="Exam">
      {exams.map((e) => (
        <a key={e.id} role="radio" aria-checked={e.id === exam.id} className={e.id === exam.id ? "is-on" : ""} href={link(to(e))} style={{ "--exam": e.color }}>
          <span className="exam-dot" aria-hidden="true" />
          {e.code}
        </a>
      ))}
    </div>
  );
}

export default function Boards({ exam }) {
  const [progress] = useStored(keys.boards(exam.id), {});
  const boards = boardsFor(exam.id);
  const built = boards.filter((b) => progress[b.id]?.done).length;
  const next = nextBoard(exam.id, progress);
  const allDone = boards.length > 0 && !next;
  const up = next || shakiestBoard(exam.id, progress);
  const todayKey = new Date().toISOString().slice(0, 10);
  const today = boards.filter((b) => progress[b.id]?.at?.slice(0, 10) === todayKey).length;

  return (
    <main className="page home">
      <header className="home-head">
        <h1 className="wordmark">
          Cert
          <br />
          Blueprint
        </h1>
        <p className="home-lede">Build each exam scenario card by card. Two to four minutes a board.</p>
        <ExamSwitch exam={exam} />
      </header>

      {up && (
        <a className="nextup" href={link(`${exam.id}/board/${up.id}`)}>
          <BoardThumb board={up} done={false} />
          <div className="nextup-text">
            <span className="nextup-label">{allDone ? "All built. Replay your shakiest" : built ? "Next up" : "Start here"}</span>
            <strong>{up.title}</strong>
            <span className="nextup-meta">
              {slotNodes(up).length} cards · about {Math.max(2, Math.round(slotNodes(up).length / 3))} min
            </span>
          </div>
          <span className="nextup-go" aria-hidden="true">
            <Icon name="play" size={20} />
          </span>
        </a>
      )}

      <div className="home-progress" role="img" aria-label={`${built} of ${boards.length} boards built`}>
        <div className="pips">
          {boards.map((b) => (
            <span key={b.id} className={progress[b.id]?.done ? "is-done" : ""} />
          ))}
        </div>
        <span>
          {built} of {boards.length} built{today ? ` · ${today} today` : ""}
        </span>
      </div>

      <InstallHint />

      {exam.domains.map((d) => {
        const list = boards.filter((b) => b.domain === d.id);
        if (!list.length) return null;
        return (
          <section key={d.id} className="track" aria-labelledby={`track-${d.id}`}>
            <h2 id={`track-${d.id}`}>
              <span aria-hidden="true">{d.icon}</span> {d.title}
              <span className="track-weight">{d.weight}</span>
            </h2>
            <ul className="tiles">
              {list.map((b) => {
                const p = progress[b.id];
                return (
                  <li key={b.id}>
                    <a className={`tile${p?.done ? " is-done" : ""}`} href={link(`${exam.id}/board/${b.id}`)}>
                      <BoardThumb board={b} done={!!p?.done} />
                      <div className="tile-text">
                        <span className="tile-num">
                          {String(b.num).padStart(2, "0")} · {LAYOUT_LABEL[b.layout]}
                        </span>
                        <h3>{b.title}</h3>
                        <p>{b.tagline}</p>
                        {p?.done && (
                          <span className="tile-done">
                            <Icon name="check" size={12} stroke={3} /> {p.bounces === 0 ? "Clean build" : "Built"}
                          </span>
                        )}
                      </div>
                    </a>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}

      <p className="legal">
        {exam.vendor === "gcp"
          ? "Not affiliated with Google. Google Cloud icons are Google's official icons, shown unmodified."
          : "Not affiliated with Microsoft. Azure icons are Microsoft's official architecture icons, shown unmodified."}{" "}
        Check details against the official exam guide before exam day.
      </p>
    </main>
  );
}

function InstallHint() {
  const [hidden, setHidden] = useStored(keys.hideInstall, false);
  const [ready, setReady] = useState(() => !!window.__cnInstallPrompt);
  useEffect(() => {
    const on = () => setReady(true);
    window.addEventListener("cn-install-ready", on);
    return () => window.removeEventListener("cn-install-ready", on);
  }, []);
  const standalone = window.matchMedia?.("(display-mode: standalone)").matches || window.navigator.standalone === true;
  if (hidden || standalone) return null;
  const ios = /iphone|ipad|ipod/i.test(window.navigator.userAgent);
  const install = async () => {
    const prompt = window.__cnInstallPrompt;
    if (!prompt) return;
    prompt.prompt();
    await prompt.userChoice.catch(() => null);
    window.__cnInstallPrompt = null;
    setHidden(true);
  };
  return (
    <aside className="install-hint">
      <Icon name="download" size={20} />
      <div>
        <strong>Put it on your home screen</strong>
        <p>{ready ? "It opens full screen and works offline." : ios ? "In Safari, tap Share, then Add to Home Screen." : "In Chrome, open the menu and choose Install app."}</p>
        {ready && (
          <button type="button" className="btn primary sm" onClick={install}>
            Install
          </button>
        )}
      </div>
      <button type="button" className="icon-btn icon-btn--sm" onClick={() => setHidden(true)} aria-label="Hide install tip">
        <Icon name="x" size={18} />
      </button>
    </aside>
  );
}
