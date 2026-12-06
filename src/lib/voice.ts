import { useEffect, useState } from "react";

/* ---------- Recordings, kept only on this device (IndexedDB) ---------- */

export type WordResult = { word: string; ok: boolean; heard?: string };
export type Take = {
  id: string;
  key: string;
  text: string;
  unit: string;
  at: string;
  /** Missing for takes restored from the backup: only results are backed up, never recordings. */
  audio?: Blob;
  heard: string | null;
  score: number | null;
  words: WordResult[];
  issues: Issue[];
};

const DB = "zr-voice";
const STORE = "takes";
let dbPromise: Promise<IDBDatabase> | null = null;

function db() {
  dbPromise ??= new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: "id" }).createIndex("key", "key");
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

async function tx<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const store = (await db()).transaction(STORE, mode).objectStore(STORE);
  return new Promise((resolve, reject) => {
    const req = run(store);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

const listeners = new Set<() => void>();
const changed = () => listeners.forEach((l) => l());
export const onTakesChanged = (l: () => void) => void listeners.add(l);

export async function saveTake(t: Take) {
  // Ask the browser not to evict recordings when the device is low on space.
  navigator.storage?.persist?.();
  await tx("readwrite", (s) => s.put(t));
  changed();
}

export async function deleteTake(id: string) {
  await tx("readwrite", (s) => s.delete(id));
  const gone = new Set<string>(JSON.parse(localStorage.getItem(DELETED_KEY) ?? "[]"));
  localStorage.setItem(DELETED_KEY, JSON.stringify([...gone.add(id)]));
  changed();
}

export const DELETED_KEY = "zr-takes-deleted";

export async function putTakes(takes: Take[]) {
  if (!takes.length) return;
  const store = (await db()).transaction(STORE, "readwrite").objectStore(STORE);
  await Promise.all(takes.map((t) => new Promise((res, rej) => { const r = store.put(t); r.onsuccess = res; r.onerror = () => rej(r.error); })));
  changed();
}

export const allTakes = () => tx<Take[]>("readonly", (s) => s.getAll());

/** All takes, oldest first; re-reads whenever a take is saved or deleted. */
export function useTakes() {
  const [takes, setTakes] = useState<Take[] | null>(null);
  useEffect(() => {
    const load = () => allTakes().then((t) => setTakes(t.sort((a, b) => a.at.localeCompare(b.at)))).catch(() => setTakes([]));
    load();
    listeners.add(load);
    return () => void listeners.delete(load);
  }, []);
  return takes;
}

/* ---------- Speech recognition (the phone's own recognizer) ---------- */

type Alternative = { transcript: string };
type RecognitionEvent = { results: ArrayLike<ArrayLike<Alternative> & { isFinal: boolean }> };
type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: RecognitionEvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};

const RecognitionCtor = (window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition }).SpeechRecognition
  ?? (window as unknown as { webkitSpeechRecognition?: new () => Recognition }).webkitSpeechRecognition;

export const canRecognize = !!RecognitionCtor;

/** Starts listening; stop() resolves with every alternative transcript the recognizer offered. */
export function listen() {
  if (!RecognitionCtor) return { stop: async () => [] as string[] };
  const r = new RecognitionCtor();
  r.lang = "ru-RU";
  r.continuous = true;
  r.interimResults = false;
  r.maxAlternatives = 5;
  const finals: Alternative[][] = [];
  let done!: () => void;
  const ended = new Promise<void>((res) => (done = res));
  r.onresult = (e) => {
    finals.length = 0;
    for (const res of Array.from(e.results)) if (res.isFinal) finals.push(Array.from(res));
  };
  r.onerror = () => done();
  r.onend = () => done();
  try {
    r.start();
  } catch {
    done();
  }
  return {
    stop: async () => {
      try {
        r.stop();
      } catch {
        /* already stopped */
      }
      await Promise.race([ended, new Promise((res) => setTimeout(res, 3000))]);
      if (!finals.length) return [];
      // Combine segment by segment: first alternatives joined, plus each segment's alternatives swapped in.
      const base = finals.map((f) => f[0]?.transcript ?? "");
      const out = new Set([base.join(" ")]);
      finals.forEach((f, i) => f.slice(1).forEach((alt) => out.add(base.map((b, j) => (j === i ? alt.transcript : b)).join(" "))));
      return [...out];
    },
  };
}

