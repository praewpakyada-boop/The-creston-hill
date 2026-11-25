# THE CRESTON HILL — Website Experience V4 Implementation Specification

- **Governance Layer:** Layer 03 · Implementation Framework (*How people experience us*)
- **Branch:** `v4/architectural-editorial` (isolated Vercel Preview; Production `main` untouched until explicit Owner Authorisation)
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

## Scrolled Transparent Header Discipline (V4.1 Reconciliation)

To prevent mid-tone photographic regions inside mid-page sections from degrading scrolled transparent header contrast below `4.5:1`:
1. Split sections (`ReversedEditorialSplit`, `ClosingComposition`) frame photography cleanly inside padded architectural plates (`bg-[#EFE7DC]` / `bg-[#F7F2EA]`) with generous vertical top breathing room OR clean solid ivory top margins so scrolled navigation items never straddle unpredictable dark/light edges.
2. Full-bleed dark sections (`StatementPage` `#4A3B34`, Footer `#4A3B34`) and dark-canopy heroes (`/collections`, `/location`) switch header foreground cleanly to Pearl Ivory `#F7F2EA` + Reverse Logo (`9.58:1` AAA).
3. `Header.jsx` samples exact per-element bounding boxes using both multi-point surface sampling and conservative decile contrast scoring.
