// Generates homograph pairs with different stress-hint notations to learn which one Fish follows.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { root } from "./env.mjs";

const out = join(root, "../extracted/stress-test");
mkdirSync(out, { recursive: true });
const PAIRS = [["до́ма", "дома́"], ["ре́ки", "реки́"], ["мо́ря", "моря́"], ["за́мок", "замо́к"], ["му́ка", "мука́"]];
const NOTATIONS = {
  plain: (w) => w.replace(/\u0301/g, ""),
  acute: (w) => w,
  plus: (w) => w.replace(/([аеёиоуыэюя])\u0301/, "+$1"),
  upper: (w) => w.replace(/([аеёиоуыэюя])\u0301/, (_, v) => v.toUpperCase()),
};

for (const pair of PAIRS) {
  for (const [name, fn] of Object.entries(NOTATIONS)) {
    for (const [i, word] of pair.entries()) {
      if (name === "plain" && i) continue;
      const res = await fetch("https://api.fish.audio/v1/tts", {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.FISH_API_KEY}`, "Content-Type": "application/json", model: "s2.1-pro-free" },
        body: JSON.stringify({ text: fn(word), format: "mp3", language: "ru", ...(process.env.FISH_VOICE_ID ? { reference_id: process.env.FISH_VOICE_ID } : {}) }),
      });
      if (!res.ok) throw new Error(`${word} ${name}: ${res.status}`);
      writeFileSync(join(out, `${pair[0].replace(/\u0301/g, "")}_${name}_${i}.mp3`), Buffer.from(await res.arrayBuffer()));
      console.log(name, fn(word));
    }
  }
}
