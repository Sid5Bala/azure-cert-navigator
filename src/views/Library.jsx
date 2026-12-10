import { useState } from "react";
import { boardsFor } from "../lib/boards.js";
import { go, link } from "../lib/route.js";
import { exportProgress, importProgress, removeStorePrefix } from "../lib/storage.js";
import { Icon } from "../components/ui.jsx";
import { ExamSwitch } from "./Boards.jsx";
import Learn from "./Learn.jsx";
import Decide from "./Decide.jsx";
import Overview from "./Overview.jsx";
import { Drills } from "./Practice.jsx";

// The reference shelf. Everything here is for looking things up, not for working through.
const PAGES = [
  { id: "domains", title: "Domain notes", text: "Key terms, comparison tables and exam traps.", count: (e) => `${e.domains.length} domains` },
  { id: "services", title: "Services", text: "What each one is, when to pick it, what it gets confused with.", count: (e) => `${e.services.reduce((n, c) => n + c.services.length, 0)} services` },
  { id: "confused", title: "Same word, different thing", text: "Vault, gateway, endpoint and other look-alikes.", count: (e) => `${e.disambig.groups.length} groups` },
  { id: "trees", title: "Decision trees", text: "Requirement to service, branch by branch.", count: (e) => `${e.decisions.length} trees` },
  { id: "triggers", title: "Exam phrases", text: "The wording that points at each answer.", count: (e) => `${e.triggers.length} phrases` },
  { id: "sdk", title: "SDK quick reference", text: "Python patterns with copyable snippets.", count: (e) => `${e.sdk.groups.length} topics`, show: (e) => !!e.sdk },
  { id: "scenarios", title: "Scenario drills", text: "Longer written scenarios with model answers.", count: (e) => `${e.drills.length} scenarios` },
  { id: "outline", title: "Official skills outline", text: "The vendor's own list. Rate yourself on each objective.", count: (e) => `as of ${e.skillsDate}` },
  { id: "docs", title: "Official doc links", text: "The pages worth knowing.", count: (e) => `${e.docs.length} links` },
];

export const libraryPages = (exam) => PAGES.filter((p) => !p.show || p.show(exam));

export default function Library({ exam, page, item, params, theme, onTheme }) {
  const known = libraryPages(exam).find((p) => p.id === page);
  if (!known) return <LibraryHome exam={exam} theme={theme} onTheme={onTheme} />;

  let body;
  if (page === "trees" || page === "triggers") body = <Decide exam={exam} tab={page} params={params} />;
  else if (page === "scenarios") body = <Drills exam={exam} params={params} />;
  else if (page === "outline") body = <Overview exam={exam} />;
  else body = <Learn exam={exam} tab={page} item={item} params={params} />;

  return (
    <main className="page page--wide">
      <a className="back-link" href={link(`${exam.id}/library`)}>
        <Icon name="back" size={16} /> Library
      </a>
      {body}
    </main>
  );
}

function LibraryHome({ exam, theme, onTheme }) {
  const [q, setQ] = useState("");
  const [msg, setMsg] = useState("");

  const backup = () => {
    const blob = new Blob([JSON.stringify(exportProgress(), null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `cert-blueprint-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    setMsg("Backup downloaded.");
  };
  const restore = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      setMsg(`Restored ${importProgress(JSON.parse(await file.text()))} entries.`);
    } catch (err) {
      setMsg(err.message || "That file could not be read.");
    }
  };
  const reset = () => {
    if (window.confirm(`Reset all ${exam.code} progress on this device? Boards, quiz history and flashcards.`)) {
      removeStorePrefix(`cn:${exam.id}:`);
      setMsg(`${exam.code} progress reset.`);
    }
  };

  return (
    <main className="page">
      <header className="page-top">
        <h1>Library</h1>
        <p className="home-lede">For looking things up. Nothing here needs to be read end to end.</p>
        <ExamSwitch exam={exam} to={(e) => `${e.id}/library`} />
        <form
          className="search home-search"
          onSubmit={(e) => {
            e.preventDefault();
            if (q.trim()) go("search", { q: q.trim() });
          }}
        >
          <Icon name="search" size={18} />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search everything" aria-label="Search everything" />
        </form>
      </header>

      <ul className="shelf">
        {libraryPages(exam).map((p) => (
          <li key={p.id}>
            <a href={link(`${exam.id}/library/${p.id}`)}>
              <span>
                <strong>{p.title}</strong>
                <span>{p.text}</span>
              </span>
              <em>{p.count(exam)}</em>
              <Icon name="chevron" size={16} />
            </a>
          </li>
        ))}
      </ul>

      <section className="settings">
        <h2>Settings</h2>
        <div className="settings-row">
          <span>Appearance</span>
          <div className="seg" role="radiogroup" aria-label="Appearance">
            {["system", "light", "dark"].map((t) => (
              <button key={t} type="button" role="radio" aria-checked={theme === t} className={theme === t ? "is-on" : ""} onClick={() => onTheme(t)}>
                {t === "system" ? "Auto" : t === "light" ? "Light" : "Dark"}
              </button>
            ))}
          </div>
        </div>
        <div className="settings-row">
          <span>
            Progress
            <small>
              {boardsFor(exam.id).length} {exam.code} boards. Stored only on this device.
            </small>
          </span>
          <div className="row">
            <button type="button" className="btn sm" onClick={backup}>Back up</button>
            <label className="btn sm">
              Restore
              <input type="file" accept="application/json,.json" onChange={restore} hidden />
            </label>
            <button type="button" className="btn sm ghost" onClick={reset}>Reset {exam.code}</button>
          </div>
        </div>
        {msg && <p className="small muted" role="status">{msg}</p>}
      </section>
    </main>
  );
}
