import assert from 'node:assert/strict';
import test from 'node:test';
import { readSiteGateStatus } from '../src/utils/siteGateStatus.ts';

const locked = { checked: true, enabled: true, unlocked: false };
const json = (body: unknown) => async () => Response.json(body);

test('HTTP, network and invalid JSON errors leave the client gate locked', async () => {
  for (const status of [401, 403, 404, 500, 503]) {
    assert.deepEqual(await readSiteGateStatus(async () => new Response(null, { status })), locked);
  }
  assert.deepEqual(await readSiteGateStatus(async () => { throw new Error('offline'); }), locked);
  assert.deepEqual(await readSiteGateStatus(async () => new Response('<html>error</html>')), locked);
});

test('missing and non-boolean status fields never authorize rendering', async () => {
  for (const body of [null, {}, [], { enabled: false }, { unlocked: true },
    { enabled: 'false', unlocked: 'true' }, { enabled: true, unlocked: 1 },
    { enabled: 0, unlocked: true }]) {
    assert.deepEqual(await readSiteGateStatus(json(body)), locked, JSON.stringify(body));
  }
});

test('explicit locked, unlocked and public-release responses retain server state', async () => {
  for (const body of [{ enabled: true, unlocked: false }, { enabled: true, unlocked: true },
    { enabled: false, unlocked: true }]) {
    assert.deepEqual(await readSiteGateStatus(json(body)), { checked: true, ...body });
  }
});

test('status requests use the same-origin cookie and bypass stale caches', async () => {
  await readSiteGateStatus(async (url, init) => {
    assert.equal(url, '/api/site-gate/status');
    assert.equal(init?.credentials, 'same-origin');
    assert.equal(init?.cache, 'no-store');
    return Response.json({ enabled: true, unlocked: false });
  });
});
