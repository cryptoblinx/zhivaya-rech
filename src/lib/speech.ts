import { stripStress } from "../data/content";

type Manifest = Record<string, string>;

let manifest: Manifest | null = null;
const manifestReady = fetch(`${import.meta.env.BASE_URL}audio/manifest.json`)
  .then((r) => (r.ok ? r.json() : {}))
  .then((m: Manifest) => (manifest = m))
  .catch(() => (manifest = {}));

// One element for every clip: iOS only lets an element play without a tap once it has played after one.
let player: HTMLAudioElement | null = null;
let finishClip: (() => void) | null = null;

function browserVoice(lang: "ru" | "en"): SpeechSynthesisVoice | undefined {
  const voices = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith(lang));
  return voices.find((v) => /natural|online|google|samantha|enhanced|premium/i.test(v.name)) ?? voices[0];
}

function speakWithBrowser(text: string, rate: number, lang: "ru" | "en" = "ru") {
  if (!("speechSynthesis" in window)) return Promise.resolve();
  speechSynthesis.cancel();
  return new Promise<void>((resolve) => {
    const u = new SpeechSynthesisUtterance(stripStress(text));
    u.lang = lang === "ru" ? "ru-RU" : "en-US";
    u.rate = rate;
    const v = browserVoice(lang);
    if (v) u.voice = v;
    u.onend = u.onerror = () => resolve();
    speechSynthesis.speak(u);
  });
}

function halt() {
  player?.pause();
  finishClip?.();
  if ("speechSynthesis" in window) speechSynthesis.cancel();
}

export const audioKey = (text: string) => stripStress(text).trim().toLowerCase();

/** Plays pre-generated Fish Audio clips when available, otherwise the browser's Russian voice. */
export async function speak(text: string, rate = 1) {
  await manifestReady;
  halt();
  const file = manifest?.[audioKey(text)];
  if (!file) return speakWithBrowser(text, rate * 0.9);
  player ??= new Audio();
  const el = player;
  el.src = `${import.meta.env.BASE_URL}audio/${file}`;
  el.playbackRate = rate;
  const played = await new Promise<boolean>((resolve) => {
    const done = (ok: boolean) => {
      el.onended = el.onerror = null;
      finishClip = null;
      resolve(ok);
    };
    finishClip = () => done(true);
    el.onended = () => done(true);
    el.onerror = () => done(false);
    el.play().catch(() => done(false));
  });
  if (!played) await speakWithBrowser(text, rate * 0.9);
}

let sequence = 0;

export function stopSpeaking() {
  sequence++;
  halt();
}

/** Call from a tap so later replies can be read aloud without one (iOS). */
export function unlockSpeech() {
  if ("speechSynthesis" in window) speechSynthesis.speak(new SpeechSynthesisUtterance(""));
  player ??= new Audio();
}

const CYRILLIC_RUN = /([А-Яа-яЁё][А-Яа-яЁё\u0301\s,.!?:;—–-]*)/;

/** Reads a tutor reply: Russian parts in the Russian voice, the rest in English. */
export async function speakMixed(text: string) {
  stopSpeaking();
  const id = sequence;
  const clean = text.replace(/[*_#`«»"()[\]]/g, " ").replace(/\s+/g, " ");
  for (const [i, part] of clean.split(CYRILLIC_RUN).entries()) {
    const chunk = part.trim();
    if (!/[\p{L}\d]/u.test(chunk)) continue;
    if (id !== sequence) return;
    await (i % 2 ? speak(chunk) : speakWithBrowser(chunk, 1, "en"));
  }
}

export const hasRecordedAudio = (text: string) => !!manifest?.[audioKey(text)];
