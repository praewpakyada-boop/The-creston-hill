# The Creston Hill — Locked Editorial & Engineering Decisions (v5 · FINAL)

> **Binding Rule:** Every AI agent, copywriter, designer, and developer working in this repository MUST read and obey these locked decisions. Do not flip-flop or override them without explicit written sign-off from the estate owner.

## 1. Brand Name & Thai Pronoun (Owner Update — Closed G3, G4 & G9)

- **Brand Name:**
  - EN: `The Creston Hill`
  - TH: `เดอะ เครสตัน ฮิลล์`
  - **Current owner instruction (2026-11-22):** Use `เดอะ เครสตัน ฮิลล์` consistently throughout all Thai website copy. This supersedes earlier entries in this file that specified a different Thai rendering.
  - Legal entity name (`Phu Pob Fa Co., Ltd.` / `บริษัท ภูพบฟ้า จำกัด`) only where law requires it (footer PDPA controller line).
- **Thai Pronoun (Sitewide):**
  - Always `คุณ`. Never `ท่าน`.ขนาดหัวข้อ: 48px บนจอใหญ่ และเล็กลงเหลือ 30px บนมือถือ ใช้กับหัวข้อหลักของหน้า หัวข้อส่วนต่าง ๆ และหัวข้อแถบนัดหมาย
ขนาดเนื้อหา 16px: ใช้กับทุกอย่างที่เหลือ ทั้งเมนู ป้ายกำกับ เนื้อหา ปุ่ม แบบฟอร์ม footer และป้ายสีเขียวที่บอกจุดแก้

พอเหลือแค่ 2 ขนาด ลำดับความสำคัญจึงใช้ความหนาของตัวอักษรกับสีแทน หัวข้อย่อย เช่น ชื่อการ์ด หัวข้อแถวในหน้ากฎหมาย และตัวเลขระยะทาง ใช้ขนาด 16px แบบตัวหนา (500) ส่วนป้ายกำกับกับวันที่ใช้ 16px สีจางกว่า

เช็กจากภาพหน้าจอเฉพาะหน้าทำเลที่ตั้ง เจอ 2 จุดที่พังจากการปรับขนาด แก้แล้ว:

หัวข้อ "การมาเยือนที่เงียบสงบในดินแดนอันเป็นเอกลักษณ์" ล้นเข้าไปในคอลัมน์ข้าง ๆ ตอนนี้ขึ้นบรรทัดใหม่ตรงช่วงคำที่เหมาะแล้ว
ปุ่มเปลี่ยนภาษา EN / TH ตกเป็นสองบรรทัด ตอนนี้อยู่บรรทัดเดียวแล้ว
  - Grep acceptance: zero matches for `(?<!เ)ท่าน(?!้ำ)` in public TH copy.
- **Thai Navigation Labels (Closed G9):**
  - `หน้าแรก` · `เรื่องราว` · `ผังแม่บท` · `คอลเลกชัน` · `ไลฟ์สไตล์และแกลเลอรี` · `ทำเลที่ตั้ง` (and `บันทึก` in Footer/Mobile Menu only once Journal publish gate >= 3 published articles is met).

## 2. Creston I–IV Terminology (Locked v4)

- **Collective EN:** `Architectural References` — always qualified as built/completed at first mention per page (`four completed architectural references`).
- **Collective TH:** `แบบอ้างอิงทางสถาปัตยกรรม` — first mention per page: `แบบอ้างอิงทางสถาปัตยกรรมที่สร้างจริง 4 หลัง`.
- **Individual Eyebrows:**
  - EN: `ARCHITECTURAL REFERENCE · I` through `IV`
  - TH: `แบบอ้างอิงทางสถาปัตยกรรม · I` through `IV`
- **Image Caption on Every Creston I–IV Photograph:**
  - EN: `COMPLETED ARCHITECTURAL REFERENCE · THE CRESTON HILL`
  - TH: `แบบอ้างอิงทางสถาปัตยกรรมที่สร้างจริง · เดอะ เครสตัน ฮิลล์`
