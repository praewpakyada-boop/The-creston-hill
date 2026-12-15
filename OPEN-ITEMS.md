# The Creston Hill — Open Items Awaiting Owner Confirmation

Every unconfirmed figure or schedule item is hidden from public rendering (`confirmed: false`) so no placeholder ever leaks onto the live website. Once confirmed by the owner, update the corresponding entry to `confirmed: true` with the approved value and check it off here.

## Closed Governance Decisions (All Locked in `LOCKED-DECISIONS.md`)
- **G1:** Walk-in visits permitted; guided viewing (incl. Creston IV interior) by confirmed appointment. Policy line rendered always in Closing Band `06 / 06`.
- **G2 / G6:** Creston IV (Plot A1) interior viewing by confirmed appointment (stated on Creston IV page only); Creston I–III exterior only. Closing band `06 / 06` copy finalized verbatim.
- **G3:** Thai pronoun locked to `คุณ` sitewide.
- **G4:** Current owner instruction (2026-11-22): use `The Creston Hill` / `เดอะ เครสตัน ฮิลล์` consistently throughout the website. This supersedes the earlier Thai spelling recorded in this file.
- **G5:** Enquiry `Interest` field updated per owner instruction to `Land · Arrange a viewing · Both` / `ที่ดิน · นัดหมายเข้าชม · ทั้งสองอย่าง`, with two separate unticked PDPA consent checkboxes.
- **G7:** Zero prices anywhere; zero sold/reserved/available status per plot or zone; schematic masterplan only.
- **G9:** Thai nav labels locked per owner instruction: `หน้าแรก` · `เรื่องราว` · `ผังแม่บท` · `คอลเลกชัน` · `ไลฟ์สไตล์และแกลเลอรี` · `ทำเลที่ตั้ง`.
- **06C · Photography Brief & Gallery Governance (LOCKED — Single Source of Truth):**
  - **Editorial Freeze Status:** `Content Freeze ✅` · `Copy Freeze ✅` · `Brand Governance ✅` · `Design System ✅` · `Photography Brief ✅`
  - **Remaining Production Queue:** Real Photography (I–IV) · Verified Land Data · Front-end Masterplan Cleanup
  - **Hierarchy Rule:** `Place → House → Detail` (`Landscape before Architecture` → `Architecture before Interior Styling` → `Interior Styling before Decoration Detail`). Never sequence as a housing catalogue (`Exterior → Living → Dining → Bedroom → Pool → Detail`).
  - **6-Plate Gallery Sequence (All 4 Reference Pages):**
    1. มุมมองสู่ภูมิประเทศโดยรอบ (Surrounding Landscape & Valley Context)
    2. แสงในแต่ละช่วงของวัน (Light Across the Day)
    3. **Architectural Identity Shot** (non-interchangeable per residence — Slot 3 must match that residence only):
       - **Creston I:** ระเบียงหลังบ้านที่ต่อถึงสระว่ายน้ำ
       - **Creston II:** คอร์ทยาร์ดและสระว่ายน้ำกลางบ้าน
       - **Creston III:** คอร์ทยาร์ดต้นไม้ก่อนถึงประตูบ้าน
       - **Creston IV:** โถงทรงกลมสูงสองชั้นกลางบ้าน
    4. ความต่อเนื่องระหว่างภายในและภายนอก (Indoor–Outdoor Continuity)
    5. พื้นที่ที่ครอบครัวใช้ร่วมกัน (Shared Family Gathering Spaces)
    6. วัสดุและรายละเอียด (Materials & Architectural Detail)
  - **Lake Rule for Photographers:** The lake may appear ONLY as a distant scenic view — strictly zero boats, kayaks, or water activities, and zero partner-branded renderings.
- **G11 · Banned Phrasing & Affirmative Motto (LOCKED):** Never use `"ไม่ใช่ผู้รับเหมา"` / `"not a contractor"` anywhere on the site. Replace with **`ภูมิประเทศมาก่อน สถาปัตยกรรมตาม`** / **`Terrain first. Architecture follows.`**.
- **G12 · Unified Architectural Theme Mandate (OWNER DIRECTIVE — LOCKED):** Owners do **NOT** build freely in arbitrary styles. Never use *"Bespoke Freedom"*, *"Architectural Freedom"*, *"อิสระในการออกแบบ"*, or *"เลือกสถาปนิกของคุณเอง"* in a way that implies unrestricted building. Always state clearly that **every residence must follow the estate's unified American Contemporary architectural theme and pass Estate Design Review** so the entire valley remains visually cohesive.

## Remaining Open Governance Decisions & Unconfirmed Items (Hidden Until Confirmed)

