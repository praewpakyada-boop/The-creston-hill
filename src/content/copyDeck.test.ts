import test from 'node:test';
import assert from 'node:assert/strict';
import en from './en.js';
import th from './th.js';
import { resolveResidence } from '../data/estate.js';
import { FOOTER_NAV, PRIMARY_NAV } from '../data/nav.js';

function collectLeafStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') {
    out.push(value);
  } else if (Array.isArray(value)) {
    for (const item of value) collectLeafStrings(item, out);
  } else if (value && typeof value === 'object') {
    for (const v of Object.values(value)) collectLeafStrings(v, out);
  }
  return out;
}

test('Locked v5 FINAL Shared UI, Navigation & Footer strings match verbatim', () => {
  assert.deepEqual(
    FOOTER_NAV.map((item) => en.nav[item.key as keyof typeof en.nav]),
    ['HOME', 'PHILOSOPHY', 'MASTERPLAN', 'COLLECTIONS', 'LIFESTYLE & GALLERY', 'LOCATION'],
  );
  assert.deepEqual(
    FOOTER_NAV.map((item) => th.nav[item.key as keyof typeof th.nav]),
    ['หน้าแรก', 'เรื่องราว', 'ผังแม่บท', 'คอลเลกชัน', 'ไลฟ์สไตล์และแกลเลอรี', 'ทำเลที่ตั้ง'],
  );
  assert.deepEqual(
    PRIMARY_NAV.map((item) => en.nav[item.key as keyof typeof en.nav]),
    ['HOME', 'PHILOSOPHY', 'MASTERPLAN', 'COLLECTIONS', 'LIFESTYLE & GALLERY', 'LOCATION', 'JOURNAL', 'ENQUIRY'],
  );
  assert.equal(en.nav.enquire, 'ENQUIRE →');
  assert.equal(en.nav.menuCta, 'ENQUIRE →');
  assert.equal(th.nav.enquire, 'สอบถามข้อมูล →');
  assert.equal(th.nav.menuCta, 'สอบถามข้อมูล →');
  assert.equal(en.footer.tagline, 'Where Nature Shapes a Finer Life.');
  assert.equal(en.footer.locationLine, 'KHAO YAI · THAILAND');
  assert.equal(en.footer.legal, '© 2026 THE CRESTON HILL. ALL RIGHTS RESERVED.');
  assert.equal(en.footer.contact, 'PRIVATE CLIENT DESK');
  assert.equal(en.footer.follow, 'FOLLOW');

  // Opening hours hidden until confirmed (G8); telephone confirmed by owner (+66 80 777 3636, P1 CLOSED)
  assert.equal(en.common.hours.confirmed, false);
  assert.equal(en.common.hours.value, null);
  assert.equal(th.common.hours.confirmed, false);
  assert.equal(th.common.hours.value, null);
  assert.equal(en.common.phone.confirmed, true);
  assert.equal(en.common.phone.value, '+66 80 777 3636');
  assert.equal(th.common.phone.confirmed, true);
  assert.equal(th.common.phone.value, '+66 80 777 3636');

  // Closing band 06 / 06 (Locked v5 FINAL — G1 CLOSED)
  assert.equal(en.footer.appointment.homeTag, '06 / 06 · PRIVATE VIEWING');
  assert.equal(en.footer.appointment.heading, 'A Private Viewing');
  assert.equal(
    en.footer.appointment.line1,
    'Each viewing is arranged individually. Our team will accompany you across the land and the show houses.',
  );
  assert.equal(en.footer.appointment.policy.confirmed, true);
  assert.equal(
    en.footer.appointment.policy.text,
    'Visits welcome. Guided viewings by confirmed appointment.',
  );
  assert.equal(en.footer.appointment.cta, 'ENQUIRE →');

  assert.equal(th.footer.appointment.homeTag, '06 / 06 · นัดหมายเข้าชม');
  assert.equal(th.footer.appointment.heading, 'นัดหมายเข้าชมเป็นการส่วนตัว');
  assert.equal(
    th.footer.appointment.line1,
    'การเข้าชมแต่ละครั้งจัดเป็นการเฉพาะ ทีมงานจะพาคุณชมแปลงที่ดินและบ้านตัวอย่างด้วยตนเอง',
  );
  assert.equal(th.footer.appointment.policy.confirmed, true);
  assert.equal(
    th.footer.appointment.policy.text,
    'ยินดีต้อนรับการเยี่ยมชม การพาชมโดยทีมงานกรุณานัดหมายล่วงหน้า',
  );
  assert.equal(th.footer.appointment.cta, 'สอบถามข้อมูล →');
});

