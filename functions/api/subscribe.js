// Cloudflare Pages Function: POST /api/subscribe
// Saves launch-list sign-ups in the KV namespace bound as SIGNUPS.
// Each key is the email address, so the list in the Cloudflare dashboard
// (Workers & Pages > KV > the namespace) reads as the sign-up list.

const EMAIL = /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[a-z]{2,}$/i;

function json(body, status) {
  return new Response(JSON.stringify(body), {
    status: status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

export async function onRequestPost({ request, env }) {
  if (!env.SIGNUPS) return json({ ok: false, error: "storage not set up" }, 503);

  let email = "", lang = "", page = "";
  try {
    const type = request.headers.get("content-type") || "";
    if (type.includes("application/json")) {
      const data = await request.json();
      email = data.email; lang = data.lang; page = data.page;
    } else {
      const form = await request.formData();
      email = form.get("email"); lang = form.get("lang"); page = form.get("page");
      if (form.get("website")) return json({ ok: true }, 200); // honeypot: bots fill hidden fields
    }
  } catch (e) {
    return json({ ok: false, error: "bad request" }, 400);
  }

  // simple rate limit: at most 10 sign-ups a minute from one address (KV keeps it about 2 minutes)
  const ip = request.headers.get("cf-connecting-ip") || "";
  if (ip) {
    const rl = "rl:" + ip + ":" + Math.floor(Date.now() / 60000);
    const n = parseInt((await env.SIGNUPS.get(rl)) || "0", 10);
    if (n >= 10) return json({ ok: false, error: "too many" }, 429);
    await env.SIGNUPS.put(rl, String(n + 1), { expirationTtl: 120 });
  }

  email = String(email || "").trim().toLowerCase();
  if (email.length > 254 || !EMAIL.test(email)) return json({ ok: false, error: "invalid email" }, 400);

  const key = "email:" + email;
  const existing = await env.SIGNUPS.get(key);
  if (!existing) {
    await env.SIGNUPS.put(key, JSON.stringify({
      email: email,
      lang: lang === "lt" ? "lt" : "en",
      page: String(page || "").slice(0, 100),
      country: (request.cf && request.cf.country) || "",
      at: new Date().toISOString(),
    }));
  }
  return json({ ok: true }, 200);
}

export function onRequest() {
  return json({ ok: false, error: "method not allowed" }, 405);
}
