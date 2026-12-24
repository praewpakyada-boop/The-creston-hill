# Heritage Editorial Collection — isolated review
Baseline: 55afc5c47fd578ee0418409c2a8153431d5a7d48 (main / current production at review start).
Branch: preview/heritage-editorial-20261224.
No production release, alias assignment, flag change or merge is authorised.

## Design decisions
- Land-first sequence: opening statement, land, principles, Creston architectural references, materiality, wider valley, panoramic estate film.
- Retain all original bilingual routes, verified imagery and films, existing copy, logo, typography, nine neutrals, enquiry and parcel interaction.
- Page-specific spacing, photographic rhythm and diamond chapter navigation. No new generated images.
- Owner layout controls cover homepage, philosophy, collections, architecture, Creston I–IV, lifestyle and experiences. Functional routes (masterplan, enquiry, location, legal, journal) retain fixed sequences.
- Existing authenticated AI/manual copy and image/video replacement operations remain intact. Layout writes and history use the Heritage-specific private Blob namespace. Draft restore never changes published state.
- ARCH-004 and ARCH-008 remain excluded; do not relax the guard or use excluded imagery.
- Preview HOLD stays enabled. Production publication, production rollback, asset deletion, and publishing are not part of this review.

## Acceptance
CI must pass on all existing runtime matrices. Verify EN/TH navigation, parcel interaction, desktop/tablet/mobile, unauthenticated rejection and authenticated draft operations against this preview only. Report actual test evidence separately. Do not infer success from deployment readiness alone.
