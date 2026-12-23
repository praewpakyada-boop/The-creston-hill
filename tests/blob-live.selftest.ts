/**
 * OPT-IN live Vercel Blob self-test (not part of `npm test`; runs in CI only
 * when the BLOB_TEST_READ_WRITE_TOKEN repository secret exists).
 *
 * Safety rails:
 * - The token comes from BLOB_TEST_READ_WRITE_TOKEN, never from the app's
 *   BLOB_READ_WRITE_TOKEN, so a production token in the environment is ignored.
 * - BLOB_TEST_EXPECTED_STORE must name the dedicated test store; the run
 *   refuses any token for another store.
 * - Everything is written under a random `phase04-selftest/<uuid>/` namespace
 *   (plus one random sentinel under `originals/`) and deleted at the end.
 * - Only synthetic data is written. Adobe itself is faked here.
 *
 *   BLOB_LIVE_TEST=1 BLOB_TEST_EXPECTED_STORE=<store id> \
 *   BLOB_TEST_READ_WRITE_TOKEN=<test-store token> npx tsx --test tests/blob-live.selftest.ts
 */
import assert from "node:assert/strict";
import crypto from "node:crypto";
import test, { after } from "node:test";
import { del, get, head, list, put } from "@vercel/blob";

const token = (process.env.BLOB_TEST_READ_WRITE_TOKEN || "").trim();
const expectedStore = (process.env.BLOB_TEST_EXPECTED_STORE || "").trim().replace(/^store_/, "");
const tokenStore = token.split("_")[3] || "";
const enabled = process.env.BLOB_LIVE_TEST === "1" && Boolean(token);
if (enabled) {
  assert.ok(expectedStore, "BLOB_TEST_EXPECTED_STORE is required");
  assert.equal(tokenStore.toLowerCase(), expectedStore.toLowerCase(), "token does not belong to the dedicated test store");
  // The app code under test reads BLOB_READ_WRITE_TOKEN; point it at the test store only.
  process.env.BLOB_READ_WRITE_TOKEN = token;
  process.env.VERCEL_BLOB_RETRIES = "0";
}

const { consumeQuota, createBlobStore } = await import("../api/_adobe/durableStore.ts");
const { getAdobeJobStatus, submitAdobeJob } = await import("../api/_adobe/jobs.ts");
const { createSessionToken, MEDIA_SESSION_COOKIE } = await import("../api/_media/lib/auth.ts");
const { meterSearch } = await import("../api/_lib/searchMeter.ts");
const { deleteBinaryObjects, getStateSource, readStoreState } = await import("../api/_media/lib/store.ts");
const { createEnquiryHandler } = await import("../api/enquiries.ts");
const { isSessionActive, revokeSession, setSessionStoreForTests, takeLoginAttempt } = await import("../api/_media/lib/sessionGuard.ts");
const { default: authHandler } = await import("../api/_media/handlers/auth.ts");

const ns = `phase04-selftest/${crypto.randomUUID()}`;
const sentinel = `originals/phase04-selftest-${crypto.randomUUID()}.jpg`;
// Session revocation records and login counters stay inside the self-test namespace.
if (enabled) setSessionStoreForTests(createBlobStore(`${ns}/auth`));
const opts = { skip: enabled ? false : "set BLOB_LIVE_TEST=1, BLOB_TEST_EXPECTED_STORE and BLOB_TEST_READ_WRITE_TOKEN" };

function withEnv<T>(vars: Record<string, string | undefined>, fn: () => Promise<T>): Promise<T> {
  const saved = Object.fromEntries(Object.keys(vars).map((k) => [k, process.env[k]]));
  for (const [k, v] of Object.entries(vars)) v === undefined ? delete process.env[k] : (process.env[k] = v);
  return fn().finally(() => {
    for (const [k, v] of Object.entries(saved)) v === undefined ? delete process.env[k] : (process.env[k] = v);
  });
}

