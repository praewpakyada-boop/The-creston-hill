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
import { setSessionStoreForTests } from "../api/_media/lib/sessionGuard.ts";

const keys = ["MEDIA_ADMIN_PASSWORD", "MEDIA_SESSION_SECRET", "VERCEL", "NODE_ENV", "BLOB_READ_WRITE_TOKEN"];
const saved = Object.fromEntries(keys.map((k) => [k, process.env[k]]));
beforeEach(() => {
  process.env.MEDIA_ADMIN_PASSWORD = crypto.randomBytes(24).toString("hex");
  process.env.MEDIA_SESSION_SECRET = crypto.randomBytes(32).toString("hex");
  process.env.VERCEL = "1";
  delete process.env.NODE_ENV;
  delete process.env.BLOB_READ_WRITE_TOKEN;
  setSessionStoreForTests(createMemoryStore());
});
afterEach(() => {
  setSessionStoreForTests(undefined);
  for (const k of keys) {
    if (saved[k] === undefined) delete process.env[k];
    else process.env[k] = saved[k];
  }
});

const SRC = "https://creston-studio.s3.ap-southeast-1.amazonaws.com/source.jpg?X-Amz-Signature=x";
const FF_JOB = "ff00112233445566";

function cookieFor(email: string) {
  return { cookie: `${MEDIA_SESSION_COOKIE}=${createSessionToken({ email, role: "owner", name: "Synthetic" })}` };
}
const owner = () => cookieFor("owner@example.invalid");

