import a1 from "./a1.json";
import images from "./images.json";
import illustrations from "./illustrations.json";

export type Item = { id: string; ru: string; en: string; page: number; unit: string; kind: "word" | "phrase"; gram?: string | null; pos?: string };
export type Example = { ru: string; en: string };
export type Topic = {
  code: string;
  title: string;
  page: number;
  summary?: string[];
  table?: { headers: string[]; rows: string[][] } | null;
  examples?: Example[];
};
export type ExerciseItem = { prompt: string; options?: string[]; answers: string[]; en?: string };
export type Exercise = { n: number; page: number; instruction: string; type: "choice" | "fill" | "translate"; items: ExerciseItem[] };
export type Unit = {
  id: string;
  title: string;
  pages: [number, number];
  topics: Topic[];
  words: Item[];
  phrases: Item[];
  exercises: Exercise[];
};

type RawItem = { ru: string; en: string; page: number; gram?: string | null; pos?: string };
type Lesson = { vocab: RawItem[]; phrases: RawItem[]; topics: (Omit<Topic, "title" | "page"> & { code: string })[] };

const lessons = import.meta.glob<Lesson>("./units/*.lesson.json", { eager: true, import: "default" });
const exerciseFiles = import.meta.glob<{ exercises: Exercise[] }>("./units/*.exercises.json", { eager: true, import: "default" });

export type ImageInfo = { src: string; credit: string };
const IMAGES = images as Record<string, ImageInfo>;

const STRESS = /\u0301/g;
export const stripStress = (s: string) => s.replace(STRESS, "");
const bare = (s: string) => stripStress(s).toLowerCase().replace(/ё/g, "е");

const seenWords = new Set<string>();

export const UNITS: Unit[] = a1.units
  .filter((u) => u.id !== "phonetics")
  .map((u) => {
    const lesson = lessons[`./units/${u.id}.lesson.json`];
    const make = (kind: Item["kind"]) => (v: RawItem): Item => ({
      ...v,
      unit: u.id,
      kind,
      id: `a1:${u.id}:${kind}:${stripStress(v.ru)}`,
    });
    // A word introduced in an earlier unit is not taught again.
    const vocab = (lesson?.vocab ?? u.vocab).filter((v) => !seenWords.has(bare(v.ru)) && seenWords.add(bare(v.ru)));
    const topics: Topic[] = u.topics.map((t) => ({ ...t, ...lesson?.topics.find((l) => l.code === t.code) }));
    const intro = topics.length && topics[0].page > u.pages[0] ? [{ code: "intro", title: "Intro & vocabulary", page: u.pages[0] }] : [];
    return {
      id: u.id,
      title: u.title,
      pages: u.pages as [number, number],
      topics: [...intro, ...topics],
      words: vocab.map(make("word")),
      phrases: (lesson?.phrases ?? u.phrases).map(make("phrase")),
      exercises: exerciseFiles[`./units/${u.id}.exercises.json`]?.exercises ?? [],
    };
  });

export const ALL_ITEMS: Item[] = UNITS.flatMap((u) => [...u.words, ...u.phrases]);
export const ITEM_BY_ID = new Map(ALL_ITEMS.map((i) => [i.id, i]));

const ILLUSTRATIONS = illustrations as Record<string, string>;

export const imageFor = (item: Item): ImageInfo | undefined => {
  const drawn = ILLUSTRATIONS[bare(item.ru)];
  if (drawn) return { src: `${import.meta.env.BASE_URL}illustrations/${drawn}`, credit: "" };
  return IMAGES[item.ru] ?? IMAGES[stripStress(item.ru)];
};

export const pageImage = (page: number) => `${import.meta.env.BASE_URL}pages/a1/p${String(page).padStart(3, "0")}.webp`;

export function topicPages(unit: Unit, index: number): number[] {
  const start = unit.topics[index].page;
  const end = index + 1 < unit.topics.length ? unit.topics[index + 1].page - 1 : unit.pages[1];
  return Array.from({ length: Math.max(1, end - start + 1) }, (_, i) => start + i);
}

export function normalizeAnswer(s: string) {
  return stripStress(s)
    .toLowerCase()
    .replace(/ё/g, "е")
    .replace(/[.,!?«»"–—-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
