# The Creston Hill — Condensed Canva Code Brief (EN + TH · 22 Nov 2026)

Build a bilingual (English `/` and Thai `/th`) luxury private-estate website for **The Creston Hill** (`เดอะ เครสตัน ฮิลล์`) in Mu Si, Pak Chong, Khao Yai, Thailand.

---

## 1. Visual System & Strict Brand Rules
- **Palette:**
  - Warm Pearl Ivory canvas: `#F7F2EA` / `#F5F0E3` / `#F7F5F0`
  - Warm Ivory surface: `#EFE7DC` · Hairline borders: `rgba(74, 59, 52, 0.12)`
  - Deep Espresso text & footer: `#4A3B34` / `#3B2A22` / `#2B211B` (never pure black `#000`)
  - Primary CTA Taupe: `#81736A` (hover `#6E6058`, text `#F7F2EA`)
  - Muted Brass accent (sparingly): `#96763B`
- **Typography:**
  - EN Display: `Cormorant Garamond` (light 300 / regular 400) · EN Body/UI: `Archivo` / `Inter`
  - TH Display & Body: `Noto Sans Thai` / `IBM Plex Sans Thai` (`letter-spacing: 0`, `text-transform: none`)
- **Hard Brand Rules:**
  - Official name: **The Creston Hill** / **เดอะ เครสตัน ฮิลล์** (NEVER `Creston Hills`, NEVER `ดิ เครสตัน`).
  - NEVER mention `Banyan Tree` or `Veya`.
  - NEVER show plot prices, availability, or sold/reserved counts.
  - The Creston Hill is **not a contractor** — owners buy land and appoint their own architect/builder within Estate Design Guidelines.
  - Footer uses clean spacing (`32px` gaps) with **zero `|` pipe dividers**.

---

## 2. Symmetrical Header & Bilingual Navigation
- Desktop (`>= 1100px`): 3-column symmetrical grid (`1fr auto 1fr`), centered stacked logo (`44px` tall), **3 links left** + **3 links right**, plus `EN / TH` language toggle at far right. Mobile (`< 1100px`): centered logo + `MENU` / `เมนู` drawer.
- Transparent at `scrollY = 0` (white text over dark hero media, espresso text on light pages like `/enquiry` and `/lifestyles`); transitions to solid `#F5F0E3` past `80px` scroll.
- **Navigation Labels (exact order):**
  1. `HOME` / `หน้าแรก` → `/`
  2. `PHILOSOPHY` / `ปรัชญา` → `/legacy`
  3. `MASTERPLAN` / `ผังแม่บท` → `/masterplan`
  4. `COLLECTIONS` / `คอลเลกชัน` → `/collections` (includes `/collections/land` & Creston I–IV)
  5. `LIFESTYLE & GALLERY` / `ไลฟ์สไตล์และแกลเลอรี` → `/lifestyles`
  6. `LOCATION` / `ทำเลที่ตั้ง` → `/location`
  - Plus routes: `/enquiry` (`PRIVATE ENQUIRY` / `สอบถามข้อมูล`), `/journal` (`JOURNAL` / `บันทึก`), `/privacy`, `/terms`.
  - Do NOT include Login, Private Access, Concierge, or Vault.

---

## 3. Essential Pages & Key Bilingual Copy

