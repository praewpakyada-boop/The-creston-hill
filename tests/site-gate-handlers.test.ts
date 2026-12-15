/**
 * Pre-publish site gate HTTP handlers (shared by Vercel functions and server.ts).
 */
import assert from "node:assert/strict";
import test, { afterEach } from "node:test";
import statusFn from "../api/site-gate/status.ts";
import unlockFn from "../api/site-gate/unlock.ts";
import lockFn from "../api/site-gate/lock.ts";

const keys = ["SITE_ACCESS_PASSWORD", "SITE_PASSWORD", "SITE_ACCESS_ENABLED", "SITE_ACCESS_SECRET", "VERCEL"];
const original = Object.fromEntries(keys.map((k) => [k, process.env[k]]));
afterEach(() => {
  for (const k of keys) {
    if (original[k] === undefined) delete process.env[k];
    else process.env[k] = original[k];
  }
});
function reset(env: Record<string, string>) {
  for (const k of keys) delete process.env[k];
  Object.assign(process.env, env);
}

async function call(fn: (req: any, res: any) => any, req: { method: string; body?: any; cookie?: string }) {
  const headers: Record<string, string> = {};
  let status = 0;
  let payload: any;
  const res = { setHeader(k: string, v: string) { headers[k.toLowerCase()] = v; }, status(c: number) { status = c; return this; }, json(v: unknown) { payload = v; return this; } };
  await fn({ method: req.method, body: req.body, headers: req.cookie ? { cookie: req.cookie } : {} }, res);
  return { status, payload, headers };
}

test("gate is off when no password is configured (current production configuration)", async () => {
  reset({});
  const r = await call(statusFn, { method: "GET" });
  assert.deepEqual(r.payload, { enabled: false, unlocked: true });
  assert.equal(r.headers["cache-control"], "no-store");
});

for (const name of ["SITE_ACCESS_PASSWORD", "SITE_PASSWORD"]) {
  test(`${name}: status locked, wrong password rejected, correct password unlocks via signed cookie`, async () => {
    reset({ [name]: "Synthetic-Preview-Pass", SITE_ACCESS_SECRET: "synthetic-secret" });
    assert.deepEqual((await call(statusFn, { method: "GET" })).payload, { enabled: true, unlocked: false });
    const bad = await call(unlockFn, { method: "POST", body: { password: "nope", lang: "th" } });
    assert.equal(bad.status, 401);
    assert.match(bad.payload.message, /รหัสผ่านไม่ถูกต้อง/);
    assert.equal(bad.headers["set-cookie"], undefined);
    const ok = await call(unlockFn, { method: "POST", body: { password: "Synthetic-Preview-Pass" } });
    assert.equal(ok.status, 200);
    const cookie = ok.headers["set-cookie"].split(";")[0];
    assert.match(ok.headers["set-cookie"], /HttpOnly/);
    assert.deepEqual((await call(statusFn, { method: "GET", cookie })).payload, { enabled: true, unlocked: true });
    const locked = await call(lockFn, { method: "POST", cookie });
    assert.match(locked.headers["set-cookie"], /Max-Age=0/);
  });
}

test("explicitly enabled gate without password cannot be unlocked", async () => {
  reset({ SITE_ACCESS_ENABLED: "true" });
  assert.deepEqual((await call(statusFn, { method: "GET" })).payload, { enabled: true, unlocked: false });
  for (const password of ["", " ", "anything"]) {
    assert.equal((await call(unlockFn, { method: "POST", body: { password } })).status, 401);
  }
});

test("wrong HTTP methods are refused", async () => {
  reset({ SITE_ACCESS_PASSWORD: "x" });
  assert.equal((await call(statusFn, { method: "POST" })).status, 405);
  assert.equal((await call(unlockFn, { method: "GET" })).status, 405);
  assert.equal((await call(lockFn, { method: "GET" })).status, 405);
});
