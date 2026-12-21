/**
 * Media CMS storage safety (Blob SDK exercised against a mocked HTTP layer;
 * no real Vercel Blob store is contacted). Several cases are adapted from the
 * independently reviewed PR #42 regression suite.
 */
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import test, { after, afterEach, beforeEach } from "node:test";
import { MockAgent, getGlobalDispatcher, setGlobalDispatcher } from "undici";
import {
  createEmptyState,
  putBinaryObject,
  canWriteMediaBinaries,
  getStatePathname,
  getStorageMode,
  readStoreState,
} from "../api/_media/lib/store.ts";
import { createSessionToken, getAuthConfig, MEDIA_SESSION_COOKIE } from "../api/_media/lib/auth.ts";
import mediaHandler from "../api/media.ts";
import { createMemoryStore } from "../api/_adobe/durableStore.ts";
import { setSessionStoreForTests } from "../api/_media/lib/sessionGuard.ts";

const keys = [
  "BLOB_READ_WRITE_TOKEN", "BLOB_STORE_ACCESS", "VERCEL", "VERCEL_ENV", "NODE_ENV",
  "MEDIA_ADMIN_PASSWORD", "MEDIA_SESSION_SECRET", "VERCEL_BLOB_RETRIES", "VERCEL_BLOB_API_URL",
  "MEDIA_BLOB_READ_WRITE_TOKEN",
];
const originalEnv = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
new Response(); // initialise fetch globals before installing the mock dispatcher
const originalDispatcher = getGlobalDispatcher();
const agent = new MockAgent();
agent.disableNetConnect();
setGlobalDispatcher(agent);
after(async () => {
  setGlobalDispatcher(originalDispatcher);
  await agent.close();
});
beforeEach(() => {
  process.env.BLOB_READ_WRITE_TOKEN = `vercel_blob_rw_syntheticstore_${crypto.randomBytes(24).toString("hex")}`;
  process.env.MEDIA_ADMIN_PASSWORD = crypto.randomBytes(24).toString("hex");
  process.env.MEDIA_SESSION_SECRET = crypto.randomBytes(32).toString("hex");
  process.env.VERCEL_BLOB_RETRIES = "0";
  process.env.VERCEL_BLOB_API_URL = "https://blob.vercel-storage.com";
  process.env.VERCEL = "1";
  process.env.VERCEL_ENV = "production";
  delete process.env.BLOB_STORE_ACCESS;
  delete process.env.MEDIA_BLOB_READ_WRITE_TOKEN;
  // Session revocation records: in memory here (the Blob layer is mocked per test).
  setSessionStoreForTests(createMemoryStore());
});
afterEach(() => {
  setSessionStoreForTests(undefined);
  for (const key of keys) {
    if (originalEnv[key] === undefined) delete process.env[key];
    else process.env[key] = originalEnv[key];
  }
});

const privateOrigin = "https://syntheticstore.private.blob.vercel-storage.com";
const stateReadPath = "/cms/media-store.json?cache=0";
const draftEdits = [
  { action: "update_slot", slotId: "home.hero", alt: { en: "PRIVATE draft", th: "PRIVATE draft" } },
  { action: "update_gallery", galleryId: "home.gallery", items: [{ id: "private", caption: { en: "PRIVATE draft", th: "PRIVATE draft" } }] },
];

async function invoke(
  body: unknown,
  options: { method?: string; query?: Record<string, string>; authenticated?: boolean } = {},
) {
  const user = { email: "synthetic@example.invalid", role: "owner" as const, name: "Synthetic Owner" };
  let status = 0;
  let payload: any;
  const res = {
    setHeader() {},
    status(code: number) { status = code; return this; },
    json(value: unknown) { payload = value; return this; },
  };
  await mediaHandler({
    method: options.method || "POST",
    url: "/api/media/state",
    query: options.query || { endpoint: "state" },
    body,
    headers: options.authenticated === false ? {} : { cookie: `${MEDIA_SESSION_COOKIE}=${createSessionToken(user)}` },
  }, res);
  return { status, payload };
}

function interceptStateWrite(onWrite: (state: ReturnType<typeof createEmptyState>) => void) {
  agent.get("https://blob.vercel-storage.com")
    .intercept({ method: "PUT", path: "/?pathname=cms%2Fmedia-store.json" })
    .reply((options) => {
      onWrite(JSON.parse(String(options.body)));
      return {
        statusCode: 200,
        data: {
          pathname: "cms/media-store.json", url: `${privateOrigin}/cms/media-store.json`,
          downloadUrl: `${privateOrigin}/cms/media-store.json?download=1`,
          contentType: "application/json", contentDisposition: "attachment", etag: "synthetic",
        },
      };
    });
}