after(async () => {
  if (!enabled) return;
  const { blobs } = await list({ prefix: `${ns}/` });
  const urls = blobs.map((b) => b.url);
  const leftover = await list({ prefix: sentinel });
  urls.push(...leftover.blobs.map((b) => b.url));
  if (urls.length) await del(urls);
  assert.equal((await list({ prefix: `${ns}/` })).blobs.length, 0, "self-test namespace cleaned up");
  assert.equal((await list({ prefix: sentinel })).blobs.length, 0, "sentinel cleaned up");
});

test("live: ETag compare-and-swap, create-only writes and private access", opts, async () => {
  const store = createBlobStore(`${ns}/kv`);
  assert.equal(await store.read("probe"), null);
  assert.equal(await store.write("probe", { count: 1 }, { etag: null }), true);
  assert.equal(await store.write("probe", { count: 9 }, { etag: null }), false, "create-only must not overwrite");
  const cur = await store.read<{ count: number }>("probe");
  assert.deepEqual(cur?.value, { count: 1 });
  assert.equal(await store.write("probe", { count: 2 }, { etag: '"stale-etag"' }), false, "stale ETag rejected");
  assert.equal(await store.write("probe", { count: 2 }, { etag: cur!.etag }), true);
  assert.equal(await store.write("probe", { count: 3 }, { etag: cur!.etag }), false, "superseded ETag rejected");
  assert.deepEqual((await store.read<{ count: number }>("probe"))?.value, { count: 2 });

  const meta = await get(`${ns}/kv/probe.json`, { access: "private", useCache: false });
  assert.ok(meta && meta.statusCode === 200);
  assert.match(new URL(meta.blob.url).hostname, /\.private\.blob\.vercel-storage\.com$/);
  const anon = await fetch(meta.blob.url, { headers: {} });
  assert.notEqual(anon.status, 200, "private blob must not be readable without a token");
  await assert.rejects(
    put(`${ns}/public-probe.txt`, "x", { access: "public", addRandomSuffix: false }),
    "a private store must refuse public objects",
  );
});

test("live: concurrent increments never over-admit", opts, async () => {
  const a = createBlobStore(`${ns}/kv`);
  const b = createBlobStore(`${ns}/kv`);
  const results = await Promise.all(Array.from({ length: 12 }, (_, i) => consumeQuota(i % 2 ? a : b, "race", 5)));
  const admitted = results.filter(Boolean).length;
  const final = await a.read<{ count: number }>("race");
  assert.ok(admitted >= 1 && admitted <= 5, `admitted ${admitted}`);
  assert.equal(final?.value.count, admitted, "every admission is recorded exactly once");
});

test("live: search metering and Adobe job ownership on real storage", opts, async () => {
  const meter = createBlobStore(`${ns}/search`);
  const limits = { perClientPerMinute: 1, globalPerMinute: 5, dailyBudget: 5 };
  // Use one logical minute for all three real-store calls. Network latency can
  // cross a wall-clock minute boundary and incorrectly reset the quota mid-test.
  const now = Date.now();
  assert.equal(await meterSearch(meter, "client-a", limits, now), "allowed");
  assert.equal(await meterSearch(meter, "client-a", limits, now), "rate_limited");
  assert.equal(await meterSearch(createBlobStore(`${ns}/search`), "client-b", limits, now), "allowed", "other client, other instance");

  process.env.MEDIA_ADMIN_PASSWORD ||= crypto.randomBytes(16).toString("hex");
  process.env.MEDIA_SESSION_SECRET ||= crypto.randomBytes(32).toString("hex");
  const cookie = (email: string) => ({ cookie: `${MEDIA_SESSION_COOKIE}=${createSessionToken({ email, role: "owner", name: "Selftest" })}` });
  const deps = {
    store: createBlobStore(`${ns}/adobe`),
    fetchImpl: (async (url: string) =>
      String(url).endsWith("expand-async")
        ? Response.json({ jobId: "selftest00001", statusUrl: "x", cancelUrl: "y" }, { status: 202 })
        : Response.json({ status: "running", jobId: "selftest00001" })) as typeof fetch,
    getAccessToken: async () => "selftest-token",
    clientId: "selftest-client",
    limits: { perOwnerPerMinute: 2, globalPerMinute: 5, dailyBudget: 5 },
  };
  const body = { operation: "firefly.expand", input: { sourceUrl: "https://bucket.s3.amazonaws.com/a.jpg", width: 2880, height: 1234 } };
  const created = await submitAdobeJob({ headers: cookie("owner@selftest.invalid"), body }, deps);
  assert.equal(created.status, 202);
  const jobId = String(created.body.jobId);
  assert.equal((await getAdobeJobStatus({ headers: cookie("owner@selftest.invalid"), query: { jobId } }, deps)).status, 200);
  assert.equal((await getAdobeJobStatus({ headers: cookie("other@selftest.invalid"), query: { jobId } }, deps)).status, 404);
});

