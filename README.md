# Project Human Override — Monthly Support Update

## What this adds
- One-time / Monthly selector in the existing support panel.
- One-time: $10, $25, $50, $100, Other — reads existing `SUPPORT_URL_*` Cloudflare variables unchanged.
- Monthly: $5, $10, $25, $50, $100 — each amount opens its corresponding recurring Stripe Payment Link.
- GoFundMe button remains separately visible and unchanged.
- No monthly fallback to GoFundMe or one-time payment links. If a monthly link is missing, the button is disabled.
- Preserves website's existing signup and privacy functionality, backend paths, security secrets, assets, and non-contribution layout.
- Preserves the revised **WE ARE MORE THAN CONSUMERS** paragraph approved by the site owner.

## Cloudflare Pages → Settings → Variables and Secrets → Production

Add five **Text** variables containing the public recurring payment URLs (do NOT paste secret API keys):

| Name | Value |
| --- | --- |
| `SUPPORT_MONTHLY_URL_5` | Stripe **$5 per month** Payment Link URL |
| `SUPPORT_MONTHLY_URL_10` | Stripe **$10 per month** Payment Link URL |
| `SUPPORT_MONTHLY_URL_25` | Stripe **$25 per month** Payment Link URL |
| `SUPPORT_MONTHLY_URL_50` | Stripe **$50 per month** Payment Link URL |
| `SUPPORT_MONTHLY_URL_100` | Stripe **$100 per month** Payment Link URL |

Do not change `SUPPORT_URL_10`, `SUPPORT_URL_25`, `SUPPORT_URL_50`, `SUPPORT_URL_100`, `SUPPORT_URL_OTHER`, Turnstile, Resend, database, or secrets.

## Upload ONE targeted update to GitHub

The recommended upload is the four modified files in the **patch ZIP** (put each at the original path):
- `index.html`
- `styles.css`
- `script.js`
- `functions/api/config.js`

This full-site ZIP is a fallback backup only. Its other website files were sourced from the latest GoFundMe update package available to us, not from the GitHub repository. If you changed any other pages in GitHub after that, do NOT overwrite those changes with this backup. The known updated consumers paragraph is included.

After setting the variables and committing, wait for Cloudflare Pages **Production** Success and inspect `https://projecthumanoverride.org/api/config` (should contain `monthlyLinks` with five HTTPS URLs). Then test each checkout amount, both frequency modes, and GoFundMe without making a payment.

## Recurring management

In the Project Human Override Stripe dashboard, enable the Stripe **customer portal** with subscription cancellation and payment-method updating. Verify the buyer can access subscription management before advertising automatic payments as easy to cancel. Stripe, not your website, stores payment credentials and charges the subscriber until canceled.

Note: payment-link configuration and navigation tests do not verify a completed real transaction or Stripe approval of this fundraising activity.
