export type Token = { t: string; lemma: string; gloss: string; gram: string | null; old?: boolean };
export type Sentence = { ru: string; en: string; literal: string; note: string | null; tokens: Token[] };
export type Story = {
  id: string;
  source: string;
  genre: string;
  words: number;
  titleRu: string;
  titleEn: string;
  level: 1 | 2 | 3;
  unit: number;
  grammar: string[];
  summaryEn: string;
  moral: string | null;
  culture: { title: string; text: string }[];
  sentences: Sentence[];
};

const modules = import.meta.glob<Story>("./reader/*.json", { eager: true, import: "default" });

export const STORIES: Story[] = Object.values(modules).sort((a, b) => a.unit - b.unit || a.level - b.level || a.words - b.words);

/** "Past tense (masculine, feminine…)" → "past tense" */
export const grammarLabel = (g: string) => g.replace(/\s*[(:].*$/, "").toLowerCase();
export const STORY_BY_ID = new Map(STORIES.map((s) => [s.id, s]));

export const LEVEL_LABEL = { 1: "Easy", 2: "Medium", 3: "Challenging" } as const;

const bare = (s: string) => s.replace(/\u0301/g, "").toLowerCase().replace(/ё/g, "е");

export type Chunk = { text: string; token?: Token };

/** Splits a sentence into word and non-word chunks, attaching tokens to words in order. */
export function chunkSentence(s: Sentence): Chunk[] {
  const parts = s.ru.match(/[\p{L}\u0301-]+|[^\p{L}\u0301-]+/gu) ?? [s.ru];
  let ti = 0;
  return parts.map((text) => {
    if (!/\p{L}/u.test(text)) return { text };
    const look = s.tokens.slice(ti, ti + 3).findIndex((t) => bare(t.t) === bare(text));
    if (look === -1) return { text };
    ti += look + 1;
    return { text, token: s.tokens[ti - 1] };
  });
}

const word = (t: string) => t.replace(/[^\p{L}\u0301-]/gu, "").toLowerCase();
const unstressed = (t: string) => word(t).replace(/\u0301/g, "");

/** Spellings read with different stresses across the stories (до́ма / дома́). Mirrored in scripts/gen-audio.mjs. */
const HOMOGRAPHS = (() => {
  const forms = new Map<string, Set<string>>();
  for (const st of STORIES)
    for (const s of st.sentences)
      for (const t of s.tokens) {
        if (!t.t.includes("\u0301")) continue;
        const k = unstressed(t.t);
        forms.set(k, (forms.get(k) ?? new Set()).add(word(t.t)));
      }
  return new Set([...forms].filter(([, v]) => v.size > 1).map(([k]) => k));
})();

/** Text to play when a word is tapped: homographs get a neighbouring word so the voice picks the right stress. */
export function tokenAudioText(s: Sentence, t: Token): string {
  if (!HOMOGRAPHS.has(unstressed(t.t))) return t.t;
  const i = s.tokens.indexOf(t);
  const prev = s.tokens[i - 1], next = s.tokens[i + 1];
  return prev ? `${word(prev.t)} ${word(t.t)}` : next ? `${word(t.t)} ${word(next.t)}` : t.t;
}
