/**
 * OPT-IN live Vercel Blob self-test (not part of `npm test` or CI).
 *
 * Runs only when BLOB_LIVE_TEST=1 and BLOB_READ_WRITE_TOKEN are set. Use a
 * DEDICATED test Blob store, never the production store. Everything is written
 * under an isolated, random `phase03-selftest/<uuid>/` namespace with private
 * access and deleted at the end.
 *
 *   BLOB_LIVE_TEST=1 BLOB_READ_WRITE_TOKEN=<test-store token> \
 *     npx tsx --test tests/blob-live.selftest.ts
 */
import assert from "node:assert/strict";
import crypto from "node:crypto";
import test, { after } from "node:test";
import { del, get, list } from "@vercel/blob";
import { consumeQuota, createBlobStore } from "../api/_adobe/durableStore.ts";
import { getAdobeJobStatus, submitAdobeJob } from "../api/_adobe/jobs.ts";
import { createSessionToken, MEDIA_SESSION_COOKIE } from "../api/_media/lib/auth.ts";
import { meterSearch } from "../api/_lib/searchMeter.ts";

const enabled = process.env.BLOB_LIVE_TEST === "1" && Boolean((process.env.BLOB_READ_WRITE_TOKEN || "").trim());
const ns = `phase03-selftest/${crypto.randomUUID()}`;
const opts = { skip: enabled ? false : "set BLOB_LIVE_TEST=1 and a dedicated test BLOB_READ_WRITE_TOKEN" };

after(async () => {
  if (!enabled) return;
  const { blobs } = await list({ prefix: `${ns}/` });
  if (blobs.length) await del(blobs.map((b) => b.url));
  const left = await list({ prefix: `${ns}/` });
  assert.equal(left.blobs.length, 0, "self-test namespace cleaned up");
});

test("live: private objects, ETag CAS and create-only writes", opts, async () => {
  const store = createBlobStore(`${ns}/kv`);
  assert.equal(await store.read("probe"), null);
  assert.equal(await store.write("probe", { count: 1 }, { etag: null }), true);
  assert.equal(await store.write("probe", { count: 9 }, { etag: null }), false, "create-only must not overwrite");
  const cur = await store.read<{ count: number }>("probe");
  assert.deepEqual(cur?.value, { count: 1 });
  assert.equal(await store.write("probe", { count: 2 }, { etag: '"stale-etag"' }), false, "stale ETag rejected");
  assert.equal(await store.write("probe", { count: 2 }, { etag: cur!.etag }), true);
  // The object is private: an unauthenticated fetch of its URL is refused.
  const meta = await get(`${ns}/kv/probe.json`, { access: "private", useCache: false });
  assert.ok(meta && meta.statusCode === 200);
  const anon = await fetch(meta.blob.url, { headers: {} });
  assert.notEqual(anon.status, 200, "private blob must not be publicly readable");
});

test("live: concurrent increments never over-admit", opts, async () => {
  const a = createBlobStore(`${ns}/kv`);
  const b = createBlobStore(`${ns}/kv`);
  const results = await Promise.all(Array.from({ length: 10 }, (_, i) => consumeQuota(i % 2 ? a : b, "race", 4)));
  const admitted = results.filter(Boolean).length;
  const final = await a.read<{ count: number }>("race");
  assert.ok(admitted <= 4);
  assert.equal(final?.value.count, admitted);
});

test("live: search metering and Adobe job ownership on real storage", opts, async () => {
  const meter = createBlobStore(`${ns}/search`);
  const limits = { perClientPerMinute: 1, globalPerMinute: 5, dailyBudget: 5 };
  assert.equal(await meterSearch(meter, "client-a", limits), "allowed");
  assert.equal(await meterSearch(meter, "client-a", limits), "rate_limited");

  process.env.MEDIA_ADMIN_PASSWORD ||= crypto.randomBytes(16).toString("hex");
  process.env.MEDIA_SESSION_SECRET ||= crypto.randomBytes(32).toString("hex");
  const cookie = (email: string) => ({ cookie: `${MEDIA_SESSION_COOKIE}=${createSessionToken({ email, role: "owner", name: "Selftest" })}` });
  // Adobe itself is faked: this checks storage-backed ownership, not Adobe.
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
