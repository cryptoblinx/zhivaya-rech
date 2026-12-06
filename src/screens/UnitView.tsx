import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { pageImage, topicPages, UNITS, type Item, type Topic, type Unit } from "../data/content";
import { ExerciseList } from "../components/Exercises";
import { isMature, useSrs } from "../lib/srs";
import { speak, stopSpeaking } from "../lib/speech";
import { PageLink, SpeakButton, WordVisual } from "../components/bits";
import { Icon } from "../components/Icon";
import VIDEOS from "../data/videos.json";

const TABS = ["Grammar", "Words", "Phrases", "Exercises"] as const;

export default function UnitView() {
  const { unitId } = useParams();
  const unit = UNITS.find((u) => u.id === unitId);
  if (!unit) return <p>Unit not found. <Link to="/units">Back to units</Link></p>;
  return <UnitPage key={unit.id} unit={unit} />;
}

function UnitPage({ unit }: { unit: Unit }) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Grammar");

  return (
    <div className="stack">
      <div className="spread" style={{ flexWrap: "wrap" }}>
        <h1 style={{ fontSize: 28, whiteSpace: "nowrap" }}>{unit.title}</h1>
        <div className="row" style={{ gap: 8 }}>
          <Link to={`/chat/${unit.id}`} className="btn btn-tonal" style={{ textDecoration: "none" }}><Icon name="chat" size={18} /> Ask tutor</Link>
          <Link to={`/study/learn?unit=${unit.id}`} className="btn btn-filled" style={{ textDecoration: "none" }}>Learn words</Link>
        </div>
      </div>
      <div className="tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}>
          {tab === "Grammar" && <Grammar unitIndex={UNITS.indexOf(unit)} />}
          {tab === "Words" && <ItemList items={unit.words} />}
          {tab === "Phrases" && <Phrases items={unit.phrases} />}
          {tab === "Exercises" && <ExerciseList unit={unit} />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function Grammar({ unitIndex }: { unitIndex: number }) {
  const unit = UNITS[unitIndex];
  const [open, setOpen] = useState(0);
  return (
    <div className="stack">
      <div className="row" role="group" aria-label="Topics">
        {unit.topics.map((t, i) => (
          <button key={t.code} className="chip" aria-pressed={open === i} onClick={() => setOpen(i)}>
            {t.code === "intro" ? t.title : `${t.code} ${t.title}`}
          </button>
        ))}
      </div>
      <TopicSummary topic={unit.topics[open]} />
      <TopicVideo key={unit.topics[open].code} code={unit.topics[open].code} />
      <div className="section-title">In the book</div>
      <div className="stack">
        {topicPages(unit, open).map((p) => (
          <figure key={p} style={{ margin: 0 }}>
            <img src={pageImage(p)} alt={`Textbook page ${p}`} loading="lazy" style={{ width: "100%", borderRadius: 12, background: "#fff" }} />
            <figcaption className="muted" style={{ fontSize: 12, textAlign: "center" }}>Page {p}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

function TopicVideo({ code }: { code: string }) {
  const id = (VIDEOS as Record<string, string>)[code];
  const [playing, setPlaying] = useState(false);
  if (!id) return null;
  return (
    <section className="stack" style={{ gap: 8 }}>
      <div className="section-title">Video lesson</div>
      <div className="video-frame">
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`}
            title="Video lesson"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <button className="video-poster" onClick={() => setPlaying(true)} aria-label="Play video lesson">
            <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" />
            <span className="video-play"><Icon name="play" size={28} /></span>
          </button>
        )}
      </div>
      <a className="btn btn-text" style={{ justifySelf: "start", textDecoration: "none" }} href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noreferrer">Open in YouTube</a>
    </section>
  );
}

function TopicSummary({ topic }: { topic: Topic }) {
  if (!topic.summary?.length) return null;
  return (
    <section className="card stack" style={{ gap: 12 }}>
      <h2 style={{ fontSize: 20, margin: 0 }}>{topic.title}</h2>
      <ul style={{ margin: 0, paddingLeft: 20, display: "grid", gap: 6 }}>
        {topic.summary.map((s) => <li key={s}>{s}</li>)}
      </ul>
      {topic.table && (
        <div style={{ overflowX: "auto" }}>
          <table className="grammar-table">
            <thead><tr>{topic.table.headers.map((h) => <th key={h}>{h}</th>)}</tr></thead>
            <tbody>
              {topic.table.rows.map((r, k) => (
                <tr key={k}>{r.map((c, j) => <td key={j} className="ru">{c}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {!!topic.examples?.length && (
        <ul className="list">
          {topic.examples.map((e) => (
            <li key={e.ru}>
              <div className="grow">
                <div className="ru" style={{ fontSize: 17 }}>{e.ru}</div>
                <div className="muted" style={{ fontSize: 14 }}>{e.en}</div>
              </div>
              <SpeakButton text={e.ru} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function ItemList({ items }: { items: Item[] }) {
  const cards = useSrs((s) => s.cards);
  return (
    <ul className="list">
      {items.map((w) => (
        <li key={w.id}>
          <WordVisual item={w} size={48} />
          <div className="grow">
            <div className="ru" style={{ fontSize: 18 }}>{w.ru}</div>
            <div className="muted" style={{ fontSize: 14 }}>{w.en}</div>
            {w.gram && <div className="muted ru" style={{ fontSize: 12, opacity: 0.8 }}>{w.gram}</div>}
          </div>
          {cards[w.id] && (
            <span role="img" aria-label={isMature(cards[w.id]) ? "Mastered" : "Learning"} title={isMature(cards[w.id]) ? "Mastered" : "Learning"} style={{ display: "inline-flex", color: isMature(cards[w.id]) ? "var(--md-sys-color-tertiary)" : "var(--success)" }}>
              <Icon name={isMature(cards[w.id]) ? "star" : "sprout"} size={20} />
            </span>
          )}
          <SpeakButton text={w.ru} />
        </li>
      ))}
    </ul>
  );
}

function Phrases({ items }: { items: Item[] }) {
  const [playing, setPlaying] = useState<number | null>(null);
  const [showEn, setShowEn] = useState(true);
  const stopRef = useRef(false);
  useEffect(() => () => { stopRef.current = true; stopSpeaking(); }, []);

  async function playAll() {
    stopRef.current = false;
    for (let i = 0; i < items.length && !stopRef.current; i++) {
      setPlaying(i);
      document.getElementById(`ph-${i}`)?.scrollIntoView({ block: "center", behavior: "smooth" });
      await speak(items[i].ru);
      await new Promise((r) => setTimeout(r, 600));
    }
    setPlaying(null);
  }

  return (
    <div className="stack">
      <div className="row">
        {playing === null ? (
          <button className="btn btn-tonal" onClick={playAll}><Icon name="play" size={18} /> Read while listening</button>
        ) : (
          <button className="btn btn-tonal" onClick={() => { stopRef.current = true; stopSpeaking(); }}><Icon name="stop" size={18} /> Stop</button>
        )}
        <button className="chip" aria-pressed={showEn} onClick={() => setShowEn(!showEn)}>Show English</button>
      </div>
      <ul className="list">
        {items.map((p, i) => (
          <li key={p.id} id={`ph-${i}`} style={{ background: playing === i ? "var(--md-sys-color-secondary-container)" : undefined, borderRadius: 8 }}>
            <div className="grow">
              <div className="ru" style={{ fontSize: 18 }}>{p.ru}</div>
              {showEn && <div className="muted" style={{ fontSize: 14 }}>{p.en}</div>}
            </div>
            <PageLink page={p.page} />
            <SpeakButton text={p.ru} />
          </li>
        ))}
      </ul>
    </div>
  );
}
