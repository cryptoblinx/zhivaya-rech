// Offline support: the app shell is refreshed from the network when online; media is kept once fetched.
const SHELL = "shell-v2";
const MEDIA = "media-v1";
const MEDIA_DIRS = ["/audio/", "/memes/", "/illustrations/", "/pages/", "/img/"];

async function cacheShell() {
  const cache = await caches.open(SHELL);
  const html = await (await fetch("./", { cache: "no-store" })).text();
  const assets = [...html.matchAll(/(?:src|href)="(\.?\/?assets\/[^"]+)"/g)].map((m) => m[1]);
  await cache.addAll(["./", "./manifest.webmanifest", "./icon.svg", "./audio/manifest.json", ...assets]);
}

self.addEventListener("install", (e) => {
  e.waitUntil(cacheShell());
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== SHELL && k !== MEDIA).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

async function cacheFirst(req, name) {
  const url = req.url;
  let res = await caches.match(url);
  if (!res) {
    // Fetch the whole file even when the player asked for a byte range, so the cached copy is complete.
    res = await fetch(url);
    if (res.status !== 200) return res;
    (await caches.open(name)).put(url, res.clone());
  }
  const range = req.headers.get("range");
  return range ? partial(res, range) : res;
}

// Safari only plays cached audio when byte-range requests get a proper 206 answer.
async function partial(res, range) {
  const blob = await res.blob();
  const [, from, to] = /bytes=(\d*)-(\d*)/.exec(range) ?? [];
  const start = Number(from) || 0;
  const end = to ? Math.min(Number(to), blob.size - 1) : blob.size - 1;
  return new Response(blob.slice(start, end + 1), {
    status: 206,
    headers: {
      "Content-Type": res.headers.get("Content-Type") ?? "application/octet-stream",
      "Content-Range": `bytes ${start}-${end}/${blob.size}`,
      "Content-Length": String(end - start + 1),
      "Accept-Ranges": "bytes",
    },
  });
}

async function networkFirst(req) {
  try {
    const res = await fetch(req);
    if (res.ok) (await caches.open(SHELL)).put(req, res.clone());
    return res;
  } catch {
    return (await caches.match(req)) ?? (await caches.match("./"));
  }
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  const path = url.pathname.slice(new URL(self.registration.scope).pathname.length - 1);
  if (path.startsWith("/api/")) return;
  // The clip list changes whenever audio is regenerated, so it is treated like the shell.
  if (path === "/audio/manifest.json") return e.respondWith(networkFirst(req));
  if (MEDIA_DIRS.some((d) => path.startsWith(d))) return e.respondWith(cacheFirst(req, MEDIA));
  // Vite puts a content hash in every built asset name, so a cached copy never goes stale.
  if (path.startsWith("/assets/")) return e.respondWith(cacheFirst(req, SHELL));
  e.respondWith(networkFirst(req));
});