test('Locked v4/v5 FINAL Pages 01–07 core copy, section numbering & confirmed-only data', () => {
  // 01 HOME
  assert.equal(en.home.hero.eyebrow, 'PRIVATE ESTATE · KHAO YAI');
  assert.equal(en.home.hero.title, 'Where the Landscape Becomes Your Canvas.');
  assert.equal(en.home.hero.primary, 'ENQUIRE →');
  assert.equal(en.home.hero.secondary, 'VIEW THE MASTERPLAN →');
  assert.equal(en.home.intro.kicker, '01 / 06 · THE VISION');
  assert.equal(en.home.monograph.label, '02 / 06 · THE CURATED FOLIO');
  assert.equal(en.home.architecturalReferences.eyebrow, '03 / 06 · ARCHITECTURAL REFERENCES');
  assert.equal(
    en.home.architecturalReferences.body,
    "Four completed architectural references — Creston I to IV — show the spatial and aesthetic possibilities within The Creston Hill's design guidelines. Owners commission their own home with their own architect.",
  );
  assert.equal(en.home.architecturalReferences.cta, 'VIEW ARCHITECTURAL REFERENCES →');
  assert.equal(en.home.legacy.eyebrow, '04 / 06 · THE LEGACY');
  assert.equal(en.home.location.eyebrow, '05 / 06 · LOCATION');

  assert.equal(th.home.monograph.label, '02 / 06 · คอลเลกชันคัดสรร');
  assert.equal(th.home.architecturalReferences.eyebrow, '03 / 06 · แบบอ้างอิงทางสถาปัตยกรรม');
  assert.equal(
    th.home.architecturalReferences.body,
    'แบบอ้างอิงทางสถาปัตยกรรมที่สร้างจริง 4 หลัง (Creston I – IV) ถ่ายทอดความเป็นไปได้ของการออกแบบพื้นที่และสุนทรียภาพ ภายใต้แนวทางการออกแบบของเดอะ เครสตัน ฮิลล์ เจ้าของที่ดินสร้างบ้านของตนเองร่วมกับสถาปนิกที่เลือกเอง',
  );
  assert.equal(th.home.architecturalReferences.cta, 'ชมแบบอ้างอิงทางสถาปัตยกรรม →');

  // Unconfirmed stats must be flagged confirmed: false (hidden on live page); S3 removes 01/03 clash; S6 populates 3 confirmed location facts
  assert.equal(en.home.monograph.slides.terrain.stats[0].confirmed, false);
  assert.equal(en.home.monograph.slides.terrain.stats[1].confirmed, false);
  assert.equal(en.home.monograph.slides.terrain.stats[2].confirmed, true);
  assert.equal(en.home.monograph.slides.craft.stats[0].confirmed, false);
  assert.equal(en.home.monograph.slides.sanctuary.stats[0].confirmed, false);
  assert.equal(en.home.monograph.slides.sanctuary.stats[1].confirmed, true);
  assert.equal(en.home.monograph.slides.sanctuary.stats[2].confirmed, true);
  assert.equal(/0[1-3] \/ 03/.test(en.home.monograph.slides.terrain.eyebrow), false);
  assert.equal(/0[1-3] \/ 03/.test(en.home.monograph.slides.craft.eyebrow), false);
  assert.equal(/0[1-3] \/ 03/.test(en.home.monograph.slides.sanctuary.eyebrow), false);

  assert.equal(en.home.location.facts.length, 3);
  assert.ok(en.home.location.facts.every((f) => f.confirmed === true && Boolean(f.value)));
  assert.equal(th.home.location.facts.length, 3);
  assert.ok(th.home.location.facts.every((f) => f.confirmed === true && Boolean(f.value)));

  // 02 THE LEGACY (S5 distinct headline from homepage; v5 approved pillars with Roman numerals)
  assert.equal(en.legacy.hero.eyebrow, '02 / THE LEGACY');
  assert.deepEqual(en.legacy.hero.lines, ['Stewardship of the Land,', 'Built to Endure.']);
  assert.deepEqual(th.legacy.hero.lines, ['ผืนดินที่ได้รับการดูแล', 'เพื่อส่งต่ออย่างมีคุณค่า']);
  assert.notEqual(en.legacy.hero.lines.join(' '), en.home.legacy.title);
  assert.deepEqual(
    en.legacy.pillars.map((p) => p.label),
    ['I — RESPECT FOR TOPOGRAPHY', 'II — ENDURING STANDARDS', 'III — A FAMILY LEGACY'],
  );
  assert.deepEqual(
    th.legacy.pillars.map((p) => p.label),
    ['I — ความเคารพต่อภูมิประเทศ', 'II — มาตรฐานที่ยั่งยืน', 'III — มรดกของครอบครัว'],
  );
  assert.equal(en.estate.facts[5].label, 'Architectural References');
  assert.match(en.estate.facts[5].value, /completed/i);
  assert.equal(th.estate.facts[5].label, 'แบบอ้างอิงทางสถาปัตยกรรม');
  assert.match(th.estate.facts[5].value, /สร้างจริง/);

  // 03 MASTERPLAN (S4 single spatial-overview disclaimer; D3 Private Grounds held confirmed: false)
  assert.equal(en.masterplan.hero.eyebrow, 'MASTERPLAN · PAK CHONG, KHAO YAI');
  const enMasterplanText = collectLeafStrings(en.masterplan).join('\n');
  const thMasterplanText = collectLeafStrings(th.masterplan).join('\n');
  assert.equal(
    (enMasterplanText.match(/Presented as an estate-wide spatial overview/gi) || []).length,
    1,
    'Masterplan page must render the spatial-overview disclaimer exactly once (S4)',
  );
  assert.equal(
    (thMasterplanText.match(/นำเสนอเพื่อการอ้างอิงเชิงพื้นที่ในภาพรวม/g) || []).length,
    1,
    'Thai Masterplan page must render the spatial-overview disclaimer exactly once (S4)',
  );
  assert.equal(en.masterplan.highlights[0].confirmed, true);
  assert.equal(en.masterplan.highlights[1].confirmed, true);
  assert.equal(en.masterplan.highlights[2].confirmed, false);

  // 04 COLLECTIONS (Thai-only filters, Architectural References, D1 non-contractor note)
  assert.deepEqual(en.residences.filters, {
    all: 'ALL COLLECTIONS',
    land: 'LAND COLLECTION',
    arch: 'ARCHITECTURAL REFERENCES',
  });
  assert.deepEqual(th.residences.filters, {
    all: 'ทุกคอลเลกชัน',
    land: 'ที่ดิน',
    arch: 'แบบอ้างอิงทางสถาปัตยกรรม',
  });
  assert.equal(
    en.estate.components.note,
    'The Creston Hill does not act as a construction contractor. Landowners appoint their own design and build teams.',
  );
  assert.equal(
    th.estate.components.note,
    'เดอะ เครสตัน ฮิลล์ ไม่ได้เป็นผู้รับเหมาก่อสร้าง เจ้าของที่ดินแต่งตั้งทีมออกแบบและก่อสร้างของตนเอง',
  );

  // Building guidelines numbers & measurement conditions on LAND Collection page only
  assert.equal(en.location.hero.eyebrow, '06 / LOCATION · KHAO YAI');
  assert.equal(en.location.connectivity[0].confirmed, true);
  assert.equal(en.location.connectivity[1].confirmed, false);
  assert.equal(en.location.connectivity[2].confirmed, true);
  assert.equal(
    en.location.addressDetail,
    'The Creston Hill\n555 Moo 3, Mu Si, Pak Chong, Nakhon Ratchasima 30450, Thailand',
  );
  assert.deepEqual(
    en.land.guidelines.metrics.map((m) => m.value),
    ['3 YEARS', '12 METRES', '50 : 50', '4 METRES'],
  );
  assert.deepEqual(
    th.land.guidelines.metrics.map((m) => m.value),
    ['3 ปี', '12 เมตร', '50 : 50', '4 เมตร'],
  );
  assert.match(en.land.guidelines.review.items[1].title, /15/);
  assert.match(th.land.guidelines.review.items[1].title, /15/);
  assert.match(en.land.guidelines.review.items[4].title, /Modern American Contemporary/);
  assert.match(th.land.guidelines.review.items[4].title, /Modern American Contemporary/);
  assert.equal(/12 METRES|50 : 50|15 days/i.test(en.home.hero.title + en.home.hero.lead), false);
});

