/**
 * Adobe job proxy security regression tests (Vercel Security Review #11 / #13).
 * Adobe and IMS are replaced by a recording fake; no network is used.
 */
import assert from "node:assert/strict";
import crypto from "node:crypto";
import test, { afterEach, beforeEach } from "node:test";
import { createMemoryStore, resolveDurableStore, type DurableJsonStore } from "../api/_adobe/durableStore.ts";
import { getAdobeJobStatus, submitAdobeJob, type AdobeJobDeps } from "../api/_adobe/jobs.ts";
import { createSessionToken, MEDIA_SESSION_COOKIE } from "../api/_media/lib/auth.ts";

const keys = ["MEDIA_ADMIN_PASSWORD", "MEDIA_SESSION_SECRET", "VERCEL", "NODE_ENV", "BLOB_READ_WRITE_TOKEN"];
const saved = Object.fromEntries(keys.map((k) => [k, process.env[k]]));
beforeEach(() => {
  process.env.MEDIA_ADMIN_PASSWORD = crypto.randomBytes(24).toString("hex");
  process.env.MEDIA_SESSION_SECRET = crypto.randomBytes(32).toString("hex");
  process.env.VERCEL = "1";
  delete process.env.NODE_ENV;
  delete process.env.BLOB_READ_WRITE_TOKEN;
});
afterEach(() => {
  for (const k of keys) {
    if (saved[k] === undefined) delete process.env[k];
    else process.env[k] = saved[k];
  }
});

const SRC = "https://abc123.private.blob.vercel-storage.com/studio/source.jpg?token=x";
const OUT = "https://abc123.private.blob.vercel-storage.com/studio/out.jpg?token=y";
const LR_JOB = "a1b2c3d4e5f6a7b8";
const FF_JOB = "ff00112233445566";

function cookieFor(email: string) {
  return { cookie: `${MEDIA_SESSION_COOKIE}=${createSessionToken({ email, role: "owner", name: "Synthetic" })}` };
}
const owner = () => cookieFor("owner@example.invalid");

function harness(overrides: Partial<AdobeJobDeps> = {}) {
  const calls: { url: string; init: RequestInit }[] = [];
  const fetchImpl = (async (url: string, init: RequestInit = {}) => {
    calls.push({ url: String(url), init });
    if (String(url).endsWith("/lrService/autoTone") || String(url).endsWith("/lrService/presets")) {
      return Response.json({ _links: { self: { href: `https://image.adobe.io/lrService/status/${LR_JOB}` } } }, { status: 202 });
    }
    if (String(url).endsWith("/v3/images/expand-async")) {
      return Response.json({ jobId: FF_JOB, statusUrl: "https://evil.example/status" }, { status: 202 });
    }
    if (String(url).includes("/lrService/status/")) return Response.json({ outputs: [{ status: "succeeded" }] });
    if (String(url).includes("/v3/status/")) {
      return Response.json({ status: "succeeded", result: { outputs: [{ image: { url: "https://pre-signed.example/out.png" } }] } });
    }
    return new Response("unexpected", { status: 500 });
  }) as typeof fetch;
  const deps: AdobeJobDeps = {
    store: createMemoryStore(),
    fetchImpl,
    getAccessToken: async () => "synthetic-ims-token",
    clientId: "synthetic-client-id",
    limits: { perOwnerPerMinute: 10, globalPerMinute: 30, dailyBudget: 100 },
    ...overrides,
  };
  return { deps, calls };
}

const autoTone = { operation: "lightroom.autoTone", input: { sourceUrl: SRC, outputUrl: OUT } };

test("unauthenticated requests are refused before any Adobe call", async () => {
  const { deps, calls } = harness();
  assert.equal((await submitAdobeJob({ headers: {}, body: autoTone }, deps)).status, 401);
  assert.equal((await getAdobeJobStatus({ headers: {}, query: { jobId: crypto.randomUUID() } }, deps)).status, 401);
  assert.equal(calls.length, 0);
});

