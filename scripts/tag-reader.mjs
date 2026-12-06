// Adds "unit" and "grammar" to reader stories annotated before those fields existed (one cheap call per story).
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { root } from "./env.mjs";

const KEY = process.env.ANTHROPIC_API_KEY;
const MODEL = process.env.TAG_MODEL ?? "claude-haiku-5-5";

const a1 = JSON.parse(readFileSync(join(root, "src/data/a1.json"), "utf8"));
const SYLLABUS = a1.units
  .filter((u) => u.id !== "phonetics")
  .map((u, i) => `Unit ${i + 1}: ${u.topics.map((t) => t.title).join("; ")}`)
  .join("\n");

const SYSTEM = `You place graded-reader texts on a Russian course for adult English speakers («Живая речь A1»). Its units:
${SYLLABUS}
Return ONLY JSON: {"unit": n, "grammar": ["…"]}
"unit": the earliest unit after which the text is comfortable with tap-to-translate help (1–10). Base it on the grammar the text relies on most, e.g. lots of past tense needs unit 5, accusative nouns unit 6, verbs of motion идти/ходить unit 8, adjective endings unit 9. Cases not in the course (genitive, dative, instrumental) can be glossed, so they push the unit up only when they dominate.
"grammar": 2–4 short English labels of the main grammar the reader meets.`;

const dir = join(root, "src/data/reader");
for (const f of readdirSync(dir).filter((f) => f.endsWith(".json"))) {
  const file = join(dir, f);
  const story = JSON.parse(readFileSync(file, "utf8"));
  if (story.unit) continue;
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ model: MODEL, max_tokens: 4000, system: SYSTEM, messages: [{ role: "user", content: story.sentences.map((s) => s.ru).join(" ") }] }),
  });
  if (!res.ok) {
    console.error(`✗ ${f}: ${res.status} ${(await res.text()).slice(0, 200)}`);
    if (res.status === 401 || res.status === 404) process.exit(1);
    continue;
  }
  const data = await res.json();
  const out = data.content.map((b) => b.text ?? "").join("");
  let unit, grammar;
  try {
    ({ unit, grammar } = JSON.parse(out.slice(out.indexOf("{"), out.lastIndexOf("}") + 1)));
  } catch {
    console.error(`✗ ${f}: unparseable (stop_reason ${data.stop_reason}): ${JSON.stringify(data.content).slice(0, 300)}`);
    continue;
  }
  writeFileSync(file, JSON.stringify({ ...story, unit, grammar }, null, 1));
  console.log(`✓ ${story.titleRu}: unit ${unit} (${grammar.join(", ")})`);
}
