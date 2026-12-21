/**
 * Shared (cross-instance) metering on the Vercel Blob adapter.
 *
 * The real @vercel/blob SDK runs against an in-test fake of the Blob HTTP API
 * that implements ETag compare-and-swap (x-if-match → 412 precondition_failed,
 * x-allow-overwrite: 0 → conflict). No real Blob store is contacted.
 */
import assert from "node:assert/strict";
import crypto from "node:crypto";
import test, { after, afterEach, beforeEach } from "node:test";
import { MockAgent, getGlobalDispatcher, setGlobalDispatcher } from "undici";
import { consumeQuota, createBlobStore, resolveDurableStore } from "../api/_adobe/durableStore.ts";
import { meterSearch } from "../api/_lib/searchMeter.ts";

const STORE_ID = "syntheticmeter";
const keys = ["BLOB_READ_WRITE_TOKEN", "VERCEL_BLOB_RETRIES", "VERCEL_BLOB_API_URL", "VERCEL", "NODE_ENV"];
const saved = Object.fromEntries(keys.map((k) => [k, process.env[k]]));
new Response();
const originalDispatcher = getGlobalDispatcher();
const agent = new MockAgent();
agent.disableNetConnect();
setGlobalDispatcher(agent);
after(async () => {
  setGlobalDispatcher(originalDispatcher);
  await agent.close();
});

/** Minimal Blob HTTP fake with ETag semantics. */
const objects = new Map<string, { body: string; etag: string }>();
let failReads = false;
let etagSeq = 0;
const requests: { method: string; path: string; headers: Record<string, string> }[] = [];

function headerMap(h: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  if (Array.isArray(h)) for (let i = 0; i < h.length; i += 2) out[String(h[i]).toLowerCase()] = String(h[i + 1]);
  else if (h && typeof h === "object") for (const [k, v] of Object.entries(h)) out[k.toLowerCase()] = String(v);
  return out;
}

beforeEach(() => {
  objects.clear();
  requests.length = 0;
  failReads = false;
  process.env.BLOB_READ_WRITE_TOKEN = `vercel_blob_rw_${STORE_ID}_${crypto.randomBytes(16).toString("hex")}`;
  process.env.VERCEL_BLOB_RETRIES = "0";
  process.env.VERCEL_BLOB_API_URL = "https://blob.vercel-storage.com";
  const api = agent.get("https://blob.vercel-storage.com");
  api.intercept({ method: "PUT", path: (p: string) => p.startsWith("/?pathname=") }).reply((opts): any => {
    const headers = headerMap(opts.headers);
    const pathname = new URL(`https://x${opts.path}`).searchParams.get("pathname") || "";
    requests.push({ method: "PUT", path: pathname, headers });
    const existing = objects.get(pathname);
    if (headers["x-if-match"] && existing?.etag !== headers["x-if-match"]) {
      return { statusCode: 412, data: { error: { code: "precondition_failed", message: "ETag mismatch" } } };
    }
    if (headers["x-allow-overwrite"] === "0" && existing) {
      return { statusCode: 400, data: { error: { code: "bad_request", message: "This blob already exists" } } };
    }
    etagSeq += 1;
    const etag = `"e${etagSeq}"`;
    objects.set(pathname, { body: String(opts.body), etag });
    const url = `https://${STORE_ID}.private.blob.vercel-storage.com/${pathname}`;
    return {
      statusCode: 200,
      data: { pathname, url, downloadUrl: `${url}?download=1`, contentType: "application/json", contentDisposition: "attachment", etag },
    };
  }).persist();
  agent.get(`https://${STORE_ID}.private.blob.vercel-storage.com`)
    .intercept({ method: "GET", path: () => true })
    .reply((opts): any => {
      const pathname = decodeURIComponent(new URL(`https://x${opts.path}`).pathname.slice(1));
      requests.push({ method: "GET", path: pathname, headers: headerMap(opts.headers) });
      if (failReads) return { statusCode: 503, data: "unavailable" };
      const hit = objects.get(pathname);
      if (!hit) return { statusCode: 404, data: "not found" };
      return { statusCode: 200, data: hit.body, responseOptions: { headers: { etag: hit.etag, "content-type": "application/json" } } };
    }).persist();
});
afterEach(() => {
  for (const k of keys) {
    if (saved[k] === undefined) delete process.env[k];
    else process.env[k] = saved[k];
  }
});

test("Blob adapter uses private access, ETag conditional writes and create-only semantics", async () => {
  const store = createBlobStore("selftest-ns");
  assert.equal(await store.read("a/b"), null);
  assert.equal(await store.write("a/b", { count: 1 }, { etag: null }), true);
  const first = requests.at(-1)!;
  assert.equal(first.path, "selftest-ns/a/b.json");
  assert.equal(first.headers["x-allow-overwrite"], "0");
  assert.equal(first.headers["x-vercel-blob-access"], "private");
  // A second create-only write is a conflict, not an overwrite.
  assert.equal(await store.write("a/b", { count: 99 }, { etag: null }), false);
  const read = await store.read<{ count: number }>("a/b");
  assert.deepEqual(read?.value, { count: 1 });
  // Stale ETag → precondition failure → false; current ETag → success.
  assert.equal(await store.write("a/b", { count: 2 }, { etag: '"stale"' }), false);
  assert.equal(await store.write("a/b", { count: 2 }, { etag: read!.etag }), true);
  assert.equal(requests.at(-1)!.headers["x-if-match"], read!.etag);
  assert.deepEqual((await store.read<{ count: number }>("a/b"))?.value, { count: 2 });
  // Keys cannot escape the namespace.
  await assert.rejects(() => store.read("../cms/media-store"), /Invalid store key/);
  await assert.rejects(() => store.write("/abs", {}, { etag: null }), /Invalid store key/);
});

