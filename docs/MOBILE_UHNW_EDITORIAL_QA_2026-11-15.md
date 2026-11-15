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
| Production/build checks | FAIL (linked Vercel preview) / NOT VERIFIED (local or target site) | Vercel returned `BUILD_UTILS_SPAWN_1` / `npm run build` exit 1 on this branch. The same failure exists on the original `main` commit. Actual target-site build and end-to-end browser suite were not run. |
| Release authorization | PASS | Changes isolated on a non-default branch; main and production left unchanged. |

## Deployment linkage discrepancy
The GitHub Vercel status for both the base `main` commit and this draft branch points to a deployment project named `wv-private-v4-staging` (not a confirmed THE CRESTON HILL Vercel project). Both are `ERROR`, with `BUILD_UTILS_SPAWN_1` and `npm run build` exit code 1. Build logs were not retrievable through the available event endpoint. This is a pre-existing environment/project-linkage issue and is **not evidence** that these changes caused the build failure. No release or production project configuration has been modified.

## Blocking review gates
1. Confirm mobile crop at narrow portrait widths before any merge.
2. Check official logo proportions and alignment, with both EN and TH routes.
3. Confirm whether the approved Entrance Animation media exists outside `main`; preserve it before changing live media.
4. Verify the actual Creston I–IV to archive photographic references mapping before assigning collection-specific photos.
5. Reconcile the repository-to-Vercel project linkage, run an isolated target-site build, then browser, menu, form, reduced-motion, and link smoke tests. Resolve any failures.
6. Do not merge or deploy without explicit owner authorization.
