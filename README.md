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

## Tenders & deadlines calendar (prototype)

Routes: `/en/tenders-deadlines/` and `/he/tenders-deadlines/` (the legacy `tenders-deadlines.html?lang=he` route redirects).

Edit **only `data/tender-calendar.json`** to update calendar dates. The initial data is the Round 97 issuer-source calendar, checked 25 December 2026; it is a dated editorial snapshot, not a live tender feed. Keep the full issuer URL, source section and individual check date. Each event needs a unique id, bilingual text, a local ISO date, and either a 24-hour local time or null if the issuer did not publish an hour. All times are interpreted in the top-level Asia/Jerusalem timezone. The renderer orders upcoming events, moves elapsed events into the past list and isolates records marked non-operative. An unknown hour stays upcoming through that local date; this does not imply a midnight deadline. If an issuer updates a date, amend the current record and retain the old date as non-operative when useful. Use the existing SPFI story slug and relation (coverage or background) only if relevant. Update each checkedDate and the snapshotDate when the source is actually rechecked.

Regression tests: `node tests/tender-calendar.test.mjs` (Node 22+).

## 2027 events calendar

Routes: `/en/solar-events/` and `/he/solar-events/`. Solar, storage, grid and AgriPV conferences and exhibitions in Israel, Europe and worldwide, with region and topic filters (`?region=israel&topic=agripv`), a month-by-month chart and the next abstract and registration deadlines.

Edit **only `data/events-2027.json`**. The seed is the Round 214 research file, with key dates checked against the organisers' pages on 30 December 2026. Each event needs a unique id, region (`israel`, `europe` or `global`), one or more topics (`agripv`, `pv`, `storage`, `grid`, `research`), bilingual name, city, organiser and summary written in SPFI's own words, the organiser's https page, and either `start`/`end` ISO dates or no dates with a status of `month`, `tba` or `next2028`. Use status `provisional` when the organiser has not confirmed a published date. Events move to "Already held" after their last day, Israel time. Update `snapshotDate` when the list is actually rechecked. Then rebuild the static pages and run the tests:

```sh
node scripts/build-events-calendar.mjs
node tests/events-calendar.test.mjs
```

## Home rooftop payback calculator

Routes: `/en/rooftop-payback/` and `/he/rooftop-payback/`. Everything is calculated in the reader's browser; nothing typed is sent or stored.

Tariffs live only in **`data/rooftop-tariffs.json`** (agorot per kWh, base rate, decision factor, filing window, how the tariff ends, citation and check date). It covers the standard first tier up to 15 kW AC for requests filed by 31 Dec 2026 (decision 70103) and in each half of 2027 (decision 75705, whose own table calls the 2027 rates illustrative). The model is `rooftop-payback-model.js`; the form, results and charts are `rooftop-payback.js`, drawn with the article chart renderer. After editing either file or the data, rebuild the static pages and run the tests:

```sh
node scripts/build-rooftop-payback.mjs
node tests/rooftop-payback.test.mjs
```
