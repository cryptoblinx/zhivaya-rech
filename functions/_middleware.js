// Password gate for the whole site. APP_PASSWORD is a Pages secret; the cookie holds an HMAC of it, never the password.
const COOKIE = "zr_auth";
const YEAR = 60 * 60 * 24 * 365;

async function token(password) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(password), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode("zhivaya-rech-v1"));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function same(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

const page = (message, status) =>
  new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#000000"><title>Живая речь</title>
<style>
  :root { color-scheme: dark; }
  body { margin: 0; min-height: 100dvh; display: grid; place-items: center; background: #000; color: #eee; font: 16px/1.5 system-ui, sans-serif; }
  form { display: grid; gap: 16px; width: min(320px, 86vw); }
  h1 { margin: 0; font-size: 28px; color: #b98cff; }
  label { display: grid; gap: 6px; font-size: 14px; color: #bbb; }
  input { font: inherit; padding: 14px 16px; border-radius: 14px; border: 1px solid #4a3a66; background: #120c1e; color: #fff; }
  input:focus-visible { outline: 2px solid #b98cff; outline-offset: 2px; }
  button { font: inherit; font-weight: 600; min-height: 48px; border: 0; border-radius: 24px; background: #b98cff; color: #1e0045; cursor: pointer; }
  p { margin: 0; color: #ffb4ab; font-size: 14px; min-height: 21px; }
</style></head><body>
<form method="post" action="/__login">
  <h1>Живая речь</h1>
  <label>Password<input type="password" name="password" autocomplete="current-password" autofocus required></label>
  <p role="alert">${message}</p>
  <button type="submit">Enter</button>
</form></body></html>`,
    { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } },
  );

export async function onRequest({ request, env, next }) {
  const password = env.APP_PASSWORD;
  if (!password) return page("The site password is not set yet.", 503);
  const expected = await token(password);
  const url = new URL(request.url);

  if (url.pathname === "/__login" && request.method === "POST") {
    const given = String((await request.formData()).get("password") ?? "");
    if (!same(await token(given), expected)) return page("Wrong password.", 401);
    return new Response(null, {
      status: 303,
      headers: { Location: "/", "Set-Cookie": `${COOKIE}=${expected}; Max-Age=${YEAR}; Path=/; HttpOnly; Secure; SameSite=Lax` },
    });
  }

  const cookie = (request.headers.get("Cookie") ?? "").split(/;\s*/).find((c) => c.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1) ?? "";
  if (same(cookie, expected)) return next();
  return page("", 401);
}
