# THE CRESTON HILL — Candidate D Master Implementation & QA Report

**Release Name:** Candidate D — The Heritage Editorial Collection (with Five Brand Dimensions Strategic Framework & Architectural Grade 01)  
**Date:** 2026-12-25  
**Project Owner:** Yadar Verayootbuncha  
**Repository:** `praewpakyada-boop/The-creston-hill`  
**Target Branch:** `preview/heritage-editorial-candidate-d` (Isolated Preview ONLY)  
**Production Status:** **UNCHANGED** (`main` / `https://the-creston-hill.vercel.app` untouched; zero merge, promote, or production deployment performed)

---

## 1. Core Delivery Identifiers (Deliverables #1–#7)

| Deliverable | Value |
|---|---|
| 1. Working Interactive Preview URL | `https://the-creston-hill-git-preview-heritage-830f17-praewpakyada-7857.vercel.app` |
| 2. Owner Live Studio URL (EN / TH) | `https://the-creston-hill-git-preview-heritage-830f17-praewpakyada-7857.vercel.app/edit` · `/th/edit` |
| 3. Git Branch | `preview/heritage-editorial-candidate-d` |
| 4. Latest Commit SHA | See latest commit on `preview/heritage-editorial-candidate-d` (updated with Architectural Grade 01 & Master QA Report) |
| 5. Pull Request URL | Isolated Preview branch (`preview/heritage-editorial-candidate-d`); not merged to `main` |
| 6. Vercel Project & Team | `the-creston-hill` (`prj_DJtSHXUPmQVWreFkxsCRcb6rAY8Y` / `team_rltAH46h8aCm9gglZ2ZHKGL1`) |
| 7. Build Status | `npm run lint` (0 errors) · `npm run check:i18n` (OK) · `npm run check:publication` (PASS) · `npm test` (160/160 PASS) · `npm run build` (PASS) · Vercel Preview `READY` |

---

## 2. Complete 38-Route Bilingual Sitemap & Five-Dimension Brand Compliance Register (Deliverable #8 + Section 25)

Full route-by-route audit including Primary/Secondary Brand Dimensions, Editorial Purpose, Content Key Refs, Media Refs, Business-Model & CI Compliance, and Duplication findings is maintained in:
- [CANDIDATE-D-BRAND-COMPLIANCE-AUDIT-2026-12-25.md](./CANDIDATE-D-BRAND-COMPLIANCE-AUDIT-2026-12-25.md)
- Authoritative TypeScript governance source: `src/lib/brandDimensions.ts` (all 5 dimensions + all 19 canonical routes × EN/TH = 38 routes).

All 38 canonical routes exist in `src/App.jsx` without silent redirects:
- **EN (19):** `/`, `/legacy`, `/masterplan`, `/collections`, `/collections/land`, `/collections/creston-i`, `/collections/creston-ii`, `/collections/creston-iii`, `/collections/creston-iv`, `/collections/architectural-language`, `/lifestyles`, `/location`, `/journal`, `/journal/the-quiet-dialogue-american-contemporary-khao-yai`, `/journal/land-first-choosing-a-legacy-plot`, `/journal/days-set-by-the-valleys-light`, `/enquiry`, `/privacy`, `/terms`
- **TH (19):** `/th` and `/th/<route>` for every EN route above.

---

## 3. Responsive & Functional QA Matrix (Deliverables #9–#14)

### Automated & Live Browser Verification Status

