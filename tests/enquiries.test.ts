import assert from "node:assert/strict";
import crypto from "node:crypto";
import test from "node:test";
import { createEnquiryHandler } from "../api/enquiries.ts";
import { ENQUIRY_WINDOW_MS, meterEnquiry } from "../api/_enquiryMeter.ts";
import { createMemoryStore } from "../api/_adobe/durableStore.ts";

const key = Buffer.alloc(32, 7);
const now = new Date("2026-12-01T10:00:00.000Z");
const env = {
  ENQUIRY_PRIVATE_BLOB_TOKEN: "synthetic-test-token",
  ENQUIRY_ENCRYPTION_KEY: key.toString("base64"),
  ENQUIRY_PRIVACY_NOTICE_VERSION: "synthetic-test-version",
  VERCEL_ENV: "preview",
};
const valid = {
  fullName: "Synthetic Test",
  email: "synthetic@example.invalid",
  phone: "",
  interest: "viewing",
  preferredDate: "2026-12-02",
  message: "Synthetic QA only.",
  privacyAccepted: true,
  marketingConsent: false,
  consentTimestamp: "2000-01-01T00:00:00.000Z",
  lang: "en",
};

async function invoke(
  body: unknown,
  options: { env?: NodeJS.ProcessEnv; failWrite?: boolean; method?: string; contentType?: string; meter?: typeof meterEnquiry } = {},
) {
  const writes: { path: string; sealed: string; token: string }[] = [];
  const headers: Record<string, string> = {};
  let status = 0;
  let payload: any;
  const response = {
    setHeader(k: string, v: string) { headers[k] = v; },
    status(code: number) { status = code; return this; },
    json(value: unknown) { payload = value; return this; },
  };
  const handler = createEnquiryHandler({
    env: options.env ?? env,
    now: () => now,
    meter: options.meter ?? (async () => ({ allowed: true })),
    persist: async (path, sealed, token) => {
      if (options.failWrite) throw new Error("synthetic private storage failure");
      writes.push({ path, sealed, token });
    },
  });
  await handler({
    method: options.method ?? "POST",
    headers: { "content-type": options.contentType ?? "application/json" },
    body,
  }, response);
  return { status, payload, headers, writes };
}

test("successful write is private, encrypted, versioned and server-timestamped", async () => {
  const r = await invoke(valid);
  assert.equal(r.status, 200);
  assert.equal(r.payload.persisted, true);
  assert.equal(r.writes.length, 1);
  assert.match(r.writes[0].path, /^enquiries\/preview\/TCH-20261201-[A-F0-9-]{36}\.enc\.json$/);
  assert.ok(!r.writes[0].sealed.includes(valid.email));
  const envelope = JSON.parse(r.writes[0].sealed);
  assert.equal(envelope.v, 3);
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, Buffer.from(envelope.iv, "base64"));
  decipher.setAuthTag(Buffer.from(envelope.tag, "base64"));
  const record = JSON.parse(Buffer.concat([decipher.update(Buffer.from(envelope.ciphertext, "base64")), decipher.final()]).toString("utf8"));
  assert.equal(record.consentTimestamp, now.toISOString());
  assert.equal(record.privacyNoticeVersion, env.ENQUIRY_PRIVACY_NOTICE_VERSION);
  assert.equal(record.marketingConsent, false);
  assert.equal(record.preferredDate, valid.preferredDate);
  assert.equal(record.interest, "viewing");
  assert.equal(r.headers["Cache-Control"], "no-store, max-age=0");
});

test("rejects invalid types, consent, interest, dates and oversized bodies", async () => {
  for (const body of [
    null, [], "{", { ...valid, fullName: {} }, { ...valid, privacyAccepted: "true" },
    { ...valid, interest: "anything" }, { ...valid, preferredDate: "2026-02-30" },
    { ...valid, preferredDate: "2026-12-01" }, { ...valid, interest: "land" },
    { ...valid, message: "x".repeat(2001) }, { ...valid, extra: "x".repeat(33000) },
    { ...valid, marketingConsent: "false" }, { ...valid, phone: 12345678 },
  ]) {
    const r = await invoke(body);
    assert.equal(r.status, 400);
    assert.equal(r.writes.length, 0);
  }
});

