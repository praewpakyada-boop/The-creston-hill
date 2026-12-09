# The Creston Hill — Private Estate Land in Khao Yai

Official bilingual (EN / TH) web application for **The Creston Hill** (`crestonhill.com`), a private estate land offering in Khao Yai, Thailand.

## Run Locally

**Prerequisites:** Node.js 20+

1. Install dependencies:
   `npm install`
2. Configure environment variables in `.env` (see `.env.example` for `VITE_GOOGLE_MAPS_API_KEY`, `SITE_ACCESS_PASSWORD`, and optional `GEMINI_API_KEY`).
   For Media Manager access, also set `MEDIA_ADMIN_PASSWORD` to a new unique password and
   `MEDIA_SESSION_SECRET` to an independent random secret. Both are required on standalone
   and Vercel installations; there is no default administrator password. Keep them server-only.
3. Start the development server:
   `npm run dev`
4. Build and run in production mode:
   `npm run build && NODE_ENV=production ./node_modules/.bin/tsx server.ts`

## Governance & Owner Sign-Off

- **Locked Editorial, Terminology & Design Rules (v5):** See [LOCKED-DECISIONS.md](./LOCKED-DECISIONS.md) (also enforced in [.agents/rules/creston-locked-decisions.md](./.agents/rules/creston-locked-decisions.md)).
- **Pending Owner Sign-Off Items (Hidden Until Confirmed):** See [OPEN-ITEMS.md](./OPEN-ITEMS.md). Every unconfirmed stat or policy line uses `confirmed: false` in code so no placeholder ever leaks onto the live website.

## Media CMS storage security

The media CMS requires a private Blob store; public storage is not supported.
See [private storage configuration and existing-public-data remediation](./docs/media-storage-security.md).
