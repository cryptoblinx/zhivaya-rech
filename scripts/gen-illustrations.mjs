// Draws one SVG illustration per picturable word (../extracted/illustrate.json) with Claude writing the SVG code.
// Writes public/illustrations/<hash>.svg and src/data/illustrations.json { bareWord: file }. Re-runs skip drawn words.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { root } from "./env.mjs";

const KEY = process.env.ANTHROPIC_API_KEY;
const MODEL = process.env.ILLUSTRATION_MODEL ?? "claude-sonnet-5-5";
const BATCH = 6;
const only = process.env.ONLY?.split(",");

const words = JSON.parse(readFileSync(join(root, "../extracted/illustrate.json"), "utf8")).filter((w) => !only || only.includes(w.unit));
const outDir = join(root, "public/illustrations");
mkdirSync(outDir, { recursive: true });
const mapFile = join(root, "src/data/illustrations.json");
const map = existsSync(mapFile) ? JSON.parse(readFileSync(mapFile, "utf8")) : {};
const bare = (s) => s.replace(/\u0301/g, "").toLowerCase().replace(/ё/g, "е");

const SYSTEM = `You are an illustrator who draws in hand-written SVG code for a language-learning app.
Style (keep it identical for every picture so the set feels like one family):
- viewBox="0 0 128 128", no width/height attributes.
- First element: <rect width="128" height="128" rx="28" fill="#1d1433"/> as the background tile.
- Flat vector, geometric, soft rounded forms, friendly. Big simple shapes, the subject centered and filling about 70% of the tile. A soft ground shadow ellipse (#140d24) under objects that stand on the ground.
- Palette only: #f3e9d2 cream, #ff8a65 coral, #9cc5a1 sage, #ffc857 mustard, #b98cff purple, #d9c6ff lavender, #6c4ab6 deep purple, #2c2150 night, #0e0a18 ink (small details like eyes), #ffffff highlights.
- No text, letters, numbers or symbols that need reading. No gradients, filters, images, scripts, external references or CSS. Use only rect, circle, ellipse, path, polygon, line, g. Use single quotes or double quotes consistently inside the SVG.
- Recognisable at 48px: favour silhouette and one or two telling details over fine detail. Under 60 elements.
Output format, for each word in the order given, nothing else:
=== <the Russian word exactly as given> ===
<svg ...>...</svg>`;

function valid(svg) {
  return /^<svg[^>]*viewBox="0 0 128 128"/.test(svg) && svg.endsWith("</svg>") && !/<(text|image|script|foreignObject|style)\b|href=|url\(/i.test(svg) && svg.length < 20000;
}

async function draw(batch) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 24000,
      system: SYSTEM,
      messages: [{ role: "user", content: batch.map((w) => `${w.ru} (${w.en}): ${w.scene}`).join("\n") }],
    }),
  });
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  const text = (await res.json()).content.map((b) => b.text ?? "").join("");
  const found = {};
  for (const m of text.matchAll(/===\s*(.+?)\s*===\s*(<svg[\s\S]*?<\/svg>)/g)) found[bare(m[1])] = m[2].trim().replace(/^<svg(?![^>]*xmlns)/, '<svg xmlns="http://www.w3.org/2000/svg"');
  return found;
}

const todo = words.filter((w) => !map[bare(w.ru)]).slice(0, Number(process.env.LIMIT) || undefined);
console.log(`${todo.length} illustrations to draw with ${MODEL}`);
const batches = [];
for (let i = 0; i < todo.length; i += BATCH) batches.push(todo.slice(i, i + BATCH));

let done = 0;
const worker = async () => {
  while (batches.length) {
    const batch = batches.shift();
    try {
      const found = await draw(batch);
      for (const w of batch) {
        const svg = found[bare(w.ru)];
        if (!svg || !valid(svg)) {
          console.error(`✗ ${w.ru}: ${svg ? "invalid svg" : "missing"}`);
          continue;
        }
        const file = `${createHash("sha1").update(bare(w.ru)).digest("hex").slice(0, 12)}.svg`;
        writeFileSync(join(outDir, file), svg);
        map[bare(w.ru)] = file;
        done++;
      }
      writeFileSync(mapFile, JSON.stringify(map, null, 1));
      console.log(`✓ ${batch.map((w) => w.ru).join(", ")} (${done}/${todo.length})`);
    } catch (e) {
      console.error(`✗ batch ${batch[0].ru}…: ${String(e.message).slice(0, 200)}`);
      if (/^(400|401|404)/.test(String(e.message))) process.exit(1);
    }
  }
};
await Promise.all([worker(), worker(), worker(), worker()]);
console.log(`Done. ${done} drawn.`);
