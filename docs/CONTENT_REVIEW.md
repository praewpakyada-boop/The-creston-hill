# Content review — The Creston Hill website

This file separates what the website states as fact from what still needs the owner's approval.
The site only publishes the **Verified** column. Everything under **Removed** or **Awaiting approval**
is either absent from the site or shown with an explicit caveat.

## Sources

| Ref | Source | Used for |
|---|---|---|
| S1 | Developer's brochure, 48 pp. (2020), "The Creston Hills Residence" | Residence specifications, Type B description |
| S2 | Developer's brochure, 50 pp. ("Safari 2"): pp. 2–17 estate photography, p. 18 project information, p. 19 masterplan, pp. 23/31/35/43 floor plans, p. 48 route map | Area, plots, zones, plans, route |
| S3 | Developer's photo brochure ("Safari"): completed residences | Type A and Type C photographs (matched to plans by brochure sequence) |
| S4 | Owner-supplied photographs of a completed Type D residence | Type D photographs |
| S5 | Archive masterplan image "Residence Total 57 Land Plots" | Zones, plot labels, recreational parks, zone highlights |
| S6 | Contact details supplied in the project conversation | Phone, email, hours, address |
| S7 | On-site signage of Banyan Tree Residences Creston Hill (photo supplied) | Its official website, email and phone |
| S8 | Project brief (Banyan Tree Residences Creston Hill: developed by Creston Holding Ltd., managed by Banyan Group) | Partnered-development roles |
| S9 | The Creston Hill Logo System | Logo artwork, colourways, placement |
| Public | UNESCO World Heritage List; Thai national park records | Dong Phayayen–Khao Yai Forest Complex (inscribed 2005); Khao Yai National Park (est. 1962) |

## Verified — published

| Fact | Value | Source |
|---|---|---|
| Location | Ban Tha Maprang, Mu Si, Pak Chong, Nakhon Ratchasima 30130 | S2, S6 |
| Total project area | approx. 200 rai | S2 p.18 |
| Residential area | 99 rai 2 ngan 3 sq wah | S2 p.18 |
| Land plots | 57 on the archive plan — **withdrawn from public copy** pending reconciliation with "34 remaining" | S2 p.19, S5 |
| Zones and plot labels | Zones A–G with printed plot labels; per-zone counts (A 8 · B 5 · C 5 · D 7 · E-1 6 · E-2 4 · F 7 · G 15) **not published** | S5 (counted from the plan) |
| Recreational parks | shown between zones | S5 |
| Type A | Ref. 5406 · 635 sq m · two storeys | S1, S2 |
| Type B | Ref. 5405 · 600 sq m · single storey | S1, S2 |
| Type C | Ref. 5404 · 749 sq m · two storeys | S1, S2 |
| Type D | Ref. 5403 · 800 sq m · two storeys | S1, S2 |
| Specifications A–D | full lists on each residence page | S1 |
| Photographs A, C, D | labelled "photograph of a completed residence" | S3, S4 |
| Renderings A–D | labelled "design stage, not as built" | S2 |
| Banyan Tree Residences Creston Hill | developed by Creston Holding Ltd.; managed by Banyan Group; official web, email, phone | S7, S8 |
| Contact | 080 777 3636 · info@thecrestonhill.com · Mon–Sat 08:30–17:30, Sun by appointment | S6 |
| Earlier project name | "The Creston Hills Residence" | S1, S5 |

## Removed from the previous site (no source)

| Item | Where it was |
|---|---|
| Quote attributed to "the founding family, Creston Holding Ltd." | Estate Legacy |
| Timeline ("land assembled", "estate opens its gates") | Estate Legacy |
| Gatehouse and 24-hour security, pocket parks and trails, estate management office | Amenities |
| Banyan owner privileges list (dining, rental programme, property management, Sanctuary Club details) | Amenities, Partnered Developments |
| Planned facilities (clubhouse, wellness pavilion, tennis courts, amphitheatre lawn, farm) | Amenities |
| Travel times (Bangkok, airports, Pak Chong, park entrance) | Contact, Amenities |
| "Low density · protected view lines · dark-sky lighting" planning principles | The Estate |
| Type A described as "the estate's most generous expression" (it is not the largest type) | Residences |
| Placeholder LINE account `@thecrestonhill` | Floating contact bar |
| Positional schematic of the Banyan Tree zone inside the estate | Masterplan |

## Awaiting approval — not stated as fact

