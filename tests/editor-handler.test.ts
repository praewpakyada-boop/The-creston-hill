import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import handler from '../api/editor.ts';

test('editor handler loads and preserves authentication and production hold', async () => {
  const keys = ['SITE_EDITOR_PRIVATE_BLOB_TOKEN', 'SITE_EDITOR_PRIVATE_READ_WRITE_TOKEN', 'BLOB_READ_WRITE_TOKEN', 'SITE_EDITOR_PIN'] as const;
  const saved = Object.fromEntries(keys.map(key => [key, process.env[key]]));
  let status = 0;
  const res = {
    setHeader() {},
    status(code: number) { status = code; return this; },
    json(body: any) { return body; },
  };
  const req = { method: 'POST', query: { action: 'publish' }, headers: {} as Record<string, string>, body: '{}' };
  try {
    for (const key of keys) delete process.env[key];
    await handler(req, res);
    assert.equal(status, 503);

    // These fixtures only reach early authentication/HOLD returns, never Blob I/O.
    process.env.SITE_EDITOR_PRIVATE_BLOB_TOKEN = randomBytes(24).toString('hex');
    process.env.BLOB_READ_WRITE_TOKEN = randomBytes(24).toString('hex');
    process.env.SITE_EDITOR_PIN = randomBytes(24).toString('hex');
    await handler(req, res);
    assert.equal(status, 401);

    req.headers['x-editor-pin'] = process.env.SITE_EDITOR_PIN;
    for (const action of ['publish', 'rollback', 'delete-asset']) {
      req.query.action = action;
      await handler(req, res);
      assert.equal(status, 423, action);
    }
  } finally {
    for (const key of keys) {
      if (saved[key] === undefined) delete process.env[key];
      else process.env[key] = saved[key];
    }
  }
});
