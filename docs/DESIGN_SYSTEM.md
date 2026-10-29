# The Creston Hill — design system

Direction: **Timeless Estate** (Direction A). Direction B, "Contemporary Architectural Luxury",
is kept for reference at `/design/b` (not indexed). `/design/a` shows the chosen home page.

## Why Direction A

| Criterion | A — Timeless Estate | B — Contemporary | Note |
|---|---|---|---|
| Brand positioning | 5 | 4 | A private, inherited estate rather than a hotel |
| Architectural authenticity | 5 | 3 | The built houses are pitched-roof stone and timber; monolithic minimalism contradicts them |
| Readability | 5 | 4 | B's split hero breaks the headline into five lines at desktop |
| Mobile usability | 5 | 4 | A's swipeable residence row; lighter section rhythm |
| Visual longevity | 5 | 4 | B leans on current dark-block trends |
| Implementation feasibility | 5 | 3 | Source photos are ~1,500 px; B's 92 vh full-bleeds upscale them visibly |
| **Total** | **30** | **22** | |

Borrowed from B: the A–D index (Residences "At a glance").

## Colour

| Token | Hex | Use |
|---|---|---|
| `porcelain` | `#FBF9F4` | Page ground |
| `ivory` | `#F5F1E9` | Alternate sections, form panel |
| `limestone` | `#E8E1D4` | Image placeholders, hover fills |
| `champagne` | `#DCCBAE` | Selection, hover on dark |
| `sand` | `#C2AF90` | Quiet accents |
| `walnut` | `#2F241D` | Text, dark sections, primary button |
| `walnut-soft` | `#5B4A3E` | Body copy (8:1 on porcelain) |
| `walnut-muted` | `#76675A` | Captions, labels (4.9:1 on porcelain) |
| `bronze` | `#8A6A43` | Hover, active state, focus ring — sparingly |
| `espresso` | `#351712` | Logo artwork only (Logo System) |

No gradients beyond the photographic shade under light type; no gold fills; no ornamental borders.

## Type

- Display: **Cormorant Garamond** 300 (Thai: **Noto Serif Thai**). Classes `display-xl / -lg / -md`, balanced wrapping.
- Text and UI: **Inter** (Thai: **Noto Sans Thai**, line-height 1.75).
- Labels: `eyebrow` — 10.5 px, 0.32 em tracking, uppercase (Thai: 12 px, light tracking, no uppercase).
- Thai words that must not split across lines are joined with U+2060 (e.g. ส่วน⁠ตัว).

## Layout

- Container `container-x`: max 1440 px; gutters 20 / 32 / 56 / 80 px.
- 12-column grid; text blocks span 4–6 columns, images 7–8; asymmetry only to pair a text column with an image.
- Section rhythm: 96 px mobile, 144 px desktop (`py-24 md:py-36`).
- Hairlines (`walnut/12`) separate content instead of cards or shadows. Square corners throughout.

## Photography

- Photographs of completed residences lead; renderings are always labelled "design stage, not as built".
- Panoramic brochure images are shown at their native ~2.5:1 ratio rather than cropped into tall heroes.
- Every image comes from `src/data/assetSizes.json` with intrinsic size (no layout shift) and a 760 px variant for phones.

## Motion

- One easing: `cubic-bezier(0.22, 1, 0.36, 1)`. Headlines rise from a mask; sections fade up 24 px; hero photos settle from 1.08 scale over 14 s.
- `prefers-reduced-motion`: smooth scrolling off, reveals render static, CSS animations cut to 0.01 ms.

## Components

`Header` (hides on scroll down; light over photographic heroes) · `MenuOverlay` (numbered index with image preview, focus-trapped, Esc to close) · `Footer` · `PageHero` (photographic or typographic) · `Img` · `ResidenceCard` · `MasterplanExplorer` (zone highlights traced from the plan's own colours, zoom and pan) · `PanoramaViewer` · `EnquiryForm` (inline validation, sending / sent / failed states) · `Lightbox` · `ErrorBoundary` · `PageLoader`.

## Routing and language

English at `/…`, Thai at `/th/…`. The switcher keeps the current page. Each page sets title, description,
canonical, `hreflang` alternates and Open Graph / Twitter tags. `public/sitemap.xml` lists both languages.
