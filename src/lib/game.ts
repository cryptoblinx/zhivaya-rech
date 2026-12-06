import { create } from "zustand";
import { UNITS } from "../data/content";
import { STORY_COUNT } from "../data/storyCount";
import memes from "../data/memes.json";
import { isMature, streak, useSrs, type SrsState } from "./srs";

export const XP = { correct: 2, sessionDone: 10, exerciseDone: 10, storyRead: 20, recording: 1 } as const;

/* ---------- Course score: the 0–100 journey ---------- */

const TOTAL_WORDS = UNITS.reduce((n, u) => n + u.words.length, 0);
const TOTAL_EXERCISES = UNITS.reduce((n, u) => n + u.exercises.length, 0);
const PASS = 0.8;

export const passed = (s: Pick<SrsState, "exercises">) => Object.values(s.exercises).filter((r) => r.best / r.total >= PASS).length;

export function courseScore(s: SrsState) {
  const words = UNITS.reduce((n, u) => n + u.words.filter((w) => s.cards[w.id]).length, 0);
  const stories = Object.keys(s.readStories).length;
  // Words and exercises are the book; stories are the extra reading on top.
  const score = 40 * (words / TOTAL_WORDS) + 40 * (passed(s) / Math.max(TOTAL_EXERCISES, 1)) + 20 * (stories / Math.max(STORY_COUNT, 1));
  return Math.min(100, Math.floor(score));
}

export function unitProgress(s: SrsState, unitId: string) {
  const u = UNITS.find((x) => x.id === unitId)!;
  const words = u.words.filter((w) => s.cards[w.id]).length / Math.max(u.words.length, 1);
  const ex = u.exercises.filter((e) => {
    const r = s.exercises[`${u.id}:${e.n}`];
    return r && r.best / r.total >= PASS;
  }).length / Math.max(u.exercises.length, 1);
  return { words, exercises: ex, total: (words + ex) / 2 };
}

/* ---------- XP and levels ---------- */

export const totalXp = (s: Pick<SrsState, "xp">) => Object.values(s.xp).reduce((a, b) => a + b, 0);
export const todayKey = () => new Date().toISOString().slice(0, 10);
export const xpToday = (s: Pick<SrsState, "xp">) => s.xp[todayKey()] ?? 0;
export const dayStreak = (s: Pick<SrsState, "xp" | "days">) => streak({ ...s.days, ...s.xp });

// Each level needs 50 XP more than the previous one: 100, 150, 200…
export function level(xp: number) {
  let lvl = 1, need = 100, rest = xp;
  while (rest >= need) {
    rest -= need;
    lvl++;
    need += 50;
  }
  return { level: lvl, into: rest, need };
}

/* ---------- Achievements ---------- */

export type Achievement = { id: string; title: string; desc: string; test: (s: SrsState) => boolean };

const words = (s: SrsState) => Object.keys(s.cards).length;
const mastered = (s: SrsState) => Object.values(s.cards).filter(isMature).length;
const stories = (s: SrsState) => Object.keys(s.readStories).length;

