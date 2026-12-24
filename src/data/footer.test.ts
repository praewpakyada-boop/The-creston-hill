import test from 'node:test';
import assert from 'node:assert/strict';
import { FOOTER_NAV } from './nav.js';
import { CONTACT } from './estate.js';
import en from '../content/en.js';

test('footer navigation has exact six labels in exact order mapped to existing routes', () => {
  assert.deepEqual(
    FOOTER_NAV.map((item) => item.label),
    ['HOME', 'PHILOSOPHY', 'MASTERPLAN', 'COLLECTIONS', 'LIFESTYLE & GALLERY', 'LOCATION'],
  );

  assert.deepEqual(
    FOOTER_NAV.map((item) => item.path),
    ['/', '/legacy', '/masterplan', '/collections', '/lifestyles', '/location'],
  );

  assert.deepEqual(
    FOOTER_NAV.map((item) => en.footer.nav[item.key as keyof typeof en.footer.nav]),
    ['HOME', 'PHILOSOPHY', 'MASTERPLAN', 'COLLECTIONS', 'LIFESTYLE & GALLERY', 'LOCATION'],
  );
});

test('footer tagline matches exact editorial copy', () => {
  assert.equal(en.footer.tagline, 'Serenity Is the Ultimate Sophistication.');
});

test('contact data contains exact verified telephone, email, Google Maps, and Facebook destinations', () => {
  assert.equal(CONTACT.phone, '+66 80 777 3636');
  assert.equal(CONTACT.tel, '+66807773636');
  assert.equal(CONTACT.email, 'enquiries@crestonhill.com');
  assert.equal(CONTACT.googleMaps, 'https://maps.app.goo.gl/6s6pTio4bB73Z5o1A?g_st=ic');
  assert.equal(CONTACT.facebook, 'https://www.facebook.com/share/1DudmdDLYH/?mibextid=wwXIfr');
});

test('footer tooltip copy exists for Google Maps and Facebook', () => {
  assert.ok(en.footer.mapsTooltip.length > 0);
  assert.ok(en.footer.facebookTooltip.length > 0);
});

