# Project Human Override — Cyan design / HD issue imagery / No fingerprint

This is the same cyan-and-black comparison website, with only two requested changes:

- The fingerprint stays removed from the header and footer.
- The four images in the **Where We Draw the Line** cards are replaced with new high-definition 1672 × 941 originals, saved as optimized JPEGs for faster loading.

All other layout, copy, links, sections, and behavior are preserved from the previous no-fingerprint version.

## Cloudflare Pages / GitHub deployment

Place **all files and folders from this ZIP at the repository root**, keeping `assets/` and `functions/` as folders, then commit to the configured Pages production branch.

- Cloudflare Pages build command: none (static HTML).
- Output directory: repository root.
- Sign-up requires a configured Cloudflare D1 database binding named `DB` and `schema.sql` to be applied.
- Contributions require a valid hosted checkout link in `script.js`; no checkout is configured here.

The separate `*-PREVIEW.html` file is self-contained for browser review and is **not** needed for deployment.


## New sections in this version

- **What We Stand For** — an editorial statement based on the founder's November 18, 2026 advocacy text about work, human purpose, corporate accountability, worker protections and nonpartisan unity.
- **Our Proposed Plan** — an openly labeled draft roadmap (unite, research, develop safeguards, advocate); not a claim that legislation, programs, or campaigns have already launched.

The existing blue design, fingerprint removal, four HD issue-card photographs and Join/Support functionality are otherwise unchanged.


## Secure Join the Movement (consent + bot protection)

The site is ready for Cloudflare Turnstile but **signup will intentionally fail closed** until both keys are configured.

1. Create a Cloudflare Turnstile widget for every domain where the site will accept signups (e.g. `projecthumanoverride.org` and `www.projecthumanoverride.org`, and a `pages.dev` domain if testing there). Choose **Managed** mode. Copy the **public site key** and **private secret key** separately.
2. The public Turnstile site key has already been set in `index.html` (it may be committed to GitHub).
3. In Cloudflare Workers & Pages > your Pages project > Settings > Variables and Secrets > Add, create a **Secret** variable called `TURNSTILE_SECRET_KEY`, value = the private key. Do NOT commit this key to GitHub or paste it into the website.
4. In Cloudflare D1 > your database > Console: if `subscribers` already exists from the older site, run `migrations/add-consent-columns.sql` ONCE. Otherwise run `schema.sql` for a fresh database. (Do NOT run both.)
5. Keep the existing D1 binding name `DB`; redeploy the site from GitHub so its Pages Function receives the binding and secret.
6. Verify: unchecked consent must fail, bogus Turnstile token must fail, a valid signup must succeed, and email + consent timestamp + consent version must appear in D1.
7. Optionally create a WAF rate-limiting rule for the `/api/subscribe` path on your Cloudflare zone (a starting point: 10 requests per minute per IP; tune based on traffic). This WAF rule won't necessarily cover preview `.pages.dev` hostnames.

Security behavior:
- Consent is checked on the SERVER as the exact boolean `true`.
- A hidden honeypot field helps deflect simplistic spambots.
- Turnstile verification is checked server-side against Siteverify, with the expected action and hostname, BEFORE writing to D1.
- Only D1 receives subscriber email, consent timestamp and consent notice version; IPs are not written to D1 by this function.
- Duplicate subscriptions do not silently reactivate a previously unsubscribed address.
- This is not double opt-in: add email ownership confirmation and unsubscribe functionality before starting newsletters.

The standalone browser preview is for visual review only; it cannot save signups. With the placeholder site key, the Turnstile widget is not functional until configured.


## Animated dots — Human Decision Final

The existing rings and headline stay still. Three cyan dots now orbit the outer and middle rings in opposite directions, implemented in plain CSS without JavaScript. Supports `prefers-reduced-motion` (animation disabled for people who request reduced motion). No other visual elements were changed.

### Deployment checkpoint

The D1 binding named `DB` was already shown connected to `human-override-supporters`. The **remaining** email signup setup is: create your Turnstile widget, put the public site key in `index.html`, add the `TURNSTILE_SECRET_KEY` secret in Cloudflare, apply the schema/migration as needed, and redeploy. Do not publish the placeholder site key and expect the form to work; it will fail closed.

## December 3 site-key configuration

- Public Turnstile site key added to `index.html`.
- Private `TURNSTILE_SECRET_KEY` is **not** included and must be added in Cloudflare Pages as an encrypted **Secret**, not a Text variable.
- If the website is tested using a pages.dev hostname, that hostname must be allowed in the Turnstile widget settings.
- A valid secret and D1 schema/migration are still required.
