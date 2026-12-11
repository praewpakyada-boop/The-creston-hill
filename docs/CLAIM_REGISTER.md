# The Creston Hill — claim register

Directive §10: every public factual claim carries a source and one of four states. Only
`APPROVED` claims may be published. **No claim below is `APPROVED` yet**, so publication stays
on hold. Reviewer and approval date are blank until a stakeholder signs off.

States: `APPROVED` · `PENDING_VERIFICATION` · `REJECTED` · `INTERNAL_ONLY`

| ID | Page(s) | Wording in the site (EN) | Evidence source | Status | Notes |
|---|---|---|---|---|---|
| C-01 | Estate, Legacy, Land, Concierge | "Approximately 200 rai" | Developer archive brochure | PENDING_VERIFICATION | Hidden from static SEO by PR #12; still in some page copy |
| C-02 | Land, Masterplan | Plot count "57" | Archive masterplan; a historical source says 34 | PENDING_VERIFICATION | Not shown in UI (PR #8/#12); conflicting sources |
| C-03 | Land | "Residential area 99 rai 2 ngan 3 sq wah" | Archive brochure | PENDING_VERIFICATION | |
| C-04 | Masterplan, Land | Zones A, B, C, D, E-1, E-2, F, G and plot ranges | Archive masterplan | PENDING_VERIFICATION | Overlays disabled pending CAD/GIS |
| C-05 | Collections, Residence details | Creston A–D reference codes and floor areas (5406/635 m², 5405/600 m², 5404/749 m², 5403/800 m²) | Archive brochure | PENDING_VERIFICATION | Floor areas are specifications; directive pages 06–09 forbid unverified specs |
| C-06 | Collections | CRESTON I–IV ↔ Type A–D mapping | None | PENDING_VERIFICATION | Gate `romanCollectionMappingApproved`; I–IV pages withhold detail |
| C-07 | Partnered Developments, Masterplan | "Developed by Creston Holding Ltd. and managed by Banyan Group" | Estate signage (per earlier review) | PENDING_VERIFICATION | Partner names/marks need rights approval (§13) |
| C-08 | Legacy, Lifestyles, Home | "Khao Yai National Park … established in 1962" | Public record | PENDING_VERIFICATION | Contextual, not an estate claim |
| C-09 | Legacy, Lifestyles | "Dong Phayayen–Khao Yai Forest Complex, inscribed by UNESCO in 2005" | UNESCO World Heritage List | PENDING_VERIFICATION | Contextual; wording must not imply the estate is inside the site |
| C-10 | Location, Enquiry | Address "555 Moo 3, Ban Tha Maprang, Mu Si, Pak Chong, Nakhon Ratchasima 30130" | Earlier website materials | PENDING_VERIFICATION | Gate `officialContactApproved` |
| C-11 | Enquiry | Telephone 080 777 3636 | Earlier website materials | INTERNAL_ONLY | Removed from enquiry meta description and error text in this change |
| C-12 | Location | Visitor entrance / map pin | None | PENDING_VERIFICATION | Gate `visitorEntranceApproved`; map shows the Mu Si area only |
| C-13 | Experiences | Any 3D/360° capture | None supplied | PENDING_VERIFICATION | `EXPERIENCE_3D` registry, gate `immersiveMediaVerified` |
| C-14 | Footer, Legal | Developer legal name / data controller | None | PENDING_VERIFICATION | Gate `developerLegalNameApproved` |
| C-15 | Enquiry | Visit hours "Monday to Saturday, Sundays by arrangement" | Earlier website materials | PENDING_VERIFICATION | |
| C-16 | All | Residential floor plans | — | REJECTED (public) | Never published; checked by `scripts/check-publication-gates.cjs` and `frontend/scripts/site-check.mjs` |

To approve a claim: record the evidence version, reviewer and date in this table, change its
state to `APPROVED`, and open the matching gate in `frontend/src/data/publication.js` where one exists.