test("invalid, forged and expired sessions are refused", async () => {
  const { deps, calls } = harness();
  const valid = owner().cookie;
  const [b64] = valid.split("=")[1].split(".");
  const forged = `${MEDIA_SESSION_COOKIE}=${b64}.${"A".repeat(43)}`;
  const realNow = Date.now;
  Date.now = () => realNow() - 13 * 60 * 60 * 1000; // session TTL is 12 h
  const expired = owner().cookie;
  Date.now = realNow;
  for (const cookie of [`${MEDIA_SESSION_COOKIE}=garbage`, forged, expired]) {
    assert.equal((await submitAdobeJob({ headers: { cookie }, body: autoTone }, deps)).status, 401);
    assert.equal((await getAdobeJobStatus({ headers: { cookie }, query: { jobId: crypto.randomUUID() } }, deps)).status, 401);
  }
  // A session signed with a different secret (e.g. after rotation) is also refused.
  process.env.MEDIA_SESSION_SECRET = crypto.randomBytes(32).toString("hex");
  assert.equal((await submitAdobeJob({ headers: { cookie: valid }, body: autoTone }, deps)).status, 401);
  assert.equal(calls.length, 0);
});

test("unsupported operations and legacy endpoint-style requests are rejected", async () => {
  const { deps, calls } = harness();
  for (const body of [
    { operation: "photoshop.anything", input: { sourceUrl: SRC, outputUrl: OUT } },
    { operation: "__proto__", input: {} },
    { operation: "toString", input: {} },
    { endpoint: "https://image.adobe.io/pie/psdService/actions", payload: {} },
    { operation: "lightroom.autoTone", input: { sourceUrl: SRC, outputUrl: OUT }, endpoint: "https://evil.example" },
  ]) {
    assert.equal((await submitAdobeJob({ headers: owner(), body }, deps)).status, 400, JSON.stringify(body));
  }
  assert.equal(calls.length, 0);
});

test("unapproved destination hosts, schemes and URL tricks are rejected", async () => {
  const { deps, calls } = harness();
  for (const url of [
    "http://abc123.private.blob.vercel-storage.com/a.jpg",
    "https://169.254.169.254/latest/meta-data/",
    "https://127.0.0.1/a.jpg",
    "https://[::1]/a.jpg",
    "https://localhost/a.jpg",
    "https://evil.example/a.jpg",
    "https://image.adobe.io/lrService/autoTone",
    "https://blob.vercel-storage.com.evil.example/a.jpg",
    "https://user:pass@abc123.private.blob.vercel-storage.com/a.jpg",
    "https://abc123.private.blob.vercel-storage.com:8443/a.jpg",
    "file:///etc/passwd",
    "javascript:alert(1)",
    `https://abc123.private.blob.vercel-storage.com/${"a".repeat(2100)}`,
  ]) {
    const res = await submitAdobeJob({ headers: owner(), body: { operation: "lightroom.autoTone", input: { sourceUrl: url, outputUrl: OUT } } }, deps);
    assert.equal(res.status, 400, url);
  }
  // An exact host added by the operator is accepted; wildcard-looking entries never are.
  const extra = harness({ extraStorageHosts: ["assets.example.com"] });
  const ok = await submitAdobeJob({ headers: owner(), body: { operation: "lightroom.autoTone", input: { sourceUrl: "https://assets.example.com/a.jpg", outputUrl: OUT } } }, extra.deps);
  assert.equal(ok.status, 202);
  assert.equal(calls.length, 0);
});

