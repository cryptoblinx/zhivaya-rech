import { Link } from "react-router-dom";
import { grammarLabel, LEVEL_LABEL, STORIES } from "../data/reader";
import { useSrs } from "../lib/srs";
import { Icon } from "../components/Icon";

const UNITS = [...new Set(STORIES.map((s) => s.unit))].sort((a, b) => a - b);

export default function Library() {
  const readStories = useSrs((s) => s.readStories);
  return (
    <div className="stack">
      <h1 style={{ fontSize: 28 }}>Library</h1>
      <p className="muted" style={{ margin: 0 }}>
        {STORIES.length} short stories Tolstoy wrote for children learning to read, grouped by the unit after which each one is comfortable. Tap any word for its meaning and grammar, and any sentence for a literal translation and notes.
      </p>
      {UNITS.map((unit) => {
        const list = STORIES.filter((s) => s.unit === unit);
        const read = list.filter((s) => readStories[s.id]).length;
        return (
          <section key={unit} className="stack" style={{ gap: 8 }}>
            <h2 className="section-title">After Урок {unit} · {read}/{list.length} read</h2>
            <ul className="list">
              {list.map((s) => (
                <li key={s.id}>
                  <Link to={`/read/${s.id}`} className="grow" style={{ textDecoration: "none", color: "inherit" }}>
                    <div className="ru" style={{ fontSize: 20 }}>{s.titleRu}</div>
                    <div className="muted" style={{ fontSize: 14 }}>
                      {s.titleEn} · {s.genre} · {s.words} words · {LEVEL_LABEL[s.level]}
                    </div>
                    {!!s.grammar?.length && (
                      <div className="row" style={{ gap: 6, marginTop: 4 }}>
                        {[...new Set(s.grammar.map(grammarLabel))].slice(0, 3).map((g) => <span key={g} className="tag">{g}</span>)}
                      </div>
                    )}
                  </Link>
                  {readStories[s.id] && (
                    <span role="img" aria-label="Read" title="Read" style={{ display: "inline-flex", color: "var(--success)" }}>
                      <Icon name="check" size={20} />
                    </span>
                  )}
                  <Icon name="chevronRight" className="muted" />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
