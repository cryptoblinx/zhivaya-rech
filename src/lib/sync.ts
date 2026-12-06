import { create } from "zustand";
import { useSrs } from "./srs";
import { allTakes, deleteTake, DELETED_KEY, onTakesChanged, putTakes, type Take } from "./voice";

/* Backs up progress to Cloudflare KV (functions/api/sync.js) and restores it on any device.
   Recordings stay on the phone: only their results travel. */

type TakeMeta = Omit<Take, "audio">;
type Snapshot = { v: 1; at: string; local: Record<string, string>; takes: TakeMeta[]; deleted: string[] };
type Meta = { syncedAt?: string; syncedHash?: string; lastHash?: string; changedAt?: string };

const SRS_KEY = "ru-srs-v1";
const META_KEY = "zr-sync-meta";
const ENDPOINT = "api/sync";

export type SyncStatus = { state: "idle" | "syncing" | "offline" | "error"; at?: string; message?: string };
export const useSync = create<SyncStatus>()(() => ({ state: "idle", at: readMeta().syncedAt }));

function readMeta(): Meta {
  try {
    return JSON.parse(localStorage.getItem(META_KEY) ?? "{}");
  } catch {
    return {};
  }
}
const writeMeta = (m: Meta) => localStorage.setItem(META_KEY, JSON.stringify(m));

const synced = (k: string) => k === SRS_KEY || (k.startsWith("zr-") && !k.startsWith("zr-sync"));

function hash(s: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(36) + s.length.toString(36);
}

async function collect(): Promise<Omit<Snapshot, "v" | "at">> {
  const local: Record<string, string> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)!;
    if (synced(k)) local[k] = localStorage.getItem(k)!;
  }
  const deleted: string[] = JSON.parse(local[DELETED_KEY] ?? "[]");
  const takes = (await allTakes().catch(() => [] as Take[])).map(({ audio: _audio, ...meta }) => meta).sort((a, b) => a.id.localeCompare(b.id));
  return { local, takes, deleted };
}

const contentHash = (c: Omit<Snapshot, "v" | "at">) => hash(JSON.stringify([Object.entries(c.local).sort(([a], [b]) => a.localeCompare(b)), c.takes, c.deleted]));

/* ---------- Merging two copies of the progress ---------- */

type Persisted = { state: Record<string, any>; version?: number }; // eslint-disable-line @typescript-eslint/no-explicit-any

