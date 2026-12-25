# SPFI

Reviewed public static site for https://spfi.co.il. Publish the main branch root with GitHub Pages.

This repository contains public website output only. Editorial drafts, private source bundles and credentials are excluded. Content and image rights remain with their respective owners; this repository does not grant a blanket reuse license.

Newsletter signup and private contact require owner-configured services. Map layers are dated evidence and modelled potential, not a live operating-status feed.

## Tenders & deadlines calendar (prototype)

Routes: `/en/tenders-deadlines/` and `/he/tenders-deadlines/` (the legacy `tenders-deadlines.html?lang=he` route redirects).

Edit **only `data/tender-calendar.json`** to update calendar dates. The initial data is the Round 97 issuer-source calendar, checked 25 December 2026; it is a dated editorial snapshot, not a live tender feed. Keep the full issuer URL, source section and individual check date. Each event needs a unique id, bilingual text, a local ISO date, and either a 24-hour local time or null if the issuer did not publish an hour. All times are interpreted in the top-level Asia/Jerusalem timezone. The renderer orders upcoming events, moves elapsed events into the past list and isolates records marked non-operative. An unknown hour stays upcoming through that local date; this does not imply a midnight deadline. If an issuer updates a date, amend the current record and retain the old date as non-operative when useful. Use the existing SPFI story slug and relation (coverage or background) only if relevant. Update each checkedDate and the snapshotDate when the source is actually rechecked.

Regression tests: `node tests/tender-calendar.test.mjs` (Node 22+).