test("live: storage failures fail closed (invalid token)", opts, async () => {
  await withEnv({ BLOB_READ_WRITE_TOKEN: `vercel_blob_rw_${tokenStore}_invalidselftesttoken` }, async () => {
    const broken = createBlobStore(`${ns}/broken`);
    const limits = { perClientPerMinute: 5, globalPerMinute: 5, dailyBudget: 5 };
    assert.equal(await meterSearch(broken, "client-a", limits), "unavailable");
    await assert.rejects(consumeQuota(broken, "x", 5));
  });
});

test("live: CMS state on a private store reads as empty or stored, never as a failure", opts, async () => {
  // Since the Preview branch uses this store, it may already hold Preview CMS state.
  // The expected source follows what is really in the store: no state object means a
  // confirmed-empty read ("initial"); an existing one must read back as "stored".
  // Either way a read error would throw (503), which fails this test.
  const existing = (await list({ prefix: "cms/preview/media-store.json" })).blobs
    .some((b) => b.pathname === "cms/preview/media-store.json");
  await withEnv({ VERCEL: "1", VERCEL_ENV: "preview", BLOB_STORE_ACCESS: undefined }, async () => {
    const state = await readStoreState();
    assert.equal(getStateSource(state), existing ? "stored" : "initial");
  });
});

test("live: preview deployments never delete binaries", opts, async () => {
  await put(sentinel, "synthetic", { access: "private", addRandomSuffix: false, contentType: "image/jpeg" });
  await withEnv({ VERCEL: "1", VERCEL_ENV: "preview" }, () => deleteBinaryObjects([sentinel]));
  assert.ok(await head(sentinel), "preview must not delete");
  await withEnv({ VERCEL: "1", VERCEL_ENV: "preview" }, () => deleteBinaryObjects(["cms/media-store.json", `${ns}/kv/probe.json`]));
  assert.ok(await head(`${ns}/kv/probe.json`), "non-media paths are never deleted");
});

