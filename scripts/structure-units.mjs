// Turns the raw text and page images of Живая речь A1 into structured unit data using Claude (one-time, results are committed).
// Needs ANTHROPIC_API_KEY in app/.env.local and extracted/a1_pages.json (tools/dump_a1_pages.py).
// Writes src/data/units/<unit>.lesson.json and <unit>.exercises.json; re-runs skip existing files.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { root } from "./env.mjs";

const KEY = process.env.ANTHROPIC_API_KEY;
const MODEL = process.env.UNITS_MODEL ?? "claude-sonnet-5-5";
if (!KEY) {
  console.error("Missing ANTHROPIC_API_KEY in app/.env.local");
  process.exit(1);
}

const a1 = JSON.parse(readFileSync(join(root, "src/data/a1.json"), "utf8"));
const pageText = JSON.parse(readFileSync(join(root, "../extracted/a1_pages.json"), "utf8"));
const outDir = join(root, "src/data/units");
mkdirSync(outDir, { recursive: true });

const KEY_PAGES = { u1: [231, 232], u2: [232, 233], u3: [233, 234], u4: [234, 236], u5: [236, 237], u6: [237, 238], u7: [238, 240], u8: [240, 241], u9: [241, 243], u10: [243, 245] };

const SPLIT = { u10: 8 };
const parts = {};

const range = ([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const image = (p) => ({
  type: "image",
  source: { type: "base64", media_type: "image/webp", data: readFileSync(join(root, `public/pages/a1/p${String(p).padStart(3, "0")}.webp`)).toString("base64") },
});
const pagesBlock = (pages) => pages.flatMap((p) => [{ type: "text", text: `--- PAGE ${p} (extracted text, may have broken lines) ---\n${pageText[p]}` }, image(p)]);

const BOOK = `The book is «Живая речь A1» (Living Speech A1), a Russian textbook for English speakers. The learner is an adult English/Spanish speaker at A1, studying alone with an app.
Its pages mix grammar explanations, tables, example dialogues (Russian line, English line under it), and exercises (Задание). In the extracted text Russian and English lines are often split across two lines; join them correctly using the page image.
Use ONLY content from these pages. Do not invent vocabulary, sentences or exercises.
Stress: put an acute stress mark (U+0301) on the stressed vowel of every Russian word with two or more syllables (not on ё). Be careful and accurate.
Return ONLY a JSON object, no prose. Inside JSON strings never use the ASCII double quote character; write quotations with «…» instead.`;

const LESSON = `${BOOK}
Shape:
{
  "vocab": [ { "ru": "dictionary form, stressed", "en": "short English meaning", "pos": "noun|verb|adjective|adverb|pronoun|preposition|conjunction|number|phrase|other", "gram": "short tag or null, e.g. 'm.', 'f.', 'n.', 'pl. only', 'verb, 1st conj. (я чита́ю, ты чита́ешь)', 'verb, 2nd conj.'", "page": 0 } ],
  "phrases": [ { "ru": "full sentence or dialogue line exactly as in the book, stressed", "en": "English translation (the book's own when given, otherwise a natural one)", "page": 0 } ],
  "topics": [ { "code": "5.1", "summary": ["3–7 short plain-English bullet points explaining the rule the way the book does"], "table": { "headers": ["…"], "rows": [["…"]] } or null, "examples": [ { "ru": "stressed", "en": "…" } ] } ]
}
vocab: every word a learner must know from this unit: words in the vocabulary boxes, tables and example dialogues, in dictionary form (nominative singular, infinitive). Skip names of people and very obvious international brand names. Usually 50–120 entries.
phrases: the useful complete example sentences and short dialogue exchanges (both lines of a short exchange may be one entry joined with " — "). Keep the book's wording. Skip exercise items with gaps. Usually 60–150 entries.
topics: one entry per grammar topic listed below, in order. examples: 3–6 from the book.`;

const EXERCISES = `${BOOK}
You also get the answer-key pages (КЛЮЧИ). The key pages can contain the end of the previous unit and the start of the next one; use only the section for this unit. Match each Задание N of the unit to its key.
Shape:
{
  "exercises": [ {
    "n": 1,
    "page": 0,
    "instruction": "the task in plain English",
    "type": "choice" | "fill" | "translate",
    "items": [ { "prompt": "the item; mark each gap as ___", "options": ["only for choice"], "answers": ["every accepted answer, stressed, for multiple gaps join with ' / '"], "en": "English translation of the completed sentence" } ]
  } ]
}
Include only exercises that can be checked with the key. Skip exercises that need audio, drawing, or free personal answers. Convert the book's formats: lettered options (А/Б/В) become "choice" with the option text, gap-filling becomes "fill", translation tasks become "translate" with the English prompt.`;

async function call(system, content) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ model: MODEL, max_tokens: 32000, system, messages: [{ role: "user", content }] }),
  });
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  const data = await res.json();
  const out = data.content.filter((b) => b.type === "text").map((b) => b.text).join("");
  try {
    return { parsed: JSON.parse(out.slice(out.indexOf("{"), out.lastIndexOf("}") + 1)), usage: data.usage };
  } catch (e) {
    writeFileSync(join(root, "../extracted/structure-failed.txt"), out);
    throw new Error(`${e.message} (stop_reason ${data.stop_reason})`);
  }
}

