# The Creston Hill — PRD

## Original problem statement
Premium bilingual ENG/TH website for The Creston Hill, a privately held, master-planned Khao Yai destination in Mu Si, Pak Chong. Bright, refined, nature-led design (cream backgrounds, golden-morning mountain imagery, near-white skies, elegant typography, generous spacing). Pages: Home, Estate Legacy, The Estate, Partnered Developments, Amenities, Contact & Location — plus user-refined IA: Estate → Masterplan → Residences A/B/C/D (each with Exterior + Floor Plan + Interior Gallery) → Location → Private Appointment + 360° virtual experience. Positioned near the foothills and entrance of Khao Yai National Park (UNESCO-listed forest landscape). Banyan Tree Residences Creston Hill = developed by Creston Holding Ltd., managed by Banyan Group — kept visually/content distinct. Amenities split into 4 groups. Schematic estate plan (full logo over estate, dashed Banyan zone, M6 external route, "not to scale, boundaries indicative" caption). Authentic mapping: 5406=A, 5405=B, 5404=C, 5403=D. Contact details, access routes, variable travel times. Responsive, SEO-friendly, premium CTAs (Call, LINE, Book a Private Visit, Request Estate Information).

## User choices
- Placeholder/refined imagery to swap later → SUPERSEDED: user uploaded Base44 FINAL v4 package with authentic estate assets (hero, aerial, lake, masterplan, route map, Type A–D exteriors/plans/interiors); these are now used.
- Default language: English. LINE link: placeholder (@thecrestonhill). Enquiries: save to DB only (no email).
- Facebook share link could not be crawled (Meta blocks); PDF artifact URL returned AccessDenied — user may re-share.

## Architecture
- Frontend: React 19 + react-router 7 + Tailwind + framer-motion + lenis + react-fast-marquee. LanguageContext with full EN/TH dictionary (src/content.js). Pages: Home, Legacy, Estate, Masterplan, Residences, ResidenceDetail (/residences/:key), Developments, Amenities, Experience (360 drag panorama), Contact. Components: Navbar (glass, EN/TH toggle), Footer, CtaBar (floating, responsive short labels), PageHero (parallax + masked line reveal), EstatePlan (SVG schematic), Panorama360 (drag), Lightbox, Marquee, CtaSection, motion helpers, Logo (SVG mountain mark).
- Assets: /app/frontend/public/assets/*.webp (24 authentic files from uploaded v4 package). favicon.svg, robots.txt, sitemap.xml.
- Backend: FastAPI + MongoDB (motor). POST/GET /api/enquiries, /api/health. BaseDocument/PyObjectId pattern.

## Authentic data (from v4 package)
- Type A = ref 5406, 635 sq.m.; Type B = 5405, 600 sq.m.; Type C = 5404, 749 sq.m.; Type D = 5403, 800 sq.m. (with per-type spec lists from archive)
- Estate: ≈200 rai, 57 plots, Zones A,B,C,D,E-1,E-2,F,G; archive disclaimers preserved
- Address 555 Moo 3 Ban Tha Maprang, Mu Si, Pak Chong, Nakhon Ratchasima 30130; 080 777 3636; info@thecrestonhill.com; Mon–Sat 8:30–17:30 ICT, Sun by appointment

## Implemented (2026-10-03)
- Full site, all 10 routes, EN/TH instant toggle, SEO meta + JSON-LD + sitemap/robots
- Enquiry form → MongoDB (verified end-to-end, incl. toast + bilingual)
- Estate plan schematic SVG + authentic archive masterplan with lightbox
- Residence detail pages with exterior hero, floor plan lightbox, interior gallery, enquiry deep-links
- 360° drag panorama preview on Experience page
- Responsive verified at 375/768/1366; fixed mobile logo wrap + CTA truncation

## Backlog
- P0: Real LINE official account URL (currently placeholder); PDF "Presents No.1" content (artifact link was AccessDenied — re-upload needed)
- P1: True 360° equirectangular tour (needs real 360 imagery), privacy/terms pages, hreflang SEO, enquiry email notifications (Resend)
- P2: Admin view of enquiries, OG image per page, analytics
