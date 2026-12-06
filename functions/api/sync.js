// Progress backup for the single learner behind the password gate (../_middleware.js). Recordings never come here.
const KEY = "progress";
const MAX_BYTES = 4_000_000;

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

export async function onRequestGet({ env }) {
  if (!env.SYNC) return json({ error: "Backup storage is not connected." }, 503);
  const raw = await env.SYNC.get(KEY);
  return raw ? new Response(raw, { headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } }) : json(null);
}

export async function onRequestPut({ request, env }) {
  if (!env.SYNC) return json({ error: "Backup storage is not connected." }, 503);
  const raw = await request.text();
  if (raw.length > MAX_BYTES) return json({ error: "Backup too large." }, 413);
  let snap;
  try {
    snap = JSON.parse(raw);
  } catch {
    return json({ error: "Bad backup." }, 400);
  }
  if (snap?.v !== 1 || typeof snap.at !== "string" || typeof snap.local !== "object" || !Array.isArray(snap.takes)) return json({ error: "Bad backup." }, 400);
  await env.SYNC.put(KEY, raw);
  return json({ ok: true, at: snap.at });
}
