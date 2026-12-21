/**
 * Owner media session hardening (Phase 04 S2 login rate limiting, S3 server-side
 * session revocation). Storage is an in-memory compare-and-swap store, or a
 * deliberately failing one; no network is used. Credentials are synthetic.
 */
import assert from "node:assert/strict";
import crypto from "node:crypto";
import test, { afterEach, beforeEach } from "node:test";
import { createMemoryStore, type DurableJsonStore } from "../api/_adobe/durableStore.ts";
import { createSessionToken, getAuthConfig, MEDIA_SESSION_COOKIE } from "../api/_media/lib/auth.ts";
import { setSessionStoreForTests, takeLoginAttempt } from "../api/_media/lib/sessionGuard.ts";
import authHandler from "../api/_media/handlers/auth.ts";

const keys = [
  "MEDIA_ADMIN_PASSWORD", "MEDIA_ADMIN_EMAIL", "MEDIA_SESSION_SECRET", "VERCEL", "VERCEL_ENV", "NODE_ENV",
  "BLOB_READ_WRITE_TOKEN", "MEDIA_LOGIN_LIMIT_PER_CLIENT", "MEDIA_LOGIN_LIMIT_GLOBAL",
];
const saved = Object.fromEntries(keys.map((k) => [k, process.env[k]]));
let password = "";
let store: DurableJsonStore;

beforeEach(() => {
  password = crypto.randomBytes(18).toString("hex");
  process.env.MEDIA_ADMIN_PASSWORD = password;
  process.env.MEDIA_ADMIN_EMAIL = "owner@example.invalid";
  process.env.MEDIA_SESSION_SECRET = crypto.randomBytes(32).toString("hex");
  process.env.VERCEL = "1";
  process.env.VERCEL_ENV = "preview";
  delete process.env.NODE_ENV;
  delete process.env.BLOB_READ_WRITE_TOKEN;
  delete process.env.MEDIA_LOGIN_LIMIT_PER_CLIENT;
  delete process.env.MEDIA_LOGIN_LIMIT_GLOBAL;
  store = createMemoryStore();
  setSessionStoreForTests(store);
});
afterEach(() => {
  setSessionStoreForTests(undefined);
  for (const k of keys) {
    if (saved[k] === undefined) delete process.env[k];
    else process.env[k] = saved[k];
  }
});

async function call(method: string, body?: unknown, opts: { cookie?: string; ip?: string } = {}) {
  let status = 0;
  let payload: any;
  const headers: Record<string, string> = {};
  const res = {
    setHeader(name: string, value: string) { headers[name.toLowerCase()] = value; },
    status(code: number) { status = code; return this; },
    json(value: unknown) { payload = value; return this; },
  };
  await authHandler({
    method,
    body,
    query: {},
    headers: {
      "x-forwarded-for": opts.ip ?? "203.0.113.10",
      ...(opts.cookie ? { cookie: opts.cookie } : {}),
    },
  }, res);
  return { status, payload, headers };
}

function cookieFrom(setCookie: string | undefined): string {
  assert.ok(setCookie, "expected a Set-Cookie header");
  return setCookie.split(";")[0];
}

const login = (pass = password, ip?: string) => call("POST", { action: "login", email: "owner@example.invalid", password: pass }, { ip });
const whoami = (cookie: string) => call("GET", undefined, { cookie });
const logout = (cookie: string) => call("POST", { action: "logout" }, { cookie });

test("logout revokes the session server-side: a copied cookie stops working immediately", async () => {
  const ok = await login();
  assert.equal(ok.status, 200);
  const cookie = cookieFrom(ok.headers["set-cookie"]);
  const copied = cookie; // an attacker's copy of the same cookie

  assert.equal((await whoami(cookie)).payload.authenticated, true);
  const out = await logout(cookie);
  assert.equal(out.status, 200);
  assert.equal(out.payload.revoked, true);
  assert.match(out.headers["set-cookie"], /Max-Age=0/);

  const replay = await whoami(copied);
  assert.equal(replay.payload.authenticated, false, "the revoked token must no longer authenticate");
  // A fresh login still works and is unaffected by the earlier revocation.
  const again = await login();
  assert.equal(again.status, 200);
  assert.equal((await whoami(cookieFrom(again.headers["set-cookie"]))).payload.authenticated, true);
});

