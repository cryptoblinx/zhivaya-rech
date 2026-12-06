// Finds one openly licensed picture per concrete word via Openverse and stores it under public/img.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const a1 = JSON.parse(readFileSync(join(root, "src/data/a1.json"), "utf8"));
const outFile = join(root, "src/data/images.json");
const imgDir = join(root, "public/img");
mkdirSync(imgDir, { recursive: true });
const images = existsSync(outFile) ? JSON.parse(readFileSync(outFile, "utf8")) : {};

const SKIP = /^(to |I$|you$|he$|she$|it$|we$|they$|me$|him$|her$|us$|them$|now$|here|there|often|seldom|usually|always|sometimes)/i;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const rejectedFile = join(root, "src/data/images-rejected.json");
const rejected = new Set(existsSync(rejectedFile) ? JSON.parse(readFileSync(rejectedFile, "utf8")) : []);
const words = a1.units.flatMap((u) => u.vocab).filter((w) => !SKIP.test(w.en) && !images[w.ru] && !rejected.has(w.ru));
console.log(`${words.length} words to look up`);

for (const [i, w] of words.entries()) {
  const query = w.en.split("/")[0].replace(/^(a|an|the)\s+/i, "").trim();
  const url = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(query)}&page_size=5&mature=false&aspect_ratio=square,wide`;
  try {
    const res = await fetch(url, { headers: { "User-Agent": "personal-russian-study-app" } });
    if (res.status === 429) {
      console.log("rate limited, waiting 60s");
      await sleep(60000);
      continue;
    }
    const hit = (await res.json()).results?.find((r) => r.thumbnail);
    if (!hit) {
      console.log(`no image: ${w.ru} (${query})`);
      continue;
    }
    const img = await fetch(hit.thumbnail);
    if (!img.ok) continue;
    const file = `${String(Object.keys(images).length).padStart(3, "0")}.jpg`;
    writeFileSync(join(imgDir, file), Buffer.from(await img.arrayBuffer()));
    images[w.ru] = {
      src: `img/${file}`,
      credit: `${hit.creator ?? "Unknown"} · ${hit.license.toUpperCase()} ${hit.license_version ?? ""}`.trim(),
    };
    writeFileSync(outFile, JSON.stringify(images, null, 1));
    console.log(`${i + 1}/${words.length} ${w.ru} → ${query}`);
  } catch (e) {
    console.log(`error ${w.ru}: ${e.message}`);
  }
  await sleep(1500);
}
