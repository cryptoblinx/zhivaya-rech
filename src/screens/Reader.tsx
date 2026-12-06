import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { chunkSentence, tokenAudioText, LEVEL_LABEL, STORY_BY_ID, type Sentence, type Story, type Token } from "../data/reader";
import { useSrs } from "../lib/srs";
import { speak, stopSpeaking } from "../lib/speech";
import { Celebration, SpeakButton } from "../components/bits";
import { Icon } from "../components/Icon";
import { finished, XP } from "../lib/game";

type Selection = { sentence: number; token?: Token };

const POS_KEY = "zr-read-pos";
const readPositions = (): Record<string, number> => {
  try {
    return JSON.parse(localStorage.getItem(POS_KEY) ?? "{}");
  } catch {
    return {};
  }
};
const savePosition = (id: string, sentence: number) => {
  const all = readPositions();
  if (sentence > 0) all[id] = sentence;
  else delete all[id];
  localStorage.setItem(POS_KEY, JSON.stringify(all));
};

// Remembers the first sentence on screen, so a story reopens where you stopped reading.
function useReadingPosition(story: Story | undefined) {
  useEffect(() => {
    if (!story) return;
    const saved = readPositions()[story.id];
    const restore = saved
      ? setTimeout(() => {
          const el = document.getElementById(`s-${saved}`);
          if (el) scrollTo({ top: el.getBoundingClientRect().top + scrollY - 72 });
        }, 150)
      : undefined;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const first = story.sentences.findIndex((_, i) => (document.getElementById(`s-${i}`)?.getBoundingClientRect().bottom ?? 0) > 80);
        if (first >= 0) savePosition(story.id, first);
      });
    };
    const start = setTimeout(() => addEventListener("scroll", onScroll, { passive: true }), 400);
    return () => {
      clearTimeout(restore);
      clearTimeout(start);
      cancelAnimationFrame(frame);
      removeEventListener("scroll", onScroll);
    };
  }, [story]);
}

export default function Reader() {
  const { storyId } = useParams();
  const story = storyId ? STORY_BY_ID.get(storyId) : undefined;
  const [sel, setSel] = useState<Selection | null>(null);
  const [interlinear, setInterlinear] = useState(false);
  const [playing, setPlaying] = useState<number | null>(null);
  const stopRef = useRef(false);
  useReadingPosition(story);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSel(null);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      stopRef.current = true;
      stopSpeaking();
    };
  }, []);

  if (!story) return <p>Story not found. <Link to="/read">Back to the library</Link></p>;

  async function playAll(from = 0) {
    stopRef.current = false;
    for (let i = from; i < story!.sentences.length; i++) {
      if (stopRef.current) break;
      setPlaying(i);
      document.getElementById(`s-${i}`)?.scrollIntoView({ block: "center", behavior: "smooth" });
      await speak(story!.sentences[i].ru);
      await new Promise((r) => setTimeout(r, 350));
    }
    setPlaying(null);
  }

  return (
    <div className="stack" style={{ maxWidth: 720, paddingBottom: sel ? 280 : 0 }}>
      <div>
        <h1 className="ru" style={{ fontSize: 32 }}>{story.titleRu}</h1>
        <div className="muted">{story.titleEn} · {story.genre} · {LEVEL_LABEL[story.level]}</div>
      </div>

      <div className="row">
        {playing === null ? (
          <button className="btn btn-filled" onClick={() => playAll()}><Icon name="play" size={18} /> Listen and read</button>
        ) : (
          <button className="btn btn-tonal" onClick={() => { stopRef.current = true; stopSpeaking(); }}><Icon name="stop" size={18} /> Stop</button>
        )}
        <button className="chip" aria-pressed={interlinear} onClick={() => setInterlinear(!interlinear)}>
          <Icon name="translate" size={16} style={{ marginRight: 6 }} /> Translation under each sentence
        </button>
      </div>

      <article className="ru" style={{ fontSize: 24, lineHeight: 1.9 }} aria-label="Story text">
        {story.sentences.map((s, i) => (
          <span key={i} id={`s-${i}`} style={{ display: interlinear ? "block" : "inline", marginBottom: interlinear ? 16 : 0 }}>
            <SentenceView
              sentence={s}
              active={playing === i || sel?.sentence === i}
              selectedToken={sel?.sentence === i ? sel.token : undefined}
              onWord={(token) => { stopRef.current = true; setSel({ sentence: i, token }); }}
              onSentence={() => { stopRef.current = true; setSel({ sentence: i }); }}
            />
            {interlinear && <span className="muted" style={{ display: "block", fontSize: 16, lineHeight: 1.5, fontFamily: "inherit" }}>{s.en}</span>}{" "}
          </span>
        ))}
      </article>

      <StoryNotes story={story} />

      <AnimatePresence>
        {sel && <DetailSheet key={`${sel.sentence}-${sel.token?.t ?? ""}`} story={story} sel={sel} onClose={() => setSel(null)} onPlayFrom={() => playAll(sel.sentence)} />}
      </AnimatePresence>
    </div>
  );
}

