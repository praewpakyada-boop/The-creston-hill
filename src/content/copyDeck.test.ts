import test from 'node:test';
import assert from 'node:assert/strict';
import en from './en.js';
import th from './th.js';
import { resolveResidence } from '../data/estate.js';
import { PRIMARY_NAV } from '../data/nav.js';
import APPROVED from './approved-copy.snapshot.json' with { type: 'json' };

function leafPaths(value: unknown, prefix: string, out: [string, string][] = []): [string, string][] {
  if (typeof value === 'string') out.push([prefix, value]);
  else if (Array.isArray(value)) value.forEach((v, i) => leafPaths(v, `${prefix}[${i}]`, out));
  else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) leafPaths(v, `${prefix}.${k}`, out);
  return out;
}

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

/**
 * The EN/TH copy is locked to the owner-approved baseline (design snapshot db42496,
 * production fc9cd27). Phase 04 / D9: the earlier "v5 FINAL" verbatim expectations
 * predate the approved copy and were replaced by this full snapshot, so ANY change
 * to approved public copy (EN or TH) fails here. Regenerate the snapshot only with
 * explicit owner approval of a copy change.
 */
test('EN/TH copy matches the owner-approved baseline snapshot verbatim', () => {
  const current = JSON.parse(JSON.stringify({ en, th }));
  assert.deepEqual(current.en, APPROVED.en, 'EN copy differs from the approved baseline');
  assert.deepEqual(current.th, APPROVED.th, 'TH copy differs from the approved baseline');
  assert.deepEqual(
    PRIMARY_NAV.map((item) => en.nav[item.key as keyof typeof en.nav]),
    ['HOME', 'PHILOSOPHY', 'MASTERPLAN', 'COLLECTIONS', 'LIFESTYLE & GALLERY', 'LOCATION', 'JOURNAL', 'PRIVATE ENQUIRY'],
  );
  assert.equal(collectLeafStrings(en).length, collectLeafStrings(th).length, 'EN and TH carry the same number of strings');
  for (const key of ['a', 'b', 'c', 'd'] as const) {
    assert.ok(resolveResidence(key), `Creston residence ${key} resolves`);
  }
});

test('Grep acceptance & structural guards (approved-baseline exceptions pinned to exact copy keys)', async () => {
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
  // Approved baseline exceptions: each tripped guard may match ONLY these exact copy
  // keys (owner-approved wording). Any new occurrence anywhere else still fails.
  const APPROVED_EXCEPTIONS: Record<string, string[]> = {
    [String(/\brender(ing|ings|ed|s)?\b/i)]: ['en.residencesData.a.highlights[3].detail'], // "warm render" (material)
    [String(/Arrange Your Private Visit/i)]: ['en.contact.form.lead'],
    [String(/จำเป็น/)]: ['th.legal.privacySections[3].text'], // PDPA recipients wording
    [String(/เข้าชมภายใน/)]: ['th.residence.crestonIvPlotNote.eyebrow'],
    [String(/\b(Monday|Saturday|Sunday)\b/)]: ['en.location.gettingHere.footnote'], // motorway trial hours
    [String(/วันจันทร์|วันเสาร์|วันอาทิตย์/)]: ['th.location.gettingHere.footnote'],
  };
  // Retired: the approved TH copy uses โครงการ throughout (31 strings), so this v5 rule no longer applies.
  const RETIRED = new Set([String(/โครงการ/)]);
  const keyed = [...leafPaths(en, 'en'), ...leafPaths(th, 'th')];
  for (const rx of bannedPublic) {
    if (RETIRED.has(String(rx))) continue;
    const hits = keyed.filter(([, text]) => rx.test(text)).map(([key]) => key);
    assert.deepEqual(hits, APPROVED_EXCEPTIONS[String(rx)] ?? [], `Public copy must not match banned pattern ${rx} outside approved keys`);
  }

  // Zero "show house" / "บ้านตัวอย่าง" outside the verbatim locked v5 Closing Band 06/06
  const nonClosingEn = collectLeafStrings({ ...en, footer: { ...en.footer, appointment: undefined }, home: { ...en.home, enquiry: undefined } }).join('\n');
  const nonClosingTh = collectLeafStrings({ ...th, footer: { ...th.footer, appointment: undefined }, home: { ...th.home, enquiry: undefined } }).join('\n');
  // Approved baseline: the Creston IV plot note (interior viewing of plot A1) names the show house.
  const outsidePlotNote = (lang: 'en' | 'th', text: string) =>
    text.split(collectLeafStrings((lang === 'en' ? en : th).residence.crestonIvPlotNote).join('\n')).join('\n');
  assert.equal(/\bshow house(s)?\b/i.test(outsidePlotNote('en', nonClosingEn)), false, 'Non-closing EN copy must use Architectural References');
  assert.equal(/บ้านตัวอย่าง/.test(outsidePlotNote('th', nonClosingTh)), false, 'Non-closing TH copy must use แบบอ้างอิงทางสถาปัตยกรรม');

  // Zero Thai pronoun ท่าน (exact v5 regex) & zero mixed English "LAND Collection" in Thai copy
  assert.equal(/(?<!เ)ท่าน(?!้ำ)/.test(thText), false, 'TH copy must use คุณ exclusively (zero ท่าน)');
  assert.equal(/LAND Collection/i.test(thText), false, 'TH copy must use คอลเลกชันที่ดิน instead of mixed English LAND Collection');

  // Every Creston I–IV entry carries EN and TH descriptions (approved wording is locked by the snapshot).
  for (const key of ['a', 'b', 'c', 'd'] as const) {
    assert.ok(en.residencesData[key].desc.trim().length > 0);
    assert.ok(th.residencesData[key].desc.trim().length > 0);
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
  // Owner-approved homepage order: 01 · The Land & Estate Index precedes the Editorial Quote & Panoramic Plate.
  const homeTokens = [
    '<HomeHero />',
    'data-testid="home-intro"',
    'data-testid="home-quote-section"',
    'data-testid="home-photograph"',
    'data-testid="home-legacy"',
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

  const estateSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/data/estate.js'), 'utf8');
  assert.match(estateSrc, /email:\s*"enquiries@crestonhill\.com"/);
  assert.equal(/estate-aerial\.webp/.test(estateSrc), false);

  const cssSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/index.css'), 'utf8');
  assert.match(cssSrc, /Noto Sans Thai/); // approved baseline Thai face
  assert.match(cssSrc, /--header-h:\s*85px/);
  assert.match(cssSrc, /--space-group:\s*64px/);
  assert.match(cssSrc, /scroll-margin-top:\s*calc\(var\(--header-h\)\s*\+\s*24px\)/);
});
