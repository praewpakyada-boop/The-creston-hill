# Copilot Instructions — The Creston Hill

## Authority and scope

- Before relying on repository-specific guidance, verify that each referenced file exists in the current checkout.
- If a required governance file is missing or conflicts with the codebase for a governed change, do not infer owner-approved rules; scope and report the mismatch before proceeding.
- Read and follow `.agents/rules/creston-locked-decisions.md` and `LOCKED-DECISIONS.md` for every public, bilingual, or publication-facing change.
- Treat owner-approved copy and publication decisions as the source of truth. Do not replace, paraphrase, or invent locked wording, statistics, dates, prices, availability, visit policies, or media claims.
- Check `OPEN-ITEMS.md` and `src/data/publication.js` before enabling a feature, route, 3D/immersive experience, enquiry workflow, or other publication gate.
- Never promote or publish production preview changes unless the user explicitly asks and release state is approved.

## Project overview

- React 19 + Vite single-page estate website with an Express/TSX server in `server.ts`.
- English routes are rooted at `/`; Thai routes use `/th` prefixes.
- Source alias: `@/*` maps to `src/*`.
- Primary content: `src/content/en.js`, `src/content/th.js`, and `src/content/account.json`.
- Data modules live in `src/data/`; reusable UI lives in `src/components/`; route pages live in `src/pages/`.
- Public API handlers are under `api/`; server routing and configuration are primarily in `server.ts`.
- Static and downloadable media belong in `public/`; unbundled source assets under `src/assets/` are copied into `dist/` during build.

## Locked bilingual content

- Keep English and Thai content structurally parallel. Array lengths and data keys must match unless a documented exception applies.
- Run `npm run check:i18n` after any copy or content-schema change.
- Thai brand name: `เดอะ เครสตัน ฮิลล์`. English brand name: `The Creston Hill`.
- Thai uses `คุณ`, never `ท่าน`. Thai copy uses `IBM Plex Sans Thai`; do not add letter spacing or synthetic italic styling.
- Use the locked primary CTA:
  - English: `ENQUIRE →`
  - Thai: `สอบถามข้อมูล →`
- Keep the one-action enquiry experience and its `Land · Arrange a viewing · Both` / `ที่ดิน · นัดหมายเข้าชม · ทั้งสองอย่าง` interest options.
- Preserve the two unticked PDPA checkboxes: required privacy acknowledgement and optional marketing/Journal consent.
- Do not add opening hours, telephone details, exact prices, distances, sold/reserved/available plot states, or unconfirmed figures unless owner-confirmed data exists and `confirmed: true`.
- Do not add or expose Journal routes/links until at least three Journal articles have `status: "published"`.
- Do not use banned terminology in public copy or markup, including model/house/availability concepts listed in `LOCKED-DECISIONS.md`.

## Routes and components

- Define public routes in `src/App.jsx`. Preserve locale behavior: English at `/`, Thai at `/th`.
- Keep `LocaleSite`, language providers, page transition, scroll restoration, and route redirect behavior intact.
- Lazy-load large page modules; do not regress route-level code splitting without a clear reason.
- Preserve exactly one visible `<header>` per page and the single footer email contract: `enquiries@crestonhill.com`.
- Preserve homepage section order and numbering: `01 / 06` through `06 / 06`.
- Preserve confirmed-only rendering for opening hours and other owner-gated data.

## Design and motion

- Use existing design tokens in `src/styles/tokens.css` and typography rules in `src/styles/typography.css`.
- Canonical surfaces use Pearl Ivory, Warm Ivory, Limestone, Champagne, and Dark Walnut. Do not introduce pure black or new palette values casually.
- Prefer existing spacing, fluid `clamp()` typography, border radii, motion durations, and easing tokens.
- Respect `prefers-reduced-motion: reduce`; do not add scroll hijacking or unguarded long-running animations.
- Keep layouts responsive and keyboard-accessible. Preserve skip links, visible focus, labels, and non-color-only states.

## Media and 3D

- Before changing media, inspect `src/data/mediaSlots.js`, `src/data/assetSizes.json`, `public/`, and the relevant page implementation.
- Use optimized, existing assets where available; do not delete or replace owner-approved photography or 3D assets.
- Do not create or activate a floor plan, sale-sheet trace, or unverified 3D/immersive experience. Keep `PUBLICATION_GATES` and experience activation fail-closed.
- Do not redraw or substitute brand assets. Use only the approved official logo asset and existing brand files.

## Security and server work

- Never commit secrets or client credentials. Server-only secrets must not use `VITE_` prefixes.
- Preserve authentication, timing-safe checks, secure cookies, rate limiting/brute-force delays, and fail-closed behavior in `api/_media/` and site-gate code.
- When changing API handlers, validate method, input size/type, authorization, and HTTP status behavior.
- Keep media storage private as documented in `docs/media-storage-security.md`.
- Do not weaken preview indexing, robots, CSP/vercel headers, or admin route protections.

## Implementation workflow

- Make the smallest coherent change; reuse existing components, content helpers, and data modules.
- Keep mixed `.js`, `.jsx`, `.ts`, `.tsx` code consistent with the file's established style.
- Use `@/*` imports for `src` modules. Preserve existing aliases and module boundaries.
- Do not edit `dist/` as source. Do not introduce generated output into source-control changes unless the task explicitly requires it.
- For copy changes, update both `src/content/en.js` and `src/content/th.js` or the relevant localized data model.
- For publication-gate changes, update the explicit gate and its tests rather than bypassing checks.

## Validation

- `npm run lint` — TypeScript/type and JS syntax validation.
- `npm run check:i18n` — English/Thai parity validation.
- `npm run check:publication` — publication, public asset, and 3D gate checks.
- `npm test` — unit and integration tests.
- `npm run build` — production Vite build.

Run the smallest relevant check first, then broader checks for cross-cutting changes. For copy or route changes, at least run i18n/publication checks plus the build. Report any pre-existing or unverified failures explicitly.
