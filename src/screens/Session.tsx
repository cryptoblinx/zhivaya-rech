import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { ITEM_BY_ID, normalizeAnswer, UNITS, type Item } from "../data/content";
import { dueIds, fromStored, Rating, useSrs } from "../lib/srs";
import { speak } from "../lib/speech";
import { Celebration, ProgressBar, SpeakButton, WordVisual } from "../components/bits";
import { Icon } from "../components/Icon";
import { answered, finished as celebrate, XP } from "../lib/game";
import type { Grade } from "ts-fsrs";

const BATCH = 5;

function shuffle<T>(a: T[]) {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

function distance(a: string, b: string) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length][b.length];
}

type Verdict = "right" | "close" | "wrong";
function judge(input: string, answer: string): Verdict {
  const a = normalizeAnswer(input), b = normalizeAnswer(answer);
  if (a === b || b.split("/").map((s) => s.trim()).includes(a)) return "right";
  return b.length > 4 && distance(a, b) <= 1 ? "close" : "wrong";
}

export default function Session() {
  const { mode } = useParams();
  return mode === "learn" ? <Learn /> : <Review />;
}

/* ---------- Learn: meet → massed drill → enters FSRS ---------- */

type Stage = 0 | 1 | 2;
const STAGE_LABEL = ["Choose the meaning", "Listen and choose", "Type it in Russian"];

