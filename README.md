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
