# THE CRESTON HILL — A–C implementation and release audit
Date: 2026-10-29
Status: DRAFT PR / PUBLICATION HOLD

## A — Source consolidation: confirmed
- Connected GitHub repository: `praewpakyada-boop/The-creston-hill`, default branch `main`.
- Existing application is **React + CRA/CRACO**, with Yarn 1; it is **not Vite**.
- The current app includes English/Thai routes, FastAPI, MongoDB-backed enquiries, private access, and a GitHub CI workflow.
- Canonical current source for this PR is the GitHub `main` snapshot at `efb34971fded0bcb62bb93df8aac342e84294f30`. This is a conservative technical baseline, **not** a claim of design/asset approval.
- User-provided archives: `Creston Hill website planning-2.zip`, `THE_CRESTON_HILL_CANVA_CODE_INTERACTIVE.zip`, `crestonhill.zip`, `THE_CRESTON_HILL_UHNW_V2_10_FRAMES.zip`, `The_Creston_Hill_UHNW_10_Website_Screens.zip`.
- These five ZIP payloads could not be decompressed in the current execution environment. **No content-level ZIP diff, image comparison, or checksum audit has been completed.** Do not claim the archives have been integrated.

## B — Safe editorial refinement
- Keep established Cormorant Garamond + Inter and existing `#F5F1E9` until the requested palette/font decision is approved; **DM Sans is not currently the installed body font**.
- Preserve approved raster logo images for preview; canonical SVG still pending.
- A new distinct `/estate` editorial route reuses existing localized estate content.
- Preview-safe Roman-numeral URLs `/collections/creston-i` through `creston-iv` intentionally do not fabricate a mapping to archived Type A–D.
- Keep `/enquire` and `/partnered-developments` as aliases while retaining the legacy `/enquiry` and `/developments`.
- Remove decorative header glow/backdrop blur; move collection-list photography to one-column editorial rhythm.
- Preserve `/th/*` locale architecture and backwards-compatible addresses.

## C — Publication hardening
- The historic masterplan overlays are disabled pending CAD/GIS reconciliation. The conceptual aerial remains explicitly illustrative.
- Enquiry submissions are fail-closed in the frontend until an end-to-end test of the live backend, legal controller and contacts is approved. The existing backend implementation is not deleted.
- A Node-based repository audit checks public asset names for potential residential floor-plan leaks and verifies that pending production gates have not silently changed.
- CI runs this repository gate and the existing frontend/backend tests.

## Approval gates (all outstanding)
1. Canonical logo SVG.
2. Estate, land-zone and collection boundaries against authoritative CAD/GIS.
3. Plot count 57, which conflicts with historical 34 remaining, and all area figures.
4. Identity mapping: CRESTON I–IV versus Type A–D.
5. Genuine verified 3D/360° files, rights, capture metadata and collection references.
6. Correct visitor entrance.
7. Developer legal name and data controller details.
8. Approved contact methods.
9. Fully tested enquiry delivery, spam controls, privacy notice and retention.
10. Approval of the warmer `#F2ECCD` versus existing `#F5F1E9` section bands.
11. Image rights and verified image-to-collection assignment.
12. Complete archive-versus-repository design reconciliation.
13. Production browser and responsive QA.

## Hard public-content restrictions
- No residential floor plans on any public page, viewer, download or asset link.
- No guessed area, plot boundaries, plot count, prices, availability or ownership status.
- No generated or static imagery misrepresented as verified interactive 3D/360°.
- No invented entrance, developer identity or legal notices.

## Acceptance / build
The source branch has not yet passed a local `yarn build` or real-browser test in this environment. GitHub CI output must be checked before a PR can be considered technically green. This is **not a launch authorisation**.

## Next integration work
1. Decompress and review all five ZIP archives and map images to verifiable references.
2. Get explicit approval of Roman collection mappings, typography, section-band colour and official SVG.
3. Implement and test real enquiry delivery, approved 360° assets and CAD-verified overlays.
4. Run cross-device QA, security review, SEO and content-authorisation sign-off.

## D — Verification and directive follow-through (2026-10-29, second pass)

Run in the development container against a production build (`CI=true yarn build`):

| Check | Result |
|---|---|
| `node scripts/check-publication-gates.cjs` | Pass (now also checks the 3D registry) |
| `node frontend/scripts/check-i18n.mjs` (EN/TH key parity, in CI) | Pass |
| `CI=true yarn build` | Pass |
| `pytest -q tests/test_enquiries_access.py` | Pass |
| `node frontend/scripts/site-check.mjs`: 15 directive routes + legal, legacy and internal routes × EN/TH × 375/768/1440 px — render, one h1, `lang`, overflow, console errors, "undefined" text, unnamed controls, axe WCAG 2 A/AA (no serious/critical), floor-plan exposure | Pass |

Defects found and fixed:
- `/collections/creston-i` … `creston-iv` rendered an empty page (fixed routes have no `:key`; the reference is now a prop).
- Axe serious/critical: footer text contrast, unnamed menu button on phones, dimmed Experiences selector, small bronze status text.
- Telephone number still in the enquiry meta description and error text despite `officialContactApproved: false`.

Directive items implemented:
- §05 Typography: DM Sans for interface/body (300/400/500), replacing Inter.
- §04 Ivory: controlled A/B comparison at `/design/ivory` (internal, noindex, disallowed in robots.txt). The live token is unchanged.
- §14 Location: "Khao Yai, Thailand", one landscape photograph, one Google Map of the Mu Si area that loads only on request; route steps, historical route map (asset deleted) and explanatory paragraphs removed.
- §11 Experiences: `EXPERIENCE_3D` registry (`frontend/src/data/experiences.js`) with the required fields; entries stay inactive until verified, approved, permitted and gated.
- §10 Claim register: `docs/CLAIM_REGISTER.md`.

Still not done: archive audit of the five named ZIPs (not available in this environment), real-device and Safari/Firefox testing, performance measurement, CRESTON I–IV mapping, and every approval gate above.