### A. Home (`/` · `/th`)
- **Hero:** Eyebrow `PRIVATE ESTATE · KHAO YAI` / `ที่ดินส่วนบุคคล · เขาใหญ่` · H1 `Where the Landscape / Becomes Your Canvas.` / `ที่ซึ่งผืนแผ่นดิน / คือผืนผ้าใบของคุณ` · Lead: Private estate land in a secluded Khao Yai valley — governed by thoughtful architectural guidelines, open to the home you envision with your own architect. · CTAs: `ENQUIRE →` / `สอบถามข้อมูล →` (solid taupe `#81736A`) + `VIEW THE MASTERPLAN →` / `ชมผังแม่บท →` (outline ivory).
- **01/06 Vision:** `A Secluded Enclave in the Foothills of Khao Yai.` / `พื้นที่ส่วนตัวอันเงียบสงบ ณ เชิงเขาใหญ่` · 3 Pillars: `Bespoke Freedom` (`APPOINT YOUR OWN ARCHITECT`), `Governed Harmony` (`THOUGHTFUL ESTATE GUIDELINES`), `Lasting Privacy` (`A LOW-DENSITY VALLEY`).
- **02/06 Curated Folio (3 tabs/slides):** `Land Collection` (`57 Private Plots · 8 Planning Zones · Pak Chong, Khao Yai`), `The Masterplan` (`Shaped by Natural Elevation, Facing Still Water`), `Sanctuary Living` (`A Quieter Rhythm, Away from the City`).
- **03/06 Architectural References:** `Singular by Design. United by Nature.` / `แตกต่างด้วยการออกแบบ หนึ่งเดียวกับธรรมชาติ` — Four completed architectural references (`Creston I–IV`).
- **04/06 The Legacy:** `A Place of Stillness. A Legacy for Generations.` / `พื้นที่แห่งความสงบ มรดกสำหรับคนรุ่นต่อไป`.
- **05/06 Location:** `Khao Yai, Within Reach.` / `เขาใหญ่ ในระยะที่เอื้อมถึง` (Mu Si, Pak Chong · Mittraphap Road Highway 2).
- **06/06 Private Viewing (Closing Band):** `A Private Viewing` / `นัดหมายเข้าชมเป็นการส่วนตัว` · Policy: `Visits welcome. Guided viewings by confirmed appointment.` / `ยินดีต้อนรับการเยี่ยมชม การพาชมโดยทีมงานกรุณานัดหมายล่วงหน้า` · CTA: `ENQUIRE PRIVATELY →` / `สอบถามข้อมูล →`.

### B. Philosophy (`/legacy` · `/th/legacy`)
- **Hero:** `PHILOSOPHY` / `ปรัชญา` · H1 `Land First. / Then the Home.` / `ผืนดินมาก่อน / แล้วจึงเป็นบ้าน`.
- **Principle:** `Nature Sets the Rhythm. Architecture Answers.` / `ธรรมชาติกำหนดจังหวะ สถาปัตยกรรมขานรับ`.
- **3 Pillars:** `I — LAND` (`Held for Generations` / `ถือครองข้ามรุ่น`) · `II — GUIDELINES` (`A Shared Character` / `บุคลิกร่วมกัน`) · `III — FREEDOM` (`Your Own Architect` / `สถาปนิกของคุณเอง`).
- **Impressions:** `Four Homes Already Standing.` / `บ้านสี่หลังที่สร้างเสร็จแล้ว` (Creston I–IV).

### C. Masterplan (`/masterplan` · `/th/masterplan`)
- **Hero:** `03 / MASTERPLAN · PAK CHONG, KHAO YAI` · H1 `One Valley. / Thoughtfully Governed.` / `หุบเขาเดียว / วางผังอย่างพิถีพิถัน` · CTAs: `EXPLORE THE PLAN ↓` + `ENQUIRE →`.
- **KPI Strip:** `57` (`LAND PLOTS` / `แปลงที่ดิน`) · `8` (`ZONES` / `โซน`) · `~1` (`RAI · TYPICAL PLOT` / `ไร่ · ขนาดแปลงโดยทั่วไป`).
- **Interactive Zone Explorer:** 8 low-density zones (`A, B, C, D, E-1, E-2, F, G`) with zoom/reset controls (no prices, no sold/available marks).
- **Highlights:** Contoured Plot Orientation · Infrastructure planned alongside the estate masterplan to support residential development within The Creston Hill's design guidelines.