export type Dictation = { result: Promise<{ text: string; error?: string }>; stop: () => void; abort: () => void };

/** Live dictation: onText gets the running transcript; result settles when the recognizer stops (tap or silence). */
export function dictate(lang: string, onText: (text: string) => void): Dictation | null {
  if (!RecognitionCtor) return null;
  const r = new RecognitionCtor();
  r.lang = lang;
  r.continuous = true;
  r.interimResults = true;
  r.maxAlternatives = 1;
  let text = "";
  let error: string | undefined;
  let settle!: (v: { text: string; error?: string }) => void;
  const result = new Promise<{ text: string; error?: string }>((res) => (settle = res));
  const finish = () => settle({ text, error });
  r.onresult = (e) => {
    text = Array.from(e.results).map((x) => x[0]?.transcript ?? "").join(" ").replace(/\s+/g, " ").trim();
    onText(text);
  };
  r.onerror = (e) => {
    if (e.error !== "no-speech" && e.error !== "aborted") error = e.error;
    finish();
  };
  r.onend = finish;
  try {
    r.start();
  } catch {
    error = "start-failed";
    finish();
  }
  return {
    result,
    stop: () => {
      try {
        r.stop();
      } catch {
        /* already stopped */
      }
      setTimeout(finish, 2500);
    },
    abort: () => {
      text = "";
      try {
        r.abort();
      } catch {
        /* already stopped */
      }
      finish();
    },
  };
}

/* ---------- Comparing what you said with what you meant to say ---------- */

export type Issue = "ы-и" | "щ" | "hush" | "voicing" | "р" | "soft" | "х" | "ц" | "vowel" | "missing" | "other";

export const ISSUES: Record<Issue, { label: string; tip: string }> = {
  "ы-и": { label: "ы vs и", tip: "For ы, say и but pull your tongue back and keep your lips flat, as if saying a short «uh-ee» with no lip movement." },
  щ: { label: "щ", tip: "щ is a long, soft «sh»: tongue higher and further forward than for ш, lips relaxed, like «sheep» held longer." },
  hush: { label: "ш / ж vs с / з", tip: "ш and ж are hard: tongue curled back and low, lips slightly rounded. с and з are sharp, tongue behind the teeth." },
  voicing: { label: "Voiced vs voiceless (б/п, д/т, з/с…)", tip: "Spanish speakers often soften these. Put a hand on your throat: б, д, г, з, ж, в buzz; п, т, к, с, ш, ф do not. At the end of a word a voiced letter is said voiceless (хлеб = «хлеп»)." },
  р: { label: "р", tip: "Russian р is a short tapped or rolled r, like Spanish «r» in «pero» or «perro». Don't let it turn into л." },
  soft: { label: "Soft vs hard consonants", tip: "Before я, ё, ю, е, и and ь the consonant is soft: raise the middle of your tongue toward the palate while saying it, as in Spanish «ñ» or «ll»." },
  х: { label: "х", tip: "х is like the Spanish «j» in «jamón», but lighter. Keep it from becoming к or г." },
  ц: { label: "ц", tip: "ц is «ts» in one quick sound, always hard: цирк = «tsyrk»." },
  vowel: { label: "Vowels and stress", tip: "Only the stressed vowel is full and long. Unstressed о sounds like а (молоко́ = «malakó»), unstressed е and я move toward и. Hit the stressed syllable clearly." },
  missing: { label: "Dropped words", tip: "Some words were not heard at all. Slow down with the 0.6× speed, say every word, then speed up again." },
  other: { label: "Other sounds", tip: "Listen to the model again, then repeat one word at a time." },
};

const norm = (s: string) => s.replace(/[\u0300\u0301]/g, "").toLowerCase().replace(/ё/g, "е");
export const wordsOf = (s: string) => norm(s).match(/[а-яa-z0-9-]+/g)?.map((w) => w.replace(/^-+|-+$/g, "")).filter(Boolean) ?? [];

function edits(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d;
}

const PAIRS: [string, string, Issue][] = [
  ["ы", "и", "ы-и"], ["щ", "ш", "щ"], ["щ", "с", "щ"], ["щ", "ч", "щ"],
  ["ш", "с", "hush"], ["ж", "з", "hush"],
  ["б", "п", "voicing"], ["в", "ф", "voicing"], ["г", "к", "voicing"], ["д", "т", "voicing"], ["ж", "ш", "voicing"], ["з", "с", "voicing"], ["б", "в", "voicing"],
  ["р", "л", "р"], ["я", "а", "soft"], ["ю", "у", "soft"], ["е", "э", "soft"],
  ["х", "к", "х"], ["х", "г", "х"], ["ц", "с", "ц"], ["ц", "т", "ц"],
];
const VOWELS = "аеиоуыэюя";

