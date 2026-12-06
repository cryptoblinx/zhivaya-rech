// Asks Claude which unit words can be drawn as a single clear picture, with a short visual description for each.
// Writes ../extracted/illustrate.json: [{ unit, ru, en, scene }]. Re-runs skip units already listed.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { root } from "./env.mjs";

const KEY = process.env.ANTHROPIC_API_KEY;
const MODEL = process.env.PICK_MODEL ?? "claude-haiku-5-5";
const outFile = join(root, "../extracted/illustrate.json");
const out = existsSync(outFile) ? JSON.parse(readFileSync(outFile, "utf8")) : [];

const SYSTEM = `You choose vocabulary to illustrate in a language-learning app. Each picture is a flat vector illustration of ONE subject on a plain background, with no text or letters.
From the list, keep only words that one simple picture can show unambiguously: concrete objects, animals, people and family roles, places and buildings, food, clothes, weather, and simple visible actions (to read, to sleep, to run). Skip abstract words, pronouns, numbers, function words, adverbs of time or manner, and anything a picture could not tell apart from a similar word.
Return ONLY JSON: [{"ru": "exactly as given", "scene": "short English description of the picture, 6–14 words, no text in the image"}]`;

// The model sometimes moves or drops stress marks when it copies a word back.
const bare = (s) => s.replace(/\u0301/g, "").toLowerCase().replace(/ё/g, "е");
const seen = new Set(out.map((x) => x.ru));
for (let i = 1; i <= 10; i++) {
  if (out.some((x) => x.unit === `u${i}`)) continue;
  const lesson = JSON.parse(readFileSync(join(root, `src/data/units/u${i}.lesson.json`), "utf8"));
  const words = lesson.vocab.filter((v) => !seen.has(v.ru));
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 16000,
      system: SYSTEM,
      messages: [{ role: "user", content: words.map((v) => `${v.ru} = ${v.en} (${v.pos})`).join("\n") }],
    }),
  });
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  const text = (await res.json()).content.map((b) => b.text ?? "").join("");
  const picked = JSON.parse(text.slice(text.indexOf("["), text.lastIndexOf("]") + 1));
  for (const p of picked) {
    const v = words.find((w) => bare(w.ru) === bare(p.ru));
    if (!v || seen.has(v.ru)) continue;
    seen.add(v.ru);
    out.push({ unit: `u${i}`, ru: v.ru, en: v.en, scene: p.scene });
  }
  writeFileSync(outFile, JSON.stringify(out, null, 1));
  console.log(`u${i}: ${picked.length} of ${words.length} words picturable`);
}
console.log(`Total ${out.length}`);
