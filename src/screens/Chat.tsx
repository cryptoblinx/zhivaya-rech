import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { UNITS } from "../data/content";
import { speak, speakMixed, stopSpeaking, unlockSpeech } from "../lib/speech";
import { useSrs } from "../lib/srs";
import { canRecognize, dictate, useTakes, type Dictation } from "../lib/voice";
import { describe, isEmpty, weakSpots, type WeakSpots } from "../lib/learner";
import { Icon } from "../components/Icon";

type Msg = { role: "user" | "assistant"; content: string; spoken?: boolean };

const LANGS = [
  { code: "ru-RU", label: "RU", name: "Russian" },
  { code: "en-US", label: "EN", name: "English" },
  { code: "es-ES", label: "ES", name: "Spanish" },
];
const MIC_ERRORS: Record<string, string> = {
  "not-allowed": "Microphone or speech recognition is blocked. On iPhone: Settings → Safari (or this app) → Microphone, and Settings → Privacy → Speech Recognition.",
  "service-not-allowed": "Speech recognition is turned off. On iPhone: Settings → Privacy & Security → Speech Recognition.",
  network: "Speech recognition needs a connection.",
  "audio-capture": "No microphone found.",
};

const storageKey = (unit: string) => `zr-chat-${unit}`;
const load = (unit: string): Msg[] => {
  try {
    return JSON.parse(localStorage.getItem(storageKey(unit)) ?? "[]");
  } catch {
    return [];
  }
};

const CYRILLIC = /[А-Яа-яЁё][А-Яа-яЁё\u0301\s,.!?—–-]*/g;
const russianOf = (text: string) => (text.match(CYRILLIC) ?? []).map((s) => s.trim()).filter((s) => s.length > 1).join(". ");

function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*|\*[^*\n]+\*)/).map((part, i) =>
        part.startsWith("**") && part.endsWith("**") ? <strong key={i}>{part.slice(2, -2)}</strong>
        : part.length > 2 && part.startsWith("*") && part.endsWith("*") ? <em key={i}>{part.slice(1, -1).trim()}</em>
        : <Fragment key={i}>{part}</Fragment>,
      )}
    </>
  );
}

export default function Chat() {
  const { unitId } = useParams();
  const navigate = useNavigate();
  const unit = UNITS.find((u) => u.id === unitId) ?? UNITS[0];
  const [readAloud, setReadAloud] = useState(() => localStorage.getItem("zr-read-aloud") === "1");
  const toggleRead = () => {
    const on = !readAloud;
    setReadAloud(on);
    localStorage.setItem("zr-read-aloud", on ? "1" : "0");
    if (on) unlockSpeech();
    else stopSpeaking();
  };
  return (
    <div className="stack chat-page">
      <div className="spread">
        <h1 style={{ fontSize: 28 }}>Tutor</h1>
        <div className="row" style={{ gap: 8, flexWrap: "nowrap" }}>
          <button className={`icon-btn read-toggle${readAloud ? " on" : ""}`} aria-pressed={readAloud} aria-label="Read every reply aloud" title="Read every reply aloud" onClick={toggleRead}>
            <Icon name={readAloud ? "volume" : "volumeOff"} size={20} />
          </button>
          <label className="unit-picker">
            <span className="sr-only">Unit</span>
            <select value={unit.id} onChange={(e) => navigate(`/chat/${e.target.value}`, { replace: true })}>
              {UNITS.map((u) => <option key={u.id} value={u.id}>{u.title}</option>)}
            </select>
          </label>
        </div>
      </div>
      <Conversation key={unit.id} unit={unit} readAloud={readAloud} />
    </div>
  );
}