function harness(overrides: Partial<AdobeJobDeps> = {}) {
  const calls: { url: string; init: RequestInit }[] = [];
  const fetchImpl = (async (url: string, init: RequestInit = {}) => {
    calls.push({ url: String(url), init });
    if (String(url).endsWith("/v3/images/expand-async")) {
      return Response.json({ jobId: FF_JOB, statusUrl: "https://evil.example/status", cancelUrl: "https://evil.example/cancel" }, { status: 202 });
    }
    if (String(url).includes("/v3/status/")) {
      return Response.json({ status: "succeeded", jobId: FF_JOB, result: { outputs: [{ seed: 1, image: { url: "https://pre-signed.example/out.png" } }] } });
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

const expand = { operation: "firefly.expand", input: { sourceUrl: SRC, width: 2880, height: 1234 } };

test("unauthenticated requests are refused before any Adobe call", async () => {
  const { deps, calls } = harness();
  assert.equal((await submitAdobeJob({ headers: {}, body: expand }, deps)).status, 401);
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
    assert.equal((await submitAdobeJob({ headers: { cookie }, body: expand }, deps)).status, 401);
    assert.equal((await getAdobeJobStatus({ headers: { cookie }, query: { jobId: crypto.randomUUID() } }, deps)).status, 401);
  }
  // A session signed with a different secret (e.g. after rotation) is also refused.
  process.env.MEDIA_SESSION_SECRET = crypto.randomBytes(32).toString("hex");
  assert.equal((await submitAdobeJob({ headers: { cookie: valid }, body: expand }, deps)).status, 401);
  assert.equal(calls.length, 0);
});

test("unsupported operations and legacy endpoint-style requests are rejected", async () => {
  const { deps, calls } = harness();
  for (const body of [
    { operation: "photoshop.anything", input: { sourceUrl: SRC } },
    // Lightroom API (lrService) is end-of-life (2026-07-31) and is not offered.
    { operation: "lightroom.autoTone", input: { sourceUrl: SRC } },
    { operation: "lightroom.applyPreset", input: { sourceUrl: SRC } },
    { operation: "__proto__", input: {} },
    { operation: "toString", input: {} },
    { endpoint: "https://image.adobe.io/pie/psdService/actions", payload: {} },
    { ...expand, endpoint: "https://evil.example" },
  ]) {
    assert.equal((await submitAdobeJob({ headers: owner(), body }, deps)).status, 400, JSON.stringify(body));
  }
  assert.equal(calls.length, 0);
});

test("unapproved destination hosts, schemes and URL tricks are rejected", async () => {
  const { deps, calls } = harness();
  for (const url of [
    "http://bucket.s3.amazonaws.com/a.jpg",
    // Vercel Blob is not a domain Firefly accepts for input images.
    "https://abc123.private.blob.vercel-storage.com/a.jpg",
    "https://169.254.169.254/latest/meta-data/",
    "https://127.0.0.1/a.jpg",
    "https://[::1]/a.jpg",
    "https://localhost/a.jpg",
    "https://evil.example/a.jpg",
    "https://firefly-api.adobe.io/v3/images/expand-async",
    "https://amazonaws.com.evil.example/a.jpg",
    "https://evilamazonaws.com/a.jpg",
    "https://user:pass@bucket.s3.amazonaws.com/a.jpg",
    "https://bucket.s3.amazonaws.com:8443/a.jpg",
    "file:///etc/passwd",
    "javascript:alert(1)",
    `https://bucket.s3.amazonaws.com/${"a".repeat(2100)}`,
  ]) {
    const res = await submitAdobeJob({ headers: owner(), body: { ...expand, input: { ...expand.input, sourceUrl: url } } }, deps);
    assert.equal(res.status, 400, url);
  }
  assert.equal(calls.length, 0);
  // Every domain Firefly documents is accepted.
  for (const url of [
    "https://bucket.s3.amazonaws.com/a.jpg",
    "https://acct.blob.core.windows.net/c/a.jpg",
    "https://dl.dropboxusercontent.com/a.jpg",
    "https://storage.googleapis.com/bucket/a.jpg",
  ]) {
    const res = await submitAdobeJob({ headers: owner(), body: { ...expand, input: { ...expand.input, sourceUrl: url } } }, deps);
    assert.equal(res.status, 202, url);
  }
});

test("malformed payloads, unexpected parameters and oversized bodies are rejected", async () => {
  const { deps, calls } = harness();
  const bad: unknown[] = [
    null, "string", [expand], { operation: "firefly.expand" },
    { operation: "firefly.expand", input: [] },
    { operation: "firefly.expand", input: { sourceUrl: SRC } },
    { operation: "firefly.expand", input: { sourceUrl: SRC, width: 2880, height: 1200, extra: 1 } },
    { operation: "firefly.expand", input: { sourceUrl: SRC, width: 2880, height: 1200, outputUrl: SRC } },
    { operation: "firefly.expand", input: { sourceUrl: SRC, width: 4000, height: 1200 } },
    { operation: "firefly.expand", input: { sourceUrl: SRC, width: 0, height: 1200 } },
    { operation: "firefly.expand", input: { sourceUrl: SRC, width: 2880, height: 1200, prompt: "   " } },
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

test("valid authorised operations call only the fixed Adobe endpoints (Firefly v3 schema)", async () => {
  const { deps, calls } = harness();
  const ff = await submitAdobeJob({ headers: owner(), body: { operation: "firefly.expand", input: { sourceUrl: SRC, width: 2880, height: 1234, prompt: "Khao Yai ridgeline mist", numVariations: 2 } } }, deps);
  assert.equal(ff.status, 202);
  assert.match(String(ff.body.jobId), /^[0-9a-f-]{36}$/);
  assert.equal(calls[0].url, "https://firefly-api.adobe.io/v3/images/expand-async");
  assert.equal(calls[0].init.redirect, "error");
  const headers = calls[0].init.headers as Record<string, string>;
  assert.equal(headers.Authorization, "Bearer synthetic-ims-token");
  assert.equal(headers["x-api-key"], "synthetic-client-id");
  // Body matches the Firefly v3 expand-async request schema.
  assert.deepEqual(JSON.parse(String(calls[0].init.body)), {
    image: { source: { url: SRC } },
    size: { width: 2880, height: 1234 },
    numVariations: 2,
    prompt: "Khao Yai ridgeline mist",
  });
  // Credentials stay server-side: nothing secret is echoed to the browser.
  assert.doesNotMatch(JSON.stringify(ff.body), /synthetic-ims-token|synthetic-client-id|adobe\.io/);

  // Firefly's own statusUrl in the response is ignored; the server builds it from the job id.
  const ffStatus = await getAdobeJobStatus({ headers: owner(), query: { jobId: String(ff.body.jobId) } }, deps);
  assert.equal(ffStatus.status, 200);
  assert.equal(ffStatus.body.status, "succeeded");
  assert.equal(calls[1].url, `https://firefly-api.adobe.io/v3/status/${FF_JOB}`);
  assert.deepEqual(ffStatus.body.outputs, ["https://pre-signed.example/out.png"]);
});

test("unknown Firefly status values are not passed through", async () => {
  const { deps } = harness({
    fetchImpl: (async (url: string) =>
      String(url).endsWith("expand-async")
        ? Response.json({ jobId: FF_JOB, statusUrl: "x", cancelUrl: "y" }, { status: 202 })
        : Response.json({ status: "<script>", jobId: FF_JOB, result: { outputs: [{ image: { url: "https://x.example/a" } }] } })) as typeof fetch,
  });
  const created = await submitAdobeJob({ headers: owner(), body: expand }, deps);
  const res = await getAdobeJobStatus({ headers: owner(), query: { jobId: String(created.body.jobId) } }, deps);
  assert.equal(res.body.status, "unknown");
  assert.deepEqual(res.body.outputs, []);
});

test("job status is bound to the session that created the job", async () => {
  const { deps, calls } = harness();
  const created = await submitAdobeJob({ headers: owner(), body: expand }, deps);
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
  for (const inst of [a, b, a, b]) results.push((await submitAdobeJob({ headers: owner(), body: expand }, inst.deps)).status);
  assert.deepEqual(results, [202, 202, 202, 429]); // per-owner limit 3 across both instances
  // Another owner hits the global per-minute limit (4) after one job.
  const other = cookieFor("second@example.invalid");
  assert.equal((await submitAdobeJob({ headers: other, body: expand }, b.deps)).status, 202);
  assert.equal((await submitAdobeJob({ headers: other, body: expand }, a.deps)).status, 429);
  // Next minute: rate limits reset, but the daily budget (5) is already at 4, then exhausted.
  const next = harness({ store: shared, limits, now: () => now + 60_000 });
  assert.equal((await submitAdobeJob({ headers: owner(), body: expand }, next.deps)).status, 202);
  const over = await submitAdobeJob({ headers: owner(), body: expand }, next.deps);
  assert.equal(over.status, 429);
  assert.match(String(over.body.detail), /budget/);
  assert.equal(a.calls.length + b.calls.length + next.calls.length, 5);
});

test("metering fails closed on write contention or store failure", async () => {
  const base = createMemoryStore();
  const contended: DurableJsonStore = { kind: "memory", read: base.read, write: async () => false };
  const c = harness({ store: contended });
  assert.equal((await submitAdobeJob({ headers: owner(), body: expand }, c.deps)).status, 429);
  const broken: DurableJsonStore = { kind: "vercel-blob", read: async () => { throw new Error("blob down"); }, write: async () => false };
  const d = harness({ store: broken });
  assert.equal((await submitAdobeJob({ headers: owner(), body: expand }, d.deps)).status, 503);
  assert.equal(c.calls.length + d.calls.length, 0);
});

test("deployed runtimes without shared storage refuse Adobe jobs (no per-instance counters)", async () => {
  process.env.VERCEL = "1";
  assert.equal(resolveDurableStore(), null);
  const { deps, calls } = harness({ store: resolveDurableStore() });
  assert.equal((await submitAdobeJob({ headers: owner(), body: expand }, deps)).status, 503);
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
  const res = await submitAdobeJob({ headers: owner(), body: expand }, failing.deps);
  assert.equal(res.status, 502);
  assert.doesNotMatch(JSON.stringify(res.body), /leaked|client_secret/);
  const tokenFail = harness({ getAccessToken: async () => { throw new Error("IMS said client_secret=abc"); } });
  const res2 = await submitAdobeJob({ headers: owner(), body: expand }, tokenFail.deps);
  assert.equal(res2.status, 502);
  assert.doesNotMatch(JSON.stringify(res2.body), /client_secret/);
});
