import { Fragment, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { normalizeAnswer, type Exercise, type ExerciseItem, type Unit } from "../data/content";
import { useSrs } from "../lib/srs";
import { Celebration, PageLink, ProgressBar, SpeakButton } from "./bits";
import { Icon } from "./Icon";
import { answered, finished, useReaction, XP } from "../lib/game";

const GAP = "___";
const parts = (answer: string) => answer.split(/\s*\/\s*/);

function isCorrect(item: ExerciseItem, given: string[]) {
  const g = given.map(normalizeAnswer);
  return item.answers.some((a) => {
    const p = parts(a).map(normalizeAnswer);
    // One gap with "a / b" in the key lists alternatives, not several gaps.
    if (g.length === 1) return p.includes(g[0]) || normalizeAnswer(a) === g[0];
    return p.length === g.length && p.every((x, i) => x === g[i]);
  });
}

const filled = (item: ExerciseItem) => {
  const first = parts(item.answers[0]).map((p) => p.replace(/^[–—-]\s*/, ""));
  let i = 0;
  return item.prompt.replace(/___(\s*\([^)]*\))?/g, () => first[i++] ?? first[0]);
};

export function ExerciseList({ unit }: { unit: Unit }) {
  const results = useSrs((s) => s.exercises);
  const [open, setOpen] = useState<Exercise | null>(null);
  if (open) return <Runner unit={unit} exercise={open} onDone={() => setOpen(null)} />;
  if (!unit.exercises.length) return <p className="muted">Exercises for this unit are not ready yet.</p>;
  return (
    <div className="stack">
      <p className="muted" style={{ margin: 0 }}>The book's own tasks, checked with its answer key. Retrieval practice: try before you look.</p>
      <ul className="list">
        {unit.exercises.map((ex) => {
          const r = results[`${unit.id}:${ex.n}`];
          return (
            <li key={ex.n}>
              <button className="grow" onClick={() => setOpen(ex)} style={{ all: "unset", cursor: "pointer", flex: 1 }}>
                <div style={{ fontWeight: 500 }}>Задание {ex.n}</div>
                <div className="muted" style={{ fontSize: 14 }}>{ex.instruction}</div>
              </button>
              {r && (
                <span className="tag" style={{ color: r.best === r.total ? "var(--success)" : undefined }}>
                  {r.best}/{r.total}
                </span>
              )}
              <PageLink page={ex.page} />
              <Icon name="chevronRight" size={20} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Runner({ unit, exercise, onDone }: { unit: Unit; exercise: Exercise; onDone: () => void }) {
  const save = useSrs((s) => s.saveExercise);
  const logMistake = useSrs((s) => s.logMistake);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [result, setResult] = useState<null | boolean>(null);
  const total = exercise.items.length;
  const item = exercise.items[i];

  function answer(ok: boolean, given: string) {
    setResult(ok);
    if (ok) setScore((s) => s + 1);
    else logMistake({ unit: unit.id, kind: "exercise", prompt: item.prompt, expected: exercise.type === "translate" ? item.answers[0] : filled(item), given });
    answered(ok);
  }

  function next() {
    if (i + 1 === total) {
      save(`${unit.id}:${exercise.n}`, score, total);
      if (score / total >= 0.8) finished(XP.exerciseDone, `Задание ${exercise.n} passed!`);
      else useReaction.getState().show({ mood: "think", text: `${score}/${total}`, sub: "Re-read the rule and try again", big: true });
    }
    setI(i + 1);
    setResult(null);
  }

  if (i >= total) {
    const great = score / total >= 0.8;
    return (
      <motion.div className="stack" style={{ textAlign: "center", justifyItems: "center", paddingTop: 24 }} initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
        {great && <Celebration />}
        <h2 style={{ margin: 0 }}>{score} / {total}</h2>
        <p className="muted">{great ? "Excellent. This grammar is sticking." : "Good effort. Re-read the topic and try again tomorrow: spacing helps it stick."}</p>
        <div className="row" style={{ justifyContent: "center" }}>
          <button className="btn btn-outlined" onClick={() => { setI(0); setScore(0); }}>Try again</button>
          <button className="btn btn-filled" onClick={onDone}>All exercises</button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="stack" style={{ maxWidth: 560 }}>
      <div>
        <div style={{ fontWeight: 500 }}>Задание {exercise.n}</div>
        <div className="muted" style={{ fontSize: 14 }}>{exercise.instruction}</div>
      </div>
      <ProgressBar value={(i + (result === null ? 0 : 1)) / total} />
      <AnimatePresence mode="wait">
        <motion.section
          key={i}
          className="card card-high stack"
          style={{ padding: 24, borderRadius: "var(--radius-xl)" }}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 }}
          transition={{ type: "spring", stiffness: 260, damping: 26 }}
        >
          {exercise.type === "choice" && <Choice item={item} result={result} onAnswer={answer} />}
          {exercise.type === "fill" && <Fill item={item} result={result} onAnswer={answer} />}
          {exercise.type === "translate" && <Translate item={item} result={result} onAnswer={answer} />}
          {result !== null && (
            <div className="stack" style={{ gap: 8 }}>
              <div className="row" style={{ color: result ? "var(--success)" : "var(--md-sys-color-error)", fontWeight: 500 }}>
                <Icon name={result ? "check" : "close"} size={20} /> {result ? "Correct" : "Not quite"}
              </div>
              <div className="row" style={{ flexWrap: "nowrap" }}>
                <div className="ru grow" style={{ fontSize: 18 }}>{exercise.type === "translate" ? item.answers[0] : filled(item)}</div>
                <SpeakButton text={exercise.type === "translate" ? item.answers[0] : filled(item)} />
              </div>
              {item.en && exercise.type !== "translate" && <div className="muted" style={{ fontSize: 14 }}>{item.en}</div>}
              <button className="btn btn-filled" autoFocus onClick={next} style={{ justifySelf: "end" }}>
                Continue <Icon name="chevronRight" size={18} />
              </button>
            </div>
          )}
        </motion.section>
      </AnimatePresence>
    </div>
  );
}

type TaskProps = { item: ExerciseItem; result: null | boolean; onAnswer: (ok: boolean, given: string) => void };

function Prompt({ text, inputs }: { text: string; inputs?: React.ReactNode[] }) {
  const chunks = text.split(GAP);
  return (
    <p className="ru" style={{ fontSize: 20, lineHeight: 2, margin: 0 }}>
      {chunks.map((c, k) => (
        <Fragment key={k}>
          {c}
          {k < chunks.length - 1 && (inputs?.[k] ?? <span style={{ borderBottom: "2px solid var(--md-sys-color-primary)", padding: "0 18px" }} />)}
        </Fragment>
      ))}
    </p>
  );
}

function Choice({ item, result, onAnswer }: TaskProps) {
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <>
      <Prompt text={item.prompt} />
      <div className="row">
        {item.options?.map((o) => {
          const right = item.answers.some((a) => parts(a).map(normalizeAnswer).includes(normalizeAnswer(o)));
          const style = result === null ? undefined : right ? { background: "var(--success)", color: "var(--on-success)" } : picked === o ? { background: "var(--md-sys-color-error)", color: "var(--md-sys-color-on-error)" } : undefined;
          return (
            <button key={o} className="btn btn-outlined ru" style={style} disabled={result !== null} onClick={() => { setPicked(o); onAnswer(right, o); }}>
              {o}
            </button>
          );
        })}
      </div>
    </>
  );
}

function Fill({ item, result, onAnswer }: TaskProps) {
  const gaps = Math.max(1, item.prompt.split(GAP).length - 1);
  const [values, setValues] = useState<string[]>(Array(gaps).fill(""));
  const done = useRef(false);
  function check() {
    if (done.current || values.some((v) => !v.trim())) return;
    done.current = true;
    onAnswer(isCorrect(item, values), values.join(" / "));
  }
  const inputs = values.map((v, k) => (
    <input
      key={k}
      className="ru"
      lang="ru"
      autoFocus={k === 0}
      aria-label={values.length > 1 ? `Gap ${k + 1}` : "Answer"}
      autoComplete="off"
      autoCapitalize="off"
      spellCheck={false}
      value={v}
      disabled={result !== null}
      onChange={(e) => setValues(values.map((x, j) => (j === k ? e.target.value : x)))}
      onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), check())}
      style={{ width: `${Math.max(5, v.length + 2)}ch`, font: "inherit", fontSize: "max(1em, 16px)", background: "transparent", color: "inherit", border: 0, borderBottom: "2px solid var(--md-sys-color-primary)", textAlign: "center", outline: "none" }}
    />
  ));
  return (
    <>
      <Prompt text={item.prompt.includes(GAP) ? item.prompt : `${item.prompt} ${GAP}`} inputs={inputs} />
      {result === null && <button className="btn btn-filled" style={{ justifySelf: "end" }} onClick={check}>Check</button>}
    </>
  );
}

function Translate({ item, result, onAnswer }: TaskProps) {
  const [value, setValue] = useState("");
  const [revealed, setRevealed] = useState(false);
  function check() {
    if (!value.trim()) return;
    if (isCorrect(item, [value])) onAnswer(true, value);
    else setRevealed(true);
  }
  return (
    <>
      <p style={{ fontSize: 18, margin: 0 }}>{item.prompt}</p>
      <textarea className="field ru" lang="ru" rows={2} autoFocus value={value} disabled={result !== null || revealed} onChange={(e) => setValue(e.target.value)} onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && (e.preventDefault(), check())} style={{ paddingTop: 12, resize: "vertical" }} />
      {result === null && !revealed && <button className="btn btn-filled" style={{ justifySelf: "end" }} onClick={check}>Check</button>}
      {revealed && result === null && (
        // Free translation can be right in more than one way, so a mismatch is judged by the learner.
        <div className="stack" style={{ gap: 8 }}>
          <div className="muted" style={{ fontSize: 14 }}>The book's answer:</div>
          <div className="ru" style={{ fontSize: 18 }}>{item.answers.join("  ·  ")}</div>
          <div className="row" style={{ justifyContent: "flex-end" }}>
            <button className="btn btn-outlined" onClick={() => onAnswer(false, value)}>I missed it</button>
            <button className="btn btn-tonal" onClick={() => onAnswer(true, value)}>Mine means the same</button>
          </div>
        </div>
      )}
    </>
  );
}