test("live: enquiries are encrypted at rest and stored privately (synthetic data)", opts, async () => {
  const key = crypto.randomBytes(32);
  let storedPath = "";
  const handler = createEnquiryHandler({
    env: { ENQUIRY_PRIVATE_BLOB_TOKEN: token, ENQUIRY_ENCRYPTION_KEY: key.toString("base64"), ENQUIRY_PRIVACY_NOTICE_VERSION: "phase04-selftest", VERCEL_ENV: "preview" },
    now: () => new Date(),
    persist: async (pathname, sealed, t) => {
      storedPath = `${ns}/${pathname}`;
      await put(storedPath, sealed, { token: t, access: "private", contentType: "application/json", addRandomSuffix: false, allowOverwrite: false });
    },
  });
  let status = 0;
  let payload: any;
  const res = { setHeader() {}, status(c: number) { status = c; return this; }, json(v: unknown) { payload = v; return this; } };
  const email = `synthetic-${crypto.randomUUID()}@example.invalid`;
  await handler({ method: "POST", headers: { "content-type": "application/json" }, body: {
    fullName: "Synthetic Tester", email, phone: "+66 2 000 0000", interest: "land",
    message: "Phase 04 synthetic enquiry", privacyAccepted: true, lang: "en",
  } }, res);
  assert.equal(status, 200);
  assert.equal(payload.persisted, true);
  assert.match(storedPath, /enquiries\/preview\/TCH-\d{8}-/);
  const obj = await get(storedPath, { access: "private", useCache: false });
  assert.ok(obj && obj.statusCode === 200);
  const sealed = await new Response(obj.stream).text();
  assert.doesNotMatch(sealed, new RegExp(email.replace(/[.@]/g, "\\$&")), "no plaintext personal data at rest");
  const env = JSON.parse(sealed);
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, Buffer.from(env.iv, "base64"));
  decipher.setAuthTag(Buffer.from(env.tag, "base64"));
  const record = JSON.parse(Buffer.concat([decipher.update(Buffer.from(env.ciphertext, "base64")), decipher.final()]).toString("utf8"));
  assert.equal(record.email, email);
  assert.equal(record.privacyNoticeVersion, "phase04-selftest");
});

test("live: owner logout revokes the session and login attempts are rate limited on real storage", opts, async () => {
  const store = createBlobStore(`${ns}/auth-direct`);
  const sid = crypto.randomBytes(16).toString("hex");
  assert.equal(await isSessionActive(sid, store), true);
  assert.equal(await revokeSession(sid, Math.floor(Date.now() / 1000) + 600, store), true);
  assert.equal(await isSessionActive(sid, store), false);
  assert.equal(await revokeSession(sid, 0, store), true, "revoking twice is idempotent");

  const limits = { perClientPerWindow: 4, globalPerWindow: 100 };
  const now = Date.now();
  const decisions = await Promise.all(Array.from({ length: 10 }, () => takeLoginAttempt("192.0.2.50", limits, now, store)));
  assert.ok(decisions.filter((d) => d.allowed).length <= 4, "parallel attempts must never exceed the limit");

  // End to end through the handler: login, copy the cookie, logout, replay.
  const password = crypto.randomBytes(18).toString("hex");
  await withEnv({
    MEDIA_ADMIN_PASSWORD: password,
    MEDIA_ADMIN_EMAIL: "selftest@example.invalid",
    MEDIA_SESSION_SECRET: crypto.randomBytes(32).toString("hex"),
    VERCEL: "1",
    VERCEL_ENV: "preview",
    BLOB_STORE_ACCESS: "public", // keep the CMS audit trail out of this test (storage mode unconfigured)
  }, async () => {
    const call = async (method: string, body?: unknown, cookie?: string) => {
      let status = 0;
      let payload: any;
      const headers: Record<string, string> = {};
      await authHandler({ method, body, query: {}, headers: { "x-forwarded-for": "192.0.2.60", ...(cookie ? { cookie } : {}) } }, {
        setHeader(n: string, v: string) { headers[n.toLowerCase()] = v; },
        status(c: number) { status = c; return this; },
        json(v: unknown) { payload = v; return this; },
      });
      return { status, payload, headers };
    };
    const login = await call("POST", { action: "login", email: "selftest@example.invalid", password });
    assert.equal(login.status, 200);
    const cookie = login.headers["set-cookie"].split(";")[0];
    assert.equal((await call("GET", undefined, cookie)).payload.authenticated, true);
    const out = await call("POST", { action: "logout" }, cookie);
    assert.equal(out.status, 200);
    assert.equal(out.payload.revoked, true);
    assert.equal((await call("GET", undefined, cookie)).payload.authenticated, false, "copied cookie must be dead after logout");
  });
});
