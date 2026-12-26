import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COOKIE_CONSENT_VERSION,
  acceptAllConsent,
  createDefaultPreferences,
  parseStoredConsent,
  rejectNonEssentialConsent,
  saveCustomConsent,
  serializeConsent,
  shouldShowConsentBanner,
} from './cookieConsent';

test('createDefaultPreferences enables only essential cookies', () => {
  assert.deepEqual(createDefaultPreferences(), {
    essential: true,
    analytics: false,
    preferences: false,
    media: false,
  });
});

test('acceptAllConsent enables all categories with accepted decision', () => {
  const fixedDate = new Date('2026-11-19T12:00:00.000Z');
  const consent = acceptAllConsent(fixedDate);
  assert.deepEqual(consent, {
    version: COOKIE_CONSENT_VERSION,
    essential: true,
    analytics: true,
    preferences: true,
    media: true,
    decision: 'accepted',
    updatedAt: '2026-11-19T12:00:00.000Z',
  });
});

test('rejectNonEssentialConsent keeps essential true and disables optional categories', () => {
  const fixedDate = new Date('2026-11-19T12:00:00.000Z');
  const consent = rejectNonEssentialConsent(fixedDate);
  assert.equal(consent.essential, true);
  assert.equal(consent.analytics, false);
  assert.equal(consent.preferences, false);
  assert.equal(consent.media, false);
  assert.equal(consent.decision, 'rejected');
});

test('saveCustomConsent normalizes mixed, all-on, and all-off preference selections', () => {
  const fixedDate = new Date('2026-11-19T12:00:00.000Z');

  const mixed = saveCustomConsent({ analytics: true, preferences: false, media: true }, fixedDate);
  assert.equal(mixed.essential, true);
  assert.equal(mixed.analytics, true);
  assert.equal(mixed.preferences, false);
  assert.equal(mixed.media, true);
  assert.equal(mixed.decision, 'custom');

  const allOn = saveCustomConsent({ analytics: true, preferences: true, media: true }, fixedDate);
  assert.equal(allOn.decision, 'accepted');

  const allOff = saveCustomConsent({ analytics: false, preferences: false, media: false }, fixedDate);
  assert.equal(allOff.decision, 'rejected');
});

test('parseStoredConsent validates schema, version, and rejects corrupt data', () => {
  assert.equal(parseStoredConsent(null), null);
  assert.equal(parseStoredConsent(''), null);
  assert.equal(parseStoredConsent('{bad json'), null);
  assert.equal(parseStoredConsent(JSON.stringify({ version: 99, decision: 'accepted' })), null);
  assert.equal(parseStoredConsent(JSON.stringify({ version: COOKIE_CONSENT_VERSION, decision: 'invalid' })), null);

  const saved = saveCustomConsent({ analytics: false, preferences: true, media: false }, new Date('2026-11-19T12:00:00.000Z'));
  const roundTrip = parseStoredConsent(serializeConsent(saved));
  assert.deepEqual(roundTrip, saved);
});

test('parseStoredConsent always enforces essential=true even if tampered in storage', () => {
  const tampered = JSON.stringify({
    version: COOKIE_CONSENT_VERSION,
    essential: false,
    analytics: true,
    preferences: false,
    media: false,
    decision: 'custom',
    updatedAt: '2026-11-19T12:00:00.000Z',
  });
  const parsed = parseStoredConsent(tampered);
  assert.ok(parsed);
  assert.equal(parsed.essential, true);
  assert.equal(parsed.analytics, true);
});

test('shouldShowConsentBanner returns true only when no valid consent is stored', () => {
  assert.equal(shouldShowConsentBanner(null), true);
  assert.equal(shouldShowConsentBanner(rejectNonEssentialConsent()), false);
});

test('stored analytics opt-in requires literal true and never overrides a rejection', () => {
  for (const analytics of [undefined, null, false, 'true', 'false', 1, {}]) {
    assert.equal(parseStoredConsent(JSON.stringify({ ...acceptAllConsent(), analytics }))?.analytics, false);
  }
  assert.equal(parseStoredConsent(JSON.stringify({ ...rejectNonEssentialConsent(), analytics: true }))?.analytics, false);
  assert.equal(parseStoredConsent(serializeConsent(saveCustomConsent({ analytics: true })))?.analytics, true);
});
