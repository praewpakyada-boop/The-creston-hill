# Archive audit — `the-creston-hill-digital-identity-export.zip`

Directive §11 / Gate 01. Audit date: 2026-11-24. **Nothing from this archive has been merged.**

| | |
|---|---|
| SHA-256 | `7e617e5dc81d815b6bbdc0648e8c2fe5d32bd4be1fa675eb0758295464c6153a` |
| Contents | 258 files, 21 MB, one folder `the-creston-hill-latest/` |
| What it is | A **fork of this repository**, ported to Vite + Tailwind 4 (package name `react-example`, with `@google/genai`). It is incomplete: `server.ts` (the `dev`/`start` script), `scripts/` (gate and parity checks) and `public/media/*.mp4` (videos the data refers to) are missing, so it cannot run as exported |

## Verdict: do not merge or deploy this fork

It switches off the publication safeguards and adds a fabricated 360° experience. Its useful content
(32 collection photographs, and evidence for the CRESTON I–IV mapping) can be brought in here
deliberately once approved.

## Blocking findings

| # | Where | What | Directive rule |
|---|---|---|---|
| G-1 | `src/data/publication.js` | **8 of 9 publication gates set to `true`**: logo SVG, cadastral geometry, Roman mapping, visitor entrance, developer legal name, official contact, enquiry backend, ivory band. The archive contains no evidence for any of them: there is **no SVG anywhere** in it, no CAD/GIS, and no approval record | §18 gates, §19 register |
| G-2 | `scripts/` missing | `check-publication-gates.cjs` is gone, so nothing would stop G-1 in CI | §18 Gate 07 |
| G-3 | `src/components/VirtualReality360Viewer.jsx`, used on Home | **"360° VIRTUAL REALITY" badge over flat photographs.** It mirrors a normal photo into a "seamless 360° loop" (code comments say so) and invites "Drag to explore 360°". There is no 360° capture | §02 rule 14, §07 page 11 |
| G-4 | `src/content/en.js` (4 places) | **"57 plots / 57 land plots"** restored. The figure is unverified and conflicts with 34 in another source (claim C-02) | §07 page 04/10, §19 |
| G-5 | `src/content/*`, `src/data/estate.js` | Telephone number back in copy and data | Gate `officialContactApproved` |
| G-6 | `src/data/estate.js` | Creston I–IV now carry the archive specs (reference codes, 635/600/749/800 m², storeys, garages, staff rooms) | §07 pages 06–09 |

## Not blocking, recorded

- **Secrets:** none hard-coded. Google Maps, Adobe Lightroom and the site password come from environment variables, and the password gate compares SHA-256 digests. A `VITE_GOOGLE_MAPS_API_KEY` is shipped to the browser by design: restrict it by HTTP referrer before any use.
- **Floor plans:** no plan images. The word appears only in prose ("begins not with a floor plan") and in an instruction to the search assistant never to invent one.
- **The 3D registry** (`src/data/experiences.js`) is unchanged and still gated. G-3 bypasses it rather than using it.
- **Third-party connections added:** Gemini (`@google/genai`, estate search), Adobe Lightroom (OAuth), Google Drive. Each needs the §16 privacy review before use.

## Evidence for the CRESTON I–IV ↔ Type A–D mapping

The fork names 32 photographs `creston-i-…` to `creston-iv-…` and maps I→A, II→B, III→C, IV→D.
I compared each exterior with this repository's archive photographs (`docs/archive-audit-creston-mapping.jpg`):

| Fork | Repository | Finding |
|---|---|---|
| CRESTON I exterior | Type A photo, exterior | **Same building.** Matching massing, gables, round windows and garage; different crop and grade |
| CRESTON II exterior | Type B (rendering only) | **Not confirmed.** It is a photograph of a house, but the repo holds no photograph of a completed Type B to compare it with |
| CRESTON III exterior | Type C photo, exterior | **Same building, near-identical frame**, regraded |
| CRESTON IV exterior | Type D photo, exterior | **Same building.** Brick tower and arched entry; different viewpoint |

The fork's photographs are 1024 px wide with no EXIF data, which points to re-exports rather than
originals (the repository's are about 1,500 px). Their source and rights still need confirming.

**What this supports:** the owner can approve I = A, III = C and IV = D on visual evidence. II = B needs
a source for `creston-ii-exterior.jpg` first. Recording that decision is the owner's, not this audit's
(gate `romanCollectionMappingApproved` stays `false` in this repository).