test("malformed payloads, unexpected parameters and oversized bodies are rejected", async () => {
  const { deps, calls } = harness();
  const bad: unknown[] = [
    null, "string", [autoTone], { operation: "lightroom.autoTone" },
    { operation: "lightroom.autoTone", input: [] },
    { operation: "lightroom.autoTone", input: { sourceUrl: SRC } },
    { operation: "lightroom.autoTone", input: { sourceUrl: SRC, outputUrl: OUT, extra: 1 } },
    { operation: "lightroom.autoTone", input: { sourceUrl: SRC, outputUrl: OUT, outputType: "text/html" } },
    { operation: "firefly.expand", input: { sourceUrl: SRC, width: 99999, height: 1200 } },
    { operation: "firefly.expand", input: { sourceUrl: SRC, width: "2880", height: 1200 } },
    { operation: "firefly.expand", input: { sourceUrl: SRC, width: 2880, height: 1200, numVariations: 50 } },
    { operation: "firefly.expand", input: { sourceUrl: SRC, width: 2880, height: 1200, prompt: "a\u0000b" } },
  ];
  for (const body of bad) {
    assert.equal((await submitAdobeJob({ headers: owner(), body }, deps)).status, 400, JSON.stringify(body));
  }
  const huge = { operation: "firefly.expand", input: { sourceUrl: SRC, width: 2880, height: 1200, prompt: "x".repeat(9000) } };
  assert.equal((await submitAdobeJob({ headers: owner(), body: huge }, deps)).status, 413);
  for (const query of [{ jobId: "../../etc" }, { jobId: "https://image.adobe.io/x" }, { jobId: crypto.randomUUID(), url: "https://evil.example" }, {}]) {
    assert.equal((await getAdobeJobStatus({ headers: owner(), query }, deps)).status, 400, JSON.stringify(query));
  }
  assert.equal(calls.length, 0);
});

test("valid authorised operations call only the fixed Adobe endpoints", async () => {
  const { deps, calls } = harness();
  const lr = await submitAdobeJob({ headers: owner(), body: autoTone }, deps);
  assert.equal(lr.status, 202);
  assert.match(String(lr.body.jobId), /^[0-9a-f-]{36}$/);
  assert.equal(calls[0].url, "https://image.adobe.io/lrService/autoTone");
  assert.equal(calls[0].init.redirect, "error");
  const sent = JSON.parse(String(calls[0].init.body));
  assert.deepEqual(sent, { inputs: { href: SRC, storage: "external" }, outputs: [{ href: OUT, storage: "external", type: "image/jpeg" }] });
  // Credentials stay server-side: nothing secret is echoed to the browser.
  assert.doesNotMatch(JSON.stringify(lr.body), /synthetic-ims-token|synthetic-client-id|adobe\.io/);

  const preset = await submitAdobeJob({ headers: owner(), body: { operation: "lightroom.applyPreset", input: { sourceUrl: SRC, presetUrl: OUT, outputUrl: OUT, outputType: "image/png" } } }, deps);
  assert.equal(preset.status, 202);
  assert.equal(calls[1].url, "https://image.adobe.io/lrService/presets");

  const ff = await submitAdobeJob({ headers: owner(), body: { operation: "firefly.expand", input: { sourceUrl: SRC, width: 2880, height: 1200, prompt: "Khao Yai ridgeline mist" } } }, deps);
  assert.equal(ff.status, 202);
  assert.equal(calls[2].url, "https://firefly-api.adobe.io/v3/images/expand-async");

  const lrStatus = await getAdobeJobStatus({ headers: owner(), query: { jobId: String(lr.body.jobId) } }, deps);
  assert.equal(lrStatus.status, 200);
  assert.equal(lrStatus.body.status, "succeeded");
  assert.equal(calls[3].url, `https://image.adobe.io/lrService/status/${LR_JOB}`);
  // Firefly's own statusUrl in the response is ignored; the server builds it from the job id.
  const ffStatus = await getAdobeJobStatus({ headers: owner(), query: { jobId: String(ff.body.jobId) } }, deps);
  assert.equal(calls[4].url, `https://firefly-api.adobe.io/v3/status/${FF_JOB}`);
  assert.deepEqual(ffStatus.body.outputs, ["https://pre-signed.example/out.png"]);
});

test("job status is bound to the session that created the job", async () => {
  const { deps, calls } = harness();
  const created = await submitAdobeJob({ headers: owner(), body: autoTone }, deps);
  const jobId = String(created.body.jobId);
  const other = await getAdobeJobStatus({ headers: cookieFor("other-admin@example.invalid"), query: { jobId } }, deps);
  assert.equal(other.status, 404);
  const unknown = await getAdobeJobStatus({ headers: owner(), query: { jobId: crypto.randomUUID() } }, deps);
  assert.equal(unknown.status, 404);
  assert.equal(calls.filter((c) => c.url.includes("/status/")).length, 0);
  // Jobs expire after 24 h.
  const later = harness({ store: deps.store, now: () => Date.now() + 25 * 60 * 60 * 1000 });
  assert.equal((await getAdobeJobStatus({ headers: owner(), query: { jobId } }, later.deps)).status, 404);
});

