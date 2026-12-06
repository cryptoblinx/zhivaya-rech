import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { stripStress, UNITS } from "../data/content";
import { speak, stopSpeaking } from "../lib/speech";
import { Icon } from "../components/Icon";
import { useSrs } from "../lib/srs";
import { useReaction, XP } from "../lib/game";
import { bestMatch, canRecognize, deleteTake, ISSUES, listen, profile, saveTake, useTakes, wordsOf, type Take } from "../lib/voice";

type Practice = { id: string; ru: string; en: string; page?: number; unit: string };
const TROUBLE = "trouble";

const POS_KEY = "zr-speak-pos";
type Saved = { mode: string; at: Record<string, number>; rate: number; hideText: boolean };
const loadPos = (): Saved => {
  try {
    return { mode: UNITS[0].id, at: {}, rate: 0.8, hideText: false, ...JSON.parse(localStorage.getItem(POS_KEY) ?? "{}") };
  } catch {
    return { mode: UNITS[0].id, at: {}, rate: 0.8, hideText: false };
  }
};

const bare = (s: string) => stripStress(s).toLowerCase().replace(/ё/g, "е");
const GLOSS = new Map(UNITS.flatMap((u) => u.words.map((w) => [bare(w.ru), w] as const)));

export default function Shadow() {
  const takes = useTakes();
  const prof = useMemo(() => profile(takes ?? []), [takes]);
  const [saved] = useState(loadPos);
  const [mode, setMode] = useState(saved.mode);
  const [at, setAt] = useState(saved.at);
  const items: Practice[] = useMemo(() => {
    if (mode === TROUBLE)
      return prof.trouble.map((w) => {
        const v = GLOSS.get(w);
        return { id: `word:${w}`, ru: v?.ru ?? w, en: v?.en ?? "", page: v?.page, unit: TROUBLE };
      });
    const unit = UNITS.find((u) => u.id === mode) ?? UNITS[0];
    return unit.phrases.filter((p) => p.ru.split(" ").length >= 2).map((p) => ({ id: p.id, ru: p.ru, en: p.en, page: p.page, unit: unit.id }));
  }, [mode, prof.trouble]);
  const i = Math.max(0, Math.min(at[mode] ?? 0, items.length - 1));
  const [rate, setRate] = useState(saved.rate);
  const [hideText, setHideText] = useState(saved.hideText);
  const item = items[i];

  useEffect(() => {
    localStorage.setItem(POS_KEY, JSON.stringify({ mode, at, rate, hideText }));
  }, [mode, at, rate, hideText]);
  const history = (takes ?? []).filter((t) => t.key === item?.id).reverse();

  const rec = useTakeRecorder(item);

  useEffect(() => {
    if (item) speak(item.ru, rate);
    return () => stopSpeaking();
  }, [item?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const go = (n: number) => { setAt((a) => ({ ...a, [mode]: n })); rec.clear(); };

  return (
    <div className="stack" style={{ maxWidth: 640 }}>
      <div className="spread">
        <h1 style={{ fontSize: 28 }}>Speak</h1>
        <label className="unit-picker">
          <span className="sr-only">What to practise</span>
          <select value={mode} onChange={(e) => { setMode(e.target.value); rec.clear(); }}>
            {prof.trouble.length > 0 && <option value={TROUBLE}>Trouble words · {prof.trouble.length}</option>}
            {UNITS.map((u) => <option key={u.id} value={u.id}>{u.title}</option>)}
          </select>
        </label>
      </div>
      <p className="muted" style={{ margin: 0 }}>Listen, repeat right away, then record. Every take stays on this phone.</p>

      {!item ? (
        <p className="muted">{mode === TROUBLE ? "No trouble words right now. Nice." : "No phrases in this unit yet."}</p>
      ) : (
        <>
          <motion.section key={item.id} className="card card-high stack" style={{ textAlign: "center", padding: 24, borderRadius: "var(--radius-xl)" }} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <div className="muted" style={{ fontSize: 14 }}>{i + 1} / {items.length}{item.page ? ` · p. ${item.page}` : ""}</div>
            <div className="ru" style={{ fontSize: 30, fontWeight: 500, filter: hideText ? "blur(10px)" : undefined, transition: "filter .2s" }}>{item.ru}</div>
            {item.en && <div className="muted">{item.en}</div>}
            <div className="row" style={{ justifyContent: "center" }}>
              <button className="btn btn-filled" onClick={() => speak(item.ru, rate)}><Icon name="play" size={18} /> Listen</button>
              {rec.state === "recording" ? (
                <motion.button className="btn" style={{ background: "var(--md-sys-color-error)", color: "var(--md-sys-color-on-error)" }} animate={{ scale: [1, 1.06, 1] }} transition={{ repeat: Infinity, duration: 1 }} onClick={rec.stop}>
                  <Icon name="stop" size={18} /> Stop
                </motion.button>
              ) : (
                <button className="btn btn-tonal" disabled={rec.state === "checking"} onClick={rec.start}>
                  <Icon name="mic" size={18} /> {rec.state === "checking" ? "Checking…" : "Record me"}
                </button>
              )}
            </div>
            <div className="row" style={{ justifyContent: "center" }}>
              {[0.6, 0.8, 1].map((r) => (
                <button key={r} className="chip" aria-pressed={rate === r} onClick={() => setRate(r)}>{r}×</button>
              ))}
              <button className="chip" aria-pressed={hideText} onClick={() => setHideText(!hideText)}>Hide text</button>
            </div>
            {rec.error && <p role="alert" style={{ color: "var(--md-sys-color-error)", margin: 0 }}>{rec.error}</p>}
            {rec.last && <TakeResult take={rec.last} onModel={() => speak(item.ru, rate)} />}
          </motion.section>

          <div className="spread">
            <button className="btn btn-text" disabled={i === 0} onClick={() => go(i - 1)}><Icon name="chevronLeft" size={18} /> Previous</button>
            <button className="btn btn-filled" disabled={i >= items.length - 1} onClick={() => go(i + 1)}>Next <Icon name="chevronRight" size={18} /></button>
          </div>

          {history.length > 0 && (
            <section className="stack" style={{ gap: 8 }}>
              <h2 className="section-title">Your takes of this phrase</h2>
              <ul className="list">
                {history.slice(0, 8).map((t) => (
                  <li key={t.id}>
                    <PlayBlob blob={t.audio} label={`Play take from ${new Date(t.at).toLocaleString()}`} />
                    <div className="grow">
                      <div style={{ fontWeight: 500 }}>{t.score === null ? "Not checked" : `${t.score}% understood`}</div>
                      <div className="muted" style={{ fontSize: 13 }}>{new Date(t.at).toLocaleString()}</div>
                    </div>
                    <button className="icon-btn" aria-label="Delete this take" onClick={() => deleteTake(t.id)}><Icon name="close" size={18} /></button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}

      {!canRecognize && (
        <p className="muted" style={{ fontSize: 13 }}>
          This browser can't transcribe speech, so takes are saved without a check. On iPhone, turn on Settings → Siri → «Siri & Dictation» and use Safari or the installed app.
        </p>
      )}
    </div>
  );
}

function TakeResult({ take, onModel }: { take: Take; onModel: () => void }) {
  return (
    <div className="stack" style={{ gap: 10, textAlign: "left", borderTop: "1px solid var(--md-sys-color-outline-variant)", paddingTop: 12 }}>
      <div className="spread">
        <div style={{ fontWeight: 700, fontSize: 18 }}>
          {take.score === null ? "Saved" : `${take.score}% understood`}
        </div>
        <div className="row" style={{ gap: 4 }}>
          <button className="btn btn-text" onClick={onModel}><Icon name="play" size={18} /> Model</button>
          <PlayBlob blob={take.audio} label="Play my take" text="Me" />
        </div>
      </div>
      {take.score !== null && (
        <>
          <div className="row ru" style={{ gap: 6, fontSize: 18 }}>
            {take.words.map((w, k) => (
              <span
                key={k}
                className="tag"
                title={w.ok ? "Understood" : w.heard ? `Heard «${w.heard}»` : "Not heard"}
                style={{ fontSize: 16, padding: "4px 10px", background: w.ok ? "color-mix(in srgb, var(--success) 22%, transparent)" : "color-mix(in srgb, var(--md-sys-color-error) 22%, transparent)" }}
              >
                {w.word}{!w.ok && <span className="muted" style={{ fontSize: 12, marginLeft: 6 }}>{w.heard ? `→ ${w.heard}` : "—"}</span>}
              </span>
            ))}
          </div>
          {take.heard && <div className="muted" style={{ fontSize: 13 }}>Heard: «{take.heard}»</div>}
          {take.issues.slice(0, 2).map((k) => (
            <div key={k} className="note">
              <Icon name="info" size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <span><strong>{ISSUES[k].label}.</strong> {ISSUES[k].tip}</span>
            </div>
          ))}
        </>
      )}
    </div>
  );
}

export function PlayBlob({ blob, label, text }: { blob?: Blob; label: string; text?: string }) {
  if (!blob) return text ? null : <span className="icon-btn" aria-hidden="true" />;
  const play = () => {
    stopSpeaking();
    const url = URL.createObjectURL(blob);
    const a = new Audio(url);
    a.onended = a.onerror = () => URL.revokeObjectURL(url);
    a.play().catch(() => URL.revokeObjectURL(url));
  };
  return text ? (
    <button className="btn btn-outlined" aria-label={label} onClick={play}><Icon name="play" size={18} /> {text}</button>
  ) : (
    <button className="icon-btn" aria-label={label} onClick={play} style={{ color: "var(--md-sys-color-primary)" }}><Icon name="play" size={20} /></button>
  );
}

function useTakeRecorder(item: Practice | undefined) {
  const [state, setState] = useState<"idle" | "recording" | "checking">("idle");
  const [last, setLast] = useState<Take | null>(null);
  const [error, setError] = useState<string | null>(null);
  const session = useRef<{ recorder: MediaRecorder; stream: MediaStream; listener: ReturnType<typeof listen>; item: Practice; finish: () => void } | null>(null);
  const logTake = useSrs((s) => s.logTake);
  const addXp = useSrs((s) => s.addXp);

  const start = async () => {
    if (!item || session.current) return;
    setError(null);
    setLast(null);
    stopSpeaking();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks: Blob[] = [];
      const recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      const listener = listen();
      const current = { recorder, stream, listener, item, finish: () => {} };
      let finished = false;
      // Safari can end the recorder on its own (speech recognition shares the mic), so this runs once from either path.
      current.finish = async () => {
        if (finished) return;
        finished = true;
        session.current = null;
        stream.getTracks().forEach((t) => t.stop());
        setState("checking");
        try {
          const alternatives = await listener.stop();
          const match = canRecognize ? bestMatch(current.item.ru, alternatives) : null;
          const take: Take = {
            id: crypto.randomUUID(),
            key: current.item.id,
            text: current.item.ru,
            unit: current.item.unit,
            at: new Date().toISOString(),
            audio: new Blob(chunks, { type: recorder.mimeType || chunks[0]?.type || "audio/mp4" }),
            heard: match?.heard ?? null,
            score: canRecognize ? (match?.score ?? 0) : null,
            words: match?.words ?? wordsOf(current.item.ru).map((word) => ({ word, ok: false })),
            issues: match ? match.issues : canRecognize ? ["missing"] : [],
          };
          await Promise.race([saveTake(take), new Promise((_, no) => setTimeout(() => no(new Error("timeout")), 4000))])
            .catch(() => setError("Couldn't save the recording on this device."));
          logTake(take.score);
          addXp(XP.recording);
          if (take.score !== null && take.score >= 80) useReaction.getState().show({ mood: "win", text: take.score === 100 ? "Идеально!" : "Хорошо!", sub: `${take.score}% understood` });
          setLast(take);
        } catch {
          setError("Something went wrong checking that take. Try again.");
        } finally {
          setState("idle");
        }
      };
      recorder.onstop = () => current.finish();
      recorder.start(250);
      session.current = current;
      setState("recording");
    } catch {
      setError("Microphone not available. Allow mic access to record yourself.");
      setState("idle");
    }
  };

  const stop = () => {
    const s = session.current;
    if (!s) return setState("idle");
    setState("checking");
    if (s.recorder.state !== "inactive") {
      try {
        s.recorder.requestData();
        s.recorder.stop();
      } catch {
        /* already stopped */
      }
      // If Safari never fires onstop, finish anyway with what was captured.
      setTimeout(s.finish, 1200);
    } else s.finish();
  };

  useEffect(() => () => {
    const s = session.current;
    if (!s) return;
    if (s.recorder.state !== "inactive") s.recorder.stop();
    s.stream.getTracks().forEach((t) => t.stop());
  }, []);

  return { state, last, error, start, stop, clear: () => setLast(null) };
}
