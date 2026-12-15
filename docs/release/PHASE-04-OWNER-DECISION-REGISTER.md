# THE CRESTON HILL: Phase 04 owner decision register

Status: **Preview live validation complete (2026-12-12 12:15 UTC). Stopped at the owner approval checkpoint. Merges and production release are not authorised (D1 HOLD).**
Supersedes the Phase 03 register (kept for history). Dates are UTC.

## 0. Locked production baseline (re-verified before and after every push)

| Item | Value |
|---|---|
| Domain | https://the-creston-hill.vercel.app/ |
| Live deployment | `dpl_AWsReEBHobxFvgesV1Ju51vpL2nf`, commit `fc9cd274`, source `redeploy` |
| Approved design snapshot | `db42496` (same tree as `fc9cd27` and PR #43 `431de2f`) |
| Phase 03 commit | `14d86d1`; Phase 04 head: see PR #45 |
| `main` today | `44f9af8`, **not** the approved tree (779 files differ from `fc9cd27`) |

## 1. Stacked-PR integration sequence (corrected)

```
PR #45  claude/phase-03-release-readiness ─┐ merge 1
PR #44  claude/phase-02-integration      ◄─┘─┐ merge 2
PR #43  claude/restore-approved-baseline-fc9cd27 ◄┘─┐ merge 3 (production branch: owner approval + release window)
main                                            ◄──┘
```

**#45 → #44 → #43 → main.** All security fixes are integrated and validated on the PR #43 head *before* anything touches `main`. PR #43 is never merged into `main` first. No merge is authorised now.

## 2. Verified live results (Phase 04)

| # | Check | Result | Evidence |
|---|---|---|---|
| L1 | Deployment Protection | anonymous request → **302** to Vercel SSO; access only through a temporary share link (expires 2026-12-13 01:53) | Preview acceptance run |
| L2 | Site gate (Preview) | enabled and locked → wrong password **401** after ≥350 ms (EN and TH messages) → correct password **200** + cookie `HttpOnly; Secure; SameSite=Lax; Max-Age=604800` → unlocked → tampered cookie rejected → lock clears cookie | §4 |
| L3 | Owner login / session (Preview) | wrong password 401 (no cookie); correct password with wrong email 401; correct login 200 + cookie `HttpOnly; Secure; SameSite=Lax; Max-Age=43200`; token lifetime exactly 12 h; **expired but correctly signed token rejected**; unexpired token from the same signer accepted (control); extended-expiry payload with old signature rejected; logout clears cookie | §4 |
| L4 | Owner auth in Production | **not enabled** (no `MEDIA_*` in Production; untouched) | env listing |
| L5 | Editor | `PRODUCTION_HOLD` stays on in Preview (`productionHold:true`) | §4 |
| L6 | Enquiry handling (Preview, synthetic data) | GET 405 · non-JSON 415 · invalid fields 400 with field errors · valid submission **503 fail-closed** (no storage token on Preview, so nothing is stored) | §4 |
| L7 | **Preview `/api/media/state` 503: root cause** | `BLOB_READ_WRITE_TOKEN` (Production + Preview) belongs to store `store_1mcK5EVHUtR8zgEu` "creston-editor-media", which is **public** and **empty** (0 objects) and is also connected to a second project (`prj_0r2DutGbaLP4vZsHpNmtdLZIWKKo`, repo `crestonhill/latest-version`). The CMS only allows private access, so reads go to `<store>.private.blob.vercel-storage.com` → **400** → fail-closed 503. Runtime log on `a910dad`: `[media] state read failed (vercel-blob): BlobError: … 400 Bad Request` | Vercel storage API + runtime logs |
| L8 | Production `/api/media/state` | returns 200 with a fresh empty state, because the baseline code swallows the same 400. **After release it will be 503** until Production gets a private store (B3). Visitors keep the approved static images either way | code + L7 |
| L9 | Empty vs failed CMS state | owner-only `stateSource`: `initial` (store confirmed empty, Blob 404) vs `stored`; any failed read stays a 503 and never becomes "empty"; the public payload is unchanged | `tests/media-storage.test.ts` |
| L10 | Anonymous admin-state request | **bug found in Preview and fixed** (`a910dad`): returned 503 (storage error) instead of 401, because storage was read before the session check. Now 401 without touching storage; mutation-tested | Preview re-run 33/33 |
| L11 | Preview cannot delete or overwrite Production data | Media CMS: Preview writes its own state path (`cms/preview/…`) and **never deletes binaries**; deletion only accepts `originals/…`/`variants/…`. Site Editor: Preview writes `site-editor/preview/…`; publish/rollback/delete blocked by `PRODUCTION_HOLD`. **Residual:** with today's shared tokens, Preview *uploads* still land in the Production stores (added files, not changed or deleted ones). Physical isolation needs separate Preview tokens (D2/D3) | code + unit tests + Preview run |
| L12 | Adobe Firefly live call | **not validated.** Adobe IMS answered `400 invalid_client: invalid client_secret parameter` for the supplied client ID. No Firefly request was made. Firefly stays disabled (D7) | live call from this session |
| L13 | Vercel production branch / domain auto-assign | evidence only (settings are not readable through the API): pushes to `main` created **production-target** builds until 2026-12-10 (`6912baf` → `dpl_FZHQ…`), so the production branch is `main`; the domain did **not** move to that newer production build, so auto-assign appears **off** since the rollback/redeploy. The three newest `main` commits (2026-12-11) produced **no deployment**. **Owner must confirm in the dashboard** | `list_deployments` |
| L14 | Dedicated test storage | private store `store_tdhZ5DQ27VBcWgUc` "creston-phase04-test" created, **not connected to any project** (no env var changed) | Vercel storage API |
| L15 | Preview-only test config | `MEDIA_ADMIN_PASSWORD`, `MEDIA_SESSION_SECRET`, `SITE_ACCESS_PASSWORD` (override), `SITE_ACCESS_SECRET`, `ENQUIRY_ENCRYPTION_KEY`, `ENQUIRY_PRIVACY_NOTICE_VERSION`: **Preview + branch `claude/phase-03-release-readiness` only**, Sensitive, random test values. Production and other Preview branches unchanged | env API |
| L16 | Frontend | `dist/` 320 files **sha256-identical** to the approved baseline build after every Phase 04 commit | local build |
| L17 | Visual regression | see §5 | Playwright + pixelmatch |
| L18 | Tests | enquiries 6/6 · site-gate 11/11 · CMS/editor 25/25 · security 16/16 · approved-baseline copy & publication 8/8 (D9) · unit 44/44 · lint · i18n · publication · build · audit 0; CI green on Node 26/24/22; Vercel Security Review **success** on `cef5b0d` and `a910dad` | GitHub Actions |

## 3a. Live validation attempt after credential setup (2026-12-12 ~03:25 UTC)

The owner accepted the S2/S3 implementation for live validation only and froze feature work. What was found when the credentials were checked:

| Item | Observed | Consequence |
|---|---|---|
| `ENQUIRY_PRIVATE_BLOB_TOKEN`, Preview, branch `claude/phase-03-release-readiness` | present (Sensitive, id `iupLfNqefRPR8avn`) | enquiry storage could be exercised |
| `ENQUIRY_PRIVATE_BLOB_TOKEN`, **Production** | **also present** (Sensitive, id `w06KeOW4s4l3UiN9`, created at the same second as the Preview entry) | **configuration error (C1).** The live production deployment is unaffected: env changes apply only to new deployments, and Production has no `ENQUIRY_ENCRYPTION_KEY`. But any future production deployment would use this token. Not changed by me (Production env is off-limits); the owner must remove it |
| `BLOB_READ_WRITE_TOKEN`, Preview branch-scoped | **absent**; the branch still inherits the shared public-store token | CMS, owner login (S2/S3 records) and the live CMS checks cannot run (B2, B7) |
| GitHub secret `BLOB_TEST_READ_WRITE_TOKEN` | not readable from this environment; see the CI result for the commit that adds this section | live Blob self-test status as reported by that run |
| Preview redeploy (env refresh only, same commit `4fac0ea`) | `dpl_DsKwweVUAhh1FWQdEenkV44d2vKt`, target Preview, READY; branch alias moved to it; Production alias unchanged | |
| Synthetic enquiry on that Preview | **503** "Unable to record your enquiry right now": token, key and notice version all present, so the private `put` itself was rejected | the stored token does not work for a private write |
| Test store `creston-phase04-test` after the attempt | private, **0 objects, 0 bytes** | nothing was written anywhere it should be; the token is most likely not this store's read-write token, or was pasted with extra characters (for example the `BLOB_READ_WRITE_TOKEN=` prefix or quotes) |

Nothing in this section is a pass. The live Blob self-test, owner login with rate limiting and revocation on real storage, private CMS storage, encrypted enquiry storage, Preview-cannot-touch-Production checks, and storage-failure recovery all remain **not run** until C1 and B2 are fixed and the enquiry token is re-entered.

### 3b. Live Blob self-test: PASSED on real storage (2026-12-12 11:37 UTC)

After the owner corrected the GitHub secret, the CI job `Live Blob self-test (test store)` was re-run on `49c5a5a` (check run `150616893657`). It ran against `creston-phase04-test` only (the store-id guard passed). **tests 8, pass 8, fail 0, skipped 0**:

| Live test | Result |
|---|---|
| ETag compare-and-swap, create-only writes, private access (anonymous fetch refused, public put refused) | pass |
| 12 concurrent increments with limit 5 never over-admit | pass |
| Search metering and Adobe job ownership on real storage (Adobe faked) | pass |
| Storage failure with an invalid token fails closed | pass |
| CMS state on a private store reads as empty (`initial`), not as a failure | pass |
| Preview deployments never delete binaries (sentinel survives; non-media paths refused) | pass |
| Enquiries encrypted at rest (AES-256-GCM), stored privately, no plaintext email, decrypt round-trip | pass |
| **S2/S3:** owner logout revokes the session on real storage (copied cookie dead after logout); parallel login attempts never exceed the limit | pass |

The earlier failure on the same commit (check run `150474982011`) was the guard rejecting a token from the wrong store: it stopped before any write.

Re-run after the Preview acceptance (`93be699`, check run `150628934872`): **8/8 pass, 0 skipped**. The run before it, on `8c53f18`, failed one assertion because the test assumed the test store held no CMS state, while the Preview branch had by then written real state there. The test now expects `stored` when that object exists and `initial` when it does not. A read failure still fails it.

Still open on the Vercel side at 11:37 UTC: Production `ENQUIRY_PRIVATE_BLOB_TOKEN` still present (C1); branch-scoped Preview `BLOB_READ_WRITE_TOKEN` still absent (B2); Preview `ENQUIRY_PRIVATE_BLOB_TOKEN` unchanged since it failed (not re-entered). The Preview acceptance round (owner login with limits and revocation over HTTP, CMS and enquiry storage through the deployed functions, Preview-cannot-touch-Production, frontend hash) is therefore **not run** yet.

### 3c. Preview acceptance on real storage (`afa560a`, `dpl_5KpJHmzt9ZoxpJFmEvWgnSAtZmpT`, 2026-12-12 12:00–12:15 UTC)

The owner fixed the GitHub secret, added the branch-scoped Preview `BLOB_READ_WRITE_TOKEN` (`RW69mHecPYPsZH9J`), re-entered the Preview `ENQUIRY_PRIVATE_BLOB_TOKEN` and redeployed Preview only. The run went through the protected branch alias with the temporary share link, using synthetic data only. **Run 1: 36 pass, 2 fail. The 2 failures are in the S3 burst check, explained and re-tested below.**

| Area | Result |
|---|---|
| Deployment Protection (302 to SSO; share-link access) | pass |
| Site gate: unlock, wrong password delay, TH message, cookie flags, tamper, lock | pass |
| Owner login: configured, storage `vercel-blob/private`, wrong password 401, wrong email 401, correct login 200, cookie flags, 12 h lifetime, expired token rejected, control accepted, forged expiry rejected | pass |
| **Private CMS storage**: admin state without session 401; with session **200, `stateSource=stored`, private**; owner draft write 200 and reads back; public state 200 and the draft is **not** published; anonymous write 401 | pass |
| **S2 session revocation over HTTP**: logout returns `{"ok":true,"authenticated":false,"revoked":true}`; replaying the copied pre-logout cookie is rejected; the revoked token gets **401** on admin state | **pass** |
| Editor `productionHold: true` | pass |
| **Encrypted enquiry storage**: 405 / 415 / 400 as before; valid synthetic submission **200 persisted** (ref `TCH-20261212-9C13F7B8-…`) | pass |
| S3 burst (15 parallel wrong logins, then the correct password) | **fail as written**: 401 ×11, 429 ×4, then the correct password got 200 |

**S3 diagnosis and re-test.** The test store grew from 0 to 16 objects in run 1, far more than one client would create. The sandbox's outbound proxy reaches Vercel from more than one IP, and the limiter counts each IP as its own client, which is correct behaviour. The burst therefore spread over several client buckets. In the next 15-minute window (12:15:12 UTC) wrong passwords were sent **one at a time**:

```
attempts 1–20 → 401   attempt 21 → 429 (Retry-After 875 s)   22–23 → 429
correct password immediately afterwards → 429, no session cookie
```

The limiter blocks, and it also refuses the **correct** password while the limit is active, so it cannot be bypassed by guessing right. The first 429 at attempt 21 rather than 11 fits two egress IPs × 10 attempts each. Nobody can confirm this from here, because the handler deliberately does not log client addresses. The exact-count proof of the per-client limit (20 parallel requests, limit 5 → exactly 5 admitted) and of the global limit is in the unit tests, and the live CI self-test proves parallel attempts never over-admit on real Blob. **Result: S3 verified over HTTP (lockout and correct-password refusal). The exact single-client threshold of 10 was not isolatable from this network.** Preview owner login for these test IPs stays locked until about 12:30 UTC; nothing else is affected.

**Preview cannot read, change or delete Production data (store counts from the Vercel storage API):**

| Store | Used by | Before the Preview run | After run 1 + S3 re-test |
|---|---|---|---|
| `creston-editor-media` (public) | Production `BLOB_READ_WRITE_TOKEN` | 0 objects | **0 objects** (unchanged) |
| `creston-editor-drafts` (private) | `SITE_EDITOR_PRIVATE_READ_WRITE_TOKEN` | 1 object / 761 B | **1 object / 761 B** (unchanged) |
| `creston-phase04-test` (private, no project connection) | Preview branch tokens + CI | 0 | 20 objects / 2,725 B (counters, revocation records, CMS state, one encrypted enquiry) |

Every CMS, session, rate-limit and enquiry write from Preview landed in the test store, and nothing touched the Production stores. Because the test token belongs to a different store, Preview has no credential that could reach Production objects.

**Storage-failure recovery / fail-closed (evidence, by source):**
- **Live CI on real Blob:** an invalid token fails closed (pass, §3b).
- **Earlier live on this Preview branch:** login 503 "temporarily unavailable" while the branch had no private store (B7), never an unlimited login; an enquiry with a broken token returned 503, with **0 objects written** (§3a).
- **Recovery after the token fix:** a plain redeploy restores both, with no manual cleanup (this run).
- **Unit tests:** fail-closed paths for session checks, logout (503 + cookie cleared) and the rate limit.
- **Not done:** fault injection against the running Preview. That would need yet another env change and redeploy.

**Frontend:** a rebuild at `afa560a` gives `dist/` 320 files **sha256-identical** to the approved baseline (`fc9cd27`). Production alias `the-creston-hill.vercel.app` → `dpl_AWsReEBHobxFvgesV1Ju51vpL2nf`, checked before and after.

## 3. Not verified / blocked

| # | Item | Blocked by | Owner action that unblocks it |
|---|---|---|---|
| B1 | ~~**Live Blob**~~ **closed: 8/8 pass, §3b** |: real ETag CAS, concurrent rate limiting, private access (unauthenticated fetch refused, public put refused), job ownership, fail-closed, preview-never-deletes, encrypted enquiry at rest | test-store token. This session cannot open a secure credential form, and tokens are not requested in chat | add GitHub repository secret **`BLOB_TEST_READ_WRITE_TOKEN`** = token of `creston-phase04-test` (Vercel → Storage → creston-phase04-test). CI job "Live Blob self-test (test store)" then runs automatically; it refuses any other store. Today it reports **NOT RUN** (not a pass) |
| B2 | ~~Preview CMS state 200~~ **closed: §3c** | and enquiry persistence on Preview | same token | Vercel → Settings → Environment Variables, **Preview, branch `claude/phase-03-release-readiness` only**, Sensitive: `BLOB_READ_WRITE_TOKEN` and `ENQUIRY_PRIVATE_BLOB_TOKEN` = test-store token, then redeploy the branch |
| B3 | **Production media CMS** will return 503 after release | Production `BLOB_READ_WRITE_TOKEN` points to a public, empty, cross-project store | create a dedicated **private** Production media store and switch Production `BLOB_READ_WRITE_TOKEN` (Production env change: release-window approval, D2) |
| B4 | Live Firefly | invalid client secret (L12) | new server-to-server credential (D5/D7) |
| B5 | Production branch / auto-assign | dashboard-only settings | confirm Settings → Git (production branch) and Settings → Domains/Environments (auto-assign) |
| C1 | **Production `ENQUIRY_PRIVATE_BLOB_TOKEN` (`w06KeOW4s4l3UiN9`) still present** at 12:16 UTC | added by mistake | owner deletes it (Vercel → Settings → Environment Variables → Production). Production env is not changed from this session |
| B6 | Production enquiries | `ENQUIRY_*` not set in Production | D4 |
| B7 | ~~Owner login on this Preview branch~~ **closed: §3c** | | S2/S3 controls keep their records in private Blob; until B2 the branch still points at the public store, so login now fails closed with 503 (by design, never an unlimited login) | same as B2 |

## 4. Preview acceptance results (`a910dad`, `dpl_2NmpSdw2851q5hPz7ANvyYWHc3u1`)

33/33 checks as expected. The full output is kept in the session scratchpad (not committed, because it was produced with test credentials).

| Area | Checks | Result |
|---|---|---|
| Deployment Protection | 2 | pass |
| Site gate unlock / lock / tamper / cookie flags / TH message | 9 | pass |
| Owner login, wrong email/password, cookie flags, 12 h lifetime, expiry, signature, logout | 14 | pass |
| CMS: anonymous admin 401, anonymous write 401 | 2 | pass |
| CMS storage (admin + public) | 2 | **503, expected until B2/B3** |
| Editor HOLD | 1 | pass |
| Enquiry method / content type / validation | 3 | pass |
| Enquiry valid submission | 1 | **503 fail-closed, expected until B2** |
| Replay of a pre-logout token | 1 | still accepted until expiry on `a910dad` (S2). Fixed in code later in Phase 04; re-test on Preview once B2 is closed |

## 5. Visual regression (32 EN/TH routes)

Routes: `/`, estate, legacy, masterplan, collections, collections/a, collections/b, experiences, lifestyles, location, enquiry, studio, privacy, terms, journal, 404, each in EN and TH. Baseline server (approved tree) vs Phase 04 server.

| Profile | Routes | Result |
|---|---|---|
| Desktop 1440×900 | 32/32 | 31 at **0.000 %**; `/collections/a` 0.001 % (render noise: `dist/` is byte-identical) |
| Mobile iPhone 13 | 32/32 | **all 0.000 %** |

0 title mismatches, 0 page errors, 0 three.js requests on public routes. Map tiles from `server.arcgisonline.com` are blocked in this test network for **both** servers equally, so the map areas are compared like for like.

## 6. Security and configuration blockers

| # | Item | Severity | Status / recommendation |
|---|---|---|---|
| S1 | "Client-only preview password gate fails open" ×4 (`SitePasswordGate.jsx`) | low, **active** | mitigated by Deployment Protection (D8). Must be server-enforced before a custom domain or before protection changes |
| S2 | Owner sessions were stateless HMAC tokens: logout did not revoke a copied token (valid until its 12 h expiry) | medium | **fixed and verified live** (§3b, §3c). Every token now carries a random session id; logout writes a revocation record and every authenticated request checks it (`api/_media/lib/sessionGuard.ts`). Fails closed: no shared store or a storage error means unauthenticated, and a logout that cannot revoke returns 503. Tokens without a session id are rejected. Unit-tested and mutation-checked (`tests/media-session.test.ts`); the real-Blob check is in the live self-test and waits on B1 |
| S3 | Owner login had only a 350 ms delay, no durable attempt limit | medium | **fixed and verified live** (§3b, §3c; exact single-client threshold not isolatable from the test network). Every login attempt consumes one unit of a per-client (10) and global (60) counter per 15-minute window, in the shared compare-and-swap store, before the password is checked; 429 with `Retry-After`; 503 when storage is unavailable. Limits are tunable via `MEDIA_LOGIN_LIMIT_PER_CLIENT` / `MEDIA_LOGIN_LIMIT_GLOBAL`. Production and Preview use separate counters (`media-auth/production` vs `media-auth/preview`) |
| S4 | Production media store is public, empty and connected to a second project | high for the CMS release (B3) | dedicated private stores: Production, Preview, test |
| S5 | `BLOB_READ_WRITE_TOKEN` and `SITE_EDITOR_PRIVATE_READ_WRITE_TOKEN` are type *Encrypted* (Vercel flags them `readable-secret`); env var `owner` stores a phone number in its comment; `SITE_EDITOR_PIN1` appears unused | medium | rotation plan §8 |
| S6 | Adobe client secret was pasted into chat; the value given as `VITE_ADOBE_CLIENT_ID` equals that value. `VITE_*` variables are bundled into browser JavaScript if ever referenced (not referenced today, so nothing shipped) | medium | rotate in Adobe Developer Console; never put a secret in a `VITE_*` variable |
| S7 | `main` (`44f9af8`) contains code behind historical findings (Python backend, OAuth/CORS, password-protection removal). Not deployed today | high if deployed | never deploy `main` as it stands; PR #43 replaces it with the approved tree |
| S8 | Historical findings on `main`/`revert-*`/`renovation/*` branches | historical | **not dismissed** (D12) |

## 7. Controlled production deployment and rollback plan (for later approval)

Pre-conditions: D1 lifted for each step by the owner, B1–B3 closed, S2/S3 decided, B5 confirmed.

1. **Merge 1: #45 → `claude/phase-02-integration`.** Preview only. Gate: CI, live Blob job **passed** (not "not run"), Security Review, Preview acceptance.
2. **Merge 2: #44 → `claude/restore-approved-baseline-fc9cd27`.** Preview only. Gate: same, plus findings #10–#12 close as *resolved* on the PR #43 branch.
3. **Release candidate check on the PR #43 head:** `dist/` hash = approved baseline, 32-route VR desktop + mobile, Preview acceptance (§4) with private Preview storage: CMS state 200 (`stateSource`), encrypted enquiry stored, then deleted.
4. **Production configuration (owner, release window):** private Production media store → `BLOB_READ_WRITE_TOKEN`; `ENQUIRY_*` (D4); owner auth (`MEDIA_*`) only after S2/S3 pass live verification. Env changes affect **new** deployments only; the live `dpl_AWsRe…` keeps its own build-time env.
5. **Auto-assign guard:** confirm production domain auto-assignment is **off** (or turn it off) so the merge cannot go live by itself.
6. **Merge 3: #43 → `main`** (no force-push; history kept). Vercel builds a production-target deployment that is **not** live yet.
7. **Verify on its unique URL:** site gate, owner login, CMS state 200, editor HOLD, enquiry (synthetic), 32-route VR, Security Review.
8. **Owner promotes** the verified deployment (Deployments → Promote). Re-check the alias.
9. **Rollback (any time):** Instant Rollback / Promote `dpl_AWsReEBHobxFvgesV1Ju51vpL2nf`. No rebuild, and it keeps its original env (no owner auth). Data in the new private stores is untouched. Code rollback: `git revert` of the merge on `main`.

## 8. Controlled secret-rotation plan (D5: prepare only, nothing rotated)

| Secret | Where | When | How |
|---|---|---|---|
| Production media Blob token | Vercel Production | release window (step 4) | new private store → new token (Sensitive); old public store disconnected after rollback window |
| `SITE_EDITOR_PRIVATE_READ_WRITE_TOKEN` | Production + Preview | release window | re-issue as Sensitive; separate Preview token |
| Adobe client secret | Adobe Developer Console | now (secret was in chat) | rotate; store only as server env (`ADOBE_CLIENT_SECRET`, Sensitive) |
| `MEDIA_SESSION_SECRET` | per environment | on enabling Production owner auth, and to revoke all sessions | ≥32 random chars, Sensitive |
| Phase 04 Preview test values (L15) | Preview, one branch | after owner acceptance | delete the six branch-scoped variables |
| `owner` env var / `SITE_EDITOR_PIN1` | Production + Preview | any time | remove (phone number in comment; unused PIN) |
| Temporary share link | Preview branch alias | expires 2026-12-13 01:53 | let it expire or revoke in Vercel |

## 9. Owner decisions (Phase 04 status)

| # | Decision | Status |
|---|---|---|
| D1 | HOLD all merges | **held**: no merge, `main` untouched |
| D2 | Dedicated private test storage | **done** (L14) |
| D3 | Preview-only authentication configuration | **done and tested** (L15, L2, L3) |
| D4 | Enquiry backend validated before public launch | **validated on Preview** (§3b, §3c). Production still needs `ENQUIRY_*` (B6) and C1 removed |
| D5 | Secret-rotation plan, no rotation yet | **prepared** (§8), nothing rotated |
| D6 | Live Blob testing | **done**: 8/8 live CI, Preview acceptance on real storage (§3b, §3c) |
| D7 | Firefly optional and disabled | **kept disabled**; live validation failed at Adobe IMS (L12) |
| D8 | Preserve Deployment Protection | **preserved** (L1); share link is temporary |
| D9 | Update stale tests without copy/asset changes | **done**: copy locked to an approved-baseline snapshot; v5-era guards kept with exceptions pinned to exact approved copy keys; journal/publication assertions match approved data; tests now run in CI. Correction to Phase 03: **13** images lack `assetSizes.json` entries, not 1 (pinned list, may only shrink) |
| D10 | Image dimensions in a separate PR | **deferred** (13 entries) |
| D11 | `PRODUCTION_HOLD` | **preserved** (L5) |
| D12 | No dismissal of historical findings | **none dismissed** |

## 10. Approvals still required (exact)

1. Delete Production `ENQUIRY_PRIVATE_BLOB_TOKEN` (C1).
2. Accept S2/S3 on the evidence in §3b/§3c (or ask for a per-client threshold test from a single-IP network).
3. Confirm production branch and domain auto-assignment in the dashboard (B5).
4. Approve creating a private Production media store and, in a release window, switching Production `BLOB_READ_WRITE_TOKEN` (B3/S4); set Production `ENQUIRY_*` (B6).
5. Rotate the Adobe client secret and supply a valid server-to-server credential if Firefly should be validated (B4/S6). Firefly stays disabled.
6. After acceptance: remove the branch-scoped Preview test variables and let the share link expire (§8).
7. Lift D1 step by step for merges 1 → 2 → 3, then approve promotion (§7).
8. Creston I homepage image: the replacement file has not been received; release work waits for it.