const parse = (raw?: string): Persisted | null => {
  try {
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

function mergeRecords<T>(a: Record<string, T> = {}, b: Record<string, T> = {}, pick: (x: T, y: T) => T) {
  const out: Record<string, T> = { ...b, ...a };
  for (const k of Object.keys(a)) if (k in b) out[k] = pick(a[k], b[k]);
  return out;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
function mergeSrs(a: Persisted, b: Persisted, preferA: boolean): Persisted {
  const x = a.state, y = b.state;
  const newerCard = (p: any, q: any) => ((p.last_review ?? "") > (q.last_review ?? "") || ((p.last_review ?? "") === (q.last_review ?? "") && p.reps >= q.reps) ? p : q);
  const seen = new Set<string>();
  const mistakes = [...(y.mistakes ?? []), ...(x.mistakes ?? [])]
    .filter((m: any) => { const k = `${m.at}|${m.prompt}`; return !seen.has(k) && !!seen.add(k); })
    .sort((m: any, n: any) => m.at.localeCompare(n.at))
    .slice(-80);
  const pref = preferA ? x : y, other = preferA ? y : x;
  return {
    version: a.version ?? b.version,
    state: {
      ...other,
      ...pref,
      cards: mergeRecords(x.cards, y.cards, newerCard),
      custom: { ...y.custom, ...x.custom },
      readStories: mergeRecords(x.readStories, y.readStories, (p: string, q: string) => (p < q ? p : q)),
      achievements: mergeRecords(x.achievements, y.achievements, (p: string, q: string) => (p < q ? p : q)),
      exercises: mergeRecords(x.exercises, y.exercises, (p: any, q: any) => (p.best >= q.best ? p : q)),
      xp: mergeRecords(x.xp, y.xp, (p: number, q: number) => Math.max(p, q)),
      days: mergeRecords(x.days, y.days, (p: any, q: any) => ({ reviews: Math.max(p.reviews, q.reviews), learned: Math.max(p.learned, q.learned) })),
      speech: { takes: Math.max(x.speech?.takes ?? 0, y.speech?.takes ?? 0), best: Math.max(x.speech?.best ?? 0, y.speech?.best ?? 0) },
      mistakes,
    },
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

function merge(local: Omit<Snapshot, "v" | "at">, remote: Snapshot, preferLocal: boolean): Omit<Snapshot, "v" | "at"> {
  const out: Record<string, string> = preferLocal ? { ...remote.local, ...local.local } : { ...local.local, ...remote.local };
  const a = parse(local.local[SRS_KEY]), b = parse(remote.local[SRS_KEY]);
  if (a && b) out[SRS_KEY] = JSON.stringify(mergeSrs(a, b, preferLocal));
  const deleted = [...new Set([...local.deleted, ...remote.deleted])];
  out[DELETED_KEY] = JSON.stringify(deleted);
  const gone = new Set(deleted);
  const takes = new Map<string, TakeMeta>();
  for (const t of [...remote.takes, ...local.takes]) if (!gone.has(t.id)) takes.set(t.id, t);
  return { local: out, takes: [...takes.values()].sort((p, q) => p.id.localeCompare(q.id)), deleted };
}

async function apply(next: Omit<Snapshot, "v" | "at">, current: Omit<Snapshot, "v" | "at">) {
  for (const [k, v] of Object.entries(next.local)) if (current.local[k] !== v) localStorage.setItem(k, v);
  if (next.local[SRS_KEY] !== current.local[SRS_KEY]) await useSrs.persist.rehydrate();
  const have = new Set(current.takes.map((t) => t.id));
  await putTakes(next.takes.filter((t) => !have.has(t.id)) as Take[]);
  for (const id of next.deleted) if (have.has(id)) await deleteTake(id);
}

/* ---------- Sync loop ---------- */

let running: Promise<void> | null = null;

export function syncNow() {
  running ??= run().finally(() => (running = null));
  return running;
}

async function run() {
  useSync.setState({ state: "syncing", message: undefined });
  try {
    const meta = readMeta();
    let local = await collect();
    const localHash = contentHash(local);
    if (localHash !== meta.lastHash) {
      meta.lastHash = localHash;
      meta.changedAt = new Date().toISOString();
    }

    const res = await fetch(ENDPOINT, { cache: "no-store" });
    if (!res.ok || !res.headers.get("content-type")?.includes("json")) throw new Error(res.status === 401 ? "Log in again to back up." : `Backup unavailable (${res.status}).`);
    const remote: Snapshot | null = await res.json();

    const remoteChanged = !!remote && remote.at !== meta.syncedAt;
    const localChanged = localHash !== meta.syncedHash;

    if (remote && remoteChanged) {
      // A device that never synced takes the backup's settings; otherwise the most recent edit wins.
      const preferLocal = !!meta.syncedAt && localChanged && (meta.changedAt ?? "") >= remote.at;
      const merged = localChanged ? merge(local, remote, preferLocal) : { local: { ...local.local, ...remote.local }, takes: merge(local, remote, false).takes, deleted: remote.deleted };
      await apply(merged, local);
      local = await collect();
    }

    const finalHash = contentHash(local);
    let at = remote?.at;
    if (!remote || finalHash !== contentHash(remote)) {
      at = new Date().toISOString();
      const put = await fetch(ENDPOINT, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ v: 1, at, ...local } satisfies Snapshot) });
      if (!put.ok) throw new Error(`Backup failed (${put.status}).`);
    }
    writeMeta({ syncedAt: at, syncedHash: finalHash, lastHash: finalHash, changedAt: meta.changedAt });
    useSync.setState({ state: "idle", at });
  } catch (e) {
    useSync.setState({ state: navigator.onLine ? "error" : "offline", message: (e as Error).message });
  }
}

let started = false;

/** Syncs on open, every 30 s while open, when the app is hidden or shown, and soon after progress changes. */
export function startSync() {
  if (started || import.meta.env.MODE === "test") return;
  started = true;
  setTimeout(syncNow, 1500);
  setInterval(() => document.visibilityState === "visible" && syncNow(), 30_000);
  document.addEventListener("visibilitychange", () => syncNow());
  addEventListener("online", () => syncNow());
  let soon: ReturnType<typeof setTimeout> | undefined;
  const later = () => {
    clearTimeout(soon);
    soon = setTimeout(syncNow, 4000);
  };
  useSrs.subscribe(later);
  onTakesChanged(later);
}
