// Joins a story's existing sentence clips into one MP3 under fish-manual/, to compare against hand-made narration.
// Usage: node scripts/join-story-audio.mjs <story id>
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const id = process.argv[2];
const story = JSON.parse(readFileSync(join(root, "src/data/reader", `${id}.json`), "utf8"));
const manifest = JSON.parse(readFileSync(join(root, "public/audio/manifest.json"), "utf8"));
const key = (t) => t.replace(/\u0301/g, "").trim().toLowerCase();

const files = story.sentences.map((s) => manifest[key(s.ru)]);
const missing = story.sentences.filter((_, i) => !files[i]);
if (missing.length) throw new Error(`${missing.length} sentences have no clip yet`);

const list = join(root, "../fish-manual", `${id}.list.txt`);
writeFileSync(list, files.map((f) => `file '${join(root, "public/audio", f).replace(/\\/g, "/")}'`).join("\n"));
const out = join(root, "../fish-manual", `${id}.free.mp3`);
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", list, "-c", "copy", out]);
console.log(out);
