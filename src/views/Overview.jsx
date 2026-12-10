import { link } from "../lib/route.js";
import { useStored, keys } from "../lib/storage.js";
import { areaKey } from "../lib/progress.js";
import { parseWeight } from "../lib/text.js";
import { Collapse, Icon } from "../components/ui.jsx";

const LEVELS = ["Not yet", "Shaky", "Solid"];

function Confidence({ value, onChange }) {
  return (
    <div className="confidence" role="radiogroup" aria-label="Your confidence">
      {LEVELS.map((label, i) => (
        <button key={label} role="radio" aria-checked={value === i} className={(value === i ? "on " : "") + "c" + i} onClick={() => onChange(i)}>
          {label}
        </button>
      ))}
    </div>
  );
}

// The vendor's official outline, with a self-rating per objective.
export default function Overview({ exam }) {
  const [blueprint, setBlueprint] = useStored(keys.blueprint(exam.id), {});
  const maxHi = Math.max(...exam.domains.map((d) => parseWeight(d.weight).hi), 40);

  return (
    <div className="stack" style={{ gap: 18 }}>
      <div className="page-head">
        <div>
          <div className="eyebrow">{exam.code} · {exam.level}</div>
          <h1 style={{ marginTop: 4 }}>{exam.name}</h1>
          <p>Skills measured as of {exam.skillsDate}.</p>
        </div>
        <a className="btn" href={exam.studyGuide} target="_blank" rel="noreferrer">
          Official study guide <Icon name="external" size={15} />
        </a>
      </div>

      <section className="card pad">
        <h2 style={{ fontSize: 17 }}>Domain weights</h2>
        <div style={{ marginTop: 6 }}>
          {exam.domains.map((d) => {
            const w = parseWeight(d.weight);
            return (
              <a key={d.id} className="weight-row" href={link(`${exam.id}/library/domains/${d.id}`)}>
                <div className="strong" style={{ fontSize: 14.5, minWidth: 0 }}>
                  <span aria-hidden="true">{d.icon}</span> {d.title}
                </div>
                <div className="weight-bar" style={{ "--bar": d.color }}>
                  <span style={{ left: 0, width: (w.lo / maxHi) * 100 + "%", opacity: 0.55 }} />
                  <span style={{ left: (w.lo / maxHi) * 100 + "%", width: ((w.hi - w.lo) / maxHi) * 100 + "%" }} />
                </div>
                <div className="weight-label">{d.weight}</div>
              </a>
            );
          })}
        </div>
      </section>

      <section>
        <h2 style={{ fontSize: 17, marginBottom: 10 }}>Rate yourself</h2>
        {exam.blueprint.map((b) => {
          const dom = exam.domains.find((d) => d.id === b.id);
          const solid = b.areas.filter((_, i) => blueprint[areaKey(b.id, i)] === 2).length;
          return (
            <Collapse key={b.id} title={`${dom?.icon || ""} ${b.title}`} sub={`${b.weight} · ${solid}/${b.areas.length} solid`}>
              {b.areas.map((a, i) => {
                const k = areaKey(b.id, i);
                return (
                  <div key={k} className="objective">
                    <div className="objective-body">
                      <div className="objective-title">{a.title}</div>
                      <ul>{a.bullets.map((x) => <li key={x}>{x}</li>)}</ul>
                    </div>
                    <Confidence value={blueprint[k] || 0} onChange={(v) => setBlueprint((prev) => ({ ...prev, [k]: v }))} />
                  </div>
                );
              })}
            </Collapse>
          );
        })}
      </section>
    </div>
  );
}
