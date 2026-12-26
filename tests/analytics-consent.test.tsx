import assert from 'node:assert/strict';
import test, { afterEach } from 'node:test';
import { Window } from 'happy-dom';
import { act, StrictMode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import ConsentAnalytics from '../src/components/ConsentAnalytics.jsx';
import { CookieConsentProvider, useCookieConsent } from '../src/context/CookieConsentContext.jsx';
import {
  COOKIE_CONSENT_STORAGE_KEY,
  acceptAllConsent,
  rejectNonEssentialConsent,
  saveCustomConsent,
  serializeConsent,
  type CookiePreferences,
} from '../src/utils/cookieConsent.ts';

let root: Root;
let browser: Window;
let consent: {
  acceptAll(): unknown;
  rejectNonEssential(): unknown;
  savePreferences(preferences: Partial<CookiePreferences>): unknown;
};
let beforeSend: ((event: unknown) => unknown) | undefined;
const pageview = { type: 'pageview', url: 'https://consent.test/estate' };
const customEvent = { type: 'event', url: 'https://consent.test/', name: 'enquire' };

function Harness() {
  consent = useCookieConsent();
  return <ConsentAnalytics />;
}

async function mount(stored?: string, storageBlocked = false) {
  browser = new Window({ url: 'https://consent.test', settings: { disableJavaScriptFileLoading: true, handleDisabledFileLoadingAsSuccess: true } });
  Object.assign(globalThis, {
    window: browser, document: browser.document,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  beforeSend = undefined;
  // Exercise the real SDK injection, intercepting its public command API instead
  // of loading a remote script or sending telemetry in the test process.
  (browser as any).va = (command: string, callback: typeof beforeSend) => {
    if (command === 'beforeSend') beforeSend = callback;
  };
  if (stored) browser.localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, stored);
  if (storageBlocked) {
    Object.defineProperty(browser, 'localStorage', { get() { throw new Error('Storage blocked'); } });
  }
  const container = browser.document.createElement('div');
  browser.document.body.append(container);
  root = createRoot(container as unknown as HTMLElement);
  await act(async () => {
    root.render(<StrictMode><CookieConsentProvider><Harness /></CookieConsentProvider></StrictMode>);
  });
}

function scripts() {
  return browser.document.head.querySelectorAll('script[data-sdkn="@vercel/analytics/react"]');
}

afterEach(async () => {
  if (root) await act(async () => root.unmount());
  await browser?.happyDOM.close();
});

test('no analytics script loads before consent or for rejected/invalid stored consent', async () => {
  await mount();
  assert.equal(scripts().length, 0);
  await act(async () => consent.rejectNonEssential());
  assert.equal(scripts().length, 0);
  assert.equal(beforeSend, undefined);
});

for (const [name, stored] of [
  ['rejected', serializeConsent(rejectNonEssentialConsent())],
  ['custom analytics off', serializeConsent(saveCustomConsent({ preferences: true }))],
  ['malformed', '{bad json'],
  ['outdated', JSON.stringify({ ...acceptAllConsent(), version: 0 })],
  ['contradictory rejection', JSON.stringify({ ...rejectNonEssentialConsent(), analytics: true })],
  ['non-boolean opt-in', JSON.stringify({ ...acceptAllConsent(), analytics: 'false' })],
] as const) {
  test(`reload with ${name} consent does not load analytics`, async () => {
    await mount(stored);
    assert.equal(scripts().length, 0);
  });
}

test('opt-in loads once, withdrawal immediately blocks retained callbacks, re-opt-in works', async () => {
  await mount();
  await act(async () => consent.acceptAll());
  assert.equal(scripts().length, 1);
  assert.ok(beforeSend);
  const retainedFilter = beforeSend;
  assert.equal(retainedFilter(pageview), pageview);
  assert.equal(retainedFilter(customEvent), customEvent);
  await act(async () => {
    consent.rejectNonEssential();
    // Revocation must be synchronous, before React has rendered the new state.
    assert.equal(retainedFilter(pageview), null);
    assert.equal(retainedFilter(customEvent), null);
  });
  assert.equal(retainedFilter(pageview), null);
  assert.equal(JSON.parse(browser.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY)!).analytics, false);
  await act(async () => consent.savePreferences({ analytics: true }));
  assert.equal(scripts().length, 1);
  assert.equal(beforeSend!(pageview), pageview);
  await act(async () => consent.savePreferences({ analytics: false, preferences: true }));
  assert.equal(beforeSend!(pageview), null);
});

test('saved affirmative consent loads analytics and provider unmount blocks remaining script', async () => {
  await mount(serializeConsent(acceptAllConsent()));
  assert.equal(scripts().length, 1);
  const retainedFilter = beforeSend!;
  assert.equal(retainedFilter(pageview), pageview);
  await act(async () => root.unmount());
  assert.equal(retainedFilter(pageview), null);
});

test('blocked storage defaults off but in-memory opt-in and withdrawal still work', async () => {
  await mount(undefined, true);
  assert.equal(scripts().length, 0);
  await act(async () => consent.acceptAll());
  assert.equal(scripts().length, 1);
  assert.equal(beforeSend!(pageview), pageview);
  await act(async () => consent.rejectNonEssential());
  assert.equal(beforeSend!(pageview), null);
});
