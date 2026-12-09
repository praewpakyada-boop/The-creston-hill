---
description: "The Creston Hill website - LOCKED DECISIONS v5 (CTA, Thai wording, visit policy, interior viewing, pricing ban). Apply to all public EN/TH copy and markup."
globs: "**/*"
---

# LOCKED DECISIONS v5 — VISIT, CTA, PRICING (adds to v4) · FINAL

These decisions are locked. Do not reword, soften or reintroduce banned strings. Any change requires owner approval.

## Pronoun (TH, sitewide)
- Use "คุณ" only. Never "ท่าน".
- Grep acceptance: zero matches for `(?<!เ)ท่าน(?!้ำ)` in public TH copy.
  (Plain "ท่าน" falsely matches เท่านั้น / ท่าน้ำ.)

## Brand name
- EN: "The Creston Hill"
- TH: "เดอะ เครสตัน ฮิลล์"
- Banned: "ดิ เครสตัน ฮิลล์", "ดิ", "Creston Hills", "The Creston Hills".
- Legal entity name appears only where law requires it.

## CTA — one action, one form
- Primary CTA (hero, closing band, mobile menu, house pages):
  - EN: "ENQUIRE →"
  - TH: "สอบถามข้อมูล →"
  - Supersedes "INQUIRE".
- No button in the desktop nav bar.
- Enquiry form field "Interest":
  - EN: Land · Arrange a viewing · Both
  - TH: ที่ดิน · นัดหมายเข้าชม · ทั้งสองอย่าง
- Enquiry form PDPA consent: two separate unticked checkboxes (required Privacy Notice + optional news/Journal consent) storing consent flags and timestamp.
- Banned CTA strings: "INQUIRE", "Inquire", "Enquire Privately", "Request a Private Viewing", "Private Appointment", "Arrange Your Private Visit", "Request a Private Appointment", "สอบถามเป็นการส่วนตัว", "นัดหมายส่วนตัว".

## Visit policy
- Walk-in visits to the estate: permitted.
- Guided viewing (including Creston IV interior): confirmed appointment.
- Policy line (always rendered):
  - EN: "Visits welcome. Guided viewings by confirmed appointment."
  - TH: "ยินดีต้อนรับการเยี่ยมชม การพาชมโดยทีมงานกรุณานัดหมายล่วงหน้า"
- Banned: "by appointment only", "Strictly by Appointment", "เฉพาะผู้ที่นัดหมาย", "นัดหมายล่วงหน้าเท่านั้น".
- Do not state opening hours or days until confirmed.

## Closing band (06 / 06)
- Tag: "06 / 06 · PRIVATE VIEWING" / "06 / 06 · นัดหมายเข้าชม"
- Headline: "A Private Viewing" / "นัดหมายเข้าชมเป็นการส่วนตัว"
- Sub EN: "Each viewing is arranged individually. Our team will accompany you across the land and the show houses."
- Sub TH: "การเข้าชมแต่ละครั้งจัดเป็นการเฉพาะ ทีมงานจะพาคุณชมแปลงที่ดินและบ้านตัวอย่างด้วยตนเอง"
- Then the policy line, then the CTA.

## Interior viewing
- Creston IV is the show house on plot A1. Interior viewing is permitted by confirmed appointment, stated on the Creston IV page only:
  - EN: "Interior viewing by appointment"
  - TH: "เปิดให้ชมภายในโดยการนัดหมาย"
- Creston I–III: exterior only. Never "เข้าชมภายใน", "walk through", "step inside", "tour the interiors".

## Creston IV sale status
- The site makes no statement that Creston IV is for sale or not for sale.
- Banned on the Creston IV page: "for sale", "available", "ขาย", "พร้อมขาย", "display residence", "not for sale", "ไม่ขาย".
- Purchase questions go through ENQUIRE only.

## Pricing & availability
- All unmarked plots are for sale; no zone is named as unavailable.
- No prices anywhere: page copy, image alt text, meta descriptions, OG tags, JSON-LD (no `offers` / `price` / `priceCurrency`), linked PDFs and plans.
- No sold / reserved / available status per plot or zone.
- Masterplan: schematic only. Never publish the sales sheet, its red marks, its price legend, or a trace of it.
- Grep acceptance (EN + TH copy, markup, alt, meta): zero hits for
  `฿|บาท|THB|Baht|Bath/|ล้าน|/ตร\.?ว|per sq\.? ?wah|SQ\.W\.|\d+\s?M\b`
  (check `\d+\s?M\b` hits by hand; distances can match).

## Wording rules (TH)
- Prefer "ที่ดิน" / "พื้นที่" / "เดอะ เครสตัน ฮิลล์" over "โครงการ" and "เอสเตท" in buttons and headings.
- Thai nav labels: "หน้าแรก" · "เรื่องราว" · "ผังแม่บท" · "คอลเลกชัน" · "ไลฟ์สไตล์และแกลเลอรี" · "ทำเลที่ตั้ง".
- No English collection names inside Thai sentences: "LAND Collection" → "คอลเลกชันที่ดิน".
- Public TH grep acceptance: zero hits for "ดิ เครสตัน", "(?<!เ)ท่าน(?!้ำ)", "จำเป็น", "12 /".

## The Journal publish gate
- Never add to the desktop top nav (6 items max).
- Routes (/journal, /journal/:slug) and Footer / Lifestyles / Mobile Menu links remain hidden until >= 3 articles have status "published". Never show an empty journal or "coming soon".

## Owner typography amendment — 9 December 2026
The two-size limit is revoked. Use responsive editorial clamp() tokens. Thai uses IBM Plex Sans Thai exclusively. This does not unlock other editorial decisions. Production HOLD and owner copy/media approval remain mandatory.