test("public or invalid Blob access settings disable storage even with a token", () => {
  for (const access of ["public", "PUBLIC", " public ", "invalid"]) {
    process.env.BLOB_STORE_ACCESS = access;
    assert.deepEqual(getStorageMode(), { mode: "unconfigured", access: "private" });
  }
  for (const access of [undefined, "", "private", " PRIVATE "]) {
    if (access === undefined) delete process.env.BLOB_STORE_ACCESS;
    else process.env.BLOB_STORE_ACCESS = access;
    assert.deepEqual(getStorageMode(), { mode: "vercel-blob", access: "private" });
  }
});

test("preview deployments use an isolated CMS state pathname", () => {
  process.env.VERCEL_ENV = "production";
  assert.equal(getStatePathname(), "cms/media-store.json");
  process.env.VERCEL_ENV = "preview";
  assert.equal(getStatePathname(), "cms/preview/media-store.json");
  delete process.env.VERCEL_ENV;
  assert.equal(getStatePathname(), "cms/media-store.json");
});

test("initial snapshots do not share slot or gallery maps", () => {
  const state = createEmptyState();
  assert.notEqual(state.draft.slots, state.published.slots);
  assert.notEqual(state.draft.galleries, state.published.galleries);
});

test("deployed media auth fails closed without explicit password and strong session secret", () => {
  delete process.env.MEDIA_ADMIN_PASSWORD;
  assert.equal(getAuthConfig().configured, false, "Vercel: no local-dev password fallback");
  process.env.MEDIA_ADMIN_PASSWORD = "configured-password";
  process.env.MEDIA_SESSION_SECRET = "too-short";
  assert.equal(getAuthConfig().configured, false, "Vercel: short session secret is rejected");
  delete process.env.MEDIA_SESSION_SECRET;
  assert.equal(getAuthConfig().configured, false, "Vercel: password-derived secret is not used");
  delete process.env.VERCEL;
  process.env.NODE_ENV = "production";
  delete process.env.MEDIA_ADMIN_PASSWORD;
  assert.equal(getAuthConfig().configured, false, "self-hosted production: no fallback");
  process.env.NODE_ENV = "development";
  assert.equal(getAuthConfig().configured, true, "local development keeps the dev convenience");
});

test("unauthenticated requests cannot read drafts/admin state or change anything", async (t) => {
  const dispatch = t.mock.method(agent, "dispatch");
  const start = dispatch.mock.callCount();
  // Session is checked before storage: anonymous draft/admin reads are 401 even when
  // storage is broken, and never touch the store (Phase 04 Preview finding).
  for (const mode of ["draft", "admin"]) {
    const result = await invoke(undefined, { method: "GET", query: { endpoint: "state", mode }, authenticated: false });
    assert.equal(result.status, 401);
  }
  for (const body of [...draftEdits, { action: "publish" }, { action: "delete_asset", assetId: "x" }]) {
    const result = await invoke(body, { authenticated: false });
    assert.equal(result.status, 401);
  }
  for (const endpoint of ["upload", "upload-complete", "upload-token"]) {
    const result = await invoke({}, { query: { endpoint }, authenticated: false });
    assert.notEqual(result.status, 200, endpoint);
    assert.ok([401, 400].includes(result.status), `${endpoint} -> ${result.status}`);
  }
  assert.equal(dispatch.mock.callCount(), start, "no storage traffic for rejected mutations");
});

test("draft saves after a missing Blob store never change the published payload", async () => {
  for (const edit of draftEdits) {
    agent.get(privateOrigin).intercept({ method: "GET", path: stateReadPath }).reply(404, "Not found");
    let saved: ReturnType<typeof createEmptyState> | undefined;
    interceptStateWrite((state) => { saved = state; });
    const result = await invoke(edit);
    assert.equal(result.status, 200);
    assert.ok(saved);
    assert.equal(saved.draft.hasUnpublishedChanges, true);
    assert.match(JSON.stringify(saved.draft), /PRIVATE draft/);
    assert.deepEqual(saved.published.slots, {});
    assert.deepEqual(saved.published.galleries, {});
    agent.get(privateOrigin).intercept({ method: "GET", path: stateReadPath }).reply(200, JSON.stringify(saved));
    const published = await invoke(undefined, {
      method: "GET", query: { endpoint: "state", mode: "published" }, authenticated: false,
    });
    assert.equal(published.status, 200);
    assert.doesNotMatch(JSON.stringify(published.payload), /PRIVATE draft/);
  }
  agent.assertNoPendingInterceptors();
});