test('Locked v4/v5 FINAL Pages 08–12 (Creston I–IV, Interior Viewing & Private Enquiry)', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');

  assert.equal(en.residencesData.a.eyebrow, 'ARCHITECTURAL REFERENCE · I');
  assert.equal(en.residencesData.a.viewCta, 'VIEW CRESTON I →');
  assert.equal(en.residencesData.b.eyebrow, 'ARCHITECTURAL REFERENCE · II');
  assert.equal(en.residencesData.b.viewCta, 'VIEW CRESTON II →');
  assert.equal(en.residencesData.c.eyebrow, 'ARCHITECTURAL REFERENCE · III');
  assert.equal(en.residencesData.c.viewCta, 'VIEW CRESTON III →');
  assert.equal(en.residencesData.d.eyebrow, 'ARCHITECTURAL REFERENCE · IV');
  assert.equal(en.residencesData.d.viewCta, 'VIEW CRESTON IV →');

  assert.equal(th.residencesData.a.eyebrow, 'แบบอ้างอิงทางสถาปัตยกรรม · I');
  assert.equal(th.residencesData.a.viewCta, 'ชม Creston I →');
  assert.equal(en.residence.completedCaption, 'COMPLETED ARCHITECTURAL REFERENCE · THE CRESTON HILL');
  assert.equal(th.residence.completedCaption, 'แบบอ้างอิงทางสถาปัตยกรรมที่สร้างจริง · เดอะ เครสตัน ฮิลล์');

  // Creston IV interior viewing statement (G2, G6 CLOSED — rendered ONLY on Creston IV)
  assert.equal(en.residence.crestonIvInteriorViewing, 'Interior viewing by appointment');
  assert.equal(th.residence.crestonIvInteriorViewing, 'เปิดให้ชมภายในโดยการนัดหมาย');
  const detailSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/CollectionDetail.jsx'), 'utf8');
  assert.match(detailSrc, /residence\.key === "d"[\s\S]*crestonIvInteriorViewing/);

  // Creston IV sale status rule: zero sale/availability claims on Creston IV page (EN + TH)
  const crestonIvRendered = collectLeafStrings([
    en.residencesData.d,
    th.residencesData.d,
    en.residence,
    th.residence,
  ]).join('\n');
  const bannedCrestonIvSale = /\b(for sale|not for sale|available|display residence)\b|ขาย|พร้อมขาย|ไม่ขาย/i;
  assert.equal(
    bannedCrestonIvSale.test(crestonIvRendered),
    false,
    'Creston IV page must make zero statement that Creston IV is for sale or not for sale',
  );

  // Slug resolver supports both Roman slugs and legacy letter keys
  assert.equal(resolveResidence('creston-i')?.key, 'a');
  assert.equal(resolveResidence('creston-ii')?.key, 'b');
  assert.equal(resolveResidence('creston-iii')?.key, 'c');
  assert.equal(resolveResidence('creston-iv')?.key, 'd');
  assert.equal(resolveResidence('a')?.slug, 'creston-i');
  assert.equal(resolveResidence('unknown'), undefined);

  // PRIVATE ENQUIRY (B1–B4: heading, 3 Interest options, email label, two separate PDPA checkboxes, single primary CTA)
  assert.equal(en.contact.hero.eyebrow, 'ENQUIRY');
  assert.equal(en.contact.hero.lines.join(' '), 'A Private Enquiry');
  assert.equal(en.contact.hero.lead, 'The Creston Hill · Khao Yai');
  assert.equal(th.contact.hero.eyebrow, 'สอบถามข้อมูล');
  assert.equal(th.contact.hero.lines.join(''), 'สอบถามข้อมูลเป็นการเฉพาะ');
  assert.equal(th.contact.hero.lead, 'เดอะ เครสตัน ฮิลล์ · เขาใหญ่');
  assert.equal(en.contact.details.write, 'Email');
  assert.equal(th.contact.details.write, 'อีเมล');
  assert.deepEqual(Object.values(en.contact.form.interests), ['Estate land', 'Guided viewing', 'Both']);
  assert.deepEqual(Object.values(th.contact.form.interests), ['ที่ดิน', 'นัดหมายเข้าชมพร้อมเจ้าหน้าที่', 'ทั้งสองอย่าง']);
  assert.equal(en.contact.form.marketingConsent, 'I would like to receive occasional news from The Creston Hill.');
  assert.equal(th.contact.form.marketingConsent, 'ฉันต้องการรับข่าวสารจากเดอะ เครสตัน ฮิลล์เป็นครั้งคราว');
  assert.equal(en.contact.form.submit, 'ENQUIRE →');
  assert.equal(th.contact.form.submit, 'สอบถามข้อมูล →');
});

