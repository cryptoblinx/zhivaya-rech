// Turns raw public-domain stories into annotated reader JSON using Claude (one-time, results are committed).
// Needs ANTHROPIC_API_KEY in app/.env.local. Re-runs skip stories that already have output.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { root } from "./env.mjs";

const KEY = process.env.ANTHROPIC_API_KEY;
const MODEL = process.env.READER_MODEL ?? "claude-sonnet-5-5";
if (!KEY) {
  console.error("Missing ANTHROPIC_API_KEY in app/.env.local");
  process.exit(1);
}

const MAX_WORDS = 400;
const stories = JSON.parse(readFileSync(join(root, "../extracted/tolstoy_clean.json"), "utf8"));
const outDir = join(root, "src/data/reader");
mkdirSync(outDir, { recursive: true });

const a1 = JSON.parse(readFileSync(join(root, "src/data/a1.json"), "utf8"));
const SYLLABUS = a1.units
  .filter((u) => u.id !== "phonetics")
  .map((u, i) => `Unit ${i + 1}: ${u.topics.map((t) => t.title).join("; ")}`)
  .join("\n");

const UNIT_RULE = `"unit": the earliest unit of the course after which this text is comfortable to read with the tap-to-translate help (1–10). Base it on the grammar the text relies on most, e.g. lots of past tense needs unit 5, accusative nouns unit 6, verbs of motion идти/ходить unit 8, adjective endings unit 9. Cases not in the course (genitive, dative, instrumental) can be glossed, so they push the unit up only when they dominate.
"grammar": 2–4 short English labels of the main grammar the reader meets, e.g. "past tense", "accusative", "verbs of motion".`;

const SYSTEM = `You prepare graded-reader material for an adult English-speaking learner of Russian (A1 to A2) who follows the textbook «Живая речь A1». Its units:
${SYLLABUS}
The texts are by Leo Tolstoy, written in the 1870s for peasant children, so some words are old-fashioned or rural (изба, барин, мужик…). Flag those.

Return ONLY a JSON object, no prose, with this exact shape:
{
  "titleRu": "title with stress marks",
  "titleEn": "English title",
  "level": 1 | 2 | 3,            // 1 = easiest for this learner
  "unit": 1,
  "grammar": ["…"],
  "summaryEn": "one or two sentences",
  "moral": "the moral or point, in English (null if none)",
  "culture": [ { "title": "short heading", "text": "2–4 sentences in English about Russian culture, history or daily life that helps understand this story, or how Russians see this idea differently from English speakers" } ],
  "sentences": [
    {
      "ru": "the original sentence with an acute stress mark (U+0301) on every word of two or more syllables; ё needs no mark",
      "en": "natural English translation",
      "literal": "word-for-word English, showing Russian word order and structure",
      "note": "optional short English note when the sentence works differently from English (word order, missing 'to be', aspect, idiom, case use) — otherwise null",
      "tokens": [ { "t": "word exactly as in ru, with stress", "lemma": "dictionary form with stress", "gloss": "short English meaning in this context", "gram": "short grammar tag in plain English, e.g. 'noun, fem., prepositional sg' or 'verb, past, masc.' — null for very simple words", "old": true only if old-fashioned/rural, otherwise omit } ]
    }
  ]
}
Rules: keep Tolstoy's wording exactly (only add stress marks and modernize spelling if needed). Split into natural sentences. tokens must list every word of the sentence in order, excluding punctuation; hyphenated words are one token. Give 1–3 culture items. Use English only for explanations. Inside JSON strings never use the ASCII double quote character; write quotations with «…» instead.
${UNIT_RULE}`;

export { SYLLABUS, UNIT_RULE };

async function annotate(story) {
  const text = story.paragraphs.join("\n\n");
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 32000,
      system: SYSTEM,
      messages: [{ role: "user", content: `Title: ${story.title}\nGenre: ${story.genre}\n\n${text}` }],
    }),
  });
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  const data = await res.json();
  const out = data.content.filter((b) => b.type === "text").map((b) => b.text).join("");
  const json = out.slice(out.indexOf("{"), out.lastIndexOf("}") + 1);
  return { parsed: JSON.parse(json), usage: data.usage };
}

const todo = stories.filter((s) => s.words <= MAX_WORDS && !existsSync(join(outDir, `tolstoy-${s.n}.json`)));
console.log(`${todo.length} stories to annotate with ${MODEL}`);

let inTok = 0, outTok = 0;
const worker = async () => {
  while (todo.length) {
    const s = todo.shift();
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const { parsed, usage } = await annotate(s);
        inTok += usage.input_tokens;
        outTok += usage.output_tokens;
        const story = { id: `tolstoy-${s.n}`, source: "Л. Н. Толстой, «Первая русская книга для чтения» (1875)", genre: s.genre, words: s.words, ...parsed };
        writeFileSync(join(outDir, `${story.id}.json`), JSON.stringify(story, null, 1));
        console.log(`✓ ${s.title} (${parsed.sentences.length} sentences, level ${parsed.level})`);
        break;
      } catch (e) {
        console.error(`✗ ${s.title} attempt ${attempt}: ${String(e.message).slice(0, 300)}`);
        if (String(e.message).startsWith("401") || String(e.message).startsWith("404")) process.exit(1);
      }
    }
  }
};
await Promise.all([worker(), worker(), worker(), worker()]);
console.log(`Done. Tokens in ${inTok}, out ${outTok}.`);
