import { useEffect, useState } from "react";
import { exams, examById } from "./data/index.js";
import { useRoute, go, link } from "./lib/route.js";
import { useStored, keys } from "./lib/storage.js";
import { Icon } from "./components/ui.jsx";
import Boards from "./views/Boards.jsx";
import BoardPlay from "./views/BoardPlay.jsx";
import Drill from "./views/Drill.jsx";
import Library from "./views/Library.jsx";
import SearchView from "./views/Search.jsx";
import Gallery from "./views/Gallery.jsx";

// Links from the first version of the app still work.
const LEGACY = {
  "learn/domains": "library/domains",
  "learn/services": "library/services",
  "learn/confused": "library/confused",
  "learn/sdk": "library/sdk",
  "learn/docs": "library/docs",
  "decide/trees": "library/trees",
  "decide/triggers": "library/triggers",
  "practice/quiz": "drill/quiz",
  "practice/drills": "library/scenarios",
  "practice/cards": "drill/cards",
  learn: "library",
  decide: "library/trees",
  practice: "drill",
};

function useThemeAttribute(theme) {
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "light" || theme === "dark") root.setAttribute("data-theme", theme);
    else root.removeAttribute("data-theme");
  }, [theme]);
}

function useUpdateToast() {
  const [reg, setReg] = useState(null);
  useEffect(() => {
    const onUpdate = (e) => setReg(e.detail);
    window.addEventListener("cn-sw-update", onUpdate);
    return () => window.removeEventListener("cn-sw-update", onUpdate);
  }, []);
  return [reg, () => setReg(null)];
}

export default function App() {
  const route = useRoute();
  const [theme, setTheme] = useStored(keys.theme, "system");
  const [lastExam, setLastExam] = useStored(keys.lastExam, exams[0].id);
  const [updateReg, dismissUpdate] = useUpdateToast();
  useThemeAttribute(theme);

  const [p0, p1, p2, p3] = route.parts;
  const isSearch = p0 === "search";
  const isGallery = p0 === "gallery";
  const exam = !isSearch && p0 ? examById[p0] : null;
  const activeExam = exam || examById[lastExam] || exams[0];
  const legacy = exam && (LEGACY[`${p1}/${p2}`] || (!["board", "drill", "library"].includes(p1) && LEGACY[p1]));
  const path = route.parts.join("/");

  useEffect(() => {
    if (exam && exam.id !== lastExam) setLastExam(exam.id);
  }, [exam, lastExam, setLastExam]);

  // No exam in the URL (or an unknown one): open the exam you used last.
  useEffect(() => {
    if (isSearch || isGallery) return;
    if (!exam) window.location.replace(link(activeExam.id));
    else if (legacy) window.location.replace(link(`${exam.id}/${legacy}${LEGACY[`${p1}/${p2}`] && p3 ? `/${p3}` : ""}`, Object.fromEntries(route.params)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [path]);

  useEffect(() => {
    document.title = exam ? `${exam.code} · Cert Blueprint` : "Cert Blueprint";
  }, [exam]);

  // "/" opens search from anywhere (except while typing).
  useEffect(() => {
    const onKey = (e) => {
      const tag = (e.target.tagName || "").toLowerCase();
      if (e.key === "/" && !e.metaKey && !e.ctrlKey && tag !== "input" && tag !== "textarea" && tag !== "select") {
        e.preventDefault();
        go("search");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const section = isSearch ? "library" : p1 === "drill" ? "drill" : p1 === "library" ? "library" : "boards";
  const playing = exam && p1 === "board" && p2;

  if (isGallery) return <Gallery examId={p1} />;

  let view = null;
  if (isSearch)
    view = (
      <main className="page page--wide">
        <a className="back-link" href={link(`${activeExam.id}/library`)}>
          <Icon name="back" size={16} /> Library
        </a>
        <SearchView key={route.key} params={route.params} />
      </main>
    );
  else if (!exam || legacy) view = null;
  else if (playing) view = <BoardPlay exam={exam} id={p2} build={p3 === "build"} />;
  else if (p1 === "drill") view = <Drill key={route.key} exam={exam} mode={p2} params={route.params} />;
  else if (p1 === "library") view = <Library key={route.key} exam={exam} page={p2} item={p3} params={route.params} theme={theme} onTheme={setTheme} />;
  else view = <Boards exam={exam} />;

  const tabs = [
    { id: "boards", label: "Boards", icon: "boards", href: link(activeExam.id) },
    { id: "drill", label: "Drill", icon: "bolt", href: link(`${activeExam.id}/drill`) },
    { id: "library", label: "Library", icon: "learn", href: link(`${activeExam.id}/library`) },
  ];

  return (
    <div className="app" style={{ "--accent": activeExam.color }}>
      {view}
      {!playing && (
        <nav className="tabbar" aria-label="Main">
          {tabs.map((t) => (
            <a key={t.id} href={t.href} className={section === t.id ? "is-on" : ""} aria-current={section === t.id ? "page" : undefined}>
              <Icon name={t.icon} size={22} />
              <span>{t.label}</span>
            </a>
          ))}
        </nav>
      )}
      {updateReg && !playing && (
        <div className="toast" role="status">
          New boards are ready.
          <button
            className="btn sm primary"
            onClick={() => {
              navigator.serviceWorker.addEventListener("controllerchange", () => window.location.reload(), { once: true });
              updateReg.waiting?.postMessage("SKIP_WAITING");
              dismissUpdate();
            }}
          >
            Reload
          </button>
        </div>
      )}
    </div>
  );
}