test('Locked v5 FINAL Grep Acceptance & Structural Guards', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');

  const enText = collectLeafStrings(en).join('\n');
  const thText = collectLeafStrings(th).join('\n');
  const allText = `${enText}\n${thText}`;

  // Zero partner/competitor brands
  const forbiddenBrands = /\b(banyan|veya|aman|four seasons|six senses|brand atlas|embark estate|scope collection|hospitality partner|world-class hospitality)\b|บันยันทรี|เวยา/i;
  assert.equal(forbiddenBrands.test(allText), false, 'Copy must never reference partner or competitor brands');

  // Zero banned v4/v5 terms, placeholders, brand variants, appointment-only promises, walk-through promises, opening hours, and pricing
  const bannedPublic = [
    /\bmodel home(s)?\b/i,
    /\bvilla(s)?\b/i,
    /\bresidences\b/i,
    /\bconcept(s)?\b/i,
    /\bstud(y|ies)\b/i,
    /กรณีศึกษา/,
    /\brender(ing|ings|ed|s)?\b/i,
    /\bunit(s)?\b/i,
    /\[CONFIRM\]/i,
    /\bTBD\b/,
    /\/ 05/,
    /\bEXCLUSION\b/i,
    /\bINQUIRE\b/i,
    /Enquire Privately/i,
    /Request a Private Viewing/i,
    /Private Appointment/i,
    /Arrange Your Private Visit/i,
    /Arrange a Private Visit/i,
    /Request a Private Appointment/i,
    /สอบถามเป็นการส่วนตัว/,
    /นัดหมายส่วนตัว/,
    /นัดหมายเยี่ยมชมโครงการ/,
    /ดิ เครสตัน/,
    /จำเป็น/,
    /12 \//,
    /Creston Hills/i,
    /by appointment only/i,
    /Strictly by Appointment/i,
    /เฉพาะผู้ที่นัดหมาย/,
    /นัดหมายล่วงหน้าเท่านั้น/,
    /เข้าชมภายใน/,
    /walk[- ]?through/i,
    /step inside/i,
    /tour the interiors/i,
    /08:30|17:30/,
    /\b(Monday|Saturday|Sunday)\b/,
    /วันจันทร์|วันเสาร์|วันอาทิตย์/,
    /฿|บาท|\bTHB\b|\bBaht\b|Bath\/|ล้าน|\/ตร\.?ว|per sq\.? ?wah|SQ\.W\.|\b\d+\s?M\b/i,
    // D1–D4 legal, wording & spelling guards
    /\bgated\b/i,
    /\bvalley gates\b/i,
    /BEYOND THE GATES/i,
    /หุบเขาปิด|พื้นที่ปิด|นอกประตูหุบเขา|ประตูหุบเขา/,
    /long-term value|long-term estate value/i,
    /คุณค่าระยะยาว/,
    /offers land plots only|sells private land plots/i,
    /จำหน่ายเฉพาะที่ดิน|จำหน่ายแปลงที่ดิน/,
    /โครงการจัดสรร|ทำเลศักยภาพ/,
    /โครงการ/,
    /\bmaster plan\b/i,
    /\b(realize|prioritize|visualize)(s|d)?\b/i,
    /\bavailability\b/i,
    /ความพร้อม/,
    /PRIVATE DIRECTIONS/i,
    /0[1-3] \/ 03/,
  ];
  for (const rx of bannedPublic) {
    assert.equal(rx.test(allText), false, `Public copy must not match banned pattern ${rx}`);
  }

  // Zero "show house" / "บ้านตัวอย่าง" outside the verbatim locked v5 Closing Band 06/06
  const nonClosingEn = collectLeafStrings({ ...en, footer: { ...en.footer, appointment: undefined }, home: { ...en.home, enquiry: undefined } }).join('\n');
  const nonClosingTh = collectLeafStrings({ ...th, footer: { ...th.footer, appointment: undefined }, home: { ...th.home, enquiry: undefined } }).join('\n');
  assert.equal(/\bshow house(s)?\b/i.test(nonClosingEn), false, 'Non-closing EN copy must use Architectural References');
  assert.equal(/บ้านตัวอย่าง/.test(nonClosingTh), false, 'Non-closing TH copy must use แบบอ้างอิงทางสถาปัตยกรรม');

  // Zero Thai pronoun ท่าน (exact v5 regex) & zero mixed English "LAND Collection" in Thai copy
  assert.equal(/(?<!เ)ท่าน(?!้ำ)/.test(thText), false, 'TH copy must use คุณ exclusively (zero ท่าน)');
  assert.equal(/LAND Collection/i.test(thText), false, 'TH copy must use คอลเลกชันที่ดิน instead of mixed English LAND Collection');

  // Every Creston I–IV page/section copy includes "completed" (EN) / "สร้างจริง" (TH)
  for (const key of ['a', 'b', 'c', 'd'] as const) {
    assert.match(en.residencesData[key].desc, /completed/i);
    assert.match(th.residencesData[key].desc, /สร้างจริง/);
  }

  // Legal entity appears only in footer PDPA controller line
  assert.match(en.footer.pdpaController, /Phu Pob Fa Co\., Ltd\./);
  assert.match(th.footer.pdpaController, /บริษัท ภูพบฟ้า จำกัด/);

  // Exactly one <header> in the layout & no nav inside MonographCarousel
  const headerSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/Header.jsx'), 'utf8');
  assert.equal(/search/i.test(headerSrc), false, 'Header must have zero search UI');
  assert.match(headerSrc, /PrimaryLogo/);

  const monographSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/MonographCarousel.jsx'), 'utf8');
  assert.equal(/<header\b/i.test(monographSrc), false, 'MonographCarousel must not render a <header>');
  assert.equal(/<nav\b/i.test(monographSrc), false, 'MonographCarousel must not render a <nav>');
  assert.match(monographSrc, /88svh/);
  assert.match(monographSrc, /640px/);
  assert.match(monographSrc, /no-common-ligatures/);
  assert.match(monographSrc, /"swsh" 0, "dlig" 0/);
  assert.match(monographSrc, /aria-live="polite"/);

  // Strict sequential Homepage order
  const homeSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/Home.jsx'), 'utf8');
  const homeTokens = [
    '<HomeHero />',
    'data-testid="home-quote-section"',
    'data-testid="home-photograph"',
    'data-testid="home-intro"',
    'data-testid="home-intro-pillars"',
    'data-testid="home-legacy"',
    'data-testid="home-materiality"',
    'data-testid="home-architectural-references"',
  ];
  const indices = homeTokens.map((tok) => homeSrc.indexOf(tok));
  for (let i = 0; i < indices.length; i += 1) {
    assert.ok(indices[i] > -1, `Home missing ${homeTokens[i]}`);
    if (i > 0) {
      assert.ok(indices[i] > indices[i - 1], `Home order mismatch before ${homeTokens[i]}`);
    }
  }

  // Footer email link has no envelope SVG icon & uses enquiries@crestonhill.com
  const footerSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/Footer.jsx'), 'utf8');
  assert.equal(/<Mail\b/.test(footerSrc), false, 'Footer email link must not render the Mail SVG icon');

  const estateSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/data/estate.ts'), 'utf8');
  assert.match(estateSrc, /email:\s*['"]enquiries@crestonhill\.com['"]/);
  assert.equal(/estate-aerial\.webp/.test(estateSrc), false);

  const cssSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/index.css'), 'utf8');
  assert.match(cssSrc, /IBM Plex Sans Thai/);
  assert.match(cssSrc, /--header-h:\s*85px/);
  assert.match(cssSrc, /--space-group:\s*64px/);
  assert.match(cssSrc, /scroll-margin-top:\s*calc\(var\(--header-h\)\s*\+\s*24px\)/);
});
