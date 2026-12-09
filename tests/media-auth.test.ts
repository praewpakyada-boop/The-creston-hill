import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {getAuthConfig, verifyAdminCredentials, createSessionToken, verifySessionCookie, MEDIA_SESSION_COOKIE} from '../api/_media/lib/auth.ts';
import authHandler from '../api/_media/handlers/auth.ts';

const keys = ['VERCEL', 'NODE_ENV', 'MEDIA_ADMIN_PASSWORD', 'MEDIA_SESSION_SECRET', 'MEDIA_ADMIN_EMAIL'] as const;
test('administrator authentication requires explicit server credentials on every runtime', async () => {
  const saved = Object.fromEntries(keys.map(key => [key, process.env[key]]));
  const password = randomBytes(24).toString('hex');
  const secret = randomBytes(32).toString('hex');
  try {
    for (const vercel of [undefined, '1']) {
      for (const mode of ['development', 'production']) {
        for (const key of keys) delete process.env[key];
        if (vercel) process.env.VERCEL = vercel;
        process.env.NODE_ENV = mode;
        assert.equal(getAuthConfig().configured, false);
        assert.equal(verifyAdminCredentials('', password), null);
        assert.throws(() => createSessionToken({email:'test@example.test',role:'owner',name:'Test'}));
        let status = 0;
        let issuedCookie = false;
        const res = {
          setHeader(key: string) { if (key === 'Set-Cookie') issuedCookie = true; },
          status(code: number) { status = code; return this; },
          json(body: any) { return body; },
        };
        await authHandler({method:'POST',body:{password},headers:{}}, res);
        assert.equal(status, 503);
        assert.equal(issuedCookie, false);
        process.env.MEDIA_SESSION_SECRET = secret;
        assert.equal(getAuthConfig().configured, false);
        assert.equal(verifyAdminCredentials('', password), null);
        delete process.env.MEDIA_SESSION_SECRET;
        process.env.MEDIA_ADMIN_PASSWORD = password;
        assert.equal(getAuthConfig().configured, false);
        process.env.MEDIA_SESSION_SECRET = secret;
        process.env.MEDIA_ADMIN_EMAIL = 'test@example.test';
        const user = verifyAdminCredentials('test@example.test', password);
        assert(user);
        assert.equal(verifyAdminCredentials('', 'incorrect'), null);
        const cookie = `${MEDIA_SESSION_COOKIE}=${createSessionToken(user)}`;
        assert.deepEqual(verifySessionCookie(cookie), user);
        delete process.env.MEDIA_ADMIN_PASSWORD;
        assert.equal(verifySessionCookie(cookie), null);
        process.env.MEDIA_ADMIN_PASSWORD = password;
        process.env.MEDIA_SESSION_SECRET = randomBytes(32).toString('hex');
        assert.equal(verifySessionCookie(cookie), null);
      }
    }
  } finally {
    for (const key of keys) {
      if (saved[key] === undefined) delete process.env[key];
      else process.env[key] = saved[key];
    }
  }
});
