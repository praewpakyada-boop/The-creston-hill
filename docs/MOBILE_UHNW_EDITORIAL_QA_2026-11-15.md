# THE CRESTON HILL — Mobile UHNW Editorial Refinement
Date: 2026-11-15
Branch: `design/mobile-uhnw-editorial-20261115`
Status: REVIEW DRAFT — NOT MERGED — NOT PUBLISHED

## Scope
- Maintain the existing React site, bilingual routing, official logo artwork, desktop hero, all URLs, existing components, and fail-closed publication gates.
- On mobile only, use one existing completed-residence photo as full-width opening beneath the warm-white header, followed by the Deep Espresso editorial band.
- Maintain C+ Hybrid UHNW direction. LAND is first; Creston I–IV appear as separate references without implying any unverified correspondence to archive Creston A–D.
- Existing archived A–D links remain available on the Collections page. No residential floor plans, new amenities, plot figures, rates, deposits, or claimed measurements have been added.
- Apply a mild reversible CSS colour treatment to existing photo assets; original photographs and architecture remain unchanged.
- Reduced-motion preferences remain handled by existing global CSS; new mobile hero is static, without automatic parallax or animated carousel.

## Media provenance and limitation
- Mobile hero references existing repository asset `/assets/type-d-photo-exterior.webp`, present in `frontend/public/assets` and in the image-size manifest (1280 × 854, 760px fallback).
- Creston LAND's illustrative image slot now uses existing estate landscape `/assets/estate-lakeside.webp`. It is explicitly captioned as landscape context, not a plot boundary.
- Source `main` did not contain a hero video asset in `frontend/public/assets` when examined. Existing desktop hero remains unchanged; a separately approved entrance-video integration is **NOT VERIFIED** and must not be assumed present in this branch.
- Creston I–IV photographic attribution is intentionally withheld while `romanCollectionMappingApproved` remains false.

## QA results
Statuses marked PASS refer to a source-level check only, not live-browser verification.

| Check | Status | Evidence / next validation |
| --- | --- | --- |
| Navigation functionality | PASS (source) | Header menu, localized navigation and routes retained. Browser tap behaviour NOT VERIFIED. |
| Hero media loading | NOT VERIFIED | Referenced image file and responsive manifest entry exist; runtime decode and video fallback not browser-tested. |
| Responsive image crops | NOT VERIFIED | 70svh mobile media frame with object-cover implemented; 375px, 390px, 430px and tablet visual review pending. |
| Typography and contrast | PASS (source) | Mobile warm-white header; Deep Espresso band; Cormorant / Noto Sans Thai typography declared. Actual rendered contrast and font loading NOT VERIFIED. |
| Text readability | NOT VERIFIED | Clamp-based EN mobile display and responsive Thai styling present. Real-device wrapping needs review. |
| Menu interactions | NOT VERIFIED | Existing toggle, Escape and focus-trap code unchanged; keyboard/screenreader acceptance testing pending. |
| Collection links | PASS (source) | LAND route and Creston I–IV explicit routes exist. Pending pages remain fail-closed. |
| Enquiry functionality | NOT VERIFIED | Existing enquiry route retained without modification; submission backend not exercised. |
| Reduced-motion fallback | PASS (source) | Existing CSS media query remains; new mobile hero adds no looping animation. Real-browser preference handling NOT VERIFIED. |
| Preview build | PASS (Vercel) | Commit `96eeed1d8eab14fdba2398504b7626d38b17e16e` READY after explicit PostCSS/Tailwind paths and `frontend/build` output; zero build-log errors. This confirms a preview build only. |
| Release authorization | PASS | Changes isolated on a non-default branch; main and production left unchanged. |

## Deployment linkage discrepancy
The GitHub Vercel status for both the base `main` commit and this draft branch points to a deployment project named `wv-private-v4-staging` (not a confirmed THE CRESTON HILL Vercel project). Earlier builds failed with `BUILD_UTILS_SPAWN_1` because Tailwind's config was not resolved from the monorepo root. A subsequent build reached deployment packaging but failed because Vercel expected `dist` instead of `frontend/build`. The latest preview is `READY` (no build errors) after fixing both issues. Despite a successful preview, the linked Vercel project is still misnamed for this repository; no account/project settings were changed. This preview is **not** evidence that the intended THE CRESTON HILL production hosting setup is configured correctly.

## Blocking review gates
1. Confirm mobile crop at narrow portrait widths before any merge.
2. Check official logo proportions and alignment, with both EN and TH routes.
3. Confirm whether the approved Entrance Animation media exists outside `main`; preserve it before changing live media.
4. Verify the actual Creston I–IV to archive photographic references mapping before assigning collection-specific photos.
5. Reconcile the repository-to-Vercel project linkage; preview build now passes, but protected browser, menu, form, reduced-motion, and link smoke tests still need execution.
6. Do not merge or deploy without explicit owner authorization.


## Update — 16 November 2026 (Bangkok)
- **PASS — Vercel preview build** at [commit 96eeed1](https://github.com/praewpakyada-boop/The-creston-hill/commit/96eeed1d8eab14fdba2398504b7626d38b17e16e), deployment `dpl_C1vekCMRbAP8z3HU2QzW7uPpyasX`, environment Preview, status READY.
- Build settings are implemented in source: explicit PostCSS config path; Tailwind `content.relative = true`; `vercel.json` output directory `frontend/build` and SPA fallback.
- Preview is associated with the **misnamed** Vercel project `wv-private-v4-staging`; it must not be treated as an approved Creston production target.
- Build emitted **zero error-level log events**. Non-blocking warnings: unrecognized `.npmrc` env `cache-dir`, eslint v9.23.0 lifecycle warning, esbuild install script approval, ambiguous Tailwind `duration-[1600ms]`, a JavaScript bundle above 500 kB.
- **NOT VERIFIED**: browser-rendered crop, fonts and contrast, user navigation tap targets, collection link click-throughs, reduced-motion device behavior, enquiry form delivery. The protected preview was not available for browser examination through the available inspection tools.
- Production remains untouched; do not merge the branch or change hosting settings without owner approval.
