// Prints the Fish Audio API credit balance and package info for the key in app/.env.local.
import "./env.mjs";

const headers = { Authorization: `Bearer ${process.env.FISH_API_KEY}` };
for (const path of ["/wallet/self/api-credit", "/wallet/self/package"]) {
  const res = await fetch(`https://api.fish.audio${path}`, { headers });
  console.log(path, res.status, (await res.text()).slice(0, 500));
}
