import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SITE_GATE_COOKIE_NAME,
  buildSiteGateCookieHeader,
  createSiteGateToken,
  getConfiguredSitePassword,
  isSiteGateEnabled,
  parseCookieHeader,
  verifySiteGateCookie,
  verifySitePassword,
} from './siteGate';

test('isSiteGateEnabled enables only when SITE_ACCESS_PASSWORD is set and not explicitly disabled', () => {
  assert.equal(isSiteGateEnabled({}), false);
  assert.equal(isSiteGateEnabled({ SITE_ACCESS_PASSWORD: '   ' }), false);
  assert.equal(isSiteGateEnabled({ SITE_ACCESS_PASSWORD: 'secret-pass' }), true);
  assert.equal(
    isSiteGateEnabled({ SITE_ACCESS_PASSWORD: 'secret-pass', SITE_ACCESS_ENABLED: 'false' }),
    false,
  );
  assert.equal(
    isSiteGateEnabled({ SITE_ACCESS_PASSWORD: 'secret-pass', SITE_ACCESS_ENABLED: 'true' }),
    true,
  );
});

test('verifySitePassword matches exact password in constant time and rejects mismatches', () => {
  assert.equal(verifySitePassword('Creston-Preview-2026', 'Creston-Preview-2026'), true);
  assert.equal(verifySitePassword('creston-preview-2026', 'Creston-Preview-2026'), false);
  assert.equal(verifySitePassword('', 'Creston-Preview-2026'), false);
  assert.equal(verifySitePassword('anything', ''), false);
});

test('signed site gate cookies verify validly and reject tampering or password rotation', () => {
  const token = createSiteGateToken('InitialPass#1', 'test-secret');
  const header = `${SITE_GATE_COOKIE_NAME}=${token}; other=1`;

  assert.equal(verifySiteGateCookie(header, 'InitialPass#1', 'test-secret'), true);
  assert.equal(verifySiteGateCookie(header, 'RotatedPass#2', 'test-secret'), false);
  assert.equal(verifySiteGateCookie(`${SITE_GATE_COOKIE_NAME}=tampered`, 'InitialPass#1', 'test-secret'), false);
  assert.equal(verifySiteGateCookie(undefined, 'InitialPass#1', 'test-secret'), false);
});

test('parseCookieHeader and buildSiteGateCookieHeader format secure HttpOnly cookies cleanly', () => {
  const setCookie = buildSiteGateCookieHeader('abc123', { secure: true, maxAge: 3600 });
  assert.match(setCookie, /tch_site_gate=abc123/);
  assert.match(setCookie, /HttpOnly/);
  assert.match(setCookie, /SameSite=Lax/);
  assert.match(setCookie, /Secure/);
  assert.match(setCookie, /Max-Age=3600/);

  const parsed = parseCookieHeader('foo=bar; tch_site_gate=abc123');
  assert.equal(parsed[SITE_GATE_COOKIE_NAME], 'abc123');
});

test('legacy SITE_PASSWORD is honoured only when SITE_ACCESS_PASSWORD is unset', () => {
  assert.equal(getConfiguredSitePassword({ SITE_PASSWORD: 'legacy' }), 'legacy');
  assert.equal(isSiteGateEnabled({ SITE_PASSWORD: 'legacy' }), true);
  assert.equal(getConfiguredSitePassword({ SITE_ACCESS_PASSWORD: 'canonical', SITE_PASSWORD: 'legacy' }), 'canonical');
  assert.equal(getConfiguredSitePassword({ SITE_ACCESS_PASSWORD: '  ', SITE_PASSWORD: 'legacy' }), 'legacy');
  assert.equal(isSiteGateEnabled({ SITE_PASSWORD: 'legacy', SITE_ACCESS_ENABLED: 'false' }), false);
});

test('explicitly enabled gate without a password stays locked (fail-closed)', () => {
  const env = { SITE_ACCESS_ENABLED: 'true' };
  assert.equal(isSiteGateEnabled(env), true);
  assert.equal(getConfiguredSitePassword(env), '');
  assert.equal(verifySitePassword('', ''), false);
  assert.equal(verifySitePassword('anything', ''), false);
  const forged = createSiteGateToken('', 'secret');
  assert.equal(verifySiteGateCookie(`${SITE_GATE_COOKIE_NAME}=${forged}`, '', 'secret'), false);
});