function Conversation({ unit, readAloud }: { unit: (typeof UNITS)[number]; readAloud: boolean }) {
  const [msgs, setMsgs] = useState<Msg[]>(() => load(unit.id));
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [lang, setLang] = useState(() => localStorage.getItem("zr-dictate-lang") ?? LANGS[0].code);
  const [listening, setListening] = useState(false);
  const dictRef = useRef<Dictation | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const topics = unit.topics.filter((t) => t.code !== "intro");
  const cards = useSrs((s) => s.cards);
  const custom = useSrs((s) => s.custom);
  const mistakes = useSrs((s) => s.mistakes);
  const takes = useTakes();
  const weak = useMemo(() => weakSpots(unit, { cards, custom, mistakes }, takes ?? []), [unit, cards, custom, mistakes, takes]);
  const hasWeak = !isEmpty(weak);

  useEffect(() => {
    if (!busy) localStorage.setItem(storageKey(unit.id), JSON.stringify(msgs.slice(-60)));
  }, [msgs, busy, unit.id]);
  const lastLen = msgs.at(-1)?.content.length ?? 0;
  const followRef = useRef(true);
  useEffect(() => {
    const onScroll = () => {
      const el = document.scrollingElement ?? document.documentElement;
      followRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 160;
    };
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);
  const mountedRef = useRef(false);
  const toBottom = (behavior: ScrollBehavior) => scrollTo({ top: document.documentElement.scrollHeight, behavior });
  useEffect(() => {
    followRef.current = true;
    toBottom(mountedRef.current ? "smooth" : "instant");
    mountedRef.current = true;
  }, [msgs.length]);
  useEffect(() => {
    if (busy && followRef.current) toBottom("instant");
  }, [lastLen, busy]);
  useEffect(() => {
    const root = document.documentElement;
    return () => root.classList.remove("chat-typing");
  }, []);
  useEffect(() => () => { abortRef.current?.abort(); dictRef.current?.abort(); stopSpeaking(); }, []);

  async function listen() {
    if (dictRef.current) return dictRef.current.stop();
    stopSpeaking();
    unlockSpeech();
    setError("");
    const before = draft.trim();
    const join = (t: string) => [before, t].filter(Boolean).join(" ");
    const d = dictate(lang, (t) => setDraft(join(t)));
    if (!d) return;
    dictRef.current = d;
    setListening(true);
    const { text, error } = await d.result;
    if (dictRef.current !== d) return;
    dictRef.current = null;
    setListening(false);
    if (error) setError(MIC_ERRORS[error] ?? `Speech recognition stopped (${error}).`);
    else if (text) send(join(text), true);
    else setError("I didn't catch that. Tap the mic and speak a bit louder.");
  }

  function cycleLang() {
    const next = LANGS[(LANGS.findIndex((l) => l.code === lang) + 1) % LANGS.length].code;
    setLang(next);
    localStorage.setItem("zr-dictate-lang", next);
  }

  async function send(text: string, spoken = false) {
    const content = text.trim();
    if (!content || busy) return;
    const history: Msg[] = [...msgs, { role: "user", content, ...(spoken && { spoken }) }];
    setMsgs([...history, { role: "assistant", content: "" }]);
    setDraft("");
    setError("");
    setBusy(true);
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    try {
      const res = await fetch("api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ unit: unit.id, messages: history, profile: hasWeak ? describe(weak) : undefined, spoken }),
        signal: ctrl.signal,
      });
      if (res.status === 401) throw new Error("Your login expired. Reload the app and enter the password again.");
      if (!res.ok || !res.body) throw new Error((await res.text()).slice(0, 300) || `The tutor could not answer (${res.status}).`);
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let reply = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        reply += dec.decode(value, { stream: true });
        setMsgs([...history, { role: "assistant", content: reply }]);
      }
      if (!reply.trim()) throw new Error("The tutor sent an empty answer. Try again.");
      if (spoken || readAloud) speakMixed(reply);
    } catch (e) {
      if (ctrl.signal.aborted) return;
      setMsgs(history);
      setError(navigator.onLine ? (e as Error).message : "You are offline. The tutor needs a connection.");
    } finally {
      setBusy(false);
    }
  }

  const starters = [
    ...(hasWeak ? ["Practise my weak spots with me, one question at a time."] : []),
    "Quiz me on this unit, one question at a time.",
    "Let's have a very short conversation in Russian.",
    ...topics.slice(0, 2).map((t) => `Explain «${t.title}» simply with examples.`),
  ];

  return (
    <section className="stack chat" aria-label={`Chat about ${unit.title}`}>
      {msgs.length === 0 ? (
        <div className="stack" style={{ gap: 8 }}>
          <p className="muted" style={{ margin: 0 }}>
            Ask questions, get quizzed or practise a short conversation. The tutor only uses what the book has taught up to this unit.
          </p>
          {hasWeak && <WeakPanel weak={weak} />}
          <div className="section-title">Try one</div>
          {starters.map((s) => (
            <button key={s} className="chat-starter" onClick={() => send(s)}>{s}</button>
          ))}
        </div>
      ) : (
        <div className="chat-log" aria-live="polite">
          {!busy && (
            <button className="btn btn-text chat-new" onClick={() => { setMsgs([]); setError(""); stopSpeaking(); }}>
              <Icon name="plus" size={18} /> New chat
            </button>
          )}
          {msgs.map((m, i) => (
            <div key={i} className={`bubble bubble-${m.role}`}>
              {m.content ? <Rich text={m.content} /> : <span className="typing" aria-label="Tutor is typing"><i /><i /><i /></span>}
              {m.role === "assistant" && m.content && !(busy && i === msgs.length - 1) && russianOf(m.content) && (
                <button className="icon-btn bubble-speak" aria-label="Listen to the Russian" onClick={() => speak(russianOf(m.content))}>
                  <Icon name="volume" size={18} />
                </button>
              )}
            </div>
          ))}
          <div ref={endRef} />
        </div>
      )}
      {error && <p role="alert" style={{ margin: 0, color: "var(--md-sys-color-error)" }}>{error}</p>}
      <form
        className="chat-input"
        onSubmit={(e) => { e.preventDefault(); send(draft); }}
      >
        {canRecognize && (
          <button type="button" className="lang-btn" onClick={cycleLang} disabled={listening} aria-label={`Speaking ${LANGS.find((l) => l.code === lang)?.name}. Tap to change`}>
            {LANGS.find((l) => l.code === lang)?.label}
          </button>
        )}
        <textarea
          value={draft}
          readOnly={listening}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(draft); } }}
          onFocus={() => document.documentElement.classList.add("chat-typing")}
          onBlur={() => document.documentElement.classList.remove("chat-typing")}
          placeholder={listening ? "Listening…" : canRecognize ? "Type, or tap the mic and speak" : "Write in Russian, English or Spanish…"}
          aria-label="Message"
          rows={1}
          lang="ru"
          maxLength={2000}
        />
        {listening ? (
          <button className="icon-btn mic-btn listening" type="button" onClick={listen} aria-label="Stop and send">
            <Icon name="stop" size={20} />
          </button>
        ) : canRecognize && !draft.trim() ? (
          <button className="icon-btn mic-btn" type="button" onClick={listen} disabled={busy} aria-label="Speak">
            <Icon name="mic" size={22} />
          </button>
        ) : (
          <button className="icon-btn btn-filled" type="submit" disabled={busy || !draft.trim()} aria-label="Send">
            <Icon name="send" size={20} />
          </button>
        )}
      </form>
    </section>
  );
}

