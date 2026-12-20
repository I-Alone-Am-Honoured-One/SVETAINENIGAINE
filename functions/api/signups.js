// Cloudflare Pages Function: /api/signups
// Backs the private sign-ups page at /admin/. The page sends the secret key as
// "Authorization: Bearer <key>". Only the SHA-256 hash of the key is kept here,
// so the repo can stay public. Wrong or missing key: 404, as if nothing is here.
//   GET                -> { count, signups: [{ email, at, lang, country, page }] }, newest first
//   DELETE ?email=...  -> removes that one sign-up (the page asks to confirm first)

const KEY_SHA256 = "d0f3bee668f48a164f4c5241d09f4753527d8feb75e688de34adcb7cde6ef087";

async function sha256(s) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function json(body, status) {
  return new Response(JSON.stringify(body), {
    status: status || 200,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" },
  });
}

async function allowed(request) {
  const h = request.headers.get("authorization") || "";
  const key = h.startsWith("Bearer ") ? h.slice(7).trim() : "";
  return !!key && (await sha256(key)) === KEY_SHA256;
}

export async function onRequestDelete({ request, env }) {
  if (!(await allowed(request))) return new Response("Not found", { status: 404 });
  if (!env.SIGNUPS) return json({ error: "storage not set up" }, 503);
  const email = String(new URL(request.url).searchParams.get("email") || "").trim().toLowerCase();
  if (!email || email.length > 254) return json({ error: "no email" }, 400);
  await env.SIGNUPS.delete("email:" + email);
  return json({ ok: true });
}

export async function onRequestGet({ request, env }) {
  if (!(await allowed(request))) return new Response("Not found", { status: 404 });
  if (!env.SIGNUPS) return json({ error: "storage not set up" }, 503);

  const rows = [];
  let cursor;
  do {
    const page = await env.SIGNUPS.list({ prefix: "email:", cursor: cursor });
    const values = await Promise.all(page.keys.map((k) => env.SIGNUPS.get(k.name)));
    values.forEach((v, i) => {
      try { if (v) rows.push(JSON.parse(v)); } catch (e) { rows.push({ email: page.keys[i].name.slice(6) }); }
    });
    cursor = page.list_complete ? null : page.cursor;
  } while (cursor);

  rows.sort((a, b) => String(b.at || "").localeCompare(String(a.at || "")));
  return json({ count: rows.length, signups: rows });
}

export function onRequest() {
  return new Response("Not found", { status: 404 });
}