function SentenceView({ sentence, active, selectedToken, onWord, onSentence }: {
  sentence: Sentence;
  active: boolean;
  selectedToken?: Token;
  onWord: (t: Token) => void;
  onSentence: () => void;
}) {
  const known = useSrs((s) => s.custom);
  return (
    <span style={{ background: active ? "color-mix(in srgb, var(--md-sys-color-primary) 14%, transparent)" : undefined, borderRadius: 6, transition: "background .2s" }}>
      {chunkSentence(sentence).map((c, j) =>
        c.token ? (
          <button
            key={j}
            type="button"
            className="word"
            aria-pressed={selectedToken === c.token}
            data-saved={!!known[`read:${c.token.lemma}`] || undefined}
            data-old={c.token.old || undefined}
            onClick={() => onWord(c.token!)}
          >
            {c.text}
          </button>
        ) : (
          <span key={j}>{c.text}</span>
        ),
      )}
      <button type="button" className="icon-btn sentence-btn" aria-label={`Translate sentence: ${sentence.en}`} title="Translate sentence" onClick={onSentence}>
        <Icon name="translate" size={16} />
      </button>
    </span>
  );
}

function DetailSheet({ story, sel, onClose, onPlayFrom }: { story: Story; sel: Selection; onClose: () => void; onPlayFrom: () => void }) {
  const s = story.sentences[sel.sentence];
  const t = sel.token;
  const { custom, addCustom } = useSrs();
  const savedId = t ? `read:${t.lemma}` : "";
  const saved = !!custom[savedId];
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (t) speak(tokenAudioText(s, t));
    closeRef.current?.focus({ preventScroll: true });
  }, [t]);

  return (
    <motion.aside
      className="sheet"
      role="dialog"
      aria-label={t ? `Word: ${t.lemma}` : "Sentence translation"}
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%" }}
      transition={{ type: "spring", stiffness: 380, damping: 36 }}
    >
      <div className="spread">
        <div className="muted" style={{ fontSize: 12, letterSpacing: ".04em", textTransform: "uppercase" }}>{t ? "Word" : "Sentence"}</div>
        <button ref={closeRef} className="icon-btn" aria-label="Close" onClick={onClose}><Icon name="close" /></button>
      </div>

      {t && (
        <section className="stack" style={{ gap: 6 }}>
          <div className="row" style={{ gap: 8 }}>
            <span className="ru" style={{ fontSize: 30, fontWeight: 500 }}>{t.t}</span>
            <SpeakButton text={tokenAudioText(s, t)} />
            {t.lemma.replace(/\u0301/g, "") !== t.t.replace(/\u0301/g, "").toLowerCase() && (
              <span className="muted">from <span className="ru" style={{ color: "var(--md-sys-color-on-surface)" }}>{t.lemma}</span></span>
            )}
          </div>
          <div style={{ fontSize: 20 }}>{t.gloss}</div>
          <div className="row" style={{ gap: 8 }}>
            {t.gram && <span className="tag">{t.gram}</span>}
            {t.old && <span className="tag tag-old">old-fashioned / rural</span>}
          </div>
          <div>
            <button
              className={saved ? "btn btn-tonal" : "btn btn-outlined"}
              disabled={saved}
              onClick={() => addCustom({ id: savedId, ru: t.lemma, en: t.gloss, page: 0, unit: story.id, kind: "word", source: story.titleRu })}
            >
              <Icon name={saved ? "check" : "plus"} size={18} /> {saved ? "In your reviews" : "Add to my reviews"}
            </button>
          </div>
        </section>
      )}

      <section className="stack" style={{ gap: 6, marginTop: t ? 12 : 0, paddingTop: t ? 12 : 0, borderTop: t ? "1px solid var(--md-sys-color-outline-variant)" : undefined }}>
        <div className="row" style={{ gap: 4 }}>
          <span className="ru" style={{ fontSize: 18, flex: 1 }}>{s.ru}</span>
          <SpeakButton text={s.ru} label="Listen to sentence" />
          <button className="icon-btn" aria-label="Read aloud from here" title="Read aloud from here" onClick={onPlayFrom} style={{ color: "var(--md-sys-color-primary)" }}><Icon name="play" size={20} /></button>
        </div>
        <div><span className="label">Natural</span> {s.en}</div>
        <div><span className="label">Literal</span> <span className="muted">{s.literal}</span></div>
        {s.note && (
          <div className="note"><Icon name="info" size={18} style={{ flexShrink: 0, marginTop: 2 }} /> <span>{s.note}</span></div>
        )}
      </section>
    </motion.aside>
  );
}

function StoryNotes({ story }: { story: Story }) {
  const { readStories, markRead } = useSrs();
  const done = !!readStories[story.id];
  return (
    <section className="stack" style={{ marginTop: 16 }}>
      <h2 className="section-title">What happened</h2>
      <p style={{ margin: 0 }}>{story.summaryEn}</p>
      {story.moral && <p style={{ margin: 0 }}><span className="label">Moral</span> {story.moral}</p>}
      <h2 className="section-title">Russian context</h2>
      {story.culture.map((c) => (
        <div key={c.title} className="card">
          <div style={{ fontWeight: 500, marginBottom: 4 }}>{c.title}</div>
          <div className="muted">{c.text}</div>
        </div>
      ))}
      <p className="muted" style={{ fontSize: 12, margin: 0 }}>{story.source}. Public domain.</p>
      <div style={{ display: "grid", justifyItems: "center", gap: 8, paddingTop: 8 }}>
        {done ? (
          <>
            <Celebration size={96} />
            <div>Story finished</div>
          </>
        ) : (
          <button className="btn btn-filled" onClick={() => { markRead(story.id); finished(XP.storyRead, "Story read!"); }}><Icon name="check" size={18} /> I've read it</button>
        )}
      </div>
    </section>
  );
}
