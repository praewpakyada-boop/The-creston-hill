# Vercel Flags — preview-only candidate register

Decision: KEEP current website baseline; introduce the ten proposed boolean controls in a separate preview branch. Initial/fallback value for each is false. The current Vite + Express application uses the framework-neutral @vercel/flags-core client with Vercel OIDC, and flags verifyAccess for discovery. No Next.js routes or client SDK keys are needed.

| Key | Candidate |
| --- | --- |
| `heritage-editorial-v4` | Heritage Editorial revision 04 candidate |
| `immersive-entrance` | Immersive entrance candidate |
| `cinematic-hero` | Cinematic hero candidate |
| `interactive-masterplan-v2` | Interactive masterplan version 2 candidate |
| `architecture-gallery-v2` | Architecture gallery version 2 candidate |
| `editorial-motion` | Editorial motion candidate |
| `private-viewing-v2` | Private viewing version 2 candidate |
| `enquiry-v2` | Enquiry version 2 candidate |
| `owner-editor` | Owner editor candidate |
| `owner-operations` | Owner operations candidate |

- The owner-only GET /api/flags is a read-only register; candidate values are evaluated only in Vercel Preview after existing verified, unrevoked media-owner session and site-gate authorization.
- GET /.well-known/vercel/flags returns static definitions only after Vercel Flags Explorer proof verification. No flags credentials or owner data are returned.
- Candidate implementations are deliberately not substituted for existing public components: each requires separately reviewed implementation and attachment to the appropriate server flag check. A true value is not permission to publish, access private data, or change approved media.
- Keep approved Candidate B, existing CI Manual, ARCH-004/008 exclusions, bilingual enquiry-first and offline transactions. Do not merge/promote this branch or alter existing production hold logic. Current main has production hold false for production but true for non-production; preview cannot publish/rollback/delete assets.
- Local auth: Vercel link to the existing project, then vercel env pull for Development OIDC, without committing .env.local. No SDK key is required.
- QA: npm run lint, npm run test:flags, npm test, npm run check:i18n, npm run check:publication, npm run build. Confirm preview target and unchanged production alias. Provider failures or invalid values return false. No production/preview storage writes are made by the Flags endpoints.