| Check Area | Scope | Status | Evidence |
|---|---|---|---|
| Local TypeScript (`tsc --noEmit`) | Entire repo + `brandDimensions.ts` + API handlers | **PASS** | `npm run lint` exited `0` |
| Bilingual EN/TH Parity | All keys in `src/content/en.js` & `src/content/th.js` | **PASS** | `npm run check:i18n` -> `EN/TH parity: OK` |
| Publication & Excluded Asset Gate | Zero `ARCH-004`/`ARCH-008`, zero floor-plan leaks | **PASS** | `npm run check:publication` -> PASS |
| Unit, CMS, Security & Copy Deck Tests | 160 tests across enquiries, site-gate, CMS/OIDC, brand dimensions, security, copy deck, journal, flags | **PASS** | `npm test` -> `160 / 160 PASS, 0 FAIL` |
| Production Bundle Build | Vite 8 bundle + enquiry verification | **PASS** | `npm run build` exited `0` |
| Live Desktop (`1440×900`) Preview Checks | `/`, `/th`, `/legacy`, `/th/legacy`, `/collections/architectural-language`, `/th/journal/days-set-by-the-valleys-light`, `/edit` (locked) | **PASS** | 0 console/page errors, 0 horizontal overflow, all 5 Philosophy chapters verified, single marquee verified, interlude placement verified, Footer tagline EN/TH verified, valley video order verified |
| Live Four Perspectives Accordion (Desktop `1440×900`, Tablet `768×1024`, Mobile `390×844`) | All 4 panels (`Creston I–IV`), keyboard `ArrowRight`, Architectural Grade 01 plates, disclaimer, zero overflow | **PASS** | Live browser verification across all 3 viewports + Before/After screenshots |
| Automated 114-Route Playwright CI Matrix (`scripts/candidate-d-browser-qa.cjs`) | 38 routes × 3 viewports (`1440`, `768`, `390`) + 320px + Masterplan + Enquiry + Studio fixture E2E | **NOT TESTED LOCALLY** (configured in `.github/workflows/candidate-d-browser-qa.yml`; Playwright is not installed in local `node_modules`) | Script updated with Philosophy 5-chapter & Owner AI Brand Dimension assertions; executes in GitHub Actions CI |
| Live Authenticated Owner Live Studio E2E (PIN unlock + live AI Brand Dimension call on `preview/heritage-editorial-candidate-d`) | `/edit` & `/th/edit` behind owner PIN | **NOT TESTED LIVE ON THIS BRANCH** (verified via unit tests in `tests/editor-handler.test.ts` & previously live-verified on `preview/editor-readiness-20261224`; owner enters PIN directly per security policy) | Locked UI verified live (`HTTP 200`, `Private Cloud CMS Locked`, PIN prompt active, 0 console errors) |

---

## 4. Media Compliance Report (Deliverable #15)

- **Authentic Approved Media Only:** Zero generative replacement buildings or altered architectural geometry.
- **Architectural Grade 01 (`THE CRESTON HILL — Luminous Serenity / Architectural Grade 01`):**
  - Applied via non-destructive 33×33×33 tetrahedral 3D-LUT colour grading (Exposure `+0.12..+0.18 EV`, Contrast `-12`, Highlights `-30`, Shadows `+25`, Blacks `+10`, per-channel HSL: Orange `S-12/L+10`, Yellow `H-5/S-25/L+8`, Green `H-15/S-30/L+10`, Aqua `S-20/L+10`, Blue `H-5/S-35/L+20`, Vibrance `-15`, Saturation `-6`) without sepia wash or structural changes.
  - Originals untouched (`public/assets/creston-{i,ii,iii}-home-front.jpg`, `public/assets/creston-iv-lakeside-master.jpg`); graded exports served as `public/assets/creston-{i,ii,iii,iv}-grade01.jpg`.
  - Creston IV uses its authentic three-quarter lakeside perspective (`creston-iv-grade01.jpg`); Creston I–III retain their crisp 2048px authentic perspectives with individual focal points reducing foreground road coverage while preserving full rooflines and side wings.
- **Owner-Approved Video Masters Synced:**
  - Home Hero: `/media/home-hero-owner-20261224.mp4` (rainbow valley 1080p H.264)
  - Home Valley Plate (before `01 · THE LAND`): `/media/home-estate-plate.mp4` (sunset lake valley)
  - Philosophy Hero: `/media/philosophy-hero-owner-20261225.mp4` (Firefly twilight boardwalk 1080p H.264, `9.2 MB`)
  - Architectural Language Hero: `/media/arch-language-hero.mp4` (timber/stone/framed valley 1080p H.264)
- **Excluded Assets (`ARCH-004`, `ARCH-008`):** Zero hits across `src/`, `dist/`, DOM checks, and enforced server-side (`HTTP 422`) in `api/editor.ts` & `src/lib/ownerEditorialGuard.ts`.