function Learn() {
  const [params] = useSearchParams();
  const unit = UNITS.find((u) => u.id === params.get("unit")) ?? UNITS[0];
  const { cards, learn } = useSrs();
  const batch = useMemo(() => unit.words.filter((w) => !cards[w.id]).slice(0, BATCH), [unit.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const [meetIndex, setMeetIndex] = useState(0);
  const [queue, setQueue] = useState<{ item: Item; stage: Stage }[]>([]);
  const [turn, setTurn] = useState(0);

  if (batch.length === 0) return <Finished title="Unit complete!" text={`You've met every word in ${unit.title}. Keep reviewing daily.`} />;

  if (meetIndex < batch.length) {
    const item = batch[meetIndex];
    return (
      <SessionFrame progress={meetIndex / (batch.length * 4)} label={`New word ${meetIndex + 1} of ${batch.length}`}>
        <Meet
          key={item.id}
          item={item}
          onNext={() => {
            const next = meetIndex + 1;
            setMeetIndex(next);
            if (next === batch.length) setQueue(shuffle(batch).map((item) => ({ item, stage: 0 as Stage })));
          }}
        />
      </SessionFrame>
    );
  }

  if (queue.length === 0) return <Finished title="Отлично! Great job" text={`${batch.length} new words are now in your spaced review.`} />;

  const [task, ...rest] = queue;
  const answer = (correct: boolean) => {
    setTurn(turn + 1);
    if (correct && task.stage === 2) {
      learn(task.item.id);
      setQueue(rest);
      if (rest.length === 0) celebrate(XP.sessionDone, "Words learned!");
      else answered(true);
      return;
    }
    answered(correct);
    const next = { item: task.item, stage: (correct ? task.stage + 1 : Math.max(0, task.stage - 1)) as Stage };
    const at = Math.min(rest.length, correct ? 3 : 2);
    setQueue([...rest.slice(0, at), next, ...rest.slice(at)]);
  };

  const finished = batch.length - queue.length;
  const progress = (batch.length + finished * 3 + queue.reduce((s, q) => s + q.stage, 0)) / (batch.length * 4);
  return (
    <SessionFrame progress={progress} label={STAGE_LABEL[task.stage]}>
      {task.stage === 2 ? (
        <TypeTask key={`${task.item.id}-${turn}`} item={task.item} onAnswer={(v) => answer(v !== "wrong")} />
      ) : (
        <ChoiceTask key={`${task.item.id}-${turn}`} item={task.item} pool={unit.words} listen={task.stage === 1} onAnswer={answer} />
      )}
    </SessionFrame>
  );
}

function Meet({ item, onNext }: { item: Item; onNext: () => void }) {
  useEffect(() => {
    speak(item.ru);
  }, [item.ru]);
  return (
    <Card>
      <WordVisual item={item} />
      <div className="big-ru ru">{item.ru}</div>
      <div style={{ fontSize: 20 }}>{item.en}</div>
      <div className="row" style={{ justifyContent: "center" }}>
        <SpeakButton text={item.ru} />
        <button className="icon-btn" aria-label="Listen slowly" title="Listen slowly" onClick={() => speak(item.ru, 0.6)} style={{ color: "var(--md-sys-color-primary)" }}><Icon name="slow" /></button>
      </div>
      <p className="muted" style={{ margin: 0 }}>Say it out loud twice. Picture the image.</p>
      <button className="btn btn-filled" onClick={onNext} autoFocus>Got it</button>
    </Card>
  );
}

function ChoiceTask({ item, pool, listen, onAnswer }: { item: Item; pool: Item[]; listen: boolean; onAnswer: (ok: boolean) => void }) {
  const options = useMemo(
    () => shuffle([item, ...shuffle(pool.filter((p) => p.id !== item.id && p.en !== item.en)).slice(0, 3)]),
    [item, pool],
  );
  const [picked, setPicked] = useState<string | null>(null);
  useEffect(() => {
    if (listen) speak(item.ru);
  }, [item.ru, listen]);

  const pick = (o: Item) => {
    if (picked) return;
    setPicked(o.id);
    speak(item.ru);
    setTimeout(() => onAnswer(o.id === item.id), o.id === item.id ? 700 : 1600);
  };

  return (
    <Card>
      {listen ? (
        <button className="btn btn-tonal" style={{ minHeight: 96, minWidth: 96 }} onClick={() => speak(item.ru)} aria-label="Play again"><Icon name="volume" size={40} /></button>
      ) : (
        <div className="big-ru ru">{item.ru}</div>
      )}
      <div className="stack" style={{ width: "100%" }}>
        {options.map((o) => {
          const state = picked && (o.id === item.id ? "right" : o.id === picked ? "wrong" : null);
          return (
            <motion.button
              key={o.id}
              className="btn btn-outlined"
              style={{
                justifyContent: "flex-start",
                color: "var(--md-sys-color-on-surface)",
                background: state === "right" ? "var(--success)" : state === "wrong" ? "var(--md-sys-color-error-container)" : undefined,
                ...(state === "right" ? { color: "var(--on-success)" } : {}),
              }}
              animate={state === "wrong" ? { x: [0, -8, 8, -6, 6, 0] } : state === "right" ? { scale: [1, 1.04, 1] } : {}}
              onClick={() => pick(o)}
            >
              {o.en}
            </motion.button>
          );
        })}
      </div>
      {picked && <div className="ru" style={{ fontSize: 20 }}>{item.ru} = {item.en}</div>}
    </Card>
  );
}

function TypeTask({ item, onAnswer, prompt }: { item: Item; onAnswer: (v: Verdict) => void; prompt?: string }) {
  const [value, setValue] = useState("");
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const ref = useRef<HTMLInputElement>(null);
  const answered = useRef(false);
  useEffect(() => ref.current?.focus(), []);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (verdict) {
      if (!answered.current) onAnswer(verdict);
      answered.current = true;
      return;
    }
    const v = judge(value, item.ru);
    setVerdict(v);
    if (v === "wrong") useSrs.getState().logMistake({ unit: item.unit, kind: "recall", prompt: item.en, expected: item.ru, given: value });
    speak(item.ru);
  };

  return (
    <Card>
      <div className="muted">{prompt ?? "How do you say"}</div>
      <div style={{ fontSize: 28, fontWeight: 500 }}>{item.en}</div>
      <form onSubmit={submit} style={{ width: "100%" }} className="stack">
        <label className="muted" htmlFor="answer" style={{ fontSize: 14 }}>Your answer in Cyrillic (switch keyboard to Russian)</label>
        <input id="answer" ref={ref} className="field ru" lang="ru" autoComplete="off" autoCapitalize="off" spellCheck={false} value={value} onChange={(e) => setValue(e.target.value)} readOnly={!!verdict} />
        <AnimatePresence>
          {verdict && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="card"
              style={{ background: verdict === "wrong" ? "var(--md-sys-color-error-container)" : "var(--success)", color: verdict === "wrong" ? "var(--md-sys-color-on-error-container)" : "var(--on-success)" }}
              role="status"
            >
              {verdict === "right" ? "Правильно! " : verdict === "close" ? "Almost — watch the spelling: " : "Correct answer: "}
              <strong className="ru" style={{ fontSize: 22 }}>{item.ru}</strong>
            </motion.div>
          )}
        </AnimatePresence>
        <button className="btn btn-filled" type="submit">{verdict ? "Continue" : "Check"}</button>
      </form>
    </Card>
  );
}