test("failed or corrupt Blob reads abort authenticated saves without any write", async (t) => {
  const dispatch = t.mock.method(agent, "dispatch");
  for (const failure of [
    { status: 401, body: "Unauthorized" },
    { status: 403, body: "Forbidden" },
    { status: 500, body: "Unavailable" },
    { status: 200, body: "not json" },
    { status: 200, body: "null" },
    { status: 200, body: "{}" },
    { status: 200, body: JSON.stringify({ ...createEmptyState(), library: null }) },
    { status: 200, body: JSON.stringify({ ...createEmptyState(), schemaVersion: 99 }) },
    { status: 200, body: "", network: true },
  ]) {
    const interceptor = agent.get(privateOrigin).intercept({ method: "GET", path: stateReadPath });
    if (failure.network) interceptor.replyWithError(new Error("synthetic network failure"));
    else interceptor.reply(failure.status, failure.body);
    const start = dispatch.mock.callCount();
    const result = await invoke(draftEdits[0]);
    assert.equal(result.status, 503, JSON.stringify(failure));
    assert.deepEqual(result.payload, { error: "Media store is unavailable. Please retry later." });
    assert.ok(dispatch.mock.calls.slice(start).every((call) => call.arguments[0].method === "GET"));
  }
  agent.assertNoPendingInterceptors();
});

test("published reads fail closed with a generic 503", async () => {
  agent.get(privateOrigin).intercept({ method: "GET", path: stateReadPath }).reply(500, "private provider details");
  const result = await invoke(undefined, {
    method: "GET", query: { endpoint: "state", mode: "published" }, authenticated: false,
  });
  assert.equal(result.status, 503);
  assert.doesNotMatch(JSON.stringify(result.payload), /provider details/);
  agent.assertNoPendingInterceptors();
});

test("a retry after a failed read preserves existing published state", async () => {
  const state = createEmptyState();
  state.published.slots["home.hero"] = {
    slotId: "home.hero", alt: { en: "Approved", th: "Approved" },
    updatedAt: state.published.updatedAt, updatedBy: "owner",
  };
  agent.get(privateOrigin).intercept({ method: "GET", path: stateReadPath }).replyWithError(new Error("network failure"));
  assert.equal((await invoke(draftEdits[0])).status, 503);
  agent.get(privateOrigin).intercept({ method: "GET", path: stateReadPath }).reply(200, JSON.stringify(state));
  let saved: ReturnType<typeof createEmptyState> | undefined;
  interceptStateWrite((value) => { saved = value; });
  const retried = await invoke(draftEdits[0]);
  assert.equal(retried.status, 200);
  assert.ok(saved);
  assert.deepEqual(saved.published, state.published);
  assert.match(JSON.stringify(saved.draft), /PRIVATE draft/);
  agent.assertNoPendingInterceptors();
});

test("local read failures never reset stored state", async (t) => {
  delete process.env.VERCEL;
  delete process.env.BLOB_READ_WRITE_TOKEN;
  const readFile = fs.readFileSync.bind(fs);
  let content: string | Error = "";
  t.mock.method(fs, "readFileSync", (...args: any[]) => {
    if (String(args[0]).endsWith("cms/media-store.json")) {
      if (content instanceof Error) throw content;
      return content;
    }
    return (readFile as any)(...args);
  });
  t.mock.method(fs, "mkdirSync", () => undefined);
  const write = t.mock.method(fs, "writeFileSync", () => undefined);
  for (const failure of [
    "not json", "{}",
    Object.assign(new Error("denied"), { code: "EACCES" }),
    Object.assign(new Error("I/O error"), { code: "EIO" }),
  ]) {
    content = failure;
    await assert.rejects(readStoreState(), /unavailable/);
    const result = await invoke(draftEdits[0]);
    assert.equal(result.status, 503);
    assert.equal(write.mock.callCount(), 0);
  }
});

test("upload finalisation rejects non-media paths before any storage call (Security Review: preview deletion)", async (t) => {
  const { default: uploadComplete } = await import("../api/_media/handlers/upload-complete.ts");
  const dispatch = t.mock.method(agent, "dispatch");
  const user = { email: "synthetic@example.invalid", role: "owner" as const, name: "Synthetic Owner" };
  const headers = { cookie: `${MEDIA_SESSION_COOKIE}=${createSessionToken(user)}` };
  const bad = [
    { originalPath: "originals/ast-1-a.jpg", displayPath: "cms/media-store.json" },
    { originalPath: "originals/ast-1-a.jpg", thumbPath: "cms/preview/media-store.json" },
    { originalPath: "originals/ast-1-a.jpg", desktopPath: "site-editor/private-state-v3.json" },
    { originalPath: "originals/ast-1-a.jpg", mobilePath: "variants/../cms/media-store.json" },
    { originalPath: "originals/../cms/media-store.json" },
    { originalPath: "originals/" },
    { originalPath: "cms/media-store.json" },
  ];
  for (const body of bad) {
    let status = 0;
    const res = { setHeader() {}, status(c: number) { status = c; return this; }, json() { return this; } };
    await uploadComplete({ method: "POST", headers, body }, res);
    assert.equal(status, 400, JSON.stringify(body));
  }
  assert.equal(dispatch.mock.callCount(), 0, "no Blob read or delete was attempted");
});