- **Section 03 Tag & Copy:**
  - EN Tag: `03 / 06 · ARCHITECTURAL REFERENCES`
  - EN Body: `Four completed architectural references — Creston I to IV — show the spatial and aesthetic possibilities within The Creston Hill's design guidelines. Owners commission their own home with their own architect.`
  - TH Tag: `03 / 06 · แบบอ้างอิงทางสถาปัตยกรรม`
  - TH Body: `แบบอ้างอิงทางสถาปัตยกรรมที่สร้างจริง 4 หลัง (Creston I – IV) ถ่ายทอดความเป็นไปได้ของการออกแบบพื้นที่และสุนทรียภาพ ภายใต้แนวทางการออกแบบของเดอะ เครสตัน ฮิลล์ เจ้าของที่ดินสร้างบ้านของตนเองร่วมกับสถาปนิกที่เลือกเอง`
- **Banned Terms (Zero Public Hits outside the verbatim v5 Closing Band):**
  - `model home`, `villa`, `villas`, `residences`, `concept`, `concepts`, `study`, `studies`, `กรณีศึกษา`, `render`, `rendering`, `renderings`, `unit`, `units` (plus `show house` / `บ้านตัวอย่าง` banned everywhere outside the verbatim locked v5 Closing Band `06 / 06`).
  - Zero Banyan Tree, Veya, `hospitality partner`, or `world-class hospitality` wording or imagery anywhere.

## 3. Visit, CTA, Interior Viewing & Pricing (Locked v5 · FINAL — G1, G2, G5, G6, G7 CLOSED)

- **Single Primary CTA (One Action, One Form):**
  - EN: `ENQUIRE →` (supersedes `INQUIRE`)
  - TH: `สอบถามข้อมูล →`
  - Used in Hero, Closing Band (`06 / 06`), Mobile Menu, Creston I–IV detail pages, Land Collection, Masterplan, and Enquiry submission.
  - **NO button in the desktop nav bar.**
  - **Enquiry Form `Interest` Field Options:**
    - EN: `Land` · `Arrange a viewing` · `Both`
    - TH: `ที่ดิน` · `นัดหมายเข้าชม` · `ทั้งสองอย่าง`
  - **Enquiry Form PDPA Consent:** Two separate checkboxes (both unticked by default): required Privacy Notice acknowledgement + optional marketing/Journal consent, storing flags + timestamp on submission.
  - **Banned CTA Strings:** `INQUIRE`, `Inquire`, `Enquire Privately`, `Request a Private Viewing`, `Private Appointment`, `Arrange Your Private Visit`, `Request a Private Appointment`, `Arrange a Private Visit`, `สอบถามเป็นการส่วนตัว`, `นัดหมายส่วนตัว`.
- **Visit Policy (G1 — CLOSED):**
  - Walk-in visits to the estate: permitted.
  - Guided viewing (incl. Creston IV interior): confirmed appointment.
  - **Policy line (render always in Closing Band `06 / 06`, right before CTA):**
    - EN: `Visits welcome. Guided viewings by confirmed appointment.`
    - TH: `ยินดีต้อนรับการเยี่ยมชม การพาชมโดยทีมงานกรุณานัดหมายล่วงหน้า`
  - **Banned:** `by appointment only`, `Strictly by Appointment`, `เฉพาะผู้ที่นัดหมาย`, `นัดหมายล่วงหน้าเท่านั้น`.
  - **Opening Hours / Days:** No opening hours or days stated anywhere until confirmed (`common.hours.confirmed === false`, hidden in UI).
- **Closing Band (`06 / 06`) — Verbatim Order:**
  - Tag: `06 / 06 · PRIVATE VIEWING` / `06 / 06 · นัดหมายเข้าชม`
  - Headline: `A Private Viewing` / `นัดหมายเข้าชมเป็นการส่วนตัว`
  - Sub EN: `Each viewing is arranged individually. Our team will accompany you across the land and the show houses.`
  - Sub TH: `การเข้าชมแต่ละครั้งจัดเป็นการเฉพาะ ทีมงานจะพาคุณชมแปลงที่ดินและบ้านตัวอย่างด้วยตนเอง`
  - Policy line (always rendered), then CTA (`ENQUIRE →` / `สอบถามข้อมูล →`).
