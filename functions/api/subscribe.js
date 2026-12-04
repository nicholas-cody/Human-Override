import { createUnsubscribeToken, sendEmail } from '../_lib/common.js';
/** Project Human Override — secure Join the Movement signup.
 *  Requires Pages environment: DB (D1) and TURNSTILE_SECRET_KEY (secret).
 *  Requires subscribers.consent_at and subscribers.consent_version columns.
 */
const CONSENT_VERSION = "join-updates-2026-11";
const reply = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
});

export async function onRequestPost({ request, env }) {
  if (!env.DB || !env.TURNSTILE_SECRET_KEY) {
    return reply({ error: "Signup is not configured yet." }, 503);
  }

  const contentType = request.headers.get("content-type") || "";
  if (!contentType.toLowerCase().startsWith("application/json")) {
    return reply({ error: "Unsupported request format." }, 415);
  }
  const sizeHeader = Number(request.headers.get("content-length") || 0);
  if (sizeHeader > 4096) return reply({ error: "Request too large." }, 413);

  let body;
  try {
    const raw = await request.text();
    if (raw.length > 4096) return reply({ error: "Request too large." }, 413);
    body = JSON.parse(raw);
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("bad JSON");
  } catch {
    return reply({ error: "Invalid request." }, 400);
  }

  // Honeypot: do not register automated forms that fill a hidden field.
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return reply({ message: "Thank you for joining Human Override." });
  }

  // Enforced server-side, not solely by the browser checkbox.
  if (body.consent !== true) {
    return reply({ error: "Please agree to receive updates before joining." }, 400);
  }
  if (typeof body.email !== "string") return reply({ error: "Enter a valid email." }, 400);
  const email = body.email.trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return reply({ error: "Enter a valid email." }, 400);
  }
  const token = typeof body.turnstileToken === "string" ? body.turnstileToken : "";
  if (!token || token.length > 2048) {
    return reply({ error: "Please complete the security verification." }, 403);
  }

  let check;
  try {
    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        secret: env.TURNSTILE_SECRET_KEY,
        response: token,
        remoteip: request.headers.get("CF-Connecting-IP") || undefined
      })
    });
    if (!response.ok) return reply({ error: "Security verification temporarily unavailable." }, 503);
    check = await response.json();
  } catch {
    return reply({ error: "Security verification temporarily unavailable." }, 503);
  }

  // Confirm the visitor passed verification on this site for this exact form.
  const expectedHost = new URL(request.url).hostname.toLowerCase();
  if (!check.success || check.action !== "signup" ||
      typeof check.hostname !== "string" || check.hostname.toLowerCase() !== expectedHost) {
    return reply({ error: "Security verification failed. Please try again." }, 403);
  }

  try {
    // Do not silently reactivate a previously unsubscribed address.
    const inserted = await env.DB.prepare(
      "INSERT INTO subscribers(email, created_at, status, consent_at, consent_version) " +
      "VALUES (?, datetime('now'), 'active', datetime('now'), ?) " +
      "ON CONFLICT(email) DO NOTHING"
    ).bind(email, CONSENT_VERSION).run();
    // Optional welcome message, only to a newly added subscriber. A verified domain,
    // email API key and signing secret are required; email outages never break signup.
    if (inserted.meta?.changes === 1 && env.RESEND_API_KEY && env.EMAIL_FROM && env.UNSUBSCRIBE_SIGNING_KEY) {
      try {
        const base = new URL(request.url).origin;
        const token = await createUnsubscribeToken(env.UNSUBSCRIBE_SIGNING_KEY, email);
        const link = base + '/unsubscribe.html?token=' + encodeURIComponent(token);
        await sendEmail(env,email,'Welcome to Project Human Override',
          'Thank you for joining the Human Override movement. We will send occasional project updates.\n\nTo unsubscribe, use this secure link (valid for 7 days):\n'+link+'\n\nYou can also manage your information at '+base+'/privacy.html');
      } catch { /* Delivery failures do not erase or reject a saved signup. */ }
    }
  } catch {
    return reply({ error: "Unable to save the signup right now." }, 503);
  }
  return reply({ message: "Thank you for joining Human Override." }, 200);
}
