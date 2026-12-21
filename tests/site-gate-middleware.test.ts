import assert from 'node:assert/strict';
import test, { afterEach } from 'node:test';
import middleware from '../middleware.ts';
import { createSiteGateToken, SITE_GATE_COOKIE_NAME } from '../src/utils/siteGate.ts';

const keys = ['SITE_ACCESS_PASSWORD', 'SITE_PASSWORD', 'SITE_ACCESS_SECRET', 'SITE_ACCESS_ENABLED'];
const saved = Object.fromEntries(keys.map((k) => [k, process.env[k]]));
afterEach(() => { for (const k of keys) { if (saved[k] === undefined) delete process.env[k]; else process.env[k] = saved[k]; } });
function enable() {
  for (const k of keys) delete process.env[k];
  process.env.SITE_ACCESS_PASSWORD = 'synthetic-gate-password';
}
const origin = 'https://preview.example.invalid';

test('unauthenticated HTML, bundles, images and APIs are gated before static routing', async () => {
  enable();
  for (const path of ['/', '/th/masterplan', '/index.html', '/assets/index.js', '/src/assets/private.jpg', '/og-image.jpg', '/api/media/state']) {
    const res = await middleware(new Request(origin + path));
    assert.equal(res.status, 401, path);
    assert.match(res.headers.get('cache-control')!, /no-store/);
  }
  const page = await middleware(new Request(origin + '/th/masterplan', { headers: { accept: 'text/html' } }));
  assert.match(page.headers.get('content-type')!, /text\/html/);
  const html = await page.text();
  assert.match(html, /lang="th"/);
  assert.match(html, /action="\/__site-access"/);
  assert.doesNotMatch(html, /<script|src="\/assets/);
});

test('gate endpoints remain reachable and a valid cookie permits content', async () => {
  enable();
  for (const path of ['/api/site-gate/status', '/api/site-gate/unlock', '/api/site-gate/lock']) {
    assert.equal((await middleware(new Request(origin + path))).headers.get('x-middleware-next'), '1');
  }
  const cookie = `${SITE_GATE_COOKIE_NAME}=${createSiteGateToken(process.env.SITE_ACCESS_PASSWORD!)}`;
  const res = await middleware(new Request(origin + '/assets/index.js', { headers: { cookie } }));
  assert.equal(res.headers.get('x-middleware-next'), '1');
  assert.match(res.headers.get('cache-control')!, /no-store/);
});

test('HTML password form sets existing gate cookie and returns to same-origin content', async () => {
  enable();
  const submit = (password: string, returnTo: string, requestOrigin = origin) => middleware(new Request(origin + '/__site-access', {
    method: 'POST', headers: { origin: requestOrigin }, body: new URLSearchParams({ password, returnTo }),
  }));
  assert.equal((await submit('wrong', '/')).status, 401);
  assert.equal((await submit(process.env.SITE_ACCESS_PASSWORD!, '/', 'https://other.invalid')).status, 403);
  const res = await submit(process.env.SITE_ACCESS_PASSWORD!, '/th/masterplan?view=map');
  assert.equal(res.status, 303);
  assert.equal(res.headers.get('location'), '/th/masterplan?view=map');
  assert.match(res.headers.get('set-cookie')!, /HttpOnly/);
  assert.equal((await submit(process.env.SITE_ACCESS_PASSWORD!, '//other.invalid')).headers.get('location'), '/');
});

test('explicit gate without password fails closed; disabled gate passes through', async () => {
  enable();
  delete process.env.SITE_ACCESS_PASSWORD;
  process.env.SITE_ACCESS_ENABLED = 'true';
  assert.equal((await middleware(new Request(origin + '/assets/index.js'))).status, 401);
  process.env.SITE_ACCESS_ENABLED = 'false';
  assert.equal((await middleware(new Request(origin + '/assets/index.js'))).headers.get('x-middleware-next'), '1');
});


test('gate HTML escapes reflected paths and HEAD never returns page content', async () => {
  enable();
  const request = new Request(origin + '/?value=%22%3E%3Cscript%3E', { method: 'HEAD', headers: { accept: 'text/html' } });
  const head = await middleware(request);
  assert.equal(head.status, 401);
  assert.equal(await head.text(), '');
  const page = await middleware(new Request(origin + '/?a=1&b=2', { headers: { accept: 'text/html' } }));
  assert.match(await page.text(), /value="\/\?a=1&amp;b=2"/);
});
