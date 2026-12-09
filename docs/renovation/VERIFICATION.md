# Renovation review candidate — not production approved

## Automated checks
- TypeScript: pass.
- Tests: 67 passed, 0 failed (including approved-import conflict/lock validation and six encrypted enquiry tests).
- Build: pass; existing large-chunk warnings remain.
- EN/TH parity: pass.
- Publication script: pass.
- npm audit: 0 known vulnerabilities at verification time. Narrow transitive overrides pin patched grpc-js and Zod; package lock generated with npm.
- No proposed copy alternatives changed src/content/en.js or th.js.

## Implemented
- Six-item canonical desktop nav; separate gated mobile Journal/enquiry navigation.
- Homepage locked chapter order restored; chosen master headline preserved pending conflict resolution.
- Responsive typography tokens, IBM Plex Sans Thai, natural Thai spacing; obsolete two-size restriction revoked.
- Existing Framer reveals retained; optional lazy GSAP/ScrollTrigger hairline progressive enhancement. Native scrolling retained; compulsory preloader removed.
- Missing estate/residence dimensions generated from actual files.
- Fail-closed publication flags; Production HOLD remains true.
- Default Owner Studio Edit Text / Replace Media; advanced dock collapsed.
- XLSX import preview, independent language selections, approval gate, locked/unknown/duplicate/unsafe ID conflicts, explicit source-literal mapping conflicts. Import is draft-only.
- Client and server locked-key filtering; isolated preview CMS namespace; draft-save state must match authenticated retrieval before reporting cloud save.

## Not yet verified / not implemented completely
- Browser snapshot smoke checks on candidate 659585f covered English/Thai navigation, collections I–IV, masterplan, philosophy, Journal, sample article, location, enquiry fields, and legal pages. Mobile menu open/Escape and the viewing-date field were exercised on e033ab8; that candidate revealed a mobile CTA overlap, fixed in 659585f. This is not full all-viewport accessibility or functional certification.
- Workbook inventory is automated and includes administrative/shared literals; not a certified exhaustive rendered audit. Some EN/TH literals are unpaired; their route mapping and human review remain incomplete.
- Literal-source workbook rows intentionally cannot apply automatically: reviewed stable runtime mapping is still needed. Central content keys support draft import.
- Cloud save/upload/publish authenticated end-to-end verification requires an owner-authenticated preview and isolated test data/stores. No credentials are requested in chat. No successful cloud persistence claim is made.
- Enquiry production configuration, anti-abuse, privacy approval and durable retrieval remain owner release gates. No live enquiry submitted.
- Missing photo archive and Corporate Identity Manual; no invented asset-ID mappings, photo rights or publication permissions.
- A pre-existing static photograph panorama simulation was removed from Experiences; plain photo gallery remains. Existing public page gradients, hardcoded captions, typography utility overrides and dynamic strings require full rendered reconciliation; not claimed comprehensively renovated.
- Reduced motion is enforced by CSS/hooks and tested in token helpers, not yet emulated in the deployed browser.

## Production
No merge, promotion, production environment change or authentication/protection change is authorized by this PR. Main remains the live approved snapshot until a separate explicit production release decision.

## Screenshot evidence
Candidate 659585f: mobile Thai homepage at 390×844 (overlap resolved), tablet Thai Location at 768×600, compact desktop Privacy at 1280×400. Larger screenshots returned invalid_screenshot; capture succeeded after reducing viewport height. This does not prove layout correctness below the fold or at every route/viewport. Final-head results are recorded in the downloadable report/PR.
