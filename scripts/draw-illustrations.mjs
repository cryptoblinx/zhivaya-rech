// Renders the hand-coded word illustrations to public/illustrations and maps words to files in src/data/illustrations.json.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { svg } from "./illustrations/lib.mjs";

const root = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const outDir = join(root, "public/illustrations");
const mapFile = join(root, "src/data/illustrations.json");
const bare = (s) => s.replace(/\u0301/g, "").toLowerCase().replace(/ё/g, "е").trim();

const TRANSLIT = { а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ж: "zh", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "ts", ч: "ch", ш: "sh", щ: "sch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya" };
const slug = (s) => [...s].map((c) => TRANSLIT[c] ?? (/[a-z0-9]/.test(c) ? c : "-")).join("").replace(/-+/g, "-").replace(/^-|-$/g, "");

const drawings = {};
for (const file of readdirSync(join(root, "scripts/illustrations")).filter((f) => f !== "lib.mjs")) {
  const mod = await import(`./illustrations/${file}`);
  for (const [word, draw] of Object.entries(mod.default)) {
    if (drawings[bare(word)]) throw new Error(`duplicate drawing: ${word}`);
    drawings[bare(word)] = draw;
  }
}

const map = JSON.parse(readFileSync(mapFile, "utf8"));
for (const [word, draw] of Object.entries(drawings)) {
  const file = `${slug(word)}.svg`;
  writeFileSync(join(outDir, file), svg(draw()));
  map[word] = file;
}
writeFileSync(mapFile, JSON.stringify(map, null, 1));

const wanted = JSON.parse(readFileSync(join(root, "../extracted/illustrate.json"), "utf8"));
const missing = [...new Set(wanted.map((w) => bare(w.ru)))].filter((w) => !map[w]);
console.log(`${Object.keys(drawings).length} drawn, ${Object.keys(map).length} mapped, ${missing.length} still missing`);
if (missing.length) console.log(missing.join(", "));

const cells = Object.entries(map)
  .map(([w, f]) => `<figure><img src="${f}" width="112" height="112"><figcaption>${w}</figcaption></figure>`)
  .join("");
writeFileSync(
  join(outDir, "preview.html"),
  `<!doctype html><meta charset="utf-8"><title>Illustrations</title><style>body{background:#000;color:#ccc;font:12px system-ui;margin:12px;display:flex;flex-wrap:wrap;gap:8px}figure{margin:0;text-align:center;width:112px}</style>${cells}`,
);