- **Interior Viewing (G2, G6 — CLOSED):**
  - **Creston IV** (plot A1): Interior viewing permitted by confirmed appointment; stated on **Creston IV page only**:
    - EN: `Interior viewing by appointment`
    - TH: `เปิดให้ชมภายในโดยการนัดหมาย`
  - **Creston I–III:** Exterior only. Never `เข้าชมภายใน`, `walk through`, `step inside`, `tour the interiors`.
- **Creston IV Sale Status (LOCKED):**
  - The site makes no statement that Creston IV is for sale or not for sale.
  - Banned on the Creston IV page: `for sale`, `available`, `ขาย`, `พร้อมขาย`, `display residence`, `not for sale`, `ไม่ขาย`.
  - Purchase questions go through `ENQUIRE →` only.
- **Pricing & Availability (G7 — CLOSED):**
  - All unmarked plots are for sale; no zone named as unavailable.
  - **No prices anywhere:** copy, alt, meta, OG, JSON-LD (no `offers` / `price` / `priceCurrency`), linked PDFs, and plans.
  - No sold / reserved / available status per plot or zone.
  - Masterplan: schematic only; never the sales sheet or a trace of it.
  - Grep acceptance: zero hits for `฿ | บาท | THB | Baht | Bath/ | ล้าน | /ตร\.?ว | per sq\.? ?wah | SQ\.W\. | \d+\s?M\b`.
- **Thai Wording Rules:**
  - Prefer `ที่ดิน` / `พื้นที่` / `เดอะ เครสตัน ฮิลล์` over `โครงการ` and `เอสเตท` in buttons and headings.
  - No English collection names in Thai sentences: `LAND Collection` → `คอลเลกชันที่ดิน` (filters: `ทุกคอลเลกชัน` · `ที่ดิน` · `แบบอ้างอิงทางสถาปัตยกรรม`).
  - Zero hits for `เดอะ`, `ท่าน`, `จำเป็น`, `12 /` in public TH copy.
- **The Journal Publish Gate:**
  - Never add Journal to the desktop top nav (6 items max).
  - `/journal`, `/journal/:slug`, Footer `JOURNAL` / `บันทึก`, Lifestyles `The Journal →` / `บันทึก →`, and Mobile Menu link stay hidden until `>= 3` articles have `status: "published"`. Never show an empty journal or "coming soon".

## 4. Homepage Architecture & Technical Rules (Locked v3 + Zero-Black Palette)

- **Homepage Order:**
  `Hero` → `01 / 06 · THE VISION` → `Estate photo` → `02 / 06 · THE CURATED FOLIO` (`88svh`, min `640px`) → `03 / 06 · ARCHITECTURAL REFERENCES` → `04 / 06 · THE LEGACY` → `05 / 06 · LOCATION` → `06 / 06 · PRIVATE VIEWING` (Footer closing band).
- **Numbering Hygiene:**
  - Homepage section tags run `01 / 06` … `06 / 06` with zero `/ 05`.
  - Inside-section lists (e.g. The Legacy pillars) use Roman numerals (`I — THE LAND`, `II — THE CRAFT`, `III — THE SECLUSION`).
- **Confirmed-Only Data Rendering:**
  - Unconfirmed stats/hours use `confirmed: false` and render nothing. Zero `[CONFIRM]`, `TBD`, or `XX` in `src/` or `dist/`.
- **Single Header & Footer Email:**
  - Exactly ONE `<header>` in the DOM on every page.
  - Footer email display and `href`: `enquiries@crestonhill.com` / `mailto:enquiries@crestonhill.com`.
- **Zero-Black Canonical Palette & Typography:**
  - Primary ground: Pearl Ivory `#F7F2EA`; Secondary ground: Warm Ivory `#EFE7DC`; Borders/rules: Limestone `#D8D0C5`; Hairlines only: Champagne `#C4AD8A`; Material dark & buttons/footer: Dark Walnut `#4A3B34` (zero black `#181716` / `#000` anywhere); Scrolled header: Pearl Ivory `#F7F2EA`.
  - Thai uses `IBM Plex Sans Thai` exclusively (`letter-spacing: 0`, `line-height >= 1.6`).