/* ---------- Review: FSRS-scheduled retrieval, mixed directions ---------- */

function Review() {
  const { cards, custom, grade } = useSrs();
  const lookup = (id: string): Item | undefined => ITEM_BY_ID.get(id) ?? custom[id];
  const [queue, setQueue] = useState(() => shuffle(dueIds(cards).filter((id) => lookup(id))).slice(0, 60));
  const [total] = useState(queue.length);
  const [revealed, setRevealed] = useState(false);
  const [turn, setTurn] = useState(0);
  const lastRated = useRef<number | null>(null);

  if (queue.length === 0) return <Finished title="All caught up" text="No more reviews due. Come back later or learn new words." />;
  const id = queue[0];
  const item = lookup(id)!;
  const production = fromStored(cards[id]).reps % 2 === 1;

  const rate = (r: Grade) => {
    if (lastRated.current === turn) return;
    lastRated.current = turn;
    grade(id, r);
    setRevealed(false);
    setTurn(turn + 1);
    const next = r === Rating.Again ? [...queue.slice(1), id] : queue.slice(1);
    setQueue(next);
    if (next.length === 0) celebrate(XP.sessionDone, "Reviews done!");
    else answered(r !== Rating.Again);
  };

  return (
    <SessionFrame progress={(total - queue.length) / Math.max(total, 1)} label={`${queue.length} left · ${production ? "Produce" : "Recognize"}`}>
      {production ? (
        <TypeTask key={`${id}-${turn}`} item={item} prompt="Recall in Russian" onAnswer={(v) => rate(v === "right" ? Rating.Good : v === "close" ? Rating.Hard : Rating.Again)} />
      ) : (
        <Card key={`${id}-${turn}`}>
          <WordVisual item={item} size={120} />
          <div className="big-ru ru">{item.ru}</div>
          <SpeakButton text={item.ru} />
          {revealed ? (
            <>
              <motion.div initial={{ rotateX: 90 }} animate={{ rotateX: 0 }} style={{ fontSize: 22 }}>{item.en}</motion.div>
              <div className="row" style={{ justifyContent: "center" }}>
                <button className="btn btn-outlined" onClick={() => rate(Rating.Again)}>Again</button>
                <button className="btn btn-outlined" onClick={() => rate(Rating.Hard)}>Hard</button>
                <button className="btn btn-filled" onClick={() => rate(Rating.Good)} autoFocus>Good</button>
                <button className="btn btn-tonal" onClick={() => rate(Rating.Easy)}>Easy</button>
              </div>
            </>
          ) : (
            <>
              <p className="muted" style={{ margin: 0 }}>Say the meaning in your head first.</p>
              <button className="btn btn-filled" onClick={() => setRevealed(true)} autoFocus>Show answer</button>
            </>
          )}
        </Card>
      )}
    </SessionFrame>
  );
}

/* ---------- Shared frame ---------- */

function SessionFrame({ progress, label, children }: { progress: number; label: string; children: React.ReactNode }) {
  const { mode } = useParams();
  return (
    <div className="stack" style={{ maxWidth: 560, margin: "0 auto" }}>
      <h1 className="sr-only">{mode === "learn" ? "Learn new words" : "Review"}</h1>
      <ProgressBar value={progress} />
      <div className="muted" style={{ textAlign: "center", fontSize: 14 }}>{label}</div>
      <AnimatePresence mode="wait">{children}</AnimatePresence>
    </div>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return (
    <motion.section
      className="card card-high stack"
      style={{ justifyItems: "center", textAlign: "center", padding: 24, borderRadius: "var(--radius-xl)" }}
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ type: "spring", stiffness: 260, damping: 26 }}
    >
      {children}
    </motion.section>
  );
}

function Finished({ title, text }: { title: string; text: string }) {
  return (
    <motion.div className="stack" style={{ textAlign: "center", justifyItems: "center", paddingTop: 48 }} initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
      <Celebration />
      <h1>{title}</h1>
      <p className="muted">{text}</p>
      <Link to="/" className="btn btn-filled" style={{ textDecoration: "none" }}>Back to today</Link>
    </motion.div>
  );
}