test("binary deletion only targets media paths and never runs on preview deployments", async (t) => {
  const { deleteBinaryObjects, isBinaryMediaPath } = await import("../api/_media/lib/store.ts");
  assert.equal(isBinaryMediaPath("originals/ast-1-photo.jpg"), true);
  assert.equal(isBinaryMediaPath("variants/ast-1/desktop.webp"), true);
  for (const p of ["cms/media-store.json", "originals/../cms/x", "variants/a/../../cms/x", "site-editor/x.json", "/originals/a.jpg"]) {
    assert.equal(isBinaryMediaPath(p), false, p);
  }
  const dispatch = t.mock.method(agent, "dispatch");
  await deleteBinaryObjects(["cms/media-store.json", "cms/preview/media-store.json", "site-editor/private-state-v3.json"]);
  process.env.VERCEL_ENV = "preview";
  await deleteBinaryObjects(["originals/ast-1-photo.jpg", "variants/ast-1/desktop.webp"]);
  assert.equal(dispatch.mock.callCount(), 0, "nothing was sent to Blob");
});

test("owners can tell an empty CMS store from stored state; a public-store 400 is a 503, never empty", async () => {
  // Blob 404: storage confirmed empty.
  agent.get(privateOrigin).intercept({ method: "GET", path: stateReadPath }).reply(404, "");
  const empty = await invoke(undefined, { method: "GET", query: { endpoint: "state", mode: "admin" } });
  assert.equal(empty.status, 200);
  assert.equal(empty.payload.stateSource, "initial");
  // Blob 200: state read from storage.
  agent.get(privateOrigin).intercept({ method: "GET", path: stateReadPath }).reply(200, JSON.stringify(createEmptyState()));
  const stored = await invoke(undefined, { method: "GET", query: { endpoint: "state", mode: "admin" } });
  assert.equal(stored.status, 200);
  assert.equal(stored.payload.stateSource, "stored");
  // Blob 400 (what a public store answers on the private host): failed read, not empty.
  agent.get(privateOrigin).intercept({ method: "GET", path: stateReadPath }).reply(400, "");
  const failed = await invoke(undefined, { method: "GET", query: { endpoint: "state", mode: "admin" } });
  assert.equal(failed.status, 503);
  assert.equal(failed.payload.stateSource, undefined);
  // The public payload is unchanged: no diagnostic field for visitors.
  agent.get(privateOrigin).intercept({ method: "GET", path: stateReadPath }).reply(404, "");
  const pub = await invoke(undefined, { method: "GET", query: { endpoint: "state", mode: "published" }, authenticated: false });
  assert.equal(pub.status, 200);
  assert.equal(pub.payload.stateSource, undefined);
  agent.assertNoPendingInterceptors();
});

test("shared-store Preview cannot upload, mint tokens, finalize or write binaries", async () => {
  process.env.VERCEL_ENV = "preview";
  assert.equal(canWriteMediaBinaries(), false);
  for (const endpoint of ["upload", "upload-token", "upload-complete"]) {
    const result = await invoke({}, { query: { endpoint } });
    assert.equal(result.status, 403, endpoint);
    assert.match(result.payload.error, /uploads are disabled/);
  }
  await assert.rejects(putBinaryObject("originals/test.jpg", Buffer.from("test"), "image/jpeg"), /uploads are disabled/);
  // No Blob request can succeed: MockAgent has no matching interceptors here.
  process.env.VERCEL_ENV = "production";
  assert.equal(canWriteMediaBinaries(), true);
});

test("MEDIA_BLOB_READ_WRITE_TOKEN (private store) wins over the project-wide public-store token", async () => {
  // The project-wide token belongs to a public store; a private read there answers 400.
  process.env.BLOB_READ_WRITE_TOKEN = `vercel_blob_rw_publicstore_${crypto.randomBytes(24).toString("hex")}`;
  process.env.MEDIA_BLOB_READ_WRITE_TOKEN = `vercel_blob_rw_syntheticstore_${crypto.randomBytes(24).toString("hex")}`;
  agent.get("https://publicstore.private.blob.vercel-storage.com")
    .intercept({ path: stateReadPath, method: "GET" }).reply(400, "Bad Request").persist();
  const stored = createEmptyState();
  stored.published.revisionId = "rev-private-store";
  agent.get(privateOrigin)
    .intercept({ path: stateReadPath, method: "GET" })
    .reply(200, JSON.stringify(stored), { headers: { "content-type": "application/json", etag: '"e1"' } });
  const state = await readStoreState();
  assert.equal(state.published.revisionId, "rev-private-store");
});
