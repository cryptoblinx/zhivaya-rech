// Writes paste-ready story texts for generating narration by hand in the Fish Audio web app.
// Usage: node scripts/prepare-fish-manual.mjs <story id or Russian title> ... | all
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const readerDir = join(root, "src/data/reader");
const outDir = join(root, "../fish-manual");
mkdirSync(join(outDir, "in"), { recursive: true });

const strip = (s) => s.replace(/\u0301/g, "").trim();
const stories = readdirSync(readerDir).map((f) => JSON.parse(readFileSync(join(readerDir, f), "utf8")));
const wanted = process.argv.slice(2);
const picked = wanted.includes("all") ? stories : stories.filter((s) => wanted.some((w) => s.id === w || strip(s.titleRu) === w));
if (!picked.length) throw new Error(`no story matches ${wanted.join(", ")}`);

for (const s of picked) {
  writeFileSync(join(outDir, `${s.id}.txt`), s.sentences.map((x) => strip(x.ru)).join("\n\n") + "\n");
  const chars = s.sentences.reduce((n, x) => n + strip(x.ru).length, 0);
  console.log(`${s.id}.txt  ${strip(s.titleRu)}  (${s.sentences.length} sentences, ${chars} chars)`);
}
