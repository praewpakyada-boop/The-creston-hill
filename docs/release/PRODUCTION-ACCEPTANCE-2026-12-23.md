# Production acceptance evidence — 23 December 2026

## Verified

- [CI 106](https://github.com/praewpakyada-boop/The-creston-hill/actions/runs/51274987166) passed all five jobs after enquiry rate limiting was integrated.
- [CI 108](https://github.com/praewpakyada-boop/The-creston-hill/actions/runs/51276178455) passed all five jobs on merge commit `c9d34aaa174f7eada9a4771b9e3a0288bfecc9ea`.
- Vercel deployment `dpl_5rGsPHfdJJ5A2VpFxTCnNcrPtMzy` completed and the alias `the-creston-hill.vercel.app` was assigned to it.
- The production build log reports successful synthetic enquiry write, private read, AES-256-GCM decryption and deletion of the synthetic record. The opt-in build flag was subsequently set to 0. No customer records were read.
- HTTP checks returned 200 for English and Thai home and masterplan pages. The enquiry endpoint returned 405 for GET as expected. The English homepage rendered with navigation, headings, collection controls, video controls and contact links in Chrome.
- The rate limiter stores one rotating, bounded counter per environment in private Blob storage. It uses keyed, window-specific client identifiers and fails closed on storage errors.

## Public indexing and domain

The project currently lists only `the-creston-hill.vercel.app` as its verified production domain. The canonical domain `www.crestonhill.com` returned HTTP 200 with a different site title and is not attached to this project. Preserve the existing site and the noindex controls until ownership, migration and DNS cutover are verified. Production deployment readiness and public search indexing are separate decisions.

## Retention procedure

The published notice states a maximum of 24 months after the last contact. An authorised operator must reconcile each record with the last-contact date in the sales system before deletion. A submission timestamp alone cannot establish that date.

1. Review the private inventory and the sales contact history in an authorised environment. Restrict access to the operator and never export plaintext into logs.
2. Identify records past the notice period, checking any applicable hold and documented withdrawal or deletion requests.
3. Record the review decision and reference IDs in a restricted audit register. Back up only where authorised by the retention policy.
4. Delete only the reviewed, eligible objects from the dedicated enquiry store. Verify absence and record the outcome. Apply the same retention review to any authorised copies.
5. Escalate records with missing contact dates for manual review. No bulk deletion is authorised by this procedure.

## Remaining acceptance

Full Safari and mobile visual review, final asset provenance review, and the custom-domain cutover require separate evidence. No blanket claim of legal compliance or complete public-indexing approval is made here.
