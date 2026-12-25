# SPFI

Reviewed public static site for https://spfi.co.il. Publish the main branch root with GitHub Pages.

This repository contains public website output only. Editorial drafts, private source bundles and credentials are excluded. Content and image rights remain with their respective owners; this repository does not grant a blanket reuse license.

Newsletter signup and private contact require owner-configured services. Map layers are dated evidence and modelled potential, not a live operating-status feed.

## Compact article data (Round 112 prototype)

`articles.json` remains the canonical bilingual editorial source. The app fetches
`article-index.json` for cards, dates, categories, photos and placements, and
`article-data/<slug>.json` only to open that article. Related recommendations are
precomputed by the original scoring function; the separate full-text search
index is only requested when the reader searches. Canonical English and Hebrew
HTML remains unchanged for SEO and no-script reading. The old complete archive
is **not** fetched by the page runtime.

After any change to `articles.json`, `article-sections.json` or
`photo-catalog.js`, regenerate and verify the compact files before committing:

```sh
node scripts/build-article-data.mjs
node scripts/test-article-data.mjs
```

For optional real-browser regression with Playwright and its Chromium installed:

```sh
node scripts/test-compact-browser.mjs
# Or set SPFI_CHROMIUM to a compatible locally installed Chromium binary.
```

The browser test serves this checkout on a loopback port and blocks all external
requests. It verifies mobile and desktop English/Hebrew homepage, category,
article and search navigation, actual JSON request names, the legacy modal,
article failure/retry and no-script reading. No production deployment is needed.
