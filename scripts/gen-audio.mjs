// Pre-generates Russian audio with Fish Audio for every word, phrase and alphabet example.
// Needs FISH_API_KEY (and optionally FISH_VOICE_ID) in app/.env.local. Re-runs skip existing clips.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { root } from "./env.mjs";

const KEY = process.env.FISH_API_KEY;
const VOICE = process.env.FISH_VOICE_ID;
const MODEL = process.env.FISH_MODEL ?? "s3-pro";
if (!KEY) {
  console.error("Missing FISH_API_KEY in app/.env.local");
  process.exit(1);
}

const audioDir = join(root, "public/audio");
mkdirSync(audioDir, { recursive: true });
const manifestFile = join(audioDir, "manifest.json");
const manifest = existsSync(manifestFile) ? JSON.parse(readFileSync(manifestFile, "utf8")) : {};

// Must match audioKey() in src/lib/speech.ts.
const audioKey = (t) => t.replace(/\u0301/g, "").trim().toLowerCase();

const a1 = JSON.parse(readFileSync(join(root, "src/data/a1.json"), "utf8"));
const alphabet = [...readFileSync(join(root, "src/data/alphabet.ts"), "utf8").matchAll(/example: "([^"]+)"/g)].map((m) => m[1]);
const readerDir = join(root, "src/data/reader");
const reader = existsSync(readerDir)
  ? readdirSync(readerDir).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(readFileSync(join(readerDir, f), "utf8")))
  : [];
// Stress marks are for the learner's eyes; Fish places Russian stress itself.
const stripStress = (t) => t.replace(/\u0301/g, "");
const unitsDir = join(root, "src/data/units");
const unitFiles = existsSync(unitsDir) ? readdirSync(unitsDir).map((f) => JSON.parse(readFileSync(join(unitsDir, f), "utf8"))) : [];
// Must match filled() in src/components/Exercises.tsx so the "listen" button finds the clip.
const filledExercise = (item) => {
  const parts = item.answers[0].split(/\s*\/\s*/).map((p) => p.replace(/^[–—-]\s*/, ""));
  let i = 0;
  return item.prompt.replace(/___(\s*\([^)]*\))?/g, () => parts[i++] ?? parts[0]);
};
// Must match tokenAudioText() in src/data/reader.ts.
const word = (t) => t.replace(/[^\p{L}\u0301-]/gu, "").toLowerCase();
const unstressed = (t) => word(t).replace(/\u0301/g, "");
const forms = new Map();
for (const t of reader.flatMap((s) => s.sentences.flatMap((x) => x.tokens)))
  if (t.t.includes("\u0301")) forms.set(unstressed(t.t), (forms.get(unstressed(t.t)) ?? new Set()).add(word(t.t)));
const homographs = new Set([...forms].filter(([, v]) => v.size > 1).map(([k]) => k));
const tokenAudioText = (s, t) => {
  if (!homographs.has(unstressed(t.t))) return t.t;
  const i = s.tokens.indexOf(t);
  const prev = s.tokens[i - 1], next = s.tokens[i + 1];
  return prev ? `${word(prev.t)} ${word(t.t)}` : next ? `${word(t.t)} ${word(next.t)}` : t.t;
};
console.log(`${homographs.size} homographs in stories: ${[...homographs].join(", ")}`);
const texts = [
  ...alphabet,
  ...a1.units.flatMap((u) => [...u.vocab, ...u.phrases].map((v) => v.ru)),
  ...unitFiles.flatMap((f) => [
    ...(f.vocab ?? []).map((v) => v.ru),
    ...(f.phrases ?? []).map((v) => v.ru),
    ...(f.topics ?? []).flatMap((t) => t.examples ?? []).map((e) => e.ru),
    ...(f.exercises ?? []).flatMap((ex) => ex.items.map((it) => (ex.type === "translate" ? it.answers[0] : filledExercise(it)))),
  ]),
  ...reader.flatMap((s) => s.sentences.flatMap((x) => [stripStress(x.ru), ...x.tokens.map((t) => stripStress(tokenAudioText(x, t)))])),
];
const todo = [...new Map(texts.map((t) => [audioKey(t), stripStress(t)])).entries()].filter(([k]) => !manifest[k]);
console.log(`${todo.length} clips to generate (${Object.keys(manifest).length} already done)`);
if (process.env.DRY_RUN) {
  for (const [, t] of todo.slice(0, 50)) console.log(`  ${t}`);
  const pending = todo.reduce((n, [, t]) => n + Buffer.byteLength(t, "utf8"), 0);
  console.log(`Pending: ${pending} UTF-8 bytes (~$${((pending / 1e6) * 15).toFixed(2)} at s3-pro pricing).`);
  process.exit(0);
}

let bytes = 0;
for (const [i, [key, text]] of todo.entries()) {
  const file = `${createHash("sha1").update(key).digest("hex").slice(0, 12)}.mp3`;
  const body = { text, format: "mp3", language: "ru", ...(VOICE ? { reference_id: VOICE } : {}) };
  const res = await fetch("https://api.fish.audio/v1/tts", {
    method: "POST",
    headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json", model: MODEL },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    console.error(`✗ ${text}: ${res.status} ${await res.text()}`);
    if (res.status === 401 || res.status === 402) process.exit(1);
    continue;
  }
  writeFileSync(join(audioDir, file), Buffer.from(await res.arrayBuffer()));
  manifest[key] = file;
  bytes += Buffer.byteLength(text, "utf8");
  if (i % 10 === 0 || i === todo.length - 1) writeFileSync(manifestFile, JSON.stringify(manifest, null, 1));
  console.log(`${i + 1}/${todo.length} ${text}`);
}
writeFileSync(manifestFile, JSON.stringify(manifest, null, 1));
console.log(`Done. Sent ${bytes} UTF-8 bytes (~$${((bytes / 1e6) * 15).toFixed(3)} at s3-pro pricing).`);
