# The Creston Hill — build record

**Publication status: ON HOLD.** Passing CI is not authorisation to deploy. Nothing in this record
has been published.

Canonical codebase: this repository (`praewpakyada-boop/the-creston-hill`) — React 19 app in
`frontend/` (Create React App via craco), FastAPI backend in `backend/`, CI in
`.github/workflows/ci.yml`. The uploaded Vite packages (UHNW React site, homepage source, Canva
package) are reference material; their content is not merged wholesale.

## 2026-10-29 — design system reconciliation

### Decisions applied

| # | Decision | Implementation |
|---|---|---|
| 1 | DM Sans for body/UI; Cormorant Garamond display; Noto Sans Thai | `public/index.html` font request; `--tch-font-*` tokens; Tailwind `font-body` |
| 2 | Canonical palette: #F7F3E8, #351712, #887041, #F2ECCD; #685B51 for small text | `--tch-*` semantic tokens in `src/index.css`, bound in `tailwind.config.js`; small bronze text replaced |
| 3 | Google Maps as an area-search reference only | One map viewport on Location; "Search the area in Google Maps" (`maps/search` query, no route, no entrance pin). Getting-here steps, travel-time claim, setting paragraphs and the historical route map removed (asset deleted). No national-park links. |
| 4 | Clean aerial on Homepage, champagne-highlighted aerial on Masterplan | `estate-aerial-clean.webp` (+760 px) in the homepage masterplan section; Masterplan/Land keep `estate-aerial.webp`. Hero stays the aerial photograph: the clean visualisation has place labels baked in that collide with the headline. |
| 5a | Per-reference 3D gating, Creston A–D | `EXPERIENCE_3D` in `src/data/estate.js` (all `null`); Experiences shows each reference's status and only opens a capture registered for that reference. Thumbnail grid replaced with text tabs (one image per frame). |
| 5b | Thai regeneration and bilingual consistency | All new copy written in EN and TH; `frontend/scripts/check-i18n.mjs` checks key/array/empty-string parity and untranslated English; runs in CI. |
| 5c | Token reconciliation across the website | Every component reaches colour through the tokens; `docs/DESIGN_SYSTEM.md` updated. |
| 6 | Preserve app, routes, backend, CI; seven-destination navigation | No route or nav change; CI gains the parity step only. |

Accessibility fixes found by the new browser check (pre-existing): footer text on espresso raised
to ≥65 % opacity; masterplan zone ranges no longer at 75 % opacity; the menu button has an
accessible name on phones.

### Verification (run in the development container, 2026-10-29)

| Check | Command | Result |
|---|---|---|
| EN/TH parity | `node scripts/check-i18n.mjs` | Pass |
| Frontend build, warnings as errors | `CI=true yarn build` | Pass |
| Backend compile + tests | `python -m py_compile backend/server.py`; `pytest -q tests/test_enquiries_access.py` | Pass, 5/5 |
| Routes × EN/TH × 375/768/1440 px: render, one h1, `lang`, no horizontal overflow, no console errors | `node scripts/site-check.mjs` | Pass, 13 routes |
| axe-core WCAG 2 A/AA, phone and desktop | same | Pass: no serious/critical violations |
| Floor-plan exposure: no plan files in `build/`, plan-like URLs resolve to Not Found | same | Pass |

## 2026-10-29 — Canva Code package applied

Judgement calls delegated by the stakeholder ("make it better"):

| Item | Decision |
|---|---|
| Body typeface | **Inter** — named by the master directive, both Canva packages and the supplied CSS; sharper than DM Sans at small UI sizes. One token. |
| Navigation | Seven destinations kept (approved architecture, existing routes and redirects). "The Estate" not added as an eighth item. |
| Header | Canva layout: centred stacked logo, three destinations either side, EN/TH and outlined "Private enquiry" (≥1280 px). Smaller screens keep the signature logo and full-screen menu. |
| Estate Legacy | Hero is the original DJI_0179 aerial photograph, unaltered; anchored to the bottom so the logo burned into its top-right corner is cropped by CSS, not edited. |
| One photo per frame | Estate Legacy's two-column photo grid replaced by a one-at-a-time `FrameSequence`. |
| Eyebrow hairline | Bronze 64 px rule above page-opening eyebrows, as in the Canva style. |

Not taken from the Canva prototype: its non-sending enquiry form (the repo's form posts to the
existing backend) and its hash routing (the repo has real routes per language).

Re-verified after these changes: parity, `CI=true yarn build`, site check (13 routes × EN/TH × 3 widths, axe, floor plans) — all pass.

Not verified here: the live Google Maps embed (blocked in the automated run so it is offline; check
the map in a browser preview), real devices and screen readers, and production hosting.

### Approvals still needed before publication

- Canonical logo SVG (current marks are raster crops).
- Estate, land-zone and Creston Hill boundaries; plot count (57) and areas against CAD/GIS.
- Verified 3D/360° captures per reference before any `EXPERIENCE_3D` entry is set.
- Visitor entrance; developer legal name; contact details.
- Section bands: `ivory` now renders Creston Ivory #F2ECCD, noticeably warmer/yellower than the
  previous #F5F1E9 on large areas. Review in the preview; the token can point elsewhere if preferred.
