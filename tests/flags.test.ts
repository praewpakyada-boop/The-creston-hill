import { test } from "node:test";
import assert from "node:assert/strict";
import { defaults, FEATURE_KEYS, getProviderData, resolveCandidateFlags } from "../api/_flags/register.js";
import { discoveryHandler, ownerFlagsHandler } from "../api/_flags/handlers.js";

function capture() {
  const result = { code: 0, body: undefined as unknown, headers: {} as Record<string, string> };
  return { result, res: {
    setHeader(name: string, value: string) { result.headers[name] = value; },
    status(code: number) { result.code = code; return { json(body: unknown) { result.body = body; } }; },
  } };
}
test("register has ten unique default-off definitions", () => {
  assert.equal(FEATURE_KEYS.length, 10);
  assert.equal(new Set(FEATURE_KEYS).size, 10);
  assert.deepEqual(Object.keys(getProviderData().definitions), FEATURE_KEYS);
  assert.ok(Object.values(defaults()).every(value => value === false));
});
test("production, development and anonymous preview never consult provider", async () => {
  let calls = 0;
  const evaluate = async () => { calls++; return true; };
  for (const env of ["production", "development", undefined]) {
    assert.deepEqual(await resolveCandidateFlags(true, env ?? "", evaluate), defaults());
  }
  assert.deepEqual(await resolveCandidateFlags(false, "preview", evaluate), defaults());
  assert.equal(calls, 0);
});
test("verified preview owner receives only boolean true from provider; errors fail closed", async () => {
  const values = await resolveCandidateFlags(true, "preview", async key => {
    if (key === "owner-editor") return true;
    if (key === "owner-operations") throw new Error("down");
    return "true";
  });
  assert.deepEqual(values, { ...defaults(), "owner-editor": true });
});
test("discovery denies missing/invalid authorization and rejects mutation verbs", async () => {
  for (const method of ["GET", "POST"]) {
    const { result, res } = capture();
    await discoveryHandler({ method }, res, async () => false);
    assert.equal(result.code, method === "GET" ? 401 : 405);
    assert.equal(result.body, null);
    assert.match(result.headers["Cache-Control"], /no-store/);
  }
  const { result, res } = capture();
  await discoveryHandler({ method: "GET", headers: { authorization: "Bearer invalid" } }, res, async () => { throw Error(); });
  assert.equal(result.code, 401);
});
test("authenticated discovery returns only static flag definitions", async () => {
  const { result, res } = capture();
  await discoveryHandler({ method: "GET", headers: { authorization: "Bearer verified" } }, res, async () => true);
  assert.equal(result.code, 200);
  assert.deepEqual(result.body, getProviderData());
  assert.ok(result.headers["x-flags-sdk-version"]);
});
test("owner endpoint denies anonymous and non-preview, and never evaluates before authorization", async () => {
  const original = process.env.VERCEL_ENV;
  let evaluations = 0;
  const resolve = async () => { evaluations++; return defaults(); };
  try {
    process.env.VERCEL_ENV = "preview";
    const first = capture();
    await ownerFlagsHandler({ method: "GET" }, first.res, async () => false, resolve);
    assert.equal(first.result.code, 401);
    const denied = capture();
    await ownerFlagsHandler({ method: "GET" }, denied.res, async () => { throw Error(); }, resolve);
    assert.equal(denied.result.code, 401);
    process.env.VERCEL_ENV = "production";
    const prod = capture();
    await ownerFlagsHandler({ method: "GET" }, prod.res, async () => true, resolve);
    assert.equal(prod.result.code, 404);
    assert.equal(evaluations, 0);
    process.env.VERCEL_ENV = "preview";
    const owner = capture();
    await ownerFlagsHandler({ method: "GET" }, owner.res, async () => true, resolve);
    assert.equal(owner.result.code, 200);
    assert.deepEqual(owner.result.body, { values: defaults(), environment: "preview", productionHold: true });
    assert.equal(evaluations, 1);
  } finally {
    if (original === undefined) delete process.env.VERCEL_ENV; else process.env.VERCEL_ENV = original;
  }
});
