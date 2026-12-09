import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { edition } from '../src/content/edition';
import { containsExcludedArchitecture, RETAINED_ARCHITECTURAL_IDS } from '../src/data/architecturalAssetPolicy.js';

test('six independently composed chapters preserve the land-only business model', () => {
  for (const lang of ['en','th'] as const) {
    assert.equal(edition[lang].chapters.length, 6);
    assert.equal(edition[lang].hero.title, 'Rooted in Nature. Defined by Design.');
    for (const chapter of edition[lang].chapters) {
      assert.ok(chapter.title.length > 5 && chapter.body.length > 50);
      assert.doesNotMatch(chapter.body, /ultimate luxury|world-class|unparalleled|prestigious address/i);
    }
  }
  assert.match(edition.en.chapters[4].body, /not a catalogue of houses offered for sale/);
  assert.match(edition.th.chapters[4].body, /ไม่ใช่แบบบ้าน/);
  assert.notEqual(edition.en.chapters[0].body, edition.th.chapters[0].body);
});
test('excluded architectural assets cannot enter drafts, including encoded URLs and nested galleries', () => {
  assert.equal(RETAINED_ARCHITECTURAL_IDS.length, 9);
  for (const value of ['ARCH-004', '/assets/arch_008.jpg', { src: '/ARCH%2D004.webp' }, { gallery: [{ assetId:'ARCH-008' }] }]) assert.equal(containsExcludedArchitecture(value), true);
  for (const id of RETAINED_ARCHITECTURAL_IDS) assert.equal(containsExcludedArchitecture(id), false);
});
test('new chapter media use existing estate files and remain registered for owner replacement', () => {
  const source = readFileSync('src/data/mediaSlots.js', 'utf8');
  const entries = source.slice(source.indexOf('...[\n'), source.indexOf('// ── HOMEPAGE'));
  const files = [...entries.matchAll(/"(\/assets\/[^"]+)"/g)].map(match => match[1]);
  assert.equal(files.length, 8);
  files.forEach(file => assert.ok(existsSync(`public${file}`), file));
  assert.match(source, /home\.edition\.\$\{key\}/);
});
test('production hold stays enforced in release metadata and server publication', () => {
  assert.equal(JSON.parse(readFileSync('release-v4.4.2.json', 'utf8')).PRODUCTION_HOLD, true);
  assert.match(readFileSync('api/editor.ts','utf8'), /const PRODUCTION_HOLD = true/);
  assert.match(readFileSync('api/editor.ts','utf8'), /res\.status\(423\)/);
  const app = readFileSync('src/App.jsx','utf8');
  assert.doesNotMatch(app, /<(?:Preloader|RouteTransitionLoader)\s/);
});
