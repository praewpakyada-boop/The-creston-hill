# The Creston Hill

Bilingual (EN/TH) website for The Creston Hill, a private estate in Mu Si, Pak Chong, Khao Yai.

- `frontend/` — React 19 + React Router 7 + Tailwind (CRA via craco). English at `/…`, Thai at `/th/…`.
- `backend/` — FastAPI + MongoDB: enquiries, accounts (Private Access) and the estate concierge.
- `docs/DESIGN_SYSTEM.md` — palette, type, layout, motion, components, and the design-direction decision.
- `docs/CONTENT_REVIEW.md` — sources for every published fact, removed content, and items awaiting approval.

## Local preview

```bash
cd frontend
yarn install            # or: npm install --legacy-peer-deps
REACT_APP_BACKEND_URL=http://localhost:8001 yarn start
```

The site runs without the backend; the enquiry form then shows its "could not be sent" state.
Design directions for comparison: `/design/a` (chosen) and `/design/b`.

## Reading enquiries

Enquiries are stored in MongoDB. To read them through the API, set `ADMIN_TOKEN` on the backend and send it as a header:

```bash
curl -H "X-Admin-Token: $ADMIN_TOKEN" https://<backend>/api/enquiries
```

Without `ADMIN_TOKEN` the listing is switched off.

## Checks

CI (`.github/workflows/ci.yml`) builds the frontend with warnings treated as errors and runs the backend access test (`tests/test_enquiries_access.py`).

## Production build

```bash
cd frontend && CI=true yarn build
```

Serve `frontend/build` with a fallback to `index.html` for client-side routes (including `/th/*`).

## AI Studio preview branch

For this branch only, use the repository-root `package.json` with `npm run dev` and `npm run build`. See `AI_STUDIO_MIGRATION_NOTES.md`. The original CRA run instructions above describe the legacy baseline.
