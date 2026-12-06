import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ALPHABET, GROUP_LABEL, type Letter } from "../data/alphabet";
import { speak } from "../lib/speech";
import { SpeakButton } from "../components/bits";

const GROUPS: Letter["group"][] = ["same", "false-friend", "new", "sign"];

export default function Alphabet() {
  const [selected, setSelected] = useState<Letter>(ALPHABET[0]);
  const [quiz, setQuiz] = useState(false);

  return (
    <div className="stack">
      <div className="spread">
        <h1 style={{ fontSize: 28 }}>Алфавит</h1>
        <button className="btn btn-tonal" onClick={() => setQuiz(!quiz)}>{quiz ? "Back to letters" : "Quick quiz"}</button>
      </div>
      {quiz ? (
        <LetterQuiz />
      ) : (
        <>
          <AnimatePresence mode="wait">
            <motion.section
              key={selected.upper}
              className="card card-high"
              style={{ display: "flex", gap: 24, alignItems: "center", flexWrap: "wrap" }}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              aria-live="polite"
            >
              <div className="ru" style={{ fontSize: 88, lineHeight: 1, fontWeight: 500 }}>{selected.upper}{selected.lower}</div>
              <div className="stack" style={{ gap: 4, flex: 1, minWidth: 200 }}>
                <div className="muted" style={{ fontSize: 12 }}>{GROUP_LABEL[selected.group]}</div>
                <div style={{ fontSize: 18 }}>Sounds like {selected.sound}</div>
                <div className="row">
                  <span className="ru" style={{ fontSize: 24 }}>{selected.example}</span>
                  <span className="muted">— {selected.exampleEn}</span>
                  <SpeakButton text={selected.example} />
                </div>
              </div>
            </motion.section>
          </AnimatePresence>
          {GROUPS.map((g) => (
            <section key={g} className="stack" style={{ gap: 8 }}>
              <h2 className="section-title">{GROUP_LABEL[g]}</h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(64px, 1fr))", gap: 8 }}>
                {ALPHABET.filter((l) => l.group === g).map((l) => (
                  <motion.button
                    key={l.upper}
                    whileTap={{ scale: 0.9 }}
                    className="btn ru"
                    aria-pressed={selected.upper === l.upper}
                    style={{
                      minHeight: 64,
                      fontSize: 26,
                      padding: 0,
                      borderRadius: 16,
                      background: selected.upper === l.upper ? "var(--md-sys-color-primary-container)" : "var(--md-sys-color-surface-container-high)",
                      color: selected.upper === l.upper ? "var(--md-sys-color-on-primary-container)" : undefined,
                    }}
                    onClick={() => {
                      setSelected(l);
                      speak(l.example);
                    }}
                  >
                    {l.upper}{l.lower}
                  </motion.button>
                ))}
              </div>
            </section>
          ))}
        </>
      )}
    </div>
  );
}

function LetterQuiz() {
  const pickRound = () => {
    const pool = [...ALPHABET].sort(() => Math.random() - 0.5).slice(0, 4);
    return { answer: pool[0], options: [...pool].sort(() => Math.random() - 0.5) };
  };
  const [round, setRound] = useState(pickRound);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState({ right: 0, total: 0 });

  const choose = (l: Letter) => {
    if (picked) return;
    setPicked(l.upper);
    const ok = l.upper === round.answer.upper;
    setScore((s) => ({ right: s.right + (ok ? 1 : 0), total: s.total + 1 }));
    speak(round.answer.example);
    setTimeout(() => {
      setPicked(null);
      setRound(pickRound());
    }, ok ? 800 : 1800);
  };

  return (
    <section className="card card-high stack" style={{ justifyItems: "center", textAlign: "center" }}>
      <div className="muted">Which letter makes this sound? · {score.right}/{score.total}</div>
      <div style={{ fontSize: 20 }}>{round.answer.sound}</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, width: "100%" }}>
        {round.options.map((l) => {
          const state = picked && (l.upper === round.answer.upper ? "right" : l.upper === picked ? "wrong" : null);
          return (
            <motion.button
              key={l.upper}
              className="btn ru"
              style={{
                minHeight: 72,
                fontSize: 32,
                borderRadius: 16,
                background: state === "right" ? "var(--success)" : state === "wrong" ? "var(--md-sys-color-error-container)" : "var(--md-sys-color-surface-container)",
                color: state === "right" ? "var(--on-success)" : undefined,
              }}
              animate={state === "wrong" ? { x: [0, -6, 6, 0] } : state === "right" ? { scale: [1, 1.1, 1] } : {}}
              onClick={() => choose(l)}
            >
              {l.upper}
            </motion.button>
          );
        })}
      </div>
      {picked && <div className="ru" style={{ fontSize: 20 }}>{round.answer.upper} — {round.answer.example} ({round.answer.exampleEn})</div>}
    </section>
  );
}
