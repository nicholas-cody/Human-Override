# Human Override — one-upload operational website package (December 2026)

## What is included

- Approved cyan-and-black layout; no fingerprint; Earth hero; responsive navigation
- Mission's three animated orbiting dots (with reduced-motion accessibility)
- What We Stand For and Our Proposed Plan
- Four HD issue-card photographs
- Working Cloudflare D1 / Turnstile signup code with consent evidence and honeypot protection
- Privacy policy, privacy request form, and secure unsubscribe confirmation route
- Optional welcome and unsubscribe-verification emails when you configure Resend
- Support the Project checkout links configured via Cloudflare variables (no code upload to change them)
- No exposed database records, no public admin endpoint, no private API keys in source

## ONE-TIME DEPLOYMENT

1. Do a backup of the current GitHub repo and Cloudflare deployment.
2. Keep your existing Pages project with D1 binding `DB` and encrypted `TURNSTILE_SECRET_KEY`.
3. **Before deploying, migrate your EXISTING D1 database ONCE:** in Cloudflare D1 Console for `human-override-supporters`, execute the statements in `migrations/dec-2026-final-one-time.sql` (not schema.sql). Your database already has `consent_at` and `consent_version` and you must NOT add them again.
4. Verify with `PRAGMA table_info(subscribers);` that `unsubscribed_at` exists. Run `SELECT name FROM sqlite_master WHERE type='table' AND name='privacy_requests';` to check the privacy table.
5. Upload the extracted contents of the ZIP to the **root** of the connected GitHub repository (not the ZIP itself). Preserve the `functions/` directory. Commit to your configured production branch and check Pages deployment success.
6. Run one real signup and inspect D1. Visit /privacy.html and submit a test request, then inspect `privacy_requests`.

**If you forget the SQL migration:** existing signup should continue to work, but privacy request / unsubscribe features will not work until the new table and column exist. Do not skip step 3.

## Settings you can add later WITHOUT changing website files

All are in Cloudflare Pages project > Settings > Variables and Secrets; you may have to **redeploy the same commit** after changing settings (not upload new files).

**Already configured (keep unchanged):** D1 binding `DB`, encrypted secret `TURNSTILE_SECRET_KEY`, and the public Turnstile site key already in index.html.

**Optional contributions:**
- `GOFUNDME_URL` or `SUPPORT_URL` (Text) — a verified HTTPS fundraiser/checkout landing page. This activates the Support the Project button for all amounts; contributors choose their amount at the provider.
- Optional `SUPPORT_URL_10`, `SUPPORT_URL_25`, `SUPPORT_URL_50`, `SUPPORT_URL_100`, `SUPPORT_URL_OTHER` (Text) — separate hosted checkout URLs, only if the payment provider supports them.
- No checkout is active until a real link is supplied. There is no made-up payment link; this site never processes card numbers.

**Optional automated unsubscribe confirmation / welcome email:**
- `RESEND_API_KEY` (encrypted Secret) — from Resend, after you have created an account.
- `EMAIL_FROM` (Text) — a sending address on a domain you've verified with Resend. The address must be authorized to send.
- `UNSUBSCRIBE_SIGNING_KEY` (encrypted Secret) — your own random 32+ byte secret, generated and stored only in Cloudflare; do not put in GitHub or messages. Treat this as a long-lived key.
- Verify your sending domain's DNS in Resend before relying on automated email delivery. As soon as those 3 values are set, *new* subscribers receive a welcome email with a short-lived opt-out link; privacy-page unsubscribe requests get a verification email. The link is cryptographically signed and expires after seven days. Requests for access/deletion are always queued for manual identity verification and review.
- Without Resend, the privacy request form **still records requests in D1**, but cannot mail confirmation links or automatically unsubscribe. **Check the queue regularly and manually process verified requests.** Do not claim automatic email unsubscribe is enabled before configuring the provider.
- If you use a separate newsletter service, make sure you synchronize suppressions from D1 before every mailing; sending promotional newsletters is a separate integration, not enabled by this package.

## Supporter management: use the Cloudflare D1 Console (no exposed public dashboard)

Count active supporters:
```sql
SELECT COUNT(*) AS active_supporters FROM subscribers WHERE status='active';
```
Review last signups:
```sql
SELECT email, created_at, consent_at, consent_version, status FROM subscribers ORDER BY id DESC LIMIT 25;
```
Review privacy requests regularly:
```sql
SELECT id, email, request_type, status, created_at FROM privacy_requests WHERE status IN ('pending','link_sent') ORDER BY id DESC;
```
After confirming ownership of an unsubscribe request, use the following with a substituted address:
```sql
UPDATE subscribers SET status='unsubscribed', unsubscribed_at=COALESCE(unsubscribed_at,datetime('now')) WHERE email='verified-address@example.com';
UPDATE privacy_requests SET status='completed', resolved_at=datetime('now') WHERE email='verified-address@example.com' AND request_type='unsubscribe';
```
For deletion and access requests, independently verify the requester controls the address before providing data or deleting records. Consult professional privacy/compliance guidance if needed. Update request status to completed after processing.

## Production checks

- Visit home page and review header (no fingerprint), HD issue images, orbit animation (and reduced motion), Stand and Plan sections, and mobile navigation.
- Signup: missing consent and invalid Turnstile must reject; valid signup must persist email and consent fields. The original working signup flow is intentionally preserved.
- Privacy request: with a valid Turnstile privacy challenge, a request should appear in D1; check `/privacy.html` works. Confirm bot requests are rejected.
- Optional email sender: verify domain/DNS, send a request, open link from inbox, confirm unsubscribe, check `status='unsubscribed'` and `unsubscribed_at`.
- Contributions: empty links leave the support button disabled; after configuring a real HTTPS URL and redeploying settings, it should open the external secure checkout in a new tab.
- Configure an optional Cloudflare WAF rate-limiting rule for `/api/subscribe` and `/api/privacy-request` if available on your plan. Keep the privacy requests list private.

## Safety notes

- Private email addresses are never exposed by public API routes. Public `/api/config` exposes **only public payment URLs**; no secrets.
- A D1 table is not a newsletter delivery system. The separate email sender variables enable only welcome / unsubscribe verification, not mass newsletters.
- The current privacy policy is a conservative operational draft for this implementation. Review accuracy and any applicable legal obligations before public release.
- The donation/support button is never connected to a personal account automatically. You must supply and verify the intended payment link.
- Turnstile verification uses the hostname of the current site; add pages.dev preview hostnames to your Cloudflare Turnstile widget if testing there.