### D. Collections (`/collections`) & Land Collection (`/collections/land`)
- **Hero:** `Private Land Plots & / Architectural References.` / `ที่ดินส่วนบุคคล และ / แบบอ้างอิงทางสถาปัตยกรรม` · Filter tabs: `ALL COLLECTIONS`, `LAND COLLECTION`, `ARCHITECTURAL REFERENCES`.
- **Creston I–IV Cards + Detail Views** (use label `Reference Home Area` / `พื้นที่ใช้สอยของบ้านอ้างอิง`):
  - **Creston I:** Classic American Estate Presence (2 storeys, 1 master + 2 bedrooms)
  - **Creston II:** Crafted Warmth and Timeless Proportion (Single storey, 1 master + 2 bedrooms)
  - **Creston III:** Modern Countryside Architectural Grace (2 storeys, 2 masters + 2 bedrooms)
  - **Creston IV:** Timeless Elegance for Multi-Generational Living (2 storeys, 2 masters + 2 bedrooms · *Interior viewing by appointment*)
- **Land Collection Guidelines:** `3 YEARS` commencement after transfer · `12 METRES` max height · `50 : 50` built-to-open ratio · `4 METRES` eave setback · `15-Day` design review · American Contemporary character.

### E. Lifestyle & Gallery (`/lifestyles` · `/th/lifestyles`)
- **Asymmetric Split Hero:** `A Life Well Composed.` / `ชีวิตที่เรียบง่ายและละเมียดละไม` · CTA `VIEW THE GALLERY ↓`.
- **Intro:** `Days Set by the Valley’s Light.` / `วันเวลาที่ดำเนินไปตามแสงของหุบเขา`.
- **3 Moment Cards:** `01 Morning` (`ยามเช้า`) · `02 Afternoon` (`ยามบ่าย`) · `03 Evening` (`ยามเย็น`) + **8-photo Bento Gallery** (`The Valley, Seen.`) with fullscreen Lightbox.

### F. Location (`/location` · `/th/location`)
- **Hero:** `06 / LOCATION · KHAO YAI` · H1 `Secluded, Yet / Within Easy Reach.` / `ความสงบส่วนตัว / ในระยะที่เดินทางถึงได้สะดวก`.
- **Connectivity (3 cards):**
  - `Pak Chong Town`: Shopping ~20 min · Bangkok Hospital Pak Chong 25 min · Chokchai Farm 30 min.
  - `Airports`: Don Mueang 155 km · Suvarnabhumi 179 km.
  - `Getting Here`: Connected to Bangkok via Mittraphap Road (Highway 2).
- **Interactive Terrain Map:** Calm matte sage-and-limestone shaded relief with real Khao Yai road lines, centered **The Creston Hill** pin (`14.5096, 101.3825`), `Khao Yai National Park` label, north compass, zoom controls, and `OPEN IN GOOGLE MAPS ↗` (`https://maps.app.goo.gl/6s6pTio4bB73Z5o1A?g_st=ic`).
- **Address:** `The Creston Hill · 555 Moo 3, Mu Si, Pak Chong, Nakhon Ratchasima 30450, Thailand`.

### G. Journal (`/journal` · `/th/journal`)
- `Notes from the Valley.` / `บันทึกจากหุบเขา` with 3 published EN+TH articles (`2 min read · November 2026`):
  1. *The Quiet Dialogue: Why American Contemporary Architecture Belongs in Khao Yai* (Architecture)
  2. *Land First: The Art of Choosing a Legacy Plot in a Low-Density Valley* (Land)
  3. *Days Set by the Valley's Light: The Quiet Luxury of Unhurried Time* (Living)

---

