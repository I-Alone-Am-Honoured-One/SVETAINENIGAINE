// Cloudflare Pages Function: GET /api/export?token=...
// Downloads the waitlist as CSV. Only the SHA-256 hash of the secret token is kept here,
// so the repo can stay public. Nothing is logged.

const TOKEN_SHA256 = "0878c39b602af2569b68d78479a4d8032f0dbe584564f2da57ff6cc87d0e1bb5";

async function sha256(s) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function cell(v) {
  v = String(v == null ? "" : v);
  if (/^[=+\-@]/.test(v)) v = "'" + v; // keep spreadsheets from running it as a formula
  return '"' + v.replace(/"/g, '""') + '"';
}

export async function onRequestGet({ request, env }) {
  const token = new URL(request.url).searchParams.get("token") || "";
  if (!token || (await sha256(token)) !== TOKEN_SHA256) return new Response("Not found", { status: 404 });
  if (!env.SIGNUPS) return new Response("Storage not set up", { status: 503 });

  const rows = [];
  let cursor;
  do {
    const page = await env.SIGNUPS.list({ prefix: "email:", cursor: cursor });
    const values = await Promise.all(page.keys.map((k) => env.SIGNUPS.get(k.name)));
    values.forEach((v) => { try { if (v) rows.push(JSON.parse(v)); } catch (e) {} });
    cursor = page.list_complete ? null : page.cursor;
  } while (cursor);

  rows.sort((a, b) => String(a.at).localeCompare(String(b.at)));
  const csv = "\ufeffemail,signed_up_utc,language,country,page\r\n" +
    rows.map((r) => [r.email, r.at, r.lang, r.country, r.page].map(cell).join(",")).join("\r\n") + "\r\n";
  const day = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": 'attachment; filename="bites-gains-waitlist-' + day + '.csv"',
      "cache-control": "no-store",
      "x-robots-tag": "noindex",
    },
  });
}
