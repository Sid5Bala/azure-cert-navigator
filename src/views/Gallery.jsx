import { exams } from "../data/index.js";
import { boardsFor } from "../lib/boards.js";
import { link } from "../lib/route.js";
import { Diagram } from "../components/board/Diagram.jsx";
import { CodeBoard, ListBoard } from "../components/board/ListBoard.jsx";

// Review page for content authors: every board of an exam, shown finished, on one page. Open #/gallery/<exam>.
export default function Gallery({ examId }) {
  const exam = exams.find((e) => e.id === examId) || exams[0];
  return (
    <main className="gallery" style={{ "--accent": exam.color }}>
      <p className="gallery-nav">
        {exams.map((e) => (
          <a key={e.id} href={link(`gallery/${e.id}`)} className={e.id === exam.id ? "is-on" : ""}>
            {e.code} ({boardsFor(e.id).length})
          </a>
        ))}
      </p>
      <div className="gallery-grid">
        {boardsFor(exam.id).map((b) => {
          const props = { board: b, placed: b.slots, targeting: false, highlight: null, shake: null, justPlaced: null, onSlot: () => {} };
          return (
            <section key={b.id} className={`gallery-item play--${b.layout}`}>
              <h2>
                <a href={link(`${exam.id}/board/${b.id}/build`)}>
                  {b.num}. {b.title}
                </a>
                <small>
                  {b.domain} · {b.layout} · {Object.keys(b.slots).length} slots + {b.decoys.length} decoys
                </small>
              </h2>
              <div className="gallery-stage">{b.layout === "diagram" ? <Diagram {...props} /> : b.layout === "list" ? <ListBoard {...props} /> : <CodeBoard {...props} />}</div>
            </section>
          );
        })}
      </div>
    </main>
  );
}