## 4. Private Enquiry Page & Form Requirements (`/enquiry` · `/th/enquiry`)
- **Layout:** Soft-wash split hero — left column (`#F7F5F0`) with enquiry form dissolving smoothly into right full-bleed foyer photograph behind transparent header.
- **Heading:** Eyebrow `ENQUIRY` / `สอบถามข้อมูล` · H1 `A Private / Enquiry` / `สอบถามข้อมูล / เป็นการเฉพาะ` · Lead `For further details or a private viewing at The Creston Hill, please connect with our advisory team.`
- **Form Fields (underline inputs, `17px` body):**
  1. `FULL NAME *` / `ชื่อ–นามสกุล *` (required, min 2 chars)
  2. `EMAIL ADDRESS *` / `อีเมล *` (required, valid email)
  3. `TELEPHONE` / `โทรศัพท์` (`Optional` / `ไม่บังคับ`)
  4. `YOUR INTEREST` / `หัวข้อที่สนใจ` (select):
     - `Estate land` / `ที่ดิน`
     - `Guided viewing` / `นัดหมายเข้าชมพร้อมเจ้าหน้าที่`
     - `Both` / `ทั้งสองอย่าง`
  5. `PREFERRED VIEWING DATE` / `วันที่สะดวกเข้าชม` (`Optional`, date picker with `min = tomorrow`; **hidden** when `Estate land` is selected)
  6. `MESSAGE *` / `ข้อความ *` (required, max 2,000 chars)
  7. **Two separate unticked PDPA checkboxes:**
     - Required: `I agree that Phu Pob Fa Co., Ltd., data controller for The Creston Hill, may use these details to respond to my enquiry, in line with the Privacy Notice. *` / `ฉันยินยอมให้ บริษัท ภูพบฟ้า จำกัด ผู้ควบคุมข้อมูลของเดอะ เครสตัน ฮิลล์ ใช้ข้อมูลนี้เพื่อตอบกลับคำถามของฉัน ตามประกาศความเป็นส่วนตัว *`
     - Optional: `I would like to receive occasional news from The Creston Hill.` / `ฉันต้องการรับข่าวสารจากเดอะ เครสตัน ฮิลล์เป็นครั้งคราว`
  8. **Submit Button:** Full-width `56px` borderless solid taupe (`#81736A`, hover `#6E6058`, `#F7F2EA` text) — `ENQUIRE →` / `สอบถามข้อมูล →`.
  9. **Confidentiality Note (lock icon):** `Your details are used only to respond to your enquiry and are never sold or passed to third parties.`
  10. **In-Place Success State:** `Thank you. A member of our estate team will be in touch personally.` / `ขอบคุณ ทีมงานของเราจะติดต่อกลับหาคุณโดยตรง`.
- **Visit Cards (`I · II · III`, espresso numerals, no brass):**
  - `I` Walk-in visits (Creston IV on plot A1 interior by appointment)
  - `II` Guided viewings (arranged once confirmed)
  - `III` Your own architect (The Creston Hill is not a contractor)
- **Contact Details Strip:**
  - Telephone: `+66 80 777 3636` · Email: `enquiries@crestonhill.com` · Advisory Hours: `Daily, 9:00–17:00` / `ทุกวัน 09.00–17.00 น.` · Address: `555 Moo 3, Mu Si, Pak Chong, Nakhon Ratchasima 30450, Thailand`.

---

## 5. Footer & Legal (`/privacy`, `/terms`)
- Deep espresso (`#4A3B34`) bar with stacked parchment logo, tagline `Where Nature Shapes / a Finer Life.` (`ที่ซึ่งธรรมชาติ / หล่อหลอมชีวิตที่งดงามกว่า`), `+66 80 777 3636`, `enquiries@crestonhill.com`, `GOOGLE MAPS ↗`, `FACEBOOK ↗`, 6 nav links (spaced `32px`, zero `|` pipes), copyright `© 2026 THE CRESTON HILL. ALL RIGHTS RESERVED.`, PDPA line `Data Controller: Phu Pob Fa Co., Ltd. (บริษัท ภูพบฟ้า จำกัด) · PDPA B.E. 2562`, and links to `Privacy Policy`, `Terms & Conditions`, `Cookie Preferences`.