const only = process.env.ONLY?.split(",");
const units = a1.units.filter((u) => u.id !== "phonetics" && (!only || only.includes(u.id)));
const jobs = units.flatMap((u) => {
  const topics = u.topics.map((t) => `${t.code} ${t.title} (page ${t.page})`).join("\n");
  const header = { type: "text", text: `${u.title}, pages ${u.pages[0]}–${u.pages[1]}.\nGrammar topics:\n${topics}` };
  const exercises = (note = "") => ({
    file: `${u.id}.exercises.json`,
    system: EXERCISES,
    content: () => [{ ...header, text: header.text + note }, ...pagesBlock(range(u.pages)), { type: "text", text: "=== ANSWER KEY PAGES ===" }, ...pagesBlock(range(KEY_PAGES[u.id]))],
  });
  // Units with many exercises overflow one response (stressed Cyrillic is token-heavy), so they are done in halves and merged.
  const split = SPLIT[u.id];
  return [
    { file: `${u.id}.lesson.json`, system: LESSON, content: () => [header, ...pagesBlock(range(u.pages))] },
    ...(split
      ? [
          { ...exercises(`\nOnly include Задание 1 to ${split}.`), part: 0 },
          { ...exercises(`\nOnly include Задание ${split + 1} and later.`), part: 1 },
        ]
      : [exercises()]),
  ];
}).filter((j) => !existsSync(join(outDir, j.file)));
console.log(`${jobs.length} jobs with ${MODEL}`);

let inTok = 0, outTok = 0;
const worker = async () => {
  while (jobs.length) {
    const j = jobs.shift();
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        let { parsed, usage } = await call(j.system, j.content());
        inTok += usage.input_tokens;
        outTok += usage.output_tokens;
        if (j.part !== undefined) {
          (parts[j.file] ??= [])[j.part] = parsed.exercises;
          console.log(`✓ ${j.file} part ${j.part + 1}: ${parsed.exercises.length} exercises`);
          if (parts[j.file].filter(Boolean).length < 2) break;
          parsed = { exercises: parts[j.file].flat().sort((a, b) => a.n - b.n) };
        }
        writeFileSync(join(outDir, j.file), JSON.stringify(parsed, null, 1));
        const counts = Object.entries(parsed).map(([k, v]) => `${v.length} ${k}`).join(", ");
        console.log(`✓ ${j.file}: ${counts}`);
        break;
      } catch (e) {
        console.error(`✗ ${j.file} attempt ${attempt}: ${String(e.message).slice(0, 300)}`);
        if (/^(400|401|404)/.test(String(e.message))) process.exit(1);
      }
    }
  }
};
await Promise.all([worker(), worker(), worker(), worker()]);
console.log(`Done. Tokens in ${inTok}, out ${outTok}.`);
