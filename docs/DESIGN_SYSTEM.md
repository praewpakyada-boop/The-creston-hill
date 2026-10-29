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

Canonical brand values (approved reconciliation, 2026-10-29) live once, as semantic tokens in
`frontend/src/index.css` (`--tch-*`, written as RGB channels). `tailwind.config.js` binds every
Tailwind colour name to a token, so existing classes such as `text-walnut` or `border-walnut/12`
follow the brand values without each component being rewritten.

| Tailwind name | Token | Value | Use |
|---|---|---|---|
| `porcelain`, `parchment` | `--tch-ground` → `--tch-parchment` | `#F7F3E8` Warm Parchment | Page ground |
| `walnut`, `espresso` | `--tch-ink` → `--tch-espresso` | `#351712` Deep Espresso | Text, dark sections, primary button, logo |
| `bronze` | `--tch-accent` → `--tch-bronze` | `#887041` Heritage Bronze | Hairlines, active rules, focus ring, display-size hover only |
| `ivory` | `--tch-ivory` | `#F2ECCD` Creston Ivory | Alternate sections, form panel |
| `walnut-soft` | `--tch-ink-soft` | `#5B4A3E` | Body copy |
| `walnut-muted` | `--tch-ink-small` | `#685B51` | Small text, captions, labels (5.9:1 on parchment) |
| `surface` | `--tch-surface` | `#FCF9F3` | Framed panels (map, 3D gate) |
| `limestone` | `--tch-surface-sunken` | `#E8E1D4` | Image placeholders, hover fills |
| `champagne` | `--tch-champagne` | `#DCCBAE` | Selection, hover on dark |
| `sand` | `--tch-sand` | `#C2AF90` | Quiet accents |

Bronze is 4.3:1 on parchment: it never sets small text. Small text that would have been bronze or
taupe uses `walnut-muted` (#685B51). On espresso, light text stays at 65 % opacity or more.

No gradients beyond the photographic shade under light type; no gold fills; no ornamental borders.

## Type

- Display: **Cormorant Garamond** 300 (Thai: **Noto Serif Thai**). Classes `display-xl / -lg / -md`, balanced wrapping.
- Text and UI: **Inter** (Thai: **Noto Sans Thai**, line-height 1.75). Token `--tch-font-body`.
- Page openings: a 64 px bronze hairline above the eyebrow (`eyebrow-rule`; champagne over photography).
- Header (≥1280 px): stacked primary logo centred; Estate Legacy · Masterplan · The Collections to the left,
  360° Experiences · Lifestyles · Location to the right, then EN/TH and the outlined "Private enquiry" (the seventh destination).
- One photograph per frame: further photographs follow one at a time (`FrameSequence`), never tiled.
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
