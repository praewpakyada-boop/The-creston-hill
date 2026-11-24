# Archive audit — `crestonhill.zip`

Directive §11 / Gate 01 (source integrity). Audit date: 2026-11-21. **Nothing from this archive
has been merged into the site.**

| | |
|---|---|
| Archive | `crestonhill.zip` (archive 3 of 5 named in the directive) |
| SHA-256 | `9be9d37d46eff3acb175d98680f71cf3eb3a548da1635b86067dee482655f340` |
| Contents | 160 files, 1.2 MB: source code only. No photographs, renders, logos, masterplans or fonts are inside it |
| What it is | The **Base44 app**: Vite + React, `@base44/sdk`, Base44-hosted auth and entities (`PrivateInquiry`, `DevelopmentUpdate`, `User`) |

## Verdict: not a source of truth; keep the GitHub repository as the baseline

The repository already has what this app offers: English/Thai routes, a FastAPI enquiry backend with tests,
publication gates and CI. The Base44 app has no Thai version. Its backend is Base44's, not ours, and it
contains the specific content the directive forbids (below). Merging it would undo Gates 03–06.

## Findings

### Blocking: must never reach the public site

| # | Where in the archive | What | Directive rule |
|---|---|---|---|
| F-1 | `src/components/creston/estateBrochures.js` (type `e`) | An invented **"Type E" land plot**: "1,200 sq. m.", "titled land, ready to transfer", "boundaries pegged", "electricity & water to the plot boundary". No source exists for any of it | §07 page 10, §10: no unverified plot area, legal ownership or availability |
| F-2 | Image references across `src/` | **27 of 32** estate images are AI-generated (`…_generated_….jpg/png` on `media.base44.com`). They include the interiors of Creston A–D and the "Type E" plot | §02 rule 12, §07 pages 05–09: no AI imagery presented as the project |
| F-3 | `estateBrochures.js` (types A–D) | Residence specifications: bedrooms, bathrooms, garages, maid's rooms, salt-chloride pool, materials, "600–800 sq. m." | §07 pages 06–09: no unverified specifications |
| F-4 | `src/pages/Testimonials.jsx` | Three **fictional resident testimonials**. They are labelled as mock-ups in the code, but the page is a live route (`/testimonials`) | §02 rule 12, §14: no fabricated reviews |
| F-5 | Footer, enquiry dialog, FAQ, brochure contact | Phone `+66 80 777 3636` and `info@thecrestonhill.com` on every page | Gate `officialContactApproved` is closed |
| F-6 | `CrestonLandscapeLocation.jsx` | Google Maps search for "Banyan Tree Residences Creston Hill", which uses the partner's name as the estate's location | §14 (no unverified pin), §13 (separate partner identity) |
| F-7 | `HeroVideoDialog.jsx` | Plays a video hot-linked from `www.crestonhill.com`. Rights and provenance are unknown | §11 rights status |

### Not blocking, recorded

- **Logos are remote** (`base44.app/.../creston-hill-transparent-logo.png`, plus a Banyan Tree SVG). They are not in the archive, so I can't compare them with the repository's raster marks. Neither is the canonical SVG.
- **5 non-generated photographs** (camera filenames such as `E9E19BE6…F8C78345.jpg`) are hosted on `media.base44.com` only. They need downloading and matching against the repository's `public/assets` before any of them can be assigned to a page.
- **FAQ wording on UNESCO is correct.** It says the estate is not a World Heritage site and that the listing applies to the forest complex. This matches claim C-09 in `docs/CLAIM_REGISTER.md`.
- **Its enquiry entity requires a phone number and stores `status`.** Our backend makes the phone optional. Any delivery decision goes through Gate 06, not this app.

## What could be reused, after approval

- The **FAQ structure** (questions only, as prompts for approved answers).
- The 5 camera photographs, once downloaded, checksummed, matched to a collection and approved (§11 manifest).

Nothing else. In particular, no images, specifications or copy from `estateBrochures.js` or `estateData.js`.

## Remaining archives (directive §11)

| Archive | Status |
|---|---|
| `Creston Hill website planning-2.zip` | Not supplied |
| `THE_CRESTON_HILL_CANVA_CODE_INTERACTIVE.zip` | Supplied earlier. Design reference; its Estate Legacy photo (DJI_0179) was used in PR #9, which was reverted |
| `crestonhill.zip` | **This audit** |
| `THE_CRESTON_HILL_UHNW_V2_10_FRAMES.zip` | Not supplied |
| `The_Creston_Hill_UHNW_10_Website_Screens.zip` | Not supplied |