---

## 5. Corporate Identity & Business-Model Compliance Report (Deliverable #16)

- **Corporate Logo:** Original `<PrimaryLogo />` preserved across Header, Home Quote, Preloader, and Footer.
- **Nine Architectural Neutrals:** `#F7F2EA`, `#EFE7DC`, `#D8D0C5`, `#C4AD8A`, `#A49386`, `#81736A`, `#625D58`, `#5D4B43`, `#4A3B34` (zero black `#000` / `#181716`).
- **Typography:** Cormorant Garamond, Inter, Noto Sans Thai preserved; square-edged `0px` architectural framing; diamond chapter markers (`editorial-diamond`, 5–7px desktop / 4–5px mobile).
- **Signature Philosophy:** *“Serenity Is the Ultimate Sophistication.”* / *“ความสงบคือที่สุดของความมีระดับ”* anchored in Philosophy Opening Statement and Footer Tagline.
- **Land-Only Model & Enquiry-First:** Zero shopping carts, zero checkout, zero online payments, zero pricing, zero resort/hotel framing, zero guaranteed financial return claims, mandatory architectural-reference disclaimers present.

---

## 6. Security Verification Report (Deliverable #17)

- **Owner Authentication (`SITE_EDITOR_PIN`):** Required on all mutating/admin `/api/editor` actions; fail-closed (`401` on invalid/missing PIN, `503` if PIN < 24 chars); constant-time SHA-256 comparison (`crypto.timingSafeEqual`).
- **Production Isolation (`PRODUCTION_HOLD`):** Non-production deployments strictly return `HTTP 423` on `publish`, `rollback`, and `delete-asset`. Preview drafts, workflow stages, and media write exclusively to `site-editor/preview/heritage-editorial-candidate-d/` via Fluid Compute OIDC isolated store (`SITE_EDITOR_PREVIEW_STORE_ID`).
- **Site Access Gate Scope:** Per explicit owner instruction, `SITE_ACCESS_ENABLED=false` was scoped strictly to `target: ["preview"], gitBranch: "preview/heritage-editorial-candidate-d"`; `SITE_EDITOR_PIN` and Production settings remain untouched.
- **Zero Secrets Exposed:** No tokens, PINs, or credentials stored in source code, client bundles, git history, or reports.

---

## 7. Summary of Changes & Remaining Blockers (Deliverables #18–#20)

- **Key Changes Delivered on `preview/heritage-editorial-candidate-d`:**
  1. Five Brand Dimensions governance module (`src/lib/brandDimensions.ts`) + Owner Live Studio Brand Intelligence (`OwnerLivePanel.jsx`, `EditorialRewritePanel.jsx`, `api/editor.ts`, `api/_lib/editorialRewrite.ts`).
  2. Reconstructed 5-chapter Philosophy architectural essay (`/legacy`, `/th/legacy`), single Five Brand Dimensions marquee, valley mist interlude between Chapter III & IV, and new Firefly twilight hero film.
  3. Homepage quote `<PrimaryLogo />` + `KHAO YAI · THAILAND`, panoramic valley film positioned before `01 · THE LAND`, updated Footer tagline (`Serenity Is the Ultimate / Sophistication.`), and simplified Preloader.
  4. Refined “Four Perspectives on Home” accordion with non-destructive 3D-LUT **Architectural Grade 01** plates, wide architectural proportion (`~968×578`), authentic 3/4 Creston IV lakeside perspective, keyboard navigation, responsive 16:10 tablet/mobile layout, and mandatory reference disclaimer.
- **Remaining Blockers / Open Owner Actions:**
  - Live authenticated AI generation test inside `/edit` on this branch awaits owner PIN entry in browser (by design, agent never enters owner PIN).
  - Full 114-route Playwright CI run executes via GitHub Actions workflow `.github/workflows/candidate-d-browser-qa.yml`.
- **Production Confirmation (Deliverable #20):** **`main` and `https://the-creston-hill.vercel.app` remain completely unchanged.**
