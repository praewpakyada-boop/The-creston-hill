import assert from "node:assert/strict";
import crypto from "node:crypto";
import test, { after, afterEach, beforeEach } from "node:test";
import { MockAgent, getGlobalDispatcher, setGlobalDispatcher } from "undici";
import {
  createEmptyState, deleteBinaryObjects, getStorageMode, putBinaryObject,
  readBinaryObject, readStoreState, writeStoreState,
} from "../api/_media/lib/store.ts";
import { createSessionToken, MEDIA_SESSION_COOKIE } from "../api/_media/lib/auth.ts";
import uploadTokenHandler from "../api/_media/handlers/upload-token.ts";
import uploadHandler from "../api/_media/handlers/upload.ts";
import uploadCompleteHandler from "../api/_media/handlers/upload-complete.ts";
import stateHandler from "../api/_media/handlers/state.ts";

const keys = ["BLOB_READ_WRITE_TOKEN", "BLOB_STORE_ACCESS", "VERCEL", "VERCEL_ENV", "MEDIA_ADMIN_PASSWORD", "MEDIA_SESSION_SECRET", "VERCEL_BLOB_RETRIES", "VERCEL_BLOB_API_URL"];
const originalEnv = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
const originalDispatcher = getGlobalDispatcher();
const agent = new MockAgent();
agent.disableNetConnect();
setGlobalDispatcher(agent);
after(async () => { setGlobalDispatcher(originalDispatcher); await agent.close(); });
beforeEach(() => {
  process.env.BLOB_READ_WRITE_TOKEN = `vercel_blob_rw_syntheticstore_${crypto.randomBytes(24).toString("hex")}`;
  process.env.MEDIA_ADMIN_PASSWORD = crypto.randomBytes(24).toString("hex");
  process.env.MEDIA_SESSION_SECRET = crypto.randomBytes(32).toString("hex");
  process.env.VERCEL_BLOB_RETRIES = "0";
  process.env.VERCEL_BLOB_API_URL = "https://blob.vercel-storage.com";
  process.env.VERCEL = "1";
  process.env.VERCEL_ENV = "production";
  delete process.env.BLOB_STORE_ACCESS;
});
afterEach(() => {
  for (const key of keys) {
    if (originalEnv[key] === undefined) delete process.env[key];
    else process.env[key] = originalEnv[key];
  }
});

async function invoke(handler: (req: any, res: any) => Promise<any>, body: unknown) {
  const user = { email: "synthetic@example.invalid", role: "owner" as const, name: "Synthetic Owner" };
  let status = 0;
  let payload: any;
  const res = {
    setHeader() {},
    status(code: number) { status = code; return this; },
    json(value: unknown) { payload = value; return this; },
  };
  await handler({
    method: "POST", url: "/api/media/upload-token", query: {}, body,
    headers: { cookie: `${MEDIA_SESSION_COOKIE}=${createSessionToken(user)}` },
  }, res);
  return { status, payload };
}

test("public and invalid access settings disable Blob even with a token", () => {
  for (const access of ["public", "PUBLIC", " public ", "invalid"]) {
    process.env.BLOB_STORE_ACCESS = access;
    assert.deepEqual(getStorageMode(), { mode: "unconfigured", access: "private" });
    delete process.env.VERCEL;
    assert.deepEqual(getStorageMode(), { mode: "unconfigured", access: "private" });
    process.env.VERCEL = "1";
  }
});

test("public configuration cannot read, write, delete, or authorize uploads", async (t) => {
  const dispatch = t.mock.method(agent, "dispatch");
  process.env.BLOB_STORE_ACCESS = "public";
  const state = createEmptyState();
  // No network interceptors: any unexpected SDK read cannot retrieve private data.
  assert.deepEqual((await readStoreState()).library, []);
  assert.equal(await readBinaryObject("originals/synthetic.jpg"), null);
  await assert.rejects(writeStoreState(state), /private.*Blob/i);
  await assert.rejects(putBinaryObject("originals/synthetic.jpg", Buffer.from("synthetic"), "image/jpeg"), /private.*Blob/i);
  await deleteBinaryObjects(["originals/synthetic.jpg"]);
  for (const handler of [uploadTokenHandler, uploadHandler, uploadCompleteHandler, stateHandler]) {
    const result = await invoke(handler, {
      type: "blob.generate-client-token", payload: { pathname: "originals/synthetic.jpg" },
      action: "save_draft",
    });
    assert.equal(result.status, 503);
    assert.equal(result.payload.clientToken, undefined);
  }
  assert.equal(dispatch.mock.callCount(), 0);
});

test("private defaults and explicit private access preserve storage mode selection", () => {
  for (const access of [undefined, "", "private", "PRIVATE", " private "]) {
    if (access === undefined) delete process.env.BLOB_STORE_ACCESS;
    else process.env.BLOB_STORE_ACCESS = access;
    assert.deepEqual(getStorageMode(), { mode: "vercel-blob", access: "private" });
  }
  delete process.env.BLOB_READ_WRITE_TOKEN;
  assert.deepEqual(getStorageMode(), { mode: "unconfigured", access: "private" });
  delete process.env.VERCEL;
  assert.deepEqual(getStorageMode(), { mode: "local-fs", access: "private" });
});

test("state and original writes use private access through the actual Blob SDK", async () => {
  const pool = agent.get("https://blob.vercel-storage.com");
  for (const pathname of ["cms/media-store.json", "originals/synthetic.jpg", "variants/synthetic/display.webp"]) {
    pool.intercept({ method: "PUT", path: `/?pathname=${encodeURIComponent(pathname)}`, headers: { "x-vercel-blob-access": "private" } })
      .reply(200, {
        pathname, url: `https://syntheticstore.private.blob.vercel-storage.com/${pathname}`,
        downloadUrl: `https://syntheticstore.private.blob.vercel-storage.com/${pathname}?download=1`,
        contentType: "application/octet-stream", contentDisposition: "attachment", etag: "synthetic",
      });
  }
  await writeStoreState(createEmptyState());
  await putBinaryObject("originals/synthetic.jpg", Buffer.from("synthetic"), "image/jpeg");
  await putBinaryObject("variants/synthetic/display.webp", Buffer.from("synthetic"), "image/webp");
  agent.assertNoPendingInterceptors();
});

test("state and original reads use authenticated private URLs through the actual Blob SDK", async () => {
  const state = createEmptyState();
  state.audit.push({ id: "synthetic", timestamp: new Date().toISOString(), actor: "synthetic", action: "test", target: "test", detail: "test" });
  const pool = agent.get("https://syntheticstore.private.blob.vercel-storage.com");
  const headers = { authorization: `Bearer ${process.env.BLOB_READ_WRITE_TOKEN}` };
  pool.intercept({ method: "GET", path: "/cms/media-store.json?cache=0", headers }).reply(200, JSON.stringify(state));
  pool.intercept({ method: "GET", path: "/originals/synthetic.jpg?cache=0", headers }).reply(200, "synthetic");
  assert.deepEqual(await readStoreState(), state);
  const object = await readBinaryObject("originals/synthetic.jpg");
  assert.ok(object?.stream);
  assert.equal(await new Response(object.stream).text(), "synthetic");
  agent.assertNoPendingInterceptors();
});