test("rate limits and the daily budget hold across instances sharing one store", async () => {
  const shared = createMemoryStore();
  const limits = { perOwnerPerMinute: 3, globalPerMinute: 4, dailyBudget: 5 };
  const now = Date.UTC(2026, 11, 11, 12, 0, 0);
  // Two separate service instances (as two serverless instances would be).
  const a = harness({ store: shared, limits, now: () => now });
  const b = harness({ store: shared, limits, now: () => now });
  const results = [];
  for (const inst of [a, b, a, b]) results.push((await submitAdobeJob({ headers: owner(), body: autoTone }, inst.deps)).status);
  assert.deepEqual(results, [202, 202, 202, 429]); // per-owner limit 3 across both instances
  // Another owner hits the global per-minute limit (4) after one job.
  const other = cookieFor("second@example.invalid");
  assert.equal((await submitAdobeJob({ headers: other, body: autoTone }, b.deps)).status, 202);
  assert.equal((await submitAdobeJob({ headers: other, body: autoTone }, a.deps)).status, 429);
  // Next minute: rate limits reset, but the daily budget (5) is already at 4, then exhausted.
  const next = harness({ store: shared, limits, now: () => now + 60_000 });
  assert.equal((await submitAdobeJob({ headers: owner(), body: autoTone }, next.deps)).status, 202);
  const over = await submitAdobeJob({ headers: owner(), body: autoTone }, next.deps);
  assert.equal(over.status, 429);
  assert.match(String(over.body.detail), /budget/);
  assert.equal(a.calls.length + b.calls.length + next.calls.length, 5);
});

test("metering fails closed on write contention or store failure", async () => {
  const base = createMemoryStore();
  const contended: DurableJsonStore = { kind: "memory", read: base.read, write: async () => false };
  const c = harness({ store: contended });
  assert.equal((await submitAdobeJob({ headers: owner(), body: autoTone }, c.deps)).status, 429);
  const broken: DurableJsonStore = { kind: "vercel-blob", read: async () => { throw new Error("blob down"); }, write: async () => false };
  const d = harness({ store: broken });
  assert.equal((await submitAdobeJob({ headers: owner(), body: autoTone }, d.deps)).status, 503);
  assert.equal(c.calls.length + d.calls.length, 0);
});

test("deployed runtimes without shared storage refuse Adobe jobs (no per-instance counters)", async () => {
  process.env.VERCEL = "1";
  assert.equal(resolveDurableStore(), null);
  const { deps, calls } = harness({ store: resolveDurableStore() });
  assert.equal((await submitAdobeJob({ headers: owner(), body: autoTone }, deps)).status, 503);
  assert.equal(calls.length, 0);
  process.env.BLOB_READ_WRITE_TOKEN = "vercel_blob_rw_synthetic_0000";
  assert.equal(resolveDurableStore()?.kind, "vercel-blob");
  delete process.env.VERCEL;
  delete process.env.BLOB_READ_WRITE_TOKEN;
  assert.equal(resolveDurableStore()?.kind, "memory"); // local development only
});

test("Adobe failures return generic errors without upstream detail", async () => {
  const failing = harness({
    fetchImpl: (async () => Response.json({ error: "client_secret=leaked" }, { status: 400 })) as typeof fetch,
  });
  const res = await submitAdobeJob({ headers: owner(), body: autoTone }, failing.deps);
  assert.equal(res.status, 502);
  assert.doesNotMatch(JSON.stringify(res.body), /leaked|client_secret/);
  const tokenFail = harness({ getAccessToken: async () => { throw new Error("IMS said client_secret=abc"); } });
  const res2 = await submitAdobeJob({ headers: owner(), body: autoTone }, tokenFail.deps);
  assert.equal(res2.status, 502);
  assert.doesNotMatch(JSON.stringify(res2.body), /client_secret/);
});
