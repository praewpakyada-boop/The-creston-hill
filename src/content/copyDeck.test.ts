import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import en from './en.js';import th from './th.js';import {PRIMARY_NAV,MOBILE_NAV} from '../data/nav.js';import {resolveResidence} from '../data/estate.js';
const read=(p:string)=>fs.readFileSync(p,'utf8');
test('canonical six-item desktop navigation; Journal and enquiry stay mobile-only',()=>{
 assert.deepEqual(PRIMARY_NAV.map(i=>i.key),['home','legacy','masterplan','collections','lifestyles','location']);
 assert.ok(MOBILE_NAV.some(i=>i.key==='journal'));assert.ok(MOBILE_NAV.some(i=>i.key==='enquiry'));
 assert.match(read('src/components/MenuOverlay.jsx'),/item.key !== "journal" \|\| isJournalLive\(\)/);
 assert.equal(en.nav.enquire,'ENQUIRE →');assert.equal(th.nav.enquire,'สอบถามข้อมูล →');
});
test('official branding, independent languages and unconfirmed hours remain safe',()=>{
 assert.equal(en.footer.tagline,'Where Nature Shapes a Finer Life.');assert.equal(en.common.hours.confirmed,false);assert.equal(th.common.hours.confirmed,false);
 assert.ok(!en.common.hours.value);assert.ok(!th.common.hours.value);assert.equal(en.common.phone.value,'+66 80 777 3636');
 const thai=JSON.stringify(th);assert.match(thai,/เดอะ เครสตัน ฮิลล์/);assert.equal(/(?<!เ)ท่าน(?!้ำ)/.test(thai),false);
 assert.equal(en.home.hero.title,'At Home in Khao Yai.','preserve chosen snapshot master headline; proposals are not published');
});
test('locked homepage chapter order is restored without removing detail routes',()=>{
 const s=read('src/pages/Home.jsx');const tokens=['<HomeHero />','data-testid="home-intro"','data-testid="home-photograph"','<MonographCarousel />','data-testid="home-architectural-references"','data-testid="home-legacy"','data-testid="home-location"'];let prev=-1;for(const tok of tokens){const i=s.indexOf(tok);assert.ok(i>prev,`Missing or out-of-order ${tok}`);prev=i;}
 const app=read('src/App.jsx');for(const route of ['collections/:key','journal/:slug','location','enquiry','privacy','terms'])assert.ok(app.includes(`path="${route}"`));assert.ok(!app.includes('<Preloader />'));
});
test('Creston IV viewing is isolated; enquiry and privacy controls remain canonical',()=>{
 const s=read('src/pages/CollectionDetail.jsx');assert.match(s,/residence\.key === "d"[\s\S]*crestonIvInteriorViewing/);
 assert.equal(en.residence.crestonIvInteriorViewing,'Interior viewing by appointment');assert.equal(th.residence.crestonIvInteriorViewing,'เปิดให้ชมภายในโดยการนัดหมาย');
 for(const k of ['creston-i','creston-ii','creston-iii','creston-iv'])assert.ok(resolveResidence(k));assert.equal(resolveResidence('unknown'),undefined);
 assert.deepEqual(Object.values(en.contact.form.interests),['Land','Arrange a viewing','Both']);assert.deepEqual(Object.values(th.contact.form.interests),['ที่ดิน','นัดหมายเข้าชม','ทั้งสองอย่าง']);
 assert.equal(en.contact.form.submit,'ENQUIRE →');assert.equal(th.contact.form.submit,'สอบถามข้อมูล →');
 const form=read('src/components/EnquiryForm.jsx');assert.match(form,/marketingConsent/);assert.match(form,/privacyAccepted/);
});
test('typography amendment preserves Thai face, one-line language switch and production HOLD',()=>{
 const css=read('src/styles/typography.css');assert.match(css,/IBM Plex Sans Thai/);assert.match(css,/letter-spacing: 0 !important/);assert.match(css,/white-space: nowrap/);assert.match(read('src/styles/tokens.css'),/--type-hero: clamp/);assert.match(read('api/editor.ts'),/const PRODUCTION_HOLD = true/);
});

test('Closing Band preserves verbatim locked wording and primary CTA',()=>{
 const footer=read('src/components/Footer.jsx');
 for(const wording of ['06 / 06 · PRIVATE VIEWING','A Private Viewing','Each viewing is arranged individually. Our team will accompany you across the land and the show houses.','Visits welcome. Guided viewings by confirmed appointment.','นัดหมายเข้าชมเป็นการส่วนตัว','การเข้าชมแต่ละครั้งจัดเป็นการเฉพาะ ทีมงานจะพาคุณชมแปลงที่ดินและบ้านตัวอย่างด้วยตนเอง','ยินดีต้อนรับการเยี่ยมชม การพาชมโดยทีมงานกรุณานัดหมายล่วงหน้า'])assert.ok(footer.includes(wording),wording);
 assert.match(footer,/cta: isThai \? "สอบถามข้อมูล →" : "ENQUIRE →"/);
});
test('unverified photos cannot masquerade as a 360 capture and locked fields are read-only',()=>{
 assert.ok(!read('src/pages/Experiences.jsx').includes('<PanoramaViewer'));
 assert.match(read('src/pages/SiteEditor.jsx'),/readOnly=\{LOCKED_TEXT_KEYS.has\(row.path\)\}/);
});
