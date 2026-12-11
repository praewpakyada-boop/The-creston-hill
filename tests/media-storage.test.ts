import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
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
import mediaHandler from "../api/media.ts";

const keys = ["BLOB_READ_WRITE_TOKEN", "BLOB_STORE_ACCESS", "VERCEL", "VERCEL_ENV", "MEDIA_ADMIN_PASSWORD", "MEDIA_SESSION_SECRET", "VERCEL_BLOB_RETRIES", "VERCEL_BLOB_API_URL"];
const originalEnv = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
// Initialize Node 26 fetch globals before installing the SDK mock dispatcher.
new Response();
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

async function invoke(handler: (req: any, res: any) => Promise<any>, body: unknown, options: { method?: string; query?: Record<string, string>; authenticated?: boolean } = {}) {
  const user = { email: "synthetic@example.invalid", role: "owner" as const, name: "Synthetic Owner" };
  let status = 0;
  let payload: any;
  const res = {
    setHeader() {},
    status(code: number) { status = code; return this; },
    json(value: unknown) { payload = value; return this; },
  };
  await handler({
    method: options.method || "POST", url: "/api/media/upload-token", query: options.query || {}, body,
    headers: options.authenticated === false ? {} : { cookie: `${MEDIA_SESSION_COOKIE}=${createSessionToken(user)}` },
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

const privateOrigin = "https://syntheticstore.private.blob.vercel-storage.com";
const stateReadPath = "/cms/media-store.json?cache=0";
const draftEdits = [
  { action: "update_slot", slotId: "home.hero", alt: { en: "PRIVATE draft", th: "PRIVATE draft" } },
  { action: "update_gallery", galleryId: "home.gallery", items: [{ id: "private", caption: { en: "PRIVATE draft", th: "PRIVATE draft" } }] },
];

function interceptStateWrite(onWrite: (state: ReturnType<typeof createEmptyState>) => void) {
  agent.get("https://blob.vercel-storage.com").intercept({ method: "PUT", path: "/?pathname=cms%2Fmedia-store.json" })
    .reply((options) => {
      onWrite(JSON.parse(String(options.body)));
      return { statusCode: 200, data: {
        pathname: "cms/media-store.json", url: `${privateOrigin}/cms/media-store.json`,
        downloadUrl: `${privateOrigin}/cms/media-store.json?download=1`,
        contentType: "application/json", contentDisposition: "attachment", etag: "synthetic",
      } };
    });
}

test("initial snapshots do not share slot or gallery maps", () => {
  const state = createEmptyState();
  assert.notEqual(state.draft.slots, state.published.slots);
  assert.notEqual(state.draft.galleries, state.published.galleries);
});

test("draft saves after a missing Blob store never change the persisted published payload", async () => {
  for (const edit of draftEdits) {
    agent.get(privateOrigin).intercept({ method: "GET", path: stateReadPath }).reply(404, "Not found");
    let saved: ReturnType<typeof createEmptyState> | undefined;
    interceptStateWrite((state) => { saved = state; });
    const result = await invoke(mediaHandler, edit, { query: { endpoint: "state" } });
    assert.equal(result.status, 200);
    assert.ok(saved);
    assert.equal(saved.draft.hasUnpublishedChanges, true);
    assert.match(JSON.stringify(saved.draft), /PRIVATE draft/);
    assert.deepEqual(saved.published.slots, {});
    assert.deepEqual(saved.published.galleries, {});
    agent.get(privateOrigin).intercept({ method: "GET", path: stateReadPath }).reply(200, JSON.stringify(saved));
    const published = await invoke(mediaHandler, undefined, {
      method: "GET", query: { endpoint: "state", mode: "published" }, authenticated: false,
    });
    assert.equal(published.status, 200);
    assert.doesNotMatch(JSON.stringify(published.payload), /PRIVATE draft/);
  }
  agent.assertNoPendingInterceptors();
});

test("failed Blob reads abort authenticated saves without any write", async (t) => {
  const dispatch = t.mock.method(agent, "dispatch");
  for (const failure of [
    { status: 401, body: "Unauthorized" },
    { status: 403, body: "Forbidden" },
    { status: 500, body: "Unavailable" },
    { status: 304, body: "" },
    { status: 200, body: "not json" },
    { status: 200, body: "null" },
    { status: 200, body: "{}" },
    { status: 200, body: '{"published":{},"draft":{}}' },
    { status: 200, body: JSON.stringify({ ...createEmptyState(), library: null }) },
    { status: 200, body: JSON.stringify({ ...createEmptyState(), schemaVersion: 99 }) },
    { status: 200, body: "", network: true },
  ]) {
    for (const edit of draftEdits) {
      const interceptor = agent.get(privateOrigin).intercept({ method: "GET", path: stateReadPath });
      if (failure.network) interceptor.replyWithError(new Error("synthetic network failure"));
      else interceptor.reply(failure.status, failure.body);
      const start = dispatch.mock.callCount();
      const result = await invoke(mediaHandler, edit, { query: { endpoint: "state" } });
      assert.equal(result.status, 503);
      assert.deepEqual(result.payload, { error: "Media store is unavailable. Please retry later." });
      assert.ok(dispatch.mock.calls.slice(start).every((call) => call.arguments[0].method === "GET"));
    }
  }
  agent.assertNoPendingInterceptors();
});

test("local initialization is isolated and local read failures never reset stored state", async (t) => {
  delete process.env.VERCEL;
  delete process.env.BLOB_READ_WRITE_TOKEN;
  const readFile = fs.readFileSync.bind(fs);
  let content: string | Error = Object.assign(new Error("missing"), { code: "ENOENT" });
  t.mock.method(fs, "readFileSync", (...args: any[]) => {
    if (String(args[0]).endsWith("cms/media-store.json")) {
      if (content instanceof Error) throw content;
      return content;
    }
    return (readFile as any)(...args);
  });
  // Avoid touching real local state: all writes must target this in-memory fixture.
  t.mock.method(fs, "mkdirSync", () => undefined);
  const write = t.mock.method(fs, "writeFileSync", (_path: fs.PathOrFileDescriptor, data: string | NodeJS.ArrayBufferView) => { content = String(data); });
  for (const edit of draftEdits) {
    content = Object.assign(new Error("missing"), { code: "ENOENT" });
    const result = await invoke(mediaHandler, edit, { query: { endpoint: "state" } });
    assert.equal(result.status, 200);
    const saved = await readStoreState();
    assert.match(JSON.stringify(saved.draft), /PRIVATE draft/);
    assert.deepEqual(saved.published.slots, {});
    assert.deepEqual(saved.published.galleries, {});
  }
  for (const failure of ["not json", "{}", Object.assign(new Error("denied"), { code: "EACCES" }), Object.assign(new Error("I/O error"), { code: "EIO" })]) {
    content = failure;
    const start = write.mock.callCount();
    const result = await invoke(mediaHandler, draftEdits[0], { query: { endpoint: "state" } });
    assert.equal(result.status, 503);
    assert.equal(write.mock.callCount(), start);
    assert.equal(content, failure);
  }
});

test("published reads fail closed and publication HOLD still blocks live actions", async (t) => {
  const dispatch = t.mock.method(agent, "dispatch");
  agent.get(privateOrigin).intercept({ method: "GET", path: stateReadPath }).reply(500, "private provider details");
  const result = await invoke(mediaHandler, undefined, {
    method: "GET", query: { endpoint: "state", mode: "published" }, authenticated: false,
  });
  assert.equal(result.status, 503);
  assert.deepEqual(result.payload, { error: "Media store is unavailable. Please retry later." });
  const start = dispatch.mock.callCount();
  for (const body of [{ action: "publish" }, { action: "rollback", publishImmediately: true }, { action: "delete_asset" }]) {
    const held = await invoke(mediaHandler, body, { query: { endpoint: "state" } });
    assert.equal(held.status, 423);
  }
  assert.equal(dispatch.mock.callCount(), start);
  agent.assertNoPendingInterceptors();
});

test("a successful retry preserves existing published state and saves only the draft", async () => {
  const state = createEmptyState();
  state.published.slots["home.hero"] = {
    slotId: "home.hero", alt: { en: "Approved", th: "Approved" },
    updatedAt: state.published.updatedAt, updatedBy: "owner",
  };
  agent.get(privateOrigin).intercept({ method: "GET", path: stateReadPath }).replyWithError(new Error("network failure"));
  const failed = await invoke(mediaHandler, draftEdits[0], { query: { endpoint: "state" } });
  assert.equal(failed.status, 503);
  agent.get(privateOrigin).intercept({ method: "GET", path: stateReadPath }).reply(200, JSON.stringify(state));
  let saved: ReturnType<typeof createEmptyState> | undefined;
  interceptStateWrite((value) => { saved = value; });
  const retried = await invoke(mediaHandler, draftEdits[0], { query: { endpoint: "state" } });
  assert.equal(retried.status, 200);
  assert.ok(saved);
  assert.deepEqual(saved.published, state.published);
  assert.match(JSON.stringify(saved.draft), /PRIVATE draft/);
  agent.assertNoPendingInterceptors();
});