1. **Legal name of the data controller** and **effective date** for the privacy notice (currently "the operator of The Creston Hill").
2. **Ownership / developer of the Legacy Estate.** The site names Creston Holding Ltd. only as developer of Banyan Tree Residences Creston Hill.
3. **House number "555 Moo 3".** Earlier internal notes advise publishing village and sub-district only, because plot house numbers belong to private residences.
4. **Contact details.** Social-media mock-ups show different details (socialmedia@crestonhills.com, crestonhills.com, open daily 09:00–18:00). The site uses S6 until the owner confirms one set.
5. **Domain** for canonical URLs, sitemap and Open Graph image: `www.thecrestonhill.com` is assumed.
6. **Photo rights** for brochure and Type D photographs, and confirmation that the A/C photographs match those types.
7. **Private dining photograph** (Amenities): the house it was taken in is not identified, so it carries a generic caption.
8. **Estate services and shared facilities** (security, management, clubhouse) — none are published until confirmed.
9. **LINE official account** — not shown until a real account is supplied.
10. **360° material** — none supplied. The 360° Experiences page labels every walkthrough "Not a 360° tour" and states that no verified capture exists. Interactive tours need verified 2:1 equirectangular panoramas.
11. **Aerial visualisation** (`/assets/estate-aerial.webp`) — the owner-supplied illustration with the Banyan Tree Residences, The Creston Hill and Veya labels and The Creston Hill outline burned in. It is shown as "Illustrative visualisation". The outline is indicative, not a survey, title or subdivision plan. No boundary is drawn for Banyan Tree Residences or Veya. The v7 package's polygons were not used, because its own README says they are unverified and that their hotspots should stay off until the plan is checked.
12. **Land Plot Sale** — which plots are offered, boundaries, tenure and price. The page states only archive facts (zones and residential area, no plot count) and sends everything else to private enquiry.
13. **Veya** — shown for orientation only; any relationship to The Creston Hill must be confirmed before it is described.
14. **Visitor entrance** — the Location map marks the estate address and says it is not a confirmed visitor entrance.

## Website v7 structure

- Seven destinations: Estate Legacy `/legacy` (formerly The Estate and Legacy Estate) · Masterplan `/masterplan` (`?view=banyan|creston|veya`) · The Collections `/collections`, `/collections/a`–`d`, `/collections/land` · 360° Experiences `/experiences` · Lifestyles `/lifestyles` · Location `/location` · Enquiry `/enquiry`. Partnered Developments `/developments` stays, linked from the masterplan, Estate Legacy and footer.
- Earlier addresses redirect, keeping their query: `/estate`, `/residences`, `/residences/:key`, `/amenities`, `/experience` and `/contact`.
- Residence Types A–D are presented as **Creston A–D architectural references**.
- **Floor plans are not public.** The plan images were deleted from `public/assets`, the image manifest, the residence pages and the Private Access API response. Each reference page offers "Request floor plans" through the enquiry form.

## Owner decisions applied (28 Oct 2026)

| # | Decision | How the site follows it |
| --- | --- | --- |
| 1 | Aerial masterplan: keep the warm aerial; conceptual highlighting only | The supplied aerial is used unaltered and labelled "Illustrative visualisation". Selecting a destination zooms to it. No polygon is presented as a boundary. |
| 2 | Land: Creston A–D and Land Plot Sale stay distinct; no unverified availability, ownership, title, price or counts | All plot counts are removed from public copy, the zone explorer and the concierge. This includes the archive "57", until it is reconciled with the "34 remaining plots" in historical documents. The Land page says why no count is shown. |
| 3 | Veya is a contextual landmark only | Masterplan copy states its inclusion implies no access, affiliation or offer. The concierge is told the same. |
| 4 | Arrival stays enquiry-led | "Open in Google Maps" directions links are removed (Location, Enquiry, footer). The map shows the Mu Si area and says it marks no entrance. Route steps are labelled regional and lead to "Request arrival details". |
| 5 | Quality gates | See the PR checklist: CI, responsive checks, EN/TH parity, asset integrity, content review. |
| 6 | Brand lock | Logo files and the palette are unchanged by this work. |
| 7 | Public restrictions | No floor plans, no financial figures, no national-park links, and no 360° photography claims. No 3D scene is published (the generic v7.1 scene was removed at the owner's request). |

## Pending factual approvals (separate from implementation)

- **Plot count reconciliation:** 57 (archive masterplan) vs 34 remaining (historical documentation).
- **Authorised visitor access point** and estate correspondence address.
- **Original approved logo vector.** The site's `/assets/brand/*.png` are rasters derived from the supplied artwork; replace them with the approved master without altering geometry.
- **3D scene:** the v7.1 generic Type A scene was removed at the owner's request (28 Oct). A 3D view returns only when a model is built from approved Creston drawings and its publication is approved.
- **Veya:** confirm it may be named on the site.

## Known limitations

- Source photographs are about 1,500 px wide (brochure scans). Pages avoid stretching them into tall full-screen heroes, but very large screens will still show some softness. Original files would remove this.
- The logo is a raster trace of the supplied artwork; a vector master is needed for print and very large display.
- The site is a client-rendered React app. Crawlers that do not run JavaScript see the default English metadata in `index.html`; pre-rendering would give them per-page metadata.
- The enquiry form posts to the existing `POST /api/enquiries` endpoint (MongoDB). It was exercised against a stub in this session (validation, sending, failure states), not against the live backend.
- `GET /api/enquiries` (the list of stored enquiries) now requires an `X-Admin-Token` header matching the server's `ADMIN_TOKEN` environment variable. Without `ADMIN_TOKEN` set, the listing is switched off (404). Covered by `tests/test_enquiries_access.py`.