| ID | Section | Item | Pending Value / Note | Current Live State |
| :--- | :--- | :--- | :--- | :--- |
| **G8** | Enquiry Page (`/enquiry`, `/th/enquiry`) | Opening hours & days | No opening hours or days stated until owner confirms official schedule (`common.hours`). | Hidden (`confirmed: false`) |
| **P1** | Enquiry Page (`/enquiry`, `/th/enquiry`) | Official telephone number | Confirm which number should be published: `+66 80 777 3636` or head office `02 678 1014` (`common.phone`). | Hidden (`confirmed: false`) |
| **J1** | The Journal (`/journal`, `/journal/:slug`) | Verification notes `V1–V5` in published articles | All 3 bilingual articles (`The Quiet Dialogue`, `Land First`, `Days Set by the Valley's Light`) are now **LIVE** (`status: "published"`). Five unverified detail clauses flagged in the PDF (`V1`: 12m height / 50:50 ratio, `V2`: ~1 rai typical plot size, `V3`: underground electricity & fibre, `V4`: individual title deeds wording, `V5`: parks between 8 zones) were kept out of public copy until owner confirmation. | **LIVE** (3 published EN+TH articles; `V1–V5` specifics omitted until confirmed) |
| **G10** | `/masterplan` schematic (`public/assets/masterplan.webp`) & Zone A count | Clean masterplan raster + corner logo + 57-plot count | (1) Confirm whether the clean base drawing is permitted once its top-right raster logo `"THE CRESTON HILLS"` (banned plural) is corrected to `"THE CRESTON HILL"`. (2) Reconcile Zone A (`A1–A8`) where Plot `A1` is the Creston IV house, verifying whether public land-plot count should stay `57` or change. | Clean schematic live (zero prices / zero sold marks); logo fix & count check pending |
| **D3-1** | `/masterplan` Highlights (`masterplan.highlights[2]`) & Monograph Slide 03 | Gated access, security & common-area maintenance | Do not publish gated/security/maintenance commitments until owner confirms (`Private Grounds` / `พื้นที่ส่วนตัว`). | Hidden (`confirmed: false`) |
| **D3-2** | `02 / 06 · The Curated Folio` Slide 02 & `/lifestyles` | Specific material list (stone, timber, bronze) across all 4 houses | Only name specific materials collectively if true across Creston I–IV (`home.monograph.slides.craft.stats[0]`). Currently says `"Natural materials in detail"` / `"รายละเอียดของวัสดุธรรมชาติ"`. | Specific list hidden (`confirmed: false`) |
| **D3-3** | `/location` (`location.connectivity[1]`) & Homepage `05 / 06` | Proximity to Khao Yai National Park, vineyards & golf courses | Confirm proximity wording (`Surrounded by Nature` / `ธรรมชาติรอบด้าน`) and whether exact distances/times may be stated. | Hidden (`confirmed: false`) |
| **D3-4** | `/location` & Homepage `05 / 06` | Drive times to Pak Chong & Bangkok + M6 motorway | Confirm exact drive times before adding numbers, and confirm before naming the M6 motorway. Currently states Mittraphap Road (Highway 2) without numbers. | Numbers & M6 omitted |
| **M1** | `02 / 06 · The Curated Folio` — Slide 01 (`The Terrain`) | Estate Scale (`Private Land Plots`) | Archive masterplan prints `57`; confirm final public count (tied to G10 A1 check). | Hidden (`confirmed: false`) |
| **M2** | `02 / 06 · The Curated Folio` — Slide 01 (`The Terrain`) | Spatial Rhythm (`Low-Density Zones`) | Archive masterplan prints `8` zones (`A–G`); confirm final public count for the folio carousel. | Hidden (`confirmed: false`) |
| **M3** | `02 / 06 · The Curated Folio` — Slide 02 (`Architectural Craft`) | Slide 02 photography | Currently `/media/slide-02-craft.jpg` labelled `ILLUSTRATIVE IMAGE`. Owner decision pending: replace with a real Creston photograph. | Live with `ILLUSTRATIVE IMAGE` caption |
| **A1** | Media Optimization | WebP versions of Monograph slides & Journal hero | `/public/media/slide-01-terrain.jpg`, `slide-02-craft.jpg`, `slide-03-sanctuary.jpg`, and `journal-hero.jpg` are live. Encode matching `.webp` files and add `<source type="image/webp" />` once `cwebp` is available. | JPG live inside `<picture>` |
| **L1** | Sitewide Page Loader & Transitions | Official vector logo `/brand/creston-logo-ivory.svg` (`public/brand/creston-logo-ivory.svg`) | Required official SVG asset is still missing from the repository (only raster `.png` logos exist in `src/assets/brand/`). Per brand rule: do not redraw, trace, or substitute a raster/AI logo. **Composition v2 spec recorded and ready:** logo `width: clamp(140px, 17vw, 270px)` (no glow/shadow/filter, vertical centre at `47vh`), underline `width: calc(var(--logo-w) * 1.27)` (`1px`, `#96763B` 85%, `48px` below baseline, `700–1100ms`), top line `13.8vh` (`1px`, `#96763B` 70%, `0–500ms`), bottom line `15.6vh` (`1px`, `#96763B` 70%, `0–500ms`), exactly 3 brass elements on `#211510` ground. Supply `public/brand/creston-logo-ivory.svg` to unblock implementation. | Blocked — awaiting official SVG asset |