test("tokens without a session id (issued before revocation existed) are rejected", async () => {
  const cfg = getAuthConfig();
  const now = Math.floor(Date.now() / 1000);
  const b64 = Buffer.from(JSON.stringify({ sub: cfg.email, role: "owner", name: "x", iat: now, exp: now + 600 })).toString("base64url");
  const sig = crypto.createHmac("sha256", cfg.secret).update(b64).digest("base64url");
  assert.equal((await whoami(`${MEDIA_SESSION_COOKIE}=${b64}.${sig}`)).payload.authenticated, false);
});

test("revocation checks fail closed when the session store errors or is missing", async () => {
  const cookie = `${MEDIA_SESSION_COOKIE}=${createSessionToken({ email: "owner@example.invalid", role: "owner", name: "x" })}`;
  const broken: DurableJsonStore = {
    kind: "vercel-blob",
    async read() { throw new Error("synthetic storage outage"); },
    async write() { throw new Error("synthetic storage outage"); },
  };
  setSessionStoreForTests(broken);
  assert.equal((await whoami(cookie)).payload.authenticated, false);
  const out = await logout(cookie);
  assert.equal(out.status, 503, "a logout that could not revoke must say so");
  assert.equal(out.payload.revoked, false);
  assert.match(out.headers["set-cookie"], /Max-Age=0/, "the browser cookie is still cleared");

  setSessionStoreForTests(null); // deployed runtime without shared storage
  assert.equal((await whoami(cookie)).payload.authenticated, false);
  const denied = await login();
  assert.equal(denied.status, 503);
  assert.equal(denied.headers["set-cookie"], undefined, "no session is issued without shared storage");
});

test("login attempts are rate limited per client, including a correct password once the limit is hit", async () => {
  process.env.MEDIA_LOGIN_LIMIT_PER_CLIENT = "3";
  for (let i = 0; i < 3; i += 1) assert.equal((await login("wrong-password")).status, 401);
  const blocked = await login();
  assert.equal(blocked.status, 429);
  assert.ok(Number(blocked.headers["retry-after"]) > 0);
  assert.equal(blocked.headers["set-cookie"], undefined);
  // A different client is not blocked by the first one's counter.
  assert.equal((await login(password, "198.51.100.7")).status, 200);
});

test("parallel login attempts cannot exceed the limit (compare-and-swap counters)", async () => {
  const limits = { perClientPerWindow: 5, globalPerWindow: 100 };
  const now = Date.now();
  const results = await Promise.all(Array.from({ length: 20 }, () => takeLoginAttempt("192.0.2.1", limits, now, store)));
  assert.equal(results.filter((r) => r.allowed).length, 5);
  assert.ok(results.filter((r) => !r.allowed).every((r) => !r.allowed && r.reason === "rate_limited"));
});

test("the global limit caps attempts spread across many clients", async () => {
  const limits = { perClientPerWindow: 10, globalPerWindow: 4 };
  const now = Date.now();
  const decisions = [];
  for (let i = 0; i < 6; i += 1) decisions.push(await takeLoginAttempt(`192.0.2.${i}`, limits, now, store));
  assert.equal(decisions.filter((d) => d.allowed).length, 4);
});

test("rate limiting fails closed on storage errors", async () => {
  const broken: DurableJsonStore = {
    kind: "vercel-blob",
    async read() { throw new Error("synthetic storage outage"); },
    async write() { return false; },
  };
  assert.deepEqual(await takeLoginAttempt("192.0.2.9", undefined, Date.now(), broken), { allowed: false, reason: "unavailable" });
  assert.deepEqual(await takeLoginAttempt("192.0.2.9", undefined, Date.now(), null), { allowed: false, reason: "unavailable" });
});

test("login throttle ignores spoofable forwarding headers off Vercel", async () => {
  const { clientKeyFromRequest } = await import("../api/_media/lib/sessionGuard.ts");
  const req = { headers: { "x-forwarded-for": "198.51.100.7", "x-real-ip": "198.51.100.8" }, socket: { remoteAddress: "192.168.1.20" } };
  assert.equal(clientKeyFromRequest(req, {} as NodeJS.ProcessEnv), "192.168.1.20");
  assert.equal(clientKeyFromRequest(req, { VERCEL: "1" } as NodeJS.ProcessEnv), "198.51.100.7");
});
