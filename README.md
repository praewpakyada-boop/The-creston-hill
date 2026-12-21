# The Creston Hill — Private Estate Land in Khao Yai

Official bilingual (EN / TH) web application for **The Creston Hill** (`crestonhill.com`), a private estate land offering in Khao Yai, Thailand.

## Run Locally

**Prerequisites:** Node.js 22+

1. Install dependencies:
   `npm install`
2. Configure environment variables in `.env` (see `.env.example` for `VITE_GOOGLE_MAPS_API_KEY`, `SITE_ACCESS_PASSWORD`, and optional `GEMINI_API_KEY`).
3. Start the development server:
   `npm run dev`
4. Build and run in production mode:
   `npm run build && NODE_ENV=production ./node_modules/.bin/tsx server.ts`

## Governance & Owner Sign-Off

- **Locked Editorial, Terminology & Design Rules (v5):** See [LOCKED-DECISIONS.md](./LOCKED-DECISIONS.md) (also enforced in [.agents/rules/creston-locked-decisions.md](./.agents/rules/creston-locked-decisions.md)).
- **Pending Owner Sign-Off Items (Hidden Until Confirmed):** See [OPEN-ITEMS.md](./OPEN-ITEMS.md). Every unconfirmed stat or policy line uses `confirmed: false` in code so no placeholder ever leaks onto the live website.

## Deployment safeguards

- Vercel routing middleware enforces the configured pre-publication password on HTML, bundles, media, and API routes. Only the three site-gate endpoints and its standalone password form are reachable before unlocking. The existing gate cookie and explicit `SITE_ACCESS_ENABLED=false` switch are preserved.
- Preview deployments sharing the Blob store are read-only for binary uploads (including token issuance and finalization). Isolated draft metadata remains editable; Production uploads are unchanged, except direct-upload tokens cannot overwrite existing objects. Do not re-enable Preview binary uploads without separately isolated storage.
- On Vercel, bundled Open Graph and Twitter images use the current deployment URL. Canonical links stay on the approved domain. Password-protected previews intentionally do not expose images to anonymous social crawlers; the domain cutover and public release remain separate owner-approved actions.
