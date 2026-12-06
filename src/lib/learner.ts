import { ITEM_BY_ID, UNITS, type Unit } from "../data/content";
import type { SrsState } from "./srs";
import { ISSUES, profile, type Take } from "./voice";

export type WeakSpots = {
  mistakes: { prompt: string; given: string; expected: string }[];
  words: { ru: string; en: string; lapses: number }[];
  sounds: string[];
  saidWrong: string[];
};

// Only what the book has taught up to this unit, so the tutor never drills ahead.
export function weakSpots(unit: Unit, srs: Pick<SrsState, "cards" | "custom" | "mistakes">, takes: Take[]): WeakSpots {
  const allowed = new Set(UNITS.slice(0, UNITS.indexOf(unit) + 1).map((u) => u.id));

  const seen = new Set<string>();
  const mistakes = [...srs.mistakes]
    .reverse()
    .filter((m) => allowed.has(m.unit) && !seen.has(m.prompt) && seen.add(m.prompt))
    .slice(0, 12)
    .map(({ prompt, given, expected }) => ({ prompt, given: given || "(blank)", expected }));

  const words = Object.entries(srs.cards)
    .filter(([, c]) => c.lapses > 0)
    .map(([id, c]) => ({ item: ITEM_BY_ID.get(id) ?? srs.custom[id], c }))
    .filter(({ item }) => item && allowed.has(item.unit))
    .sort((a, b) => b.c.lapses - a.c.lapses || (b.c.last_review ?? "").localeCompare(a.c.last_review ?? ""))
    .slice(0, 12)
    .map(({ item, c }) => ({ ru: item!.ru, en: item!.en, lapses: c.lapses }));

  const voice = profile(takes.filter((t) => allowed.has(t.unit)));
  return {
    mistakes,
    words,
    sounds: voice.issues.filter(([k]) => k !== "other" && k !== "missing").slice(0, 3).map(([k]) => ISSUES[k].label),
    saidWrong: voice.trouble.slice(0, 8),
  };
}

export const isEmpty = (w: WeakSpots) => !w.mistakes.length && !w.words.length && !w.sounds.length && !w.saidWrong.length;

export function describe(w: WeakSpots) {
  const out: string[] = [];
  if (w.mistakes.length) out.push("Recent wrong answers (task → what they wrote → correct):", ...w.mistakes.map((m) => `- ${m.prompt} → ${m.given} → ${m.expected}`));
  if (w.words.length) out.push("Words they keep forgetting in flashcards:", ...w.words.map((x) => `- ${x.ru} (${x.en}), forgotten ${x.lapses}×`));
  if (w.sounds.length) out.push(`Pronunciation problems: ${w.sounds.join("; ")}.`);
  if (w.saidWrong.length) out.push(`Words they mispronounce: ${w.saidWrong.join(", ")}.`);
  return out.join("\n");
}