function classify(expected: string, heard: string): Issue[] {
  const a = expected, b = heard, d = edits(a, b);
  const out = new Set<Issue>();
  let i = a.length, j = b.length;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && d[i][j] === d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) {
      const x = a[i - 1], y = b[j - 1];
      if (x !== y) {
        const pair = PAIRS.find(([p, q]) => (p === x && q === y) || (p === y && q === x));
        out.add(pair ? pair[2] : VOWELS.includes(x) && VOWELS.includes(y) ? "vowel" : "other");
      }
      i--, j--;
    } else if (i > 0 && d[i][j] === d[i - 1][j] + 1) {
      out.add(a[i - 1] === "ь" ? "soft" : "other");
      i--;
    } else {
      out.add(b[j - 1] === "ь" ? "soft" : "other");
      j--;
    }
  }
  return [...out];
}

/** Aligns expected and heard words; a word counts as said when it matches exactly. */
export function compare(expected: string, heard: string) {
  const exp = wordsOf(expected), got = wordsOf(heard);
  const close = (x: string, y: string) => edits(x, y)[x.length][y.length] <= Math.max(1, Math.floor(x.length / 3));
  // Word-level alignment: matching costs 0, a near miss 0.5, anything else 1.
  const cost = (x: string, y: string) => (x === y ? 0 : close(x, y) ? 0.5 : 1);
  const d = Array.from({ length: exp.length + 1 }, (_, i) => Array.from({ length: got.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= exp.length; i++)
    for (let j = 1; j <= got.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost(exp[i - 1], got[j - 1]));
  const words: WordResult[] = [];
  const issues = new Set<Issue>();
  let i = exp.length, j = got.length;
  while (i > 0) {
    if (j > 0 && d[i][j] === d[i - 1][j - 1] + cost(exp[i - 1], got[j - 1])) {
      const x = exp[i - 1], y = got[j - 1];
      if (x === y) words.unshift({ word: x, ok: true });
      else {
        words.unshift({ word: x, ok: false, heard: y });
        (close(x, y) ? classify(x, y) : ["other" as Issue]).forEach((k) => issues.add(k));
      }
      i--, j--;
    } else if (j > 0 && d[i][j] === d[i][j - 1] + 1) j--;
    else {
      words.unshift({ word: exp[i - 1], ok: false });
      issues.add("missing");
      i--;
    }
  }
  const score = exp.length ? Math.round((100 * words.filter((w) => w.ok).length) / exp.length) : 0;
  return { score, words, issues: [...issues] };
}

/** Picks the recognizer alternative that best matches the target, so you are judged on your best interpretation. */
export function bestMatch(expected: string, alternatives: string[]) {
  return alternatives.map((heard) => ({ heard, ...compare(expected, heard) })).sort((a, b) => b.score - a.score)[0] ?? null;
}

/* ---------- Your pronunciation profile ---------- */

export function profile(takes: Take[]) {
  const scored = takes.filter((t) => t.score !== null);
  const issueCount = new Map<Issue, number>();
  const wordStats = new Map<string, { hit: number; miss: number }>();
  for (const t of scored) {
    t.issues.forEach((k) => issueCount.set(k, (issueCount.get(k) ?? 0) + 1));
    for (const w of t.words) {
      const s = wordStats.get(w.word) ?? { hit: 0, miss: 0 };
      if (w.ok) s.hit++;
      else s.miss++;
      wordStats.set(w.word, s);
    }
  }
  // A trouble word is missed at least twice and more often than it is said right.
  const trouble = [...wordStats].filter(([, s]) => s.miss >= 2 && s.miss > s.hit).sort((a, b) => b[1].miss - a[1].miss).map(([w]) => w);
  const issues = [...issueCount].sort((a, b) => b[1] - a[1]);
  const avg = (list: Take[]) => (list.length ? Math.round(list.reduce((n, t) => n + (t.score ?? 0), 0) / list.length) : null);
  return { scored, issues, trouble, first: avg(scored.slice(0, 10)), recent: avg(scored.slice(-10)) };
}
