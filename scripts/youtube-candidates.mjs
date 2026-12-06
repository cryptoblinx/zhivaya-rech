// Searches YouTube for each grammar topic and saves the top results for hand-picking.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { root } from "./env.mjs";

const a1 = JSON.parse(readFileSync(join(root, "src/data/a1.json"), "utf8"));
const file = join(root, "../extracted/youtube-candidates.json");
const out = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};

function results(html) {
  const json = html.match(/var ytInitialData = (\{.+?\});<\/script>/s)?.[1];
  if (!json) return [];
  const found = [];
  const walk = (o) => {
    if (!o || typeof o !== "object") return;
    if (o.videoRenderer) {
      const v = o.videoRenderer;
      found.push({
        id: v.videoId,
        title: v.title?.runs?.map((r) => r.text).join("") ?? "",
        channel: v.ownerText?.runs?.[0]?.text ?? "",
        length: v.lengthText?.simpleText ?? "",
        views: v.viewCountText?.simpleText ?? "",
      });
      return;
    }
    Object.values(o).forEach(walk);
  };
  walk(JSON.parse(json));
  return found;
}

const QUERIES = {
  "1.1": "russian кто это что это lesson beginners",
  "1.3": "russian personal pronouns я ты он она lesson",
  "2.1": "russian first conjugation verbs present tense",
  "2.4": "russian меня зовут how to introduce yourself lesson",
  "3.2": "russian у меня есть I have lesson",
  "5.5": "russian weather идёт дождь lesson",
  "9.1": "russian adjectives endings lesson beginners",
  "10.4": "russian как дела how are you lesson",
};

for (const u of a1.units.filter((x) => x.topics?.length)) {
  for (const t of u.topics) {
    const q = QUERIES[t.code] ?? `learn russian ${t.title.replace(/[«»]/g, "")} lesson`;
    const key = `${u.id}:${t.code}`;
    if (out[key]?.results.length && out[key].query === q) continue;
    const html = await fetch(`https://www.youtube.com/results?search_query=${encodeURIComponent(q)}&hl=en&gl=US`, {
      headers: { "Accept-Language": "en-US,en", Cookie: "CONSENT=YES+1; SOCS=CAI" },
    }).then((r) => r.text(), () => "");
    out[key] = { topic: t.title, query: q, results: results(html).slice(0, 8) };
    console.log(`${t.code} ${t.title}`);
    for (const r of out[key].results.slice(0, 5)) console.log(`   ${r.id} | ${r.channel} | ${r.length} | ${r.views} | ${r.title}`);
    writeFileSync(file, JSON.stringify(out, null, 1));
    await new Promise((r) => setTimeout(r, 1500));
  }
}
