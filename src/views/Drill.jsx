import { link } from "../lib/route.js";
import { keys, useStored } from "../lib/storage.js";
import { quizId } from "../lib/progress.js";
import { Icon } from "../components/ui.jsx";
import { ExamSwitch } from "./Boards.jsx";
import { Flashcards, Quiz } from "./Practice.jsx";

// Quick-fire rounds. Each one starts on the first tap and ends after a handful of items.
export default function Drill({ exam, mode, params }) {
  if (mode === "quick") return <Round exam={exam}><Quiz key={exam.id} exam={exam} params={params} quick /></Round>;
  if (mode === "says") return <Round exam={exam}><Flashcards key={exam.id} exam={exam} fixedCat="triggers" limit={10} /></Round>;
  if (mode === "cards") return <Round exam={exam}><Flashcards key={exam.id} exam={exam} limit={10} /></Round>;
  if (mode === "quiz") return <Round exam={exam}><Quiz key={exam.id} exam={exam} params={params} /></Round>;
  return <DrillHome exam={exam} />;
}

function Round({ exam, children }) {
  return (
    <main className="page page--narrow">
      <a className="back-link" href={link(`${exam.id}/drill`)}>
        <Icon name="back" size={16} /> Drill
      </a>
      {children}
    </main>
  );
}

function DrillHome({ exam }) {
  const [history] = useStored(keys.quiz(exam.id), {});
  const missed = exam.quiz.filter((q) => history[quizId(q)] && !history[quizId(q)].last).length;
  const fresh = exam.quiz.filter((q) => !history[quizId(q)]).length;
  const tiles = [
    { to: "quick", icon: "bolt", title: "Quick 5", text: "Five exam questions. Your misses come back first.", meta: missed ? `${missed} to win back` : `${fresh} not seen yet` },
    { to: "says", icon: "flag", title: "Exam says…", text: "Ten exam phrases. Say the service, then flip the card.", meta: `${exam.triggers.length} phrases` },
    { to: "cards", icon: "flip", title: "Flashcards", text: "Ten cards, weakest first. Services, terms and traps.", meta: "Spaced repetition" },
  ];
  return (
    <main className="page">
      <header className="page-top">
        <h1>Drill</h1>
        <p className="home-lede">Short rounds for when a board is too much. Each one ends by itself.</p>
        <ExamSwitch exam={exam} to={(e) => `${e.id}/drill`} />
      </header>
      <ul className="drill-tiles">
        {tiles.map((t) => (
          <li key={t.to}>
            <a className="drill-tile" href={link(`${exam.id}/drill/${t.to}`)}>
              <span className="drill-icon" aria-hidden="true">
                <Icon name={t.icon} size={24} />
              </span>
              <span className="drill-text">
                <strong>{t.title}</strong>
                <span>{t.text}</span>
                <em>{t.meta}</em>
              </span>
              <Icon name="chevron" size={18} />
            </a>
          </li>
        ))}
      </ul>
      <a className="quiet-link" href={link(`${exam.id}/drill/quiz`)}>
        Build your own quiz (pick domain and length)
      </a>
    </main>
  );
}
