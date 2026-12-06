import { create } from "zustand";
import { persist } from "zustand/middleware";
import { createEmptyCard, fsrs, Rating, State, type Card, type Grade } from "ts-fsrs";

const scheduler = fsrs({ request_retention: 0.9, enable_fuzz: true });

type StoredCard = Omit<Card, "due" | "last_review"> & { due: string; last_review?: string };

type DayLog = { reviews: number; learned: number };

export type ExerciseResult = { best: number; total: number; at: string };

export type Mistake = { at: string; unit: string; kind: "exercise" | "recall"; prompt: string; expected: string; given: string };
const MAX_MISTAKES = 80;

export type CustomItem = { id: string; ru: string; en: string; page: number; unit: string; kind: "word" | "phrase"; source: string };

type SrsState = {
  cards: Record<string, StoredCard>;
  custom: Record<string, CustomItem>;
  readStories: Record<string, string>;
  addCustom: (item: CustomItem) => void;
  markRead: (storyId: string) => void;
  exercises: Record<string, ExerciseResult>;
  saveExercise: (id: string, correct: number, total: number) => void;
  mistakes: Mistake[];
  logMistake: (m: Omit<Mistake, "at">) => void;
  xp: Record<string, number>;
  addXp: (n: number) => void;
  achievements: Record<string, string>;
  unlock: (ids: string[]) => void;
  dailyGoal: number;
  setDailyGoal: (n: number) => void;
  memes: boolean;
  setMemes: (on: boolean) => void;
  days: Record<string, DayLog>;
  speech: { takes: number; best: number };
  logTake: (score: number | null) => void;
  newPerDay: number;
  learn: (id: string) => void;
  grade: (id: string, rating: Grade) => void;
  setNewPerDay: (n: number) => void;
  reset: () => void;
};

const today = () => new Date().toISOString().slice(0, 10);

const toStored = (c: Card): StoredCard => ({
  ...c,
  due: c.due.toISOString(),
  last_review: c.last_review?.toISOString(),
});

export const fromStored = (c: StoredCard): Card => ({
  ...c,
  due: new Date(c.due),
  last_review: c.last_review ? new Date(c.last_review) : undefined,
});

function bump(days: Record<string, DayLog>, key: keyof DayLog) {
  const d = today();
  const cur = days[d] ?? { reviews: 0, learned: 0 };
  return { ...days, [d]: { ...cur, [key]: cur[key] + 1 } };
}

export const useSrs = create<SrsState>()(
  persist(
    (set) => ({
      cards: {},
      custom: {},
      readStories: {},
      exercises: {},
      xp: {},
      achievements: {},
      dailyGoal: 50,
      memes: true,
      addXp: (n) => set((s) => ({ xp: { ...s.xp, [today()]: (s.xp[today()] ?? 0) + n } })),
      unlock: (ids) =>
        set((s) => {
          const at = new Date().toISOString();
          return { achievements: { ...s.achievements, ...Object.fromEntries(ids.map((id) => [id, at])) } };
        }),
      setDailyGoal: (n) => set({ dailyGoal: n }),
      setMemes: (on) => set({ memes: on }),
      days: {},
      speech: { takes: 0, best: 0 },
      logTake: (score) => set((s) => ({ speech: { takes: s.speech.takes + 1, best: Math.max(s.speech.best, score ?? 0) } })),
      newPerDay: 15,
      saveExercise: (id, correct, total) =>
        set((s) => {
          const prev = s.exercises[id];
          if (prev && prev.best >= correct) return s;
          return { exercises: { ...s.exercises, [id]: { best: correct, total, at: new Date().toISOString() } } };
        }),
      mistakes: [],
      logMistake: (m) => set((s) => ({ mistakes: [...s.mistakes, { ...m, at: new Date().toISOString() }].slice(-MAX_MISTAKES) })),
      // Words saved from the reader skip the massed drill: you already met them in context.
      addCustom: (item) =>
        set((s) => {
          if (s.cards[item.id]) return s;
          const card = scheduler.next(createEmptyCard(new Date()), new Date(), Rating.Good).card;
          return {
            custom: { ...s.custom, [item.id]: item },
            cards: { ...s.cards, [item.id]: toStored(card) },
            days: bump(s.days, "learned"),
          };
        }),
      markRead: (storyId) => set((s) => ({ readStories: { ...s.readStories, [storyId]: new Date().toISOString() } })),
      // A word enters the FSRS schedule only after the massed "learn" session got it right.
      learn: (id) =>
        set((s) => {
          if (s.cards[id]) return s;
          const card = scheduler.next(createEmptyCard(new Date()), new Date(), Rating.Good).card;
          return { cards: { ...s.cards, [id]: toStored(card) }, days: bump(s.days, "learned") };
        }),
      grade: (id, rating) =>
        set((s) => {
          const prev = s.cards[id];
          if (!prev) return s;
          const card = scheduler.next(fromStored(prev), new Date(), rating).card;
          return { cards: { ...s.cards, [id]: toStored(card) }, days: bump(s.days, "reviews") };
        }),
      setNewPerDay: (n) => set({ newPerDay: n }),
      reset: () => set({ cards: {}, custom: {}, readStories: {}, exercises: {}, mistakes: [], xp: {}, achievements: {}, days: {}, speech: { takes: 0, best: 0 } }),
    }),
    { name: "ru-srs-v1" },
  ),
);

export function dueIds(cards: Record<string, StoredCard>, now = new Date()) {
  return Object.entries(cards)
    .filter(([, c]) => new Date(c.due) <= now)
    .sort((a, b) => a[1].due.localeCompare(b[1].due))
    .map(([id]) => id);
}

export function isMature(c: StoredCard | undefined) {
  return !!c && c.state === State.Review && c.stability >= 21;
}

export type { SrsState };

export function streak(days: Record<string, unknown>) {
  let n = 0;
  const d = new Date();
  if (!days[d.toISOString().slice(0, 10)]) d.setDate(d.getDate() - 1);
  while (days[d.toISOString().slice(0, 10)]) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

export const learnedToday = (days: Record<string, DayLog>) => days[today()]?.learned ?? 0;

export { Rating };
