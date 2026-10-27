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

## Production build

```bash
cd frontend && CI=true yarn build
```

Serve `frontend/build` with a fallback to `index.html` for client-side routes (including `/th/*`).