test("concurrent increments from separate instances never over-admit", async () => {
  // Two adapters (two instances) racing on the same counter with limit 5.
  const a = createBlobStore("selftest-ns");
  const b = createBlobStore("selftest-ns");
  const results = await Promise.all(
    Array.from({ length: 12 }, (_, i) => consumeQuota(i % 2 ? a : b, "rate/1/global", 5)),
  );
  const admitted = results.filter(Boolean).length;
  const final = await a.read<{ count: number }>("rate/1/global");
  assert.ok(admitted >= 1 && admitted <= 5, `admitted ${admitted}`);
  assert.equal(final?.value.count, admitted, "every admission is recorded exactly once");
});

test("search metering: per-client, global and daily limits shared across instances", async () => {
  const limits = { perClientPerMinute: 2, globalPerMinute: 3, dailyBudget: 4 };
  const now = Date.UTC(2026, 11, 12, 9, 0, 0);
  const i1 = createBlobStore("search-metering");
  const i2 = createBlobStore("search-metering");
  assert.equal(await meterSearch(i1, "203.0.113.5", limits, now), "allowed");
  assert.equal(await meterSearch(i2, "203.0.113.5", limits, now), "allowed");
  assert.equal(await meterSearch(i1, "203.0.113.5", limits, now), "rate_limited");
  assert.equal(await meterSearch(i2, "198.51.100.7", limits, now), "allowed");
  assert.equal(await meterSearch(i1, "198.51.100.8", limits, now), "rate_limited"); // global 3
  assert.equal(await meterSearch(i1, "198.51.100.8", limits, now + 60_000), "allowed"); // new minute, budget 4
  assert.equal(await meterSearch(i2, "198.51.100.9", limits, now + 60_000), "budget_exhausted");
  // Raw client addresses are never stored.
  assert.ok([...objects.keys()].every((k) => !k.includes("203.0.113.5") && !k.includes("198.51.100")));
});

test("search metering fails closed: storage outage, no shared store when deployed", async () => {
  const limits = { perClientPerMinute: 5, globalPerMinute: 5, dailyBudget: 5 };
  failReads = true;
  assert.equal(await meterSearch(createBlobStore("search-metering"), "c", limits), "unavailable");
  assert.equal(await meterSearch(null, "c", limits), "unavailable");
  delete process.env.BLOB_READ_WRITE_TOKEN;
  process.env.VERCEL = "1";
  assert.equal(resolveDurableStore(process.env, "search-metering"), null);
  delete process.env.VERCEL;
  process.env.NODE_ENV = "production";
  assert.equal(resolveDurableStore(process.env, "search-metering"), null);
});

test("local memory store persists between resolutions (revocations survive)", async () => {
  const saved = { token: process.env.BLOB_READ_WRITE_TOKEN, vercel: process.env.VERCEL, env: process.env.NODE_ENV };
  delete process.env.BLOB_READ_WRITE_TOKEN;
  delete process.env.VERCEL;
  process.env.NODE_ENV = "development";
  try {
    const first = resolveDurableStore(process.env, "media-auth/preview-reuse-test");
    assert.ok(first);
    assert.equal(await first.write("revoked/abc", { revokedAt: "now" }, { etag: null }), true);
    const second = resolveDurableStore(process.env, "media-auth/preview-reuse-test");
    assert.equal(second, first);
    assert.notEqual(await second!.read("revoked/abc"), null);
    assert.notEqual(resolveDurableStore(process.env, "other-prefix-reuse-test"), first);
  } finally {
    if (saved.token === undefined) delete process.env.BLOB_READ_WRITE_TOKEN; else process.env.BLOB_READ_WRITE_TOKEN = saved.token;
    if (saved.vercel === undefined) delete process.env.VERCEL; else process.env.VERCEL = saved.vercel;
    if (saved.env === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = saved.env;
  }
});

test("full local memory store fails closed instead of resetting live counters", async () => {
  const { createMemoryStore, MEMORY_STORE_IDLE_MS } = await import("../api/_adobe/durableStore.ts");
  let clock = 1_000_000;
  const store = createMemoryStore(50, () => clock);
  // Global login limit reached for this window.
  for (let i = 0; i < 3; i += 1) assert.equal(await consumeQuota(store, "login/1/global", 3), true);
  assert.equal(await consumeQuota(store, "login/1/global", 3), false);
  // Flood with spoofed client keys until the store is full.
  let accepted = 0;
  for (let i = 0; i < 500; i += 1) if (await consumeQuota(store, `login/1/client-${i}`, 5)) accepted += 1;
  assert.equal(accepted, 49); // capacity 50 including the global counter; extra keys refused
  // The global throttle was not reset by the flood.
  assert.equal((await store.read<{ count: number }>("login/1/global"))?.value.count, 3);
  assert.equal(await consumeQuota(store, "login/1/global", 3), false);
  // Logout revocations are still recorded when full.
  assert.equal(await store.write("revoked/abc", { exp: 1 }, { etag: null }), true);
  // After the longest quota window has passed, idle counters are pruned and new keys fit again.
  clock += MEMORY_STORE_IDLE_MS + 1;
  assert.equal(await consumeQuota(store, "login/999/client-new", 5), true);
  assert.notEqual(await store.read("revoked/abc"), null);
});
