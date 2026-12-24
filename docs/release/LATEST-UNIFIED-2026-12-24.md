# Latest unified integration — 24 December 2026

Integration branch: `integration/latest-unified-20261224`.
Base: `main` at `92290e7201c44679b4c98bea14b11cce39c73ed9`.

## Included source snapshots

| Branch | Snapshot | Included work |
| --- | --- | --- |
| `vercel/install-vercel-web-analytics-tv3rgx` | `b9743ea0224a1785836da4636b3ddfbd60d8039b` | Web Analytics at the application root |
| `preview/homepage-editor-copy-20261213` | `3305cbf1f8a1b3c7799ca07dc876ab289f4565af` | Single-language AI editorial rewrite, explicit draft application, upload registration errors |
| `preview/owner-live-studio-20261224` | `8e4c40c0c899d1e0cfd554c8743814e8abfa329f` | Private owner workspace, bilingual AI proposals, guarded copy-deck import, private draft media, owner unlock and CDN fixes |
| `preview/home-hero-owner-video-20261224` | `896de07ddd662e6911cf6f1756838170efc94589` | Owner-selected homepage film and poster; already an ancestor of the Owner Live Studio branch |

Existing main functionality is retained, including Unicode-PIN authentication, OIDC flag discovery, enquiry protection, current Masterplan and current homepage architecture image slots.

## Conflict resolution

- Keep both editorial rewrite and bilingual Owner Live Studio panels and all source tests.
- Keep the newer private-media registration URL and require a successful registration before applying a replacement.
- Use encoded PIN headers in the added studio actions, consistent with main's Unicode-PIN fix.
- Explicitly enable the private studio on the integration branch, with a separate `site-editor/preview/latest-unified-20261224/` namespace. It does not write into the source studio's draft namespace or production state. The client obtains its upload prefix from the authenticated server response.
- Keep publication, rollback and asset deletion blocked in preview. No production aliases, domains, flags or environment settings are changed.

## Older work not reapplied

- `preview/vercel-flags-oidc`, `codex/masterplan-hero-video` and `restore/main-db42496-hardened` already have merged PRs in main (#64, #50 and #34).
- `preview/creston-i-home-image-20261212` is superseded by main's later `629ee1a` homepage Creston I photograph and `8c80c70` independent I–IV image slots; do not restore its earlier image/slot implementation over those updates.
- Historical revert branches and closed, unmerged alternative design proposals are not interpreted as the latest approved design. They remain available unchanged.

## Verification boundary

Local verification passed: full test suite (155 tests before two additional focused regression tests), focused editor/image suite (23/23 including those two tests), TypeScript, bilingual parity, publication gates and production build. The build reports a non-failing large-chunk warning. No live Blob self-test was run locally. Authenticated browser checks for AI, uploads, autosave and the copy-deck workflow require the site's existing access password and owner PIN; no credentials or application-authentication bypass are added by this integration.

This is a review integration, not a production release. Source branches and existing PRs remain intact.
