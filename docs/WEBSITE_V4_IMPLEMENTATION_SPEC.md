# THE CRESTON HILL — Website Experience V4 Implementation Specification

- **Governance Layer:** Layer 03 · Implementation Framework (*How people experience us*) under Four-Layer Governance (`Executive Creative Direction` → `Master CI Manual v0.99.1` → `Design System V5` → `Website Experience V4`)
- **Status:** `FINAL OWNER APPROVAL CANDIDATE (v0.99.1 Final Release Closure — design frozen)`
- **Branch:** `v4/architectural-editorial` (isolated Vercel Preview; Production `main` at `b336b32` untouched until explicit Owner Authorisation)
- **Navigation Standard:** 100% Transparent Architectural Navigation (`Header.jsx`) — zero background colour, zero scrim, zero gradient, zero backdrop blur, zero shadow, zero `mix-blend-mode` in all normal states including scrolled. Per-element contrast-aware evaluation between Pearl Ivory `#F7F2EA` and Dark Walnut `#4A3B34` with independent Positive/Reverse logo switching and `2px solid currentColor` keyboard focus rings. Expanded mobile drawer retains solid Dark Walnut `#4A3B34`.

---

## Public Route Architecture (EN `/` & TH `/th`)

| Route (EN / TH) | Editorial Composition | Essential Functional & Information Scope |
|---|---|---|
| `/` · `/th` | 8-part Monograph Sequence (`01–08` + Dark Walnut Footer): 40/60 Split Hero → 5/7 Reversed Vision → Panoramic Land → 2-Col Creston I–IV Index → Dark Walnut Statement → Warm Panoramic Valley → Location Facts + Plate → 5/7 Closing | Land Collection primary CTA, verified distances (`~160 km`, `~20 min`, `Mu Si, Pak Chong`), Creston I–IV references, Private Viewing |
| `/legacy` · `/th/legacy` | Editorial Hero → Philosophy Rhythm → Three Editorial Pillars → Curated References & Disclaimers | Preserves estate philosophy, land-first principles, architectural theme narrative |
| `/masterplan` · `/th/masterplan` | Full-bleed Aerial Cover → **Interactive `AerialExplorer`** (Zones A–G, destination views, legends) → Land & Reference Navigation | Preserves full interactive desktop/tablet/mobile Masterplan explorer and legacy vs. current disclosure |
| `/collections` · `/th/collections` | Full-bleed Lakeside Cover → **Land Collection Primary Feature Band** → Interactive Filter (`All / Land / Architectural References`) → Creston I–IV Index | Establishes Land Collection as principal offering; Creston I–IV strictly as completed references |
| `/collections/land` · `/th/collections/land` | Topographic Architectural Editorial Spread → Aerial Overview → Zones A–G Index → Lightbox & Parcel Consultation | Preserves all zone data, lightbox inspection, and closes historical `LandPlots` `color-contrast` & `definition-list` axe findings |
| `/collections/creston-i..iv` (EN/TH) | Architectural Monograph Detail: Verified Cover → Narrative → Gallery Lightbox → Verified Reference Specs → Related References | Preserves each residence's authentic photography and factual specifications (zero cross-residence mixing) |
| `/lifestyles` · `/th/lifestyles` | Curated Editorial Opening → Three Valley Moments (Morning / Afternoon / Evening) → Filterable Photographic Journal & Accessible Lightbox | Authentic valley, architecture & interior photography with accessible category filters and keyboard lightbox |
| `/location` · `/th/location` | Full-bleed Khao Yai Ridge Cover → Verified Foothills Narrative → Interactive `EstateGoogleMap` → Getting Here & Access Facts | Preserves verified distances, Google Maps embed & directions CTA |
| `/journal` · `/th/journal` (+ `:slug`) | Curated Architectural Journal Hero (remediated EN & TH contrast) → Category Filter → Featured Monograph Article → Article Index & Full Reading View | Preserves all published articles, bilingual metadata, and closes `/th/journal` header contrast dip |
| `/enquiry` · `/th/enquiry` (`/enquire`) | Editorial Appointment Split → Accessible `EnquiryForm` (interest selector, validation, PDPA privacy notice, optional marketing consent) + Verified Advisory Details | Preserves complete form submission/validation pipeline without altering business logic |
| `/estate`, `/experiences`, `/privacy`, `/terms`, `*` | Coherent Pearl Ivory Editorial Layout & Legal Monographs | Preserves all supporting routes, redirects (`MOVED`), SEO metadata & bilingual `hreflang` |

---

## Scrolled Transparent Header Discipline (v0.99.1 Final Closure)

To sustain readable transparent navigation across both hero and scrolled states without introducing any header scrim, gradient, blur, or background colour:
1. Authentic photographic framing keeps calm luminance bands behind header elements: `Creston II` uses `heroPosition: "50% 12%"` (`type-b-exterior.webp`) so `EN/TH` clears the top-right tree crown (`>= 4.95:1` P90), and `ClosingComposition` uses `imagePosition: "12% 50%"` (`footer-private-viewing.jpg`) so scrolled footer-approach frames the misty valley sky (`>= 7.60:1` P90) instead of overhanging foliage.
2. Full-bleed dark sections (`StatementPage` `#4A3B34`, Footer `#4A3B34`) and dark-canopy heroes (`/collections`, `/location`) switch header foreground cleanly to Pearl Ivory `#F7F2EA` + Reverse Logo (`9.58:1` AAA).
3. `Header.jsx` samples per-element rendered background regions with weighted average + worst-decile contrast scoring and hysteresis. Any transient mid-page scrolled photograph boundary that cannot be eliminated without adding a scrim is tested across all 34 routes and documented honestly in `WEBSITE_V4_CONTRAST_REPORT.json` and `WEBSITE_V4_OUTSTANDING_ISSUES.md`.
