// Picks reaction memes from the user's album (extracted/memes) by emotion tag and downloads the small animated Giphy WebP.
// Writes public/memes/<id>.webp and src/data/memes.json. Re-runs skip files already downloaded.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { root } from "./env.mjs";

const album = join(root, "../extracted/memes");
const memes = JSON.parse(readFileSync(join(album, "memes.json"), "utf8"));
const emotions = JSON.parse(readFileSync(join(album, "jev.json"), "utf8"));

export const MOODS = {
  win: ["victoria", "aprobado", "baile", "chulería", "poder"],
  fail: ["decepción", "vergüenza", "derrota", "tristeza", "rechazo"],
  wow: ["sorpresa", "revelación"],
  laugh: ["risa", "risa malvada"],
  think: ["pensar", "duda", "sospecha"],
  nervous: ["nervios", "miedo"],
  love: ["amor", "amistad"],
};
const PER_MOOD = 60;
const MIN_SCORE = 0.7;

const picked = Object.fromEntries(Object.keys(MOODS).map((m) => [m, []]));
for (const m of memes) {
  if (m.type === "green-screen-youtube") continue;
  const tags = emotions[m.id];
  if (!tags) continue;
  let best = null;
  for (const [mood, names] of Object.entries(MOODS))
    for (const n of names) if ((tags[n] ?? 0) >= MIN_SCORE && (!best || tags[n] > best.score)) best = { mood, score: tags[n] };
  if (best) picked[best.mood].push({ id: m.id, mood: best.mood, score: best.score, title: m.title, giphy: m.src.replace(/\/$/, "").split("-").pop().split("/").pop() });
}

const outDir = join(root, "public/memes");
mkdirSync(outDir, { recursive: true });
const result = [];
for (const [mood, list] of Object.entries(picked)) {
  const top = list.sort((a, b) => b.score - a.score).slice(0, PER_MOOD);
  let ok = 0;
  for (const m of top) {
    const file = join(outDir, `${m.id}.webp`);
    if (!existsSync(file)) {
      const res = await fetch(`https://media.giphy.com/media/${m.giphy}/200.webp`, { headers: { "User-Agent": "Mozilla/5.0" } });
      if (!res.ok) {
        console.error(`✗ ${m.title}: ${res.status}`);
        continue;
      }
      const buf = Buffer.from(await res.arrayBuffer());
      // Very large clips slow the feedback moment down; skip them.
      if (buf.length > 700_000) continue;
      writeFileSync(file, buf);
    }
    result.push({ id: m.id, mood, title: m.title });
    ok++;
  }
  console.log(`${mood}: ${ok} of ${list.length} candidates`);
}
writeFileSync(join(root, "src/data/memes.json"), JSON.stringify(result, null, 1));
