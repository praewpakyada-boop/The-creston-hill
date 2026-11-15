# Google AI Studio preview migration

The main website uses React 19, React Router 7 and EN/TH copy. This branch only converts the build tool from CRA/CRACO to root-level Vite.

- Install dependencies from the repository root: `npm install`.
- Launch preview from the repository root: `npm run dev`.
- Run `npm run check:publication`, `npm run check:i18n`, and `npm run build`.
- Source is in `frontend/src`, static assets in `frontend/public/assets`.
- Old Python/FastAPI + MongoDB backend remains in `backend/` and is NOT deployed by AI Studio. Environment variable: `VITE_BACKEND_URL`.
- All publication gates remain closed; no approval, live deploy or domain cutover is part of this migration.
- Do not push generated changes into `main` before review.
- The latest owner-approved collection imagery and site revisions must be reconciled separately.
