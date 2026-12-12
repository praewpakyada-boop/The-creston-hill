# THE CRESTON HILL
## Master Creative Direction & Implementation Handoff

> **An architectural publication. Not a property catalogue.**  
> Let the land establish the character.  
> Let architecture express the possibilities.  
> Let the experience speak for itself.

*(Internal Creative Manifesto for design and engineering teams — does not replace the official bilingual Brand Signature: "Where Nature Shapes a Finer Life. / ที่ซึ่งธรรมชาติ หล่อหลอมชีวิตที่งดงามกว่า".)*

---

## 1. Creative Direction & Objective

- **Unified Direction:** `Quiet Luxury × Architectural Editorial × Timeless Heritage`
- **Guiding Principle:** **DO NOT redesign The Creston Hill. DO re-compose The Creston Hill.**
- **Creative Objective:** The objective is not to make the website appear more expensive. The objective is to make the experience **more considered, more authentic, and more distinctly Creston Hill**.

---

## 2. Identity Boundary

**THE CRESTON HILL remains the sole source of brand identity, positioning, narrative, architectural character, and commercial proposition.**

External references inform mood, tone, composition, editorial rhythm, and typographic hierarchy only. Do not redesign the logo, introduce a new colour palette, import third-party branding, slogans, advisory services, client portals, or reinterpret the actual architecture of The Creston Hill.

---

## 3. Four-Layer Governance

| Layer | Document / System | Role |
|---|---|---|
| **Layer 00 · Strategic Intent** | **Executive Creative Direction** (`docs/EXECUTIVE_CREATIVE_DIRECTION.md`) | *Why we compose this way.* Internal strategic intent, identity boundary, and 5-Point Executive Creative Acceptance Test (does not replace the official bilingual Brand Signature). |
| **Layer 01 · Identity** | **Master Corporate Identity Manual (`v0.99.1` Pre-Approval Candidate)** | *Who we are.* Protected corporate standards: Original Logo Artwork (6 PNGs), Nine Architectural Neutrals, Corporate Typography (`Cormorant Garamond`, `Inter`, `Noto Sans Thai`), Positioning, Brand Signature, Governance. Historical editions (`v0.96.2`, `v0.97`, `v0.99`) remain immutable archives. |
| **Layer 02 · Creative Language** | **Design System V5** (`docs/DESIGN_SYSTEM_V5_IMPLEMENTATION.md`) | *How we express ourselves.* Art Direction, Spatial Composition, Editorial Rhythm, Six Editorial Layout Masters, Photography Direction, Fluid Typographic Hierarchy (frozen against redesign; no Design System V6). |
| **Layer 03 · Implementation** | **Website Experience V4** (`docs/WEBSITE_V4_IMPLEMENTATION_SPEC.md`) | *How people experience us.* Page Architecture across all 34 EN/TH public routes, Responsive Layout, 100% Transparent Architectural Navigation, Interaction, Accessibility, Performance. |

All four layers must remain aligned, without conflating their authority or promoting Preview changes to Production prior to explicit Owner Authorisation.

---

## 4. Editorial Principle

> The website should read as a sequence of composed pages,  
> not as a collection of independent sections.  
>  
> Each transition should feel intentional.  
> Variation creates rhythm.  
> Consistency creates trust.  
> Neither should dominate the other.

---

## 5. Six Editorial Layout Masters

1. **Master 01 — Editorial Split** (`AsymmetricEditorialSplit`): 40/60 editorial cover split (`min-height: 100svh`).
2. **Master 02 — Reversed Split** (`ReversedEditorialSplit`): Reversed asymmetric split pairing authentic photography with Warm Ivory narrative.
3. **Master 03 — Panoramic Plate** (`PanoramicPhotographyPlate`): Wide landscape plate with restrained hairline metadata and thesis bar.
4. **Master 04 — Architectural Index** (`ArchitecturalReferenceIndex`): Two-column architectural monograph index for Creston I–IV (no generic cards or decorative shadows).
5. **Master 05 — Statement Page** (`StatementPage`): Dark Walnut (`#4A3B34`) typographic pause with Champagne Stone hairline and Pearl Ivory serif/Thai display statement to establish light/dark editorial rhythm.
6. **Master 06 — Closing Composition** (`ClosingComposition`): Image-led appointment invitation transitioning directly into the Dark Walnut Corporate Footer.

---

## 6. Project-Wide Non-Negotiable Rules

1. **Real Place First.** Verified Creston Hill estate photography before imagined visuals.
2. **Land Before Architecture.** The valley and Land Collection remain the principal offering; Creston I–IV are completed architectural references, not catalogue homes.
3. **Editorial Before Decoration.** Every element earns its place; square edges, restrained hairlines, intentional whitespace.
4. **Identity Before Inspiration.** References inform atmosphere, never identity.
5. **Information Before Aesthetics.** Never remove essential land, ownership, architectural, or location details for minimal styling.
6. **Accessibility Without Visual Compromise.** 100% transparent, contrast-aware navigation (zero scrim/blur/shadow/mix-blend-mode), adaptive `2px` focus rings, bilingual readability, `prefers-reduced-motion`.
7. **Consistency Before Novelty.** Refine within the established system rather than inventing new creative concepts.

---

## 7. Historical Execution Priorities vs. Current Closure Authority

### Current Execution Authority (`Final Release Closure — v0.99.1`)
- The earlier stage-gate instruction to stop after Homepage Preview approval was **superseded** by the Master Execution Directive (Phases 01–08 End-to-End), under which all 34 EN/TH public routes were implemented on isolated Preview branch `v4/architectural-editorial` and reconciled into Master Corporate Identity Manual `v0.99` → `v0.99.1`.
- **Design Freeze:** Visual direction and Design System V5 are frozen for Final Owner Review. No further redesign, no Design System V6, and no unapproved Production promotion are permitted.
- **Protected Production:** `main` (`b336b32`) and live Production (`https://latest-version-bice.vercel.app`) remain strictly untouched until explicit written Owner Authorisation (`GATE-03`).

### Historical Initial Rollout Sequence (Reference Record Only)
1. Preserve the original corporate identity.
2. Build the six reusable editorial layout masters.
3. Implement the Homepage as the primary design reference *(completed in Phase 03–05)*.
4. Extend the system across all existing public pages *(completed across all 34 EN/TH routes in Phase 06 under Master Execution Directive authority)*.
5. Use verified Creston Hill project assets exclusively.
6. Preserve all essential project information and functional requirements.
7. Maintain the fully transparent, contrast-aware header across hero and scrolled states.
8. Verify bilingual typography, cross-browser behaviour, accessibility, and responsive reflow.
9. Submit an isolated Preview Release Candidate for Owner Review prior to Production promotion.
10. Reconcile the Master Corporate Identity Manual (`v0.99.1` Digital Pre-Approval Candidate) while preserving prior editions (`v0.99`, `v0.97`, `v0.96.2`) untouched.
