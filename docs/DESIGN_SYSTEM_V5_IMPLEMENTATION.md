# THE CRESTON HILL — Design System V5 Implementation Reference

- **Governance Layer:** Layer 02 · Creative Language (*How we express ourselves*)
- **Authority Chain:** `Executive Creative Direction` → `Master Corporate Identity Manual (Protected Identity)` → **`Design System V5`** → `Website Experience V4`
- **Status:** `OWNER REVIEW CANDIDATE` *(Branch `v4/architectural-editorial` — do not invent Design System V6)*

---

## 1. Protected Brand Foundations (Inherited from Master CI Manual)

- **Logo Assets:** Six original PNG assets preserved unchanged (`logo-primary-espresso.png`, `logo-primary-parchment.png`, `logo-signature-espresso.png`, `logo-signature-parchment.png`, `logo-mark-espresso.png`, `logo-mark-parchment.png`). Protected logo colours: Deep Espresso `#351712` & Warm Parchment `#F7F3E8`.
- **Nine Architectural Neutrals:** Pearl Ivory `#F7F2EA`, Warm Ivory `#EFE7DC`, Limestone `#D8D0C5`, Champagne Stone `#C4AD8A`, Soft Taupe `#A49386`, Mushroom `#81736A`, Smoked Glass `#625D58`, Warm Walnut `#5D4B43`, Dark Walnut `#4A3B34`. No Heritage Bronze, no metallic effects.
- **Corporate Typefaces:** `Cormorant Garamond` (EN Display 300/400/400i), `Inter` (EN Body & UI 300/400/500/600), `Noto Sans Thai` (TH Display, Body & UI 300/400/500 — zero tracking).

---

## 2. Six Compositional Masters (`src/components/editorial/EditorialLayouts.jsx`)

| Master | Exported Primitive | Structural Role | Surface & Geometry |
|---|---|---|---|
| **01** | `AsymmetricEditorialSplit` | Editorial Cover / Hero (`min-h-[100svh]`, 40/60 split) | Pearl Ivory left (`lg:col-span-5`) + full-bleed verified photography right (`lg:col-span-7`), square edges |
| **02** | `ReversedEditorialSplit` | Narrative & Land/Vision Split (asymmetric 5/7 split) | Padded/inset or full-bleed photography left (`lg:col-span-5`) + Warm Ivory narrative right (`lg:col-span-7`) |
| **03** | `PanoramicPhotographyPlate` | Wide Landscape & Lifestyle Plate | `16:10` → `21:9` square plate + `1px` Limestone hairline thesis bar |
| **04** | `ArchitecturalReferenceIndex` | Two-Column Architectural Monograph Index | `grid-cols-1 md:grid-cols-2`, Roman numerals, specs & hairline links — zero generic marketing cards |
| **05** | `StatementPage` | Dark Walnut Editorial Tonal Pause | Solid Dark Walnut `#4A3B34` ground + Champagne Stone hairline + Pearl Ivory serif/Thai display statement |
| **06** | `ClosingComposition` | Image-Led Private Viewing Closing | Asymmetric 5/7 split leading directly into the Dark Walnut Corporate Footer |

Supporting Page-Level Primitive: `EditorialPageHeader` (clean Pearl Ivory architectural monograph header for interior routes) and `TypographicStatement` (verified geographic facts + panoramic ridge plate).

---

## 3. Spatial Grid, Fluid Typography & Motion Tokens (`src/index.css`)

- **Container:** `.container-editorial` (`max-width: 1512px`, responsive side padding `clamp(1.5rem, 4vw, 4rem)`).
- **Section Rhythm:** `.v4-section-space` (`padding-block: clamp(80px, 9vw, 160px)`).
- **Typography Classes:**
  - `.v4-hero-en`: `Cormorant Garamond` 300, `clamp(48px, 6vw, 100px)`, LH `1.02`, tracking `-0.02em`.
  - `.v4-hero-th`: `Noto Sans Thai` 300, `clamp(36px, 4.4vw, 68px)`, LH `1.32`, tracking `0`.
  - `.v4-display-en`: `Cormorant Garamond` 300, `clamp(36px, 4.4vw, 76px)`, LH `1.06`.
  - `.v4-display-th`: `Noto Sans Thai` 300, `clamp(30px, 3.2vw, 52px)`, LH `1.36`, tracking `0`.
  - `.v4-body`: `Inter` / `Noto Sans Thai` 400, `clamp(16px, 1.1vw, 18px)`, LH `1.78`.
  - `.v4-meta-en`: `Inter` 400, `11.5px`, uppercase, tracking `0.15em`, Smoked Glass `#625D58` (`5.84:1` AA on Pearl Ivory / `5.31:1` AA on Warm Ivory).
  - `.v4-meta-th`: `Noto Sans Thai` 400, `13.5px`, tracking `0`, Smoked Glass `#625D58`.
- **Motion Discipline (`EditorialReveal`):** `400ms` duration, `16px` max vertical rise, `once: true`, immediate static rendering under `prefers-reduced-motion` and `priority` heroes. No parallax, no decorative zoom, no floating objects.
- **Interactive Controls (`.v4-cta-primary`, `.v4-cta-link`):** Dark Walnut `#4A3B34` / Warm Walnut `#5D4B43` hover / Pearl Ivory `#F7F2EA` text (`9.58:1` / `7.42:1` AAA), explicit `2px solid` `:focus-visible` outline (`outline-offset: 4px`), colour-only transitions (no `transition-all` focus colour interpolation).