function WeakPanel({ weak }: { weak: WeakSpots }) {
  const count = weak.mistakes.length + weak.words.length + weak.saidWrong.length + weak.sounds.length;
  return (
    <details className="weak-panel">
      <summary>The tutor knows {count} of your weak spots</summary>
      <div className="stack" style={{ gap: 10, paddingTop: 8 }}>
        {weak.mistakes.length > 0 && (
          <div>
            <div className="muted">Recent wrong answers</div>
            <ul>{weak.mistakes.map((m) => <li key={m.prompt}><span className="ru">{m.expected}</span> <span className="muted">(you wrote <span className="ru">{m.given}</span>)</span></li>)}</ul>
          </div>
        )}
        {weak.words.length > 0 && (
          <div>
            <div className="muted">Words you keep forgetting</div>
            <ul>{weak.words.map((w) => <li key={w.ru}><span className="ru">{w.ru}</span> <span className="muted">· {w.en}</span></li>)}</ul>
          </div>
        )}
        {weak.saidWrong.length > 0 && (
          <div>
            <div className="muted">Hard to pronounce</div>
            <p className="ru" style={{ margin: 0 }}>{weak.saidWrong.join(", ")}</p>
          </div>
        )}
        {weak.sounds.length > 0 && (
          <div>
            <div className="muted">Sounds to work on</div>
            <p style={{ margin: 0 }}>{weak.sounds.join(" · ")}</p>
          </div>
        )}
        <p className="muted" style={{ margin: 0, fontSize: 13 }}>Only this list is sent with your messages. Recordings stay on this phone.</p>
      </div>
    </details>
  );
}