export const ACHIEVEMENTS: Achievement[] = [
  { id: "first-word", title: "Первое слово", desc: "Learn your first word", test: (s) => words(s) >= 1 },
  { id: "words-50", title: "50 words", desc: "Learn 50 words or phrases", test: (s) => words(s) >= 50 },
  { id: "words-150", title: "150 words", desc: "Learn 150 words or phrases", test: (s) => words(s) >= 150 },
  { id: "words-300", title: "300 words", desc: "Learn 300 words or phrases", test: (s) => words(s) >= 300 },
  { id: "words-600", title: "600 words", desc: "Learn 600 words or phrases", test: (s) => words(s) >= 600 },
  { id: "mastered-25", title: "Long-term memory", desc: "Master 25 words (3+ weeks stable)", test: (s) => mastered(s) >= 25 },
  { id: "mastered-100", title: "Iron memory", desc: "Master 100 words", test: (s) => mastered(s) >= 100 },
  { id: "streak-3", title: "On a roll", desc: "3-day streak", test: (s) => dayStreak(s) >= 3 },
  { id: "streak-7", title: "One week", desc: "7-day streak", test: (s) => dayStreak(s) >= 7 },
  { id: "streak-30", title: "Unstoppable", desc: "30-day streak", test: (s) => dayStreak(s) >= 30 },
  { id: "goal", title: "Goal!", desc: "Hit your daily XP goal", test: (s) => xpToday(s) >= s.dailyGoal },
  { id: "perfect", title: "Flawless", desc: "Score 100% on a book exercise", test: (s) => Object.values(s.exercises).some((r) => r.best === r.total) },
  { id: "exercises-10", title: "Homework done", desc: "Pass 10 book exercises", test: (s) => passed(s) >= 10 },
  { id: "exercises-50", title: "Grammar nerd", desc: "Pass 50 book exercises", test: (s) => passed(s) >= 50 },
  { id: "story-1", title: "First story", desc: "Read a Tolstoy story", test: (s) => stories(s) >= 1 },
  { id: "story-10", title: "Bookworm", desc: "Read 10 stories", test: (s) => stories(s) >= 10 },
  { id: "saved-word", title: "Collector", desc: "Save a word from a story", test: (s) => Object.keys(s.custom).length >= 1 },
  { id: "voice-1", title: "Первый голос", desc: "Record yourself saying a phrase", test: (s) => s.speech.takes >= 1 },
  { id: "voice-50", title: "Chatterbox", desc: "Record 50 takes", test: (s) => s.speech.takes >= 50 },
  { id: "voice-perfect", title: "Native-like", desc: "Every word of a phrase recognized", test: (s) => s.speech.best >= 100 },
  ...UNITS.map((u, i) => ({
    id: `unit-${u.id}`,
    title: `Урок ${i + 1} done`,
    desc: `Learn every word and pass every exercise in ${u.title}`,
    test: (s: SrsState) => unitProgress(s, u.id).total >= 1,
  })),
  { id: "level-a2", title: "Hello A2", desc: "Reach 50 on the course score", test: (s) => courseScore(s) >= 50 },
  { id: "course-100", title: "100", desc: "Finish the whole course", test: (s) => courseScore(s) >= 100 },
];

/* ---------- Meme reactions ---------- */

export type Mood = "win" | "fail" | "wow" | "laugh" | "think" | "nervous" | "love";
type Meme = { id: string; mood: Mood; title: string };
const BY_MOOD = (memes as Meme[]).reduce<Record<string, Meme[]>>((acc, m) => ((acc[m.mood] ??= []).push(m), acc), {});
const lastShown: Partial<Record<Mood, string>> = {};

export function pickMeme(mood: Mood): Meme | undefined {
  const list = BY_MOOD[mood] ?? [];
  if (!list.length) return undefined;
  let m = list[Math.floor(Math.random() * list.length)];
  if (list.length > 1 && m.id === lastShown[mood]) m = list[(list.indexOf(m) + 1) % list.length];
  lastShown[mood] = m.id;
  return m;
}

export const memeSrc = (id: string) => `${import.meta.env.BASE_URL}memes/${id}.webp`;

export type Reaction = { key: number; mood: Mood; memeId?: string; text?: string; sub?: string; big?: boolean };

type ReactionState = { current: Reaction | null; show: (r: Omit<Reaction, "key" | "memeId">) => void; clear: () => void };

let counter = 0;
export const useReaction = create<ReactionState>()((set) => ({
  current: null,
  show: (r) => set({ current: { ...r, key: ++counter, memeId: useSrs.getState().memes ? pickMeme(r.mood)?.id : undefined } }),
  clear: () => set({ current: null }),
}));

let combo = 0;
const PRAISE = ["Правильно!", "Отлично!", "Молодец!", "Супер!", "Класс!"];
const COMFORT = ["Почти!", "Ничего!", "Not yet", "Next one"];
const random = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

/** Call once per answered item: awards XP and shows a meme reaction. */
export function answered(ok: boolean) {
  const { show } = useReaction.getState();
  if (!ok) {
    combo = 0;
    show({ mood: "fail", text: random(COMFORT) });
    return;
  }
  combo++;
  useSrs.getState().addXp(XP.correct);
  if (combo > 0 && combo % 5 === 0) show({ mood: "laugh", text: `${combo} in a row!`, sub: `+${XP.correct} XP`, big: true });
  else show({ mood: "win", text: random(PRAISE), sub: `+${XP.correct} XP` });
}

/** Bonus at the end of a session, exercise or story. */
export function finished(xp: number, text: string, mood: Mood = "love") {
  combo = 0;
  useSrs.getState().addXp(xp);
  useReaction.getState().show({ mood, text, sub: `+${xp} XP`, big: true });
}
