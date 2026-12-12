# THE CRESTON HILL: Phase 03 owner decision register

Status: **owner approval pending. Production release is not authorised.**
Branch `claude/phase-03-release-readiness` (draft PR #45) → base `claude/phase-02-integration` (draft PR #44) → base `claude/restore-approved-baseline-fc9cd27` (draft PR #43) → `main`.

## Locked production baseline (verified unchanged)

| Item | Value |
|---|---|
| Domain | https://the-creston-hill.vercel.app/ |
| Deployment | `dpl_AWsReEBHobxFvgesV1Ju51vpL2nf` (READY, target production) |
| Production commit | `fc9cd274` (tree `01113eb…`, same as approved snapshot `db42496` and PR #43 `431de2f`) |
| Phase 02 | `172103b` (PR #44) |

## 1. Verified results

| # | Topic | Result | Evidence |
|---|---|---|---|
| V1 | Frontend unchanged | `dist/` 320 files sha256 byte-identical to the approved baseline build | local build after every commit |
| V2 | Visual regression | 32 EN/TH routes (16 pages × 2 languages, including collection detail, studio, journal, 404) × desktop 1440×900 = **32/32 at 0.000 % pixel diff**; mobile iPhone 13 = **32/32, max 0.002 %** (31 routes 0.000 %; `/journal` 0.002 % = anti-aliasing/animation-timing noise, since `dist/` is byte-identical to baseline). 0 title mismatches, 0 page errors, 0 three.js requests on public routes | Playwright + pixelmatch, baseline server vs new server |
| V3 | Automated tests | enquiries 6/6 · site-gate 11/11 · CMS/editor 24/24 · security (Adobe + shared metering) 16/16 · unit 44/44 · lint · i18n · publication · build · `npm audit` 0 | GitHub Actions on Node 26/24/22 |
| V4 | Gemini #12 | durable shared counters (private Blob, ETag CAS), fail-closed | tests/shared-metering.test.ts; local HTTP: 3rd call → `rate_limited` |
| V5 | Adobe #11/#13 | owner-only, allowlisted, session-bound; #13 closed by the scanner as *resolved* in `172103b` | Vercel Security Review |
| V6 | Adobe schema | checked against Adobe's published OpenAPI specs: Lightroom API (`lrService`) is `deprecated` and reached **EOL on 2026-07-31**, so it was removed; Firefly v3 `expand-async`/`status` match the spec | `AdobeDocs/ffs-firefly-api` `static/firefly-api.json`, `AdobeDocs/ffs-lightroom-API` `static/lightroomapi.json` |
| V7 | Preview: site gate | `GET /api/site-gate/status` → `{"enabled":true,"unlocked":false}` (gate active, locked) | Preview `dpl_EPrrn2PAfXDeLjnjtMwU8gqH2azQ` |
| V8 | Preview: owner auth | `GET /api/media/auth` → `authConfigured:false` (no `MEDIA_*` on Vercel, so login is refused; fail-closed) | same |
| V9 | Preview: real private Blob (editor) | `GET /api/editor?endpoint=state` → `cloudEnabled:true`, `productionHold:true`, reads the real private store | same |
| V10 | Preview: real Blob (media CMS) | `GET /api/media/state` → **503** (fail-closed); runtime log: `BlobError: Failed to fetch blob: 400 Bad Request` with the `BLOB_READ_WRITE_TOKEN` store | Vercel runtime logs |
| V11 | Visitors when the media API is down | `MediaContext` keeps the approved static images on a non-200 response, so a 503 does not change what visitors see | code review + V2 |
| V12 | Adobe/Gemini on Vercel | `/api/adobe/photoshop/*` and `/api/search` exist only in `server.ts` (self-hosting); on Vercel they return 404 | Preview |

## 2. Not verified (needs credentials or access)

| # | Item | Why | What is needed |
|---|---|---|---|
| U1 | Real Blob CAS, atomic counters, job ownership | the sandbox cannot reach `*.blob.vercel-storage.com`; the production token must not be used for testing | a **dedicated test Blob store** token, then run `BLOB_LIVE_TEST=1 BLOB_READ_WRITE_TOKEN=… npm run test:blob-live` (isolated random namespace, cleaned up afterwards) |
| U2 | Owner login and session expiry on Preview | no `MEDIA_ADMIN_PASSWORD`/`MEDIA_SESSION_SECRET` on Preview; expiry tested only locally (12 h TTL, forged/expired/rotated secret → 401) | owner sets both on **Preview only** |
| U3 | Live Adobe Firefly integration | no Adobe credentials, and Firefly only accepts inputs on S3/Azure/GCS/Dropbox; **live success has not been claimed** | Adobe credentials + an S3/Azure/GCS bucket for inputs |
| U4 | Site-gate unlock (POST) on Preview | the Vercel fetch tool supports only GET | owner tests in a browser with `SITE_ACCESS_PASSWORD` |
| U5 | Vercel production branch / auto-assign | the API does not expose these through this tool | owner checks Project → Settings → Git / Domains |

## 3. Security Review findings: active vs historical

| Finding | Branch / source | Code in the approved tree? | Classification |
|---|---|---|---|
| New: "Preview upload rejection can delete production CMS state" (medium) | `claude/phase-03-release-readiness` | **Yes**, also in baseline `fc9cd27` | **Fixed in PR #45 (`14e4aa1`); Vercel Security Review closed it as `resolved` (deployment `dpl_7f47w4Rg5ddJXW77RYyKhfDGnqcZ`), not dismissed**. Not exploitable in production today (no `MEDIA_*` → no admin login) |
| #10 high, #11, #12 medium | PR #43 branch (`431de2f`) | Yes in PR #43 | Fixed in PR #44/#45; stays open on PR #43 by design (PR #43 must not change) |
| "Client-only preview password gate fails open" ×4 (low) | `main` `b3d8ea1d` | **Yes** (`SitePasswordGate.jsx`) | **Active, low**. Currently mitigated by Vercel Deployment Protection (`all_except_custom_domains`, no custom domain). Becomes real if a custom domain is added or protection is turned off |
| Enquiry notes / advisory console crash ×7 | `main` `b3d8ea1d`/`9af04e76` | No (`firestoreEnquiries.ts`, `AdminEnquiries.jsx` not present) | Historical |
| Build migration drops password protection, OAuth callback, CORS, Google sign-in, concierge quota | `main` `44f9af88`, `revert-*` branches | No (`backend/server.py`, `frontend/`, `vite.config.mjs` not present) | Historical: code from the main/revert branches that is not in the approved tree. Becomes active **if main's current code is ever deployed** |
| Workbook registry ships admin credential | `renovation/editorial-review-hold` | No (`WorkbookImportPanel.jsx` not present) | Historical |

I dismissed no findings. Closing a historical finding is an owner decision in the Vercel dashboard.

## 4. Three excluded legacy tests (reviewed, not changed)

| Test | Fails because | Assessment |
|---|---|---|
| `src/content/copyDeck.test.ts` (0/4) | asserts older v4/v5 copy (e.g. `PRIVATE ESTATE · KHAO YAI` vs approved `THE CRESTON HILL · KHAO YAI`); its banned-word guard `/render/` matches the approved phrase "warm render" (a building material) | stale test; approved copy is correct |
| `src/data/journal.test.ts` (2/3) | expects 0 published articles; the approved site has 3 published and Journal open | stale test |
| `src/data/publication.test.ts` (1/3) | expects `enquiryBackendVerified:true` / `immersiveMediaVerified:false`; approved data has the opposite. Also `assetSizes.json` has no entry for `/assets/creston-i-lakeside-master.jpg` | gates: stale test (`enquiryBackendVerified:false` is accurate while `ENQUIRY_*` is unset). Missing size entry: **real minor gap** (that image renders without intrinsic width/height, possible layout shift). Fixing it changes `dist/`, so it is an owner decision |

## 5. Safe integration plan (PR #43 → #44 → #45)

The PRs are stacked. Each merge into a non-production branch only creates a Preview, but a merge into `main` triggers a production build if `main` is the production branch.

1. **Before any merge (owner):**
   - Confirm the production branch and whether production domains auto-assign. The live alias points at a *redeploy*, not the latest production build, which suggests auto-assign is off after a rollback; this is unverified.
   - If auto-assign is on, turn it off or plan to use the deployment's unique URL first.
2. Merge **#45 → `claude/phase-02-integration`**. Preview only. Check CI and Security Review.
3. Merge **#44 → `claude/restore-approved-baseline-fc9cd27`**. Preview only. PR #43 now contains baseline + Phase 02 + Phase 03.
4. Re-run on the PR #43 head: CI, Security Review (findings #10–#12 should close), `dist/` hash, visual regression.
5. Set the required env vars on **Production** (section 6) *before* step 6. Production env changes are the owner's action.
6. Merge **#43 → `main`**. This is a fast-forward-able single commit on `main`, so the history is kept. It produces a production build. If auto-assign is off, it is not live until promoted.
7. Verify the new deployment on its unique URL (site gate, `/api/media/auth`, `/api/media/state`, editor HOLD, VR).
8. **Owner promotes** in Vercel (Deployments → Promote).
9. **Rollback:** Vercel Instant Rollback / Promote back to `dpl_AWsReEBHobxFvgesV1Ju51vpL2nf`. No rebuild is needed. Code rollback is a `git revert` of the merge commit on `main` (no force-push).

Note: merging #43 removes `main`'s old `.github/workflows/ci.yml`; Phase 02 adds a new one, so CI continues.

## 6. Owner decisions and approvals required

| # | Decision | Recommendation |
|---|---|---|
| D1 | Approve the merge order in section 5 (any merge requires an explicit owner instruction) | yes, after D2–D5 |
| D2 | Media CMS Blob store: `BLOB_READ_WRITE_TOKEN` returns `400` on private reads | provision a **dedicated private Blob store** for media and a **separate one for Preview**; confirm store type |
| D3 | Set `MEDIA_ADMIN_PASSWORD` + `MEDIA_SESSION_SECRET` (≥32 chars), first on Preview to complete U2, then on Production | yes |
| D4 | Enquiry: `ENQUIRY_PRIVATE_BLOB_TOKEN`, `ENQUIRY_ENCRYPTION_KEY`, `ENQUIRY_PRIVACY_NOTICE_VERSION` are missing in Production | set before launch |
| D5 | Rotate the "readable-secret" tokens (`BLOB_READ_WRITE_TOKEN`, `SITE_EDITOR_PRIVATE_READ_WRITE_TOKEN`); remove the env var named `owner` (contains personal contact data) and unused `SITE_EDITOR_PIN1` | yes |
| D6 | Provide a dedicated test Blob token to run `npm run test:blob-live` (U1) | yes |
| D7 | Adobe: keep Firefly Generative Expand (self-host only) or remove the job proxy entirely? Lightroom API is end-of-life | decide; live test needs Adobe credentials + S3/Azure/GCS input storage |
| D8 | Public launch protection: keep Vercel Deployment Protection, or move to server-side gate enforcement before adding a custom domain (finding "client-only gate fails open") | do not add a custom domain or turn off protection until server-side enforcement is approved |
| D9 | Legacy tests: update assertions to the approved baseline, retire them, or keep them excluded | update assertions only (no copy changes) |
| D10 | Add missing `assetSizes.json` entry for `creston-i-lakeside-master.jpg` (changes `dist/`) | optional, separate PR |
| D11 | Site Editor `PRODUCTION_HOLD = true` (publish/rollback/delete → 423) | keep until launch sign-off |
| D12 | Close historical Security Review findings (section 3) in the dashboard | owner action; I dismissed none |