test("missing or malformed storage configuration fails closed", async () => {
  for (const config of [
    {}, { ...env, ENQUIRY_ENCRYPTION_KEY: "invalid" },
    { ...env, ENQUIRY_PRIVATE_BLOB_TOKEN: "" }, { ...env, ENQUIRY_PRIVACY_NOTICE_VERSION: "" },
  ]) {
    const r = await invoke(valid, { env: config });
    assert.equal(r.status, 503);
    assert.equal(r.payload.ok, false);
    assert.equal(r.writes.length, 0);
  }
});

test("storage failure never returns a receipt or exposes internal errors", async () => {
  const r = await invoke(valid, { failWrite: true });
  assert.equal(r.status, 503);
  assert.equal(r.payload.ok, false);
  assert.equal(r.payload.referenceId, undefined);
  assert.ok(!JSON.stringify(r.payload).includes("synthetic private storage failure"));
});

test("rejects unsupported methods and media types", async () => {
  assert.equal((await invoke(valid, { method: "GET" })).status, 405);
  assert.equal((await invoke(valid, { contentType: "text/plain" })).status, 415);
});

test("land interest permits no viewing date; references are unique", async () => {
  const body = { ...valid, interest: "land", preferredDate: null, marketingConsent: true };
  const a = await invoke(body);
  const b = await invoke(body);
  assert.equal(a.status, 200);
  assert.equal(b.status, 200);
  assert.notEqual(a.payload.referenceId, b.payload.referenceId);
});

test("shared enquiry quotas limit clients and reset in the next window", async () => {
  const store = createMemoryStore();
  const req = { socket: { remoteAddress: "192.0.2.1" } };
  const time = now.getTime();
  for (let i = 0; i < 5; i++) {
    assert.deepEqual(await meterEnquiry(req, env, key, time, store), { allowed: true });
  }
  const blocked = await meterEnquiry(req, env, key, time, store);
  assert.equal(blocked.allowed, false);
  if (!blocked.allowed) assert.equal(blocked.reason, "rate_limited");
  assert.deepEqual(await meterEnquiry(req, env, key, time + ENQUIRY_WINDOW_MS, store), { allowed: true });
  assert.deepEqual(await meterEnquiry(req, env, key, time, null), { allowed: false, reason: "unavailable" });
});

test("rate-limited and unavailable requests never persist an enquiry", async () => {
  const limited = await invoke(valid, {
    meter: async () => ({ allowed: false, reason: "rate_limited", retryAfterSeconds: 30 }),
  });
  assert.equal(limited.status, 429);
  assert.equal(limited.headers["Retry-After"], "30");
  assert.equal(limited.writes.length, 0);
  const unavailable = await invoke(valid, {
    meter: async () => ({ allowed: false, reason: "unavailable" }),
  });
  assert.equal(unavailable.status, 503);
  assert.equal(unavailable.writes.length, 0);
});

test("shared enquiry quota enforces a global limit across clients", async () => {
  const store = createMemoryStore();
  for (let i = 0; i < 120; i++) {
    const req = { socket: { remoteAddress: `192.0.2.${i}` } };
    assert.equal((await meterEnquiry(req, env, key, now.getTime(), store)).allowed, true);
  }
  const result = await meterEnquiry({ socket: { remoteAddress: "198.51.100.1" } }, env, key, now.getTime(), store);
  assert.equal(result.allowed, false);
});

test("concurrent submissions never exceed the client quota", async () => {
  const store = createMemoryStore();
  const req = { socket: { remoteAddress: "192.0.2.22" } };
  const results = await Promise.all(Array.from({ length: 20 }, () =>
    meterEnquiry(req, env, key, now.getTime(), store)));
  assert.ok(results.filter(r => r.allowed).length <= 5);
  assert.ok(results.some(r => r.allowed));
  const record = await store.read<{ count: number }>("window/current");
  assert.equal(record?.value.count, results.filter(r => r.allowed).length);
});

test("corrupt or future quota records fail closed", async () => {
  const store = createMemoryStore();
  await store.write("window/current", { window: Math.floor(now.getTime() / ENQUIRY_WINDOW_MS) + 1, count: 0, clients: {} }, { etag: null });
  assert.deepEqual(await meterEnquiry({}, env, key, now.getTime(), store), { allowed: false, reason: "unavailable" });
});
