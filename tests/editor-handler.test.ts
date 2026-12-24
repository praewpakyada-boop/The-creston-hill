/**
 * Owner Site Editor (/api/editor) access control and draft safety, with the
 * Vercel Blob SDK exercised against a mocked HTTP layer (no real store).
 */
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { Writable } from "node:stream";
import test, { after, afterEach, beforeEach } from "node:test";
import { MockAgent, getGlobalDispatcher, setGlobalDispatcher } from "undici";
import editorHandler from "../api/editor.ts";

const keys = ["BLOB_READ_WRITE_TOKEN", "SITE_EDITOR_PRIVATE_READ_WRITE_TOKEN", "SITE_EDITOR_PRIVATE_BLOB_TOKEN", "SITE_EDITOR_PIN", "VERCEL_ENV", "VERCEL_GIT_COMMIT_REF", "VERCEL_BLOB_RETRIES", "VERCEL_BLOB_API_URL", "VERCEL_OIDC_TOKEN", "SITE_EDITOR_PRIVATE_STORE_ID", "BLOB_STORE_ID", "SITE_EDITOR_PRIVATE_WEBHOOK_PUBLIC_KEY", "AI_GATEWAY_API_KEY", "SITE_EDITOR_PREVIEW_STORE_ID", "SITE_EDITOR_PREVIEW_WEBHOOK_PUBLIC_KEY"];
const originalEnv = Object.fromEntries(keys.map((k) => [k, process.env[k]]));
new Response();
const originalDispatcher = getGlobalDispatcher();
const agent = new MockAgent();
agent.disableNetConnect();
setGlobalDispatcher(agent);
after(async () => { setGlobalDispatcher(originalDispatcher); await agent.close(); });

const PIN = crypto.randomBytes(24).toString("hex");
const privOrigin = "https://privstore.private.blob.vercel-storage.com";
const api = "https://blob.vercel-storage.com";
beforeEach(() => {
  process.env.BLOB_READ_WRITE_TOKEN = `vercel_blob_rw_pubstore_${crypto.randomBytes(16).toString("hex")}`;
  process.env.SITE_EDITOR_PRIVATE_READ_WRITE_TOKEN = `vercel_blob_rw_privstore_${crypto.randomBytes(16).toString("hex")}`;
  delete process.env.SITE_EDITOR_PRIVATE_BLOB_TOKEN;
  process.env.SITE_EDITOR_PIN = PIN;
  delete process.env.SITE_EDITOR_PREVIEW_STORE_ID;
  delete process.env.SITE_EDITOR_PREVIEW_WEBHOOK_PUBLIC_KEY;
  delete process.env.AI_GATEWAY_API_KEY;
  delete process.env.VERCEL_OIDC_TOKEN;
  delete process.env.SITE_EDITOR_PRIVATE_STORE_ID;
  delete process.env.BLOB_STORE_ID;
  delete process.env.SITE_EDITOR_PRIVATE_WEBHOOK_PUBLIC_KEY;
  process.env.VERCEL_ENV = "production";
  delete process.env.VERCEL_GIT_COMMIT_REF;
  process.env.VERCEL_BLOB_RETRIES = "0";
  process.env.VERCEL_BLOB_API_URL = api;
});
afterEach(() => {
  for (const k of keys) {
    if (originalEnv[k] === undefined) delete process.env[k];
    else process.env[k] = originalEnv[k];
  }
});

function stateFixture() {
  const empty = { text: { en: {}, th: {} }, media: {}, galleries: {} };
  return {
    schemaVersion: 2,
    updatedAt: "2026-01-01T00:00:00.000Z",
    published: { text: { en: { "home.title": "Approved EN" }, th: { "home.title": "Approved TH" } }, media: {}, galleries: {}, revisionId: "rev_live", publishedAt: "2026-01-01T00:00:00.000Z" },
    draft: { ...empty, updatedAt: null, hasUnpublishedChanges: false },
    library: [],
    revisions: [],
  };
}

async function invoke(action: string, init: { method?: string; body?: any; pin?: string | null; headers?: Record<string, string> } = {}) {
  let status = 0;
  let payload: any;
  const responseHeaders: Record<string, string> = {};
  const res = { setHeader(k: string, v: string) { responseHeaders[k.toLowerCase()] = v; }, status(c: number) { status = c; return this; }, json(v: unknown) { payload = v; return this; } };
  const headers: Record<string, string> = {};
  if (init.pin !== null) headers["x-editor-pin"] = init.pin ?? PIN;
  await editorHandler({ method: init.method || "POST", url: `/api/editor?action=${action}`, query: { action }, body: init.body, headers: { ...headers, ...init.headers } }, res);
  return { status, payload, headers: responseHeaders };
}

function interceptRead(path: string, reply: { status: number; body?: string }) {
  agent.get(privOrigin).intercept({ method: "GET", path: `/${path}?cache=0` }).reply(reply.status, reply.body ?? "");
}
function interceptWrite(pathname: string, onWrite: (body: any) => void) {
  agent.get(api).intercept({ method: "PUT", path: `/?pathname=${encodeURIComponent(pathname)}` }).reply((opts) => {
    onWrite(JSON.parse(String(opts.body)));
    return { statusCode: 200, data: { pathname, url: `${privOrigin}/${pathname}`, downloadUrl: `${privOrigin}/${pathname}?download=1`, contentType: "application/json", contentDisposition: "inline", etag: "x" } };
  });
}

test("public readers receive only the published snapshot", async () => {
  interceptRead("site-editor/private-state-v3.json", { status: 200, body: JSON.stringify({ ...stateFixture(), draft: { text: { en: { "home.title": "SECRET DRAFT" }, th: {} }, media: {}, galleries: {}, updatedAt: null, hasUnpublishedChanges: true } }) });
  const r = await invoke("state", { method: "GET", pin: null });
  assert.equal(r.status, 200);
  assert.equal(r.payload.published.text.en["home.title"], "Approved EN");
  assert.doesNotMatch(JSON.stringify(r.payload), /SECRET DRAFT/);
  assert.equal(r.payload.draft, undefined);
  assert.equal(r.payload.productionHold, false);
  assert.equal(r.payload.pinRequired, true);
  agent.assertNoPendingInterceptors();
});

test("missing, short or wrong PIN is rejected before any storage access", async (t) => {
  const dispatch = t.mock.method(agent, "dispatch");
  for (const pin of [null, "", "wrong", PIN.slice(0, 10), PIN + "x"]) {
    for (const action of ["admin-state", "save-draft", "upload-token", "register-asset", "publish", "rollback", "delete-asset"]) {
      const r = await invoke(action, { method: action === "admin-state" ? "GET" : "POST", pin, body: {} });
      assert.equal(r.status, 401, `${action} pin=${pin}`);
    }
  }
  process.env.SITE_EDITOR_PIN = "short-pin";
  const r = await invoke("save-draft", { body: {} , pin: "short-pin" });
  assert.equal(r.status, 503, "PIN shorter than 24 characters disables the editor (fail-closed)");
  assert.equal(dispatch.mock.callCount(), 0);
});

test("EN/TH text drafts save privately and never alter the published snapshot", async () => {
  interceptRead("site-editor/private-state-v3.json", { status: 200, body: JSON.stringify(stateFixture()) });
  let written: any;
  interceptWrite("site-editor/private-state-v3.json", (b) => { written = b; });
  const r = await invoke("save-draft", { body: { text: { en: { "home.title": "Draft EN" }, th: { "home.title": "ร่าง TH" } }, media: { "home.hero": { assetId: "ast_1" } } } });
  assert.equal(r.status, 200);
  assert.equal(written.draft.text.en["home.title"], "Draft EN");
  assert.equal(written.draft.text.th["home.title"], "ร่าง TH");
  assert.equal(written.draft.hasUnpublishedChanges, true);
  assert.equal(written.published.text.en["home.title"], "Approved EN");
  assert.equal(written.published.revisionId, "rev_live");
  agent.assertNoPendingInterceptors();
});

test("non-production publication, rollback and deletion remain locked without storage access", async (t) => {
  const dispatch = t.mock.method(agent, "dispatch");
  for (const environment of ["preview", "development", undefined]) {
    if (environment === undefined) delete process.env.VERCEL_ENV;
    else process.env.VERCEL_ENV = environment;
    for (const action of ["publish", "rollback", "delete-asset"]) {
      const r = await invoke(action, { body: { revisionId: "baseline" } });
      assert.equal(r.status, 423, `${environment}: ${action}`);
    }
  }
  assert.equal(dispatch.mock.callCount(), 0);
});

test("preview reports its hold to public readers and authenticated owners", async () => {
  process.env.VERCEL_ENV = "preview";
  for (const action of ["state", "admin-state"]) {
    interceptRead("site-editor/preview/private-state-v3.json", { status: 200, body: JSON.stringify(stateFixture()) });
    const r = await invoke(action, { method: "GET", pin: action === "state" ? null : PIN });
    assert.equal(r.status, 200);
    assert.equal(r.payload.productionHold, true);
    assert.equal(r.payload.pinRequired, true);
  }
  agent.assertNoPendingInterceptors();
});

test("authenticated production publication writes bilingual drafts privately with revision history", async () => {
  const state = stateFixture();
  state.draft = { ...state.draft, text: { en: { "home.title": "Release EN" }, th: { "home.title": "เผยแพร่ TH" } }, hasUnpublishedChanges: true };
  interceptRead("site-editor/private-state-v3.json", { status: 200, body: JSON.stringify(state) });
  let written: any;
  interceptWrite("site-editor/private-state-v3.json", (b) => { written = b; });
  const r = await invoke("publish", { body: { note: "Owner release" } });
  assert.equal(r.status, 200);
  assert.equal(written.published.text.en["home.title"], "Release EN");
  assert.equal(written.published.text.th["home.title"], "เผยแพร่ TH");
  assert.equal(written.draft.hasUnpublishedChanges, false);
  assert.match(written.published.revisionId, /^rev_/);
  assert.equal(written.revisions[0].revisionId, written.published.revisionId);
  assert.equal(written.revisions[0].note, "Owner release");
  agent.assertNoPendingInterceptors();
});

test("authenticated production rollback restores a recorded bilingual revision privately", async () => {
  const state = stateFixture();
  state.revisions = [{ revisionId: "rev_approved", createdAt: state.updatedAt, note: "Approved", snapshot: { text: { en: { "home.title": "Previous EN" }, th: { "home.title": "ก่อนหน้า TH" } }, media: {}, galleries: {} } }] as any;
  interceptRead("site-editor/private-state-v3.json", { status: 200, body: JSON.stringify(state) });
  let written: any;
  interceptWrite("site-editor/private-state-v3.json", (b) => { written = b; });
  const r = await invoke("rollback", { body: { revisionId: "rev_approved" } });
  assert.equal(r.status, 200);
  assert.equal(written.published.text.en["home.title"], "Previous EN");
  assert.equal(written.published.text.th["home.title"], "ก่อนหน้า TH");
  assert.equal(written.revisions.length, 2);
  assert.equal(written.revisions[1].revisionId, "rev_approved");
  agent.assertNoPendingInterceptors();
});

test("asset deletion remains locked in production after release", async (t) => {
  const dispatch = t.mock.method(agent, "dispatch");
  const r = await invoke("delete-asset", { body: {} });
  assert.equal(r.status, 423);
  assert.equal(dispatch.mock.callCount(), 0);
});

test("missing secure configuration still blocks publication and rollback after release", async (t) => {
  const dispatch = t.mock.method(agent, "dispatch");
  delete process.env.SITE_EDITOR_PRIVATE_READ_WRITE_TOKEN;
  for (const action of ["publish", "rollback"]) {
    const r = await invoke(action, { body: {} });
    assert.equal(r.status, 503);
  }
  assert.equal(dispatch.mock.callCount(), 0);
});

test("a failed state read aborts the save without writing", async (t) => {
  const dispatch = t.mock.method(agent, "dispatch");
  interceptRead("site-editor/private-state-v3.json", { status: 500, body: "provider error" });
  const r = await invoke("save-draft", { body: { text: { en: { a: "b" }, th: {} } } });
  assert.equal(r.status, 500);
  assert.ok(dispatch.mock.calls.every((c) => c.arguments[0].method === "GET"));
  agent.assertNoPendingInterceptors();
});

test("preview deployments write drafts to an isolated path and only read production state", async () => {
  process.env.VERCEL_ENV = "preview";
  interceptRead("site-editor/preview/private-state-v3.json", { status: 404, body: "Not found" });
  interceptRead("site-editor/private-state-v3.json", { status: 200, body: JSON.stringify(stateFixture()) });
  let written: any;
  interceptWrite("site-editor/preview/private-state-v3.json", (b) => { written = b; });
  const r = await invoke("save-draft", { body: { text: { en: { "home.title": "Preview draft" }, th: {} } } });
  assert.equal(r.status, 200);
  assert.equal(written.draft.text.en["home.title"], "Preview draft");
  assert.equal(written.published.text.en["home.title"], "Approved EN", "seeded read-only from production");
  agent.assertNoPendingInterceptors(); // no PUT to the production pathname was intercepted or made
});

test("encoded Unicode PIN is verified without exposing credentials", async () => {
  const unicodePin = "รหัสผู้ดูแลระบบ-" + crypto.randomBytes(24).toString("hex");
  process.env.SITE_EDITOR_PIN = unicodePin;
  interceptRead("site-editor/private-state-v3.json", { status: 200, body: JSON.stringify(stateFixture()) });
  let status = 0;
  const res = { setHeader() {}, status(c: number) { status = c; return this; }, json() { return this; } };
  await editorHandler({ method: "GET", query: { action: "admin-state" }, headers: { "x-editor-pin-encoded": encodeURIComponent(unicodePin) } }, res);
  assert.equal(status, 200);
  for (const encoded of ["%ZZ", "%E0%A4", "x".repeat(6145), encodeURIComponent(unicodePin + "x")]) {
    await editorHandler({ method: "GET", query: { action: "admin-state" }, headers: { "x-editor-pin-encoded": encoded } }, res);
    assert.equal(status, 401);
  }
  agent.assertNoPendingInterceptors();
});


test("AI rewrite rejects unauthenticated and production requests before provider access", async (t) => {
  const dispatch = t.mock.method(agent, "dispatch");
  const body = { key: "home.hero.lead", lang: "th", source: "ที่ดินเขาใหญ่", instruction: "" };
  assert.equal((await invoke("ai-rewrite", { pin: null, body })).status, 401);
  assert.equal((await invoke("ai-rewrite", { body })).status, 403);
  process.env.VERCEL_ENV = "preview";
  assert.equal((await invoke("ai-rewrite", { body: { ...body, key: "nav.home" } })).status, 400);
  assert.equal(dispatch.mock.callCount(), 0);
});
test("AI rewrite input and output policy protects locked fields and facts", async () => {
  const { parseRewrite, validateRewrite } = await import("../api/_lib/editorialRewrite.ts");
  assert.ok(parseRewrite({ key: "home.hero.lead", lang: "en", source: "Private land", instruction: "" }));
  assert.equal(parseRewrite({ key: "legal.privacy", lang: "en", source: "Private land", instruction: "" }), null);
  assert.equal(validateRewrite("4 references", "5 references"), null);
  assert.equal(validateRewrite("Private land", "Luxury villa for sale"), null);
  assert.equal(validateRewrite("Private land", "Private land in Khao Yai"), "Private land in Khao Yai");
});

for (const [branch, namespace] of [
  ["preview/owner-live-studio-20261224", "owner-live-studio-20261224"],
  ["integration/latest-unified-20261224", "latest-unified-20261224"],
]) {
test(`${branch} seeds latest hero and writes only to its own private draft`, async () => {
  process.env.VERCEL_ENV = "preview";
  process.env.VERCEL_GIT_COMMIT_REF = branch;
  const path = `site-editor/preview/${namespace}/private-state-v3.json`;
  interceptRead(path, { status: 404, body: "Not found" });
  interceptRead("site-editor/private-state-v3.json", { status: 200, body: JSON.stringify(stateFixture()) });
  const start = await invoke("admin-state", { method: "GET" });
  assert.equal(start.status, 200);
  assert.equal(start.payload.privateDraftMedia, true);
  assert.equal(start.payload.studioMediaPrefix, `site-editor/preview/${namespace}/media/`);
  assert.equal(start.payload.productionHold, true);
  assert.equal(start.payload.draft.media["home.hero.media"].src, "/media/home-hero-owner-20261224.mp4");
  interceptRead(path, { status: 404, body: "Not found" });
  interceptRead("site-editor/private-state-v3.json", { status: 200, body: JSON.stringify(stateFixture()) });
  let written: any;
  interceptWrite(path, b => { written = b; });
  const saved = await invoke("save-draft", { body: { ...start.payload.draft } });
  assert.equal(saved.status, 200);
  assert.equal(written.published.revisionId, "rev_live");
  assert.equal(written.draft.media["home.hero.media"].src, "/media/home-hero-owner-20261224.mp4");
  agent.assertNoPendingInterceptors();
});

}

test("AI and private draft media reject anonymous access; locked copy and publish remain blocked", async () => {
  process.env.VERCEL_ENV = "preview";
  process.env.VERCEL_GIT_COMMIT_REF = "preview/owner-live-studio-20261224";
  assert.equal((await invoke("ai-copy", { pin: null })).status, 401);
  assert.equal((await invoke("studio-media", { method: "GET", pin: null })).status, 401);
  assert.equal((await invoke("ai-copy", { body: { key: "nav.home", en: "Home", th: "หน้าแรก", instruction: "Rewrite" } })).status, 400);
  assert.equal((await invoke("publish", { body: {} })).status, 423);
});


test("unified preview keeps both AI actions authenticated and publication locked", async (t) => {
  process.env.VERCEL_ENV = "preview";
  process.env.VERCEL_GIT_COMMIT_REF = "integration/latest-unified-20261224";
  const dispatch = t.mock.method(agent, "dispatch");
  for (const action of ["ai-copy", "ai-rewrite", "studio-media"]) {
    assert.equal((await invoke(action, { method: action === "studio-media" ? "GET" : "POST", pin: null })).status, 401);
  }
  for (const action of ["publish", "rollback", "delete-asset"]) {
    assert.equal((await invoke(action)).status, 423);
  }
  assert.equal((await invoke("ai-copy", { body: { key: "nav.home", en: "Home", th: "หน้าแรก", instruction: "Rewrite" } })).status, 400);
  assert.equal((await invoke("ai-rewrite", { body: { key: "nav.home", lang: "en", source: "Home", instruction: "" } })).status, 400);
  assert.equal(dispatch.mock.callCount(), 0);
});


test("unified studio refuses assets from the source preview namespace before storage access", async (t) => {
  process.env.VERCEL_ENV = "preview";
  process.env.VERCEL_GIT_COMMIT_REF = "integration/latest-unified-20261224";
  const dispatch = t.mock.method(agent, "dispatch");
  const result = await invoke("register-asset", { body: {
    pathname: "site-editor/preview/owner-live-studio-20261224/media/photos/test.jpg",
    url: `${privOrigin}/site-editor/preview/owner-live-studio-20261224/media/photos/test.jpg`,
  } });
  assert.equal(result.status, 400);
  assert.equal(dispatch.mock.callCount(), 0);
});


function configureOidcStudio() {
  process.env.VERCEL_ENV = "preview";
  process.env.VERCEL_GIT_COMMIT_REF = "integration/latest-unified-20261224";
  // Synthetic credential for the mocked SDK transport; never accepted by a real service.
  process.env.VERCEL_OIDC_TOKEN = `test.${Buffer.from(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 })).toString("base64url")}.fixture`;
  process.env.SITE_EDITOR_PRIVATE_STORE_ID = "store_privstore";
  process.env.BLOB_STORE_ID = "store_pubstore";
  delete process.env.BLOB_READ_WRITE_TOKEN;
  delete process.env.SITE_EDITOR_PRIVATE_READ_WRITE_TOKEN;
}

test("OIDC-only studio reads its private draft without legacy tokens or the public store", async () => {
  configureOidcStudio();
  interceptRead("site-editor/preview/latest-unified-20261224/private-state-v3.json", { status: 200, body: JSON.stringify(stateFixture()) });
  const result = await invoke("admin-state", { method: "GET" });
  assert.equal(result.status, 200);
  assert.equal(result.payload.cloudEnabled, true);
  assert.equal(result.payload.privateDraftMedia, true);
  agent.assertNoPendingInterceptors();
});


test("OIDC draft save targets the private store and keeps the published revision unchanged", async () => {
  configureOidcStudio();
  const path = "site-editor/preview/latest-unified-20261224/private-state-v3.json";
  interceptRead(path, { status: 200, body: JSON.stringify(stateFixture()) });
  let written: any;
  agent.get(api).intercept({ method: "PUT", path: `/?pathname=${encodeURIComponent(path)}` }).reply(opts => {
    const headers = new Headers(opts.headers as any);
    assert.equal(headers.get("x-vercel-blob-store-id"), "privstore");
    written = JSON.parse(String(opts.body));
    return { statusCode: 200, data: { pathname: path, url: `${privOrigin}/${path}`, downloadUrl: `${privOrigin}/${path}?download=1`, contentType: "application/json", contentDisposition: "inline", etag: "saved" } };
  });
  const result = await invoke("save-draft", { body: { text: { en: { "home.land.heading": "Draft land" }, th: { "home.land.heading": "ร่างที่ดิน" } } } });
  assert.equal(result.status, 200);
  assert.equal(written.draft.text.en["home.land.heading"], "Draft land");
  assert.equal(written.published.revisionId, "rev_live");
  assert.equal(written.published.text.en["home.title"], "Approved EN");
  agent.assertNoPendingInterceptors();
});

test("presigned uploads require owner PIN, exact preview namespace and preview environment", async t => {
  configureOidcStudio();
  const dispatch = t.mock.method(agent, "dispatch");
  const body = { type: "blob.generate-presigned-url", payload: { pathname: "site-editor/preview/latest-unified-20261224/media/photos/photo.jpg", multipart: false } };
  assert.equal((await invoke("upload-presigned", { pin: null, body })).status, 401);
  for (const pathname of ["site-editor/photos/photo.jpg", "site-editor/preview/owner-live-studio-20261224/media/photos/photo.jpg", "site-editor/preview/latest-unified-20261224/media/photos/ARCH-004.jpg"]) {
    assert.equal((await invoke("upload-presigned", { body: { ...body, payload: { ...body.payload, pathname } } })).status, 400);
  }
  assert.equal((await invoke("upload-token", { body })).status, 400);
  process.env.VERCEL_ENV = "production";
  process.env.BLOB_READ_WRITE_TOKEN = `vercel_blob_rw_pubstore_${crypto.randomBytes(16).toString("hex")}`;
  process.env.SITE_EDITOR_PRIVATE_READ_WRITE_TOKEN = `vercel_blob_rw_privstore_${crypto.randomBytes(16).toString("hex")}`;
  assert.equal((await invoke("upload-presigned", { body })).status, 403);
  assert.equal(dispatch.mock.callCount(), 0);
});

test("OIDC upload delegates only bounded put access to the requested private pathname", async () => {
  configureOidcStudio();
  process.env.SITE_EDITOR_PRIVATE_WEBHOOK_PUBLIC_KEY = "unused-no-callback";
  const pathname = "site-editor/preview/latest-unified-20261224/media/videos/film.mp4";
  const before = Date.now();
  agent.get(api).intercept({ method: "POST", path: "/signed-token" }).reply(opts => {
    const scope = JSON.parse(String(opts.body));
    assert.equal(new Headers(opts.headers as any).get("x-vercel-blob-store-id"), "privstore");
    assert.equal(scope.pathname, pathname);
    assert.deepEqual(scope.operations, ["put"]);
    assert.equal(scope.maximumSizeInBytes, 250 * 1024 * 1024);
    assert.ok(scope.allowedContentTypes.includes("video/mp4"));
    assert.ok(!scope.allowedContentTypes.includes("text/html"));
    assert.ok(scope.validUntil >= before && scope.validUntil <= Date.now() + 15 * 60 * 1000);
    // Synthetic API response; SDK signs locally, all network is mocked.
    return { statusCode: 200, data: { delegationToken: `${Buffer.from(JSON.stringify({ ...scope, storeId: "privstore" })).toString("base64url")}.fixture`, clientSigningToken: "fixture-key", validUntil: scope.validUntil } };
  });
  const result = await invoke("upload-presigned", { body: { type: "blob.generate-presigned-url", payload: { pathname, multipart: true } } });
  assert.equal(result.status, 200);
  assert.equal(result.payload.type, "blob.generate-presigned-url");
  assert.ok(result.payload.presignedUrlPayload);
  agent.assertNoPendingInterceptors();
});

test("private image/video delivery uses OIDC and forwards video range headers", async () => {
  configureOidcStudio();
  const statePath = "site-editor/preview/latest-unified-20261224/private-state-v3.json";
  interceptRead(statePath, { status: 200, body: JSON.stringify(stateFixture()) });
  const unlocked = await invoke("admin-state", { method: "GET" });
  const cookie = unlocked.headers["set-cookie"].split(";")[0];
  const pathname = "site-editor/preview/latest-unified-20261224/media/videos/film.mp4";
  agent.get(privOrigin).intercept({ method: "GET", path: `/${pathname}?cache=0`, headers: { range: "bytes=0-3" } }).reply(206, "data", { headers: { "content-type": "video/mp4", "content-length": "4", "content-range": "bytes 0-3/20", "accept-ranges": "bytes", etag: "fixture", "last-modified": new Date().toUTCString() } });
  const chunks: Buffer[] = [];
  const res = new Writable({ write(chunk, _encoding, done) { chunks.push(Buffer.from(chunk)); done(); } }) as any;
  const headers: Record<string, string> = {};
  let status = 0;
  res.setHeader = (k: string, v: string) => { headers[k.toLowerCase()] = v; };
  res.status = (code: number) => { status = code; return res; };
  res.json = () => { res.end(); return res; };
  await editorHandler({ method: "GET", query: { action: "studio-media", pathname }, headers: { cookie, range: "bytes=0-3" } }, res);
  assert.equal(status, 206);
  assert.equal(headers["content-type"], "video/mp4");
  assert.equal(headers["content-range"], "bytes 0-3/20");
  assert.equal(Buffer.concat(chunks).toString(), "data");
  agent.assertNoPendingInterceptors();
});

test("AI returns a reviewable proposal without saving or publishing any editor state", async t => {
  configureOidcStudio();
  const dispatch = t.mock.method(agent, "dispatch");
  const provider = t.mock.method(globalThis, "fetch", async (url: string | URL | Request) => {
    assert.equal(url, "https://ai-gateway.vercel.sh/v1/chat/completions");
    return Response.json({ choices: [{ message: { content: JSON.stringify({ en: "Land shaped by nature", th: "ที่ดินที่ธรรมชาติเป็นผู้กำหนด" }) } }] });
  });
  const result = await invoke("ai-copy", { body: { key: "home.land.heading", en: "Private land", th: "ที่ดินส่วนตัว", instruction: "Refine both languages" } });
  assert.equal(result.status, 200);
  assert.equal(result.payload.key, "home.land.heading");
  assert.equal(result.payload.en, "Land shaped by nature");
  assert.equal(result.payload.draft, undefined);
  assert.equal(result.payload.published, undefined);
  assert.equal(provider.mock.callCount(), 1);
  assert.equal(dispatch.mock.callCount(), 0, "no Blob save or publish");
  agent.assertNoPendingInterceptors();
});


test("readiness preview uses only its dedicated OIDC store and never seeds production data", async () => {
  configureOidcStudio();
  process.env.VERCEL_GIT_COMMIT_REF = "preview/editor-readiness-20261224";
  process.env.SITE_EDITOR_PREVIEW_STORE_ID = "store_acceptancestore";
  const path = "site-editor/preview/editor-readiness-20261224/private-state-v3.json";
  agent.get("https://acceptancestore.private.blob.vercel-storage.com").intercept({ method: "GET", path: `/${path}?cache=0` }).reply(404, "missing");
  const result = await invoke("admin-state", { method: "GET" });
  assert.equal(result.status, 200);
  assert.equal(result.payload.published.revisionId, "baseline");
  assert.equal(result.payload.studioMediaPrefix, "site-editor/preview/editor-readiness-20261224/media/");
  assert.equal(result.payload.draft.media["home.hero.media"].src, "/media/home-hero-owner-20261224.mp4");
  agent.assertNoPendingInterceptors();
});

test("readiness preview refuses to fall back to production tokens when its store is missing", async t => {
  configureOidcStudio();
  process.env.VERCEL_GIT_COMMIT_REF = "preview/editor-readiness-20261224";
  process.env.SITE_EDITOR_PRIVATE_READ_WRITE_TOKEN = `vercel_blob_rw_privstore_${crypto.randomBytes(16).toString("hex")}`;
  const dispatch = t.mock.method(agent, "dispatch");
  assert.equal((await invoke("admin-state", { method: "GET" })).status, 503);
  assert.equal((await invoke("save-draft", { body: {} })).status, 503);
  assert.equal(dispatch.mock.callCount(), 0);
});

const VERCEL_REQUEST_CONTEXT = Symbol.for("@vercel/request-context");

function withFluidOidcContext<T>(token: string, fn: () => Promise<T>): Promise<T> {
  const prev = (globalThis as any)[VERCEL_REQUEST_CONTEXT];
  (globalThis as any)[VERCEL_REQUEST_CONTEXT] = { get: () => ({ headers: { "x-vercel-oidc-token": token } }) };
  return fn().finally(() => {
    if (prev === undefined) delete (globalThis as any)[VERCEL_REQUEST_CONTEXT];
    else (globalThis as any)[VERCEL_REQUEST_CONTEXT] = prev;
  });
}

function configureFluidReadinessPreview() {
  process.env.VERCEL_ENV = "preview";
  process.env.VERCEL_GIT_COMMIT_REF = "preview/editor-readiness-20261224";
  process.env.SITE_EDITOR_PREVIEW_STORE_ID = "store_acceptancestore";
  process.env.SITE_EDITOR_PREVIEW_WEBHOOK_PUBLIC_KEY = "unused-no-callback";
  delete process.env.VERCEL_OIDC_TOKEN;
  delete process.env.BLOB_READ_WRITE_TOKEN;
  delete process.env.SITE_EDITOR_PRIVATE_READ_WRITE_TOKEN;
  delete process.env.MEDIA_BLOB_READ_WRITE_TOKEN;
  return `test.${Buffer.from(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 })).toString("base64url")}.fluid`;
}

test("Fluid Compute OIDC request context unlocks readiness preview, saves draft, presigns upload, registers asset, streams media, and locks cleanly", async () => {
  const fluidToken = configureFluidReadinessPreview();
  const acceptanceOrigin = "https://acceptancestore.private.blob.vercel-storage.com";
  const statePath = "site-editor/preview/editor-readiness-20261224/private-state-v3.json";
  const mediaPath = "site-editor/preview/editor-readiness-20261224/media/photos/1234-villa-check.jpg";
  const mediaUrl = `${acceptanceOrigin}/${mediaPath}`;

  await withFluidOidcContext(fluidToken, async () => {
    // 1. Public state reports cloudEnabled=true via request-context OIDC without process.env.VERCEL_OIDC_TOKEN
    agent.get(acceptanceOrigin).intercept({ method: "GET", path: `/${statePath}?cache=0` }).reply(404, "missing");
    const pub = await invoke("state", { method: "GET", pin: null });
    assert.equal(pub.status, 200);
    assert.equal(pub.payload.cloudEnabled, true);
    assert.equal(pub.payload.privateDraftMedia, true);

    // 2. PIN unlock sets HttpOnly studio cookie
    agent.get(acceptanceOrigin).intercept({ method: "GET", path: `/${statePath}?cache=0` }).reply(404, "missing");
    const unlocked = await invoke("admin-state", { method: "GET" });
    assert.equal(unlocked.status, 200);
    assert.equal(unlocked.payload.cloudEnabled, true);
    const cookie = unlocked.headers["set-cookie"].split(";")[0];
    assert.match(cookie, /^ch_owner_studio=/);

    // 3. Presigned upload uses OIDC against the isolated acceptance store
    agent.get(api).intercept({ method: "POST", path: "/signed-token" }).reply((opts) => {
      const headers = new Headers(opts.headers as any);
      assert.equal(headers.get("x-vercel-blob-store-id"), "acceptancestore");
      assert.equal(headers.get("authorization"), `Bearer ${fluidToken}`);
      const scope = JSON.parse(String(opts.body));
      assert.equal(scope.pathname, mediaPath);
      return { statusCode: 200, data: { delegationToken: `${Buffer.from(JSON.stringify({ ...scope, storeId: "acceptancestore" })).toString("base64url")}.fixture`, clientSigningToken: "fixture-key", validUntil: scope.validUntil } };
    });
    const presigned = await invoke("upload-presigned", { body: { type: "blob.generate-presigned-url", payload: { pathname: mediaPath, multipart: false } } });
    assert.equal(presigned.status, 200);
    assert.ok(presigned.payload.presignedUrlPayload);

    // 4. register-asset falls back to head() if list() has not indexed yet, and writes library to acceptance store
    agent.get(api).intercept({ method: "GET", path: `/?limit=5&prefix=${encodeURIComponent(mediaPath)}` }).reply(200, { blobs: [], hasMore: false });
    agent.get(api).intercept({ method: "GET", path: `/?url=${encodeURIComponent(mediaPath)}` }).reply(200, { url: mediaUrl, downloadUrl: `${mediaUrl}?download=1`, pathname: mediaPath, size: 42, contentType: "image/jpeg", contentDisposition: "inline", cacheControl: "no-store", uploadedAt: new Date().toISOString(), etag: "e1" });
    agent.get(acceptanceOrigin).intercept({ method: "GET", path: `/${statePath}?cache=0` }).reply(404, "missing");
    agent.get(api).intercept({ method: "PUT", path: `/?pathname=${encodeURIComponent(statePath)}` }).reply((opts) => {
      const headers = new Headers(opts.headers as any);
      assert.equal(headers.get("x-vercel-blob-store-id"), "acceptancestore");
      return { statusCode: 200, data: { pathname: statePath, url: `${acceptanceOrigin}/${statePath}`, downloadUrl: `${acceptanceOrigin}/${statePath}?download=1`, contentType: "application/json", contentDisposition: "inline", etag: "s1" } };
    });
    const registered = await invoke("register-asset", { body: { url: mediaUrl, pathname: mediaPath, kind: "image", mime: "image/jpeg", fileName: "check.jpg", size: 42 } });
    assert.equal(registered.status, 200);
    assert.equal(registered.payload.asset.url, `/api/editor?action=studio-media&pathname=${encodeURIComponent(mediaPath)}`);

    // 5. Private media stream works with studio cookie and OIDC
    agent.get(acceptanceOrigin).intercept({ method: "GET", path: `/${mediaPath}?cache=0` }).reply(200, "jpgbytes", { headers: { "content-type": "image/jpeg", "content-length": "8" } });
    const chunks: Buffer[] = [];
    const mediaRes = new Writable({ write(c, _e, d) { chunks.push(Buffer.from(c)); d(); } }) as any;
    const mHeaders: Record<string, string> = {};
    let mStatus = 0;
    mediaRes.setHeader = (k: string, v: string) => { mHeaders[k.toLowerCase()] = v; };
    mediaRes.status = (c: number) => { mStatus = c; return mediaRes; };
    mediaRes.json = () => { mediaRes.end(); return mediaRes; };
    await editorHandler({ method: "GET", query: { action: "studio-media", pathname: mediaPath }, headers: { cookie } }, mediaRes);
    assert.equal(mStatus, 200);
    assert.equal(mHeaders["cache-control"], "private, no-store, max-age=0");
    assert.equal(Buffer.concat(chunks).toString(), "jpgbytes");

    // 6. lock-session clears cookie and subsequent unauthenticated media request fails with 401
    const locked = await invoke("lock-session", { method: "POST" });
    assert.equal(locked.status, 200);
    assert.match(locked.headers["set-cookie"], /Max-Age=0/);
    const denied = await invoke("studio-media", { method: "GET", pin: null });
    assert.equal(denied.status, 401);
  });
  agent.assertNoPendingInterceptors();
});

test("Fluid Compute OIDC powers ai-copy and ai-rewrite using only the isolated preview store without MEDIA_BLOB_READ_WRITE_TOKEN", async (t) => {
  const fluidToken = configureFluidReadinessPreview();
  const acceptanceOrigin = "https://acceptancestore.private.blob.vercel-storage.com";

  await withFluidOidcContext(fluidToken, async () => {
    const provider = t.mock.method(globalThis, "fetch", async (url: string | URL | Request, init?: RequestInit) => {
      assert.equal(url, "https://ai-gateway.vercel.sh/v1/chat/completions");
      assert.equal((init?.headers as Record<string, string>)?.Authorization, `Bearer ${fluidToken}`);
      const reqBody = JSON.parse(String(init?.body || "{}"));
      if (reqBody.model === "google/gemini-2.5-flash-lite") {
        return Response.json({ choices: [{ message: { content: JSON.stringify({ en: "Private valley land", th: "ที่ดินในหุบเขาส่วนตัว" }) } }] });
      }
      return Response.json({ choices: [{ message: { content: "ที่ดินส่วนตัวท่ามกลางหุบเขาเขาใหญ่" } }] });
    });

    // ai-copy succeeds with request-context OIDC and does not touch storage
    const copyRes = await invoke("ai-copy", { body: { key: "home.land.heading", en: "Private land", th: "ที่ดินส่วนตัว", instruction: "Refine" } });
    assert.equal(copyRes.status, 200);
    assert.equal(copyRes.payload.en, "Private valley land");

    // ai-rewrite meters quota in the isolated preview store via OIDC (no MEDIA_BLOB_READ_WRITE_TOKEN)
    agent.get(acceptanceOrigin).intercept({ method: "GET", path: /^\/site-editor\/preview\/editor-readiness-20261224\/ai-quota\/minute\/\d+\.json\?cache=0$/ }).reply(404, "missing");
    agent.get(api).intercept({ method: "PUT", path: /^\/\?pathname=site-editor%2Fpreview%2Feditor-readiness-20261224%2Fai-quota%2Fminute%2F\d+\.json$/ }).reply((opts) => {
      assert.equal(new Headers(opts.headers as any).get("x-vercel-blob-store-id"), "acceptancestore");
      return { statusCode: 200, data: { pathname: "m", url: `${acceptanceOrigin}/m`, downloadUrl: `${acceptanceOrigin}/m?download=1`, contentType: "application/json", contentDisposition: "inline", etag: "m1" } };
    });
    agent.get(acceptanceOrigin).intercept({ method: "GET", path: /^\/site-editor\/preview\/editor-readiness-20261224\/ai-quota\/day\/\d{4}-\d{2}-\d{2}\.json\?cache=0$/ }).reply(404, "missing");
    agent.get(api).intercept({ method: "PUT", path: /^\/\?pathname=site-editor%2Fpreview%2Feditor-readiness-20261224%2Fai-quota%2Fday%2F\d{4}-\d{2}-\d{2}\.json$/ }).reply((opts) => {
      assert.equal(new Headers(opts.headers as any).get("x-vercel-blob-store-id"), "acceptancestore");
      return { statusCode: 200, data: { pathname: "d", url: `${acceptanceOrigin}/d`, downloadUrl: `${acceptanceOrigin}/d?download=1`, contentType: "application/json", contentDisposition: "inline", etag: "d1" } };
    });

    const rewriteRes = await invoke("ai-rewrite", { body: { key: "home.hero.lead", lang: "th", source: "ที่ดินเขาใหญ่", instruction: "สุขุมขึ้น" } });
    assert.equal(rewriteRes.status, 200);
    assert.equal(rewriteRes.payload.suggestion, "ที่ดินส่วนตัวท่ามกลางหุบเขาเขาใหญ่");
    assert.equal(rewriteRes.payload.draft, undefined);
    assert.equal(provider.mock.callCount(), 2);
  });
  agent.assertNoPendingInterceptors();
});

test("request header x-vercel-oidc-token works when neither request context nor env var is populated", async () => {
  const headerToken = configureFluidReadinessPreview();
  const acceptanceOrigin = "https://acceptancestore.private.blob.vercel-storage.com";
  const statePath = "site-editor/preview/editor-readiness-20261224/private-state-v3.json";
  agent.get(acceptanceOrigin).intercept({ method: "GET", path: `/${statePath}?cache=0` }).reply((opts) => {
    assert.equal(new Headers(opts.headers as any).get("authorization"), `Bearer ${headerToken}`);
    return { statusCode: 404, data: "missing" };
  });
  const res = await invoke("admin-state", { method: "GET", headers: { "x-vercel-oidc-token": headerToken } });
  assert.equal(res.status, 200);
  assert.equal(res.payload.cloudEnabled, true);
  agent.assertNoPendingInterceptors();
});

test("readiness preview blocks legacy upload-token even if a legacy private token env var is set", async (t) => {
  const fluidToken = configureFluidReadinessPreview();
  process.env.SITE_EDITOR_PRIVATE_READ_WRITE_TOKEN = `vercel_blob_rw_privstore_${crypto.randomBytes(16).toString("hex")}`;
  const dispatch = t.mock.method(agent, "dispatch");
  await withFluidOidcContext(fluidToken, async () => {
    const res = await invoke("upload-token", {
      body: {
        type: "blob.generate-client-token",
        payload: { pathname: "site-editor/preview/editor-readiness-20261224/media/photos/test.jpg", multipart: false, clientPayload: null },
      },
    });
    assert.equal(res.status, 400);
  });
  assert.equal(dispatch.mock.callCount(), 0);
});

test("studio-media resolves pathname from req.url when req.query.pathname is absent", async () => {
  const fluidToken = configureFluidReadinessPreview();
  const acceptanceOrigin = "https://acceptancestore.private.blob.vercel-storage.com";
  const statePath = "site-editor/preview/editor-readiness-20261224/private-state-v3.json";
  const mediaPath = "site-editor/preview/editor-readiness-20261224/media/photos/url-fallback.jpg";

  await withFluidOidcContext(fluidToken, async () => {
    agent.get(acceptanceOrigin).intercept({ method: "GET", path: `/${statePath}?cache=0` }).reply(404, "missing");
    const unlocked = await invoke("admin-state", { method: "GET" });
    const cookie = unlocked.headers["set-cookie"].split(";")[0];

    agent.get(acceptanceOrigin).intercept({ method: "GET", path: `/${mediaPath}?cache=0` }).reply(200, "imgdata", {
      headers: { "content-type": "image/jpeg", "content-length": "7" },
    });
    const chunks: Buffer[] = [];
    const mediaRes = new Writable({ write(c, _e, d) { chunks.push(Buffer.from(c)); d(); } }) as any;
    let status = 0;
    mediaRes.setHeader = () => {};
    mediaRes.status = (c: number) => { status = c; return mediaRes; };
    mediaRes.json = () => { mediaRes.end(); return mediaRes; };
    await editorHandler({
      method: "GET",
      url: `/api/editor?action=studio-media&pathname=${encodeURIComponent(mediaPath)}`,
      headers: { cookie },
    }, mediaRes);
    assert.equal(status, 200);
    assert.equal(Buffer.concat(chunks).toString(), "imgdata");
  });
  agent.assertNoPendingInterceptors();
});

test("ai-copy rejects HTML markup in AI proposals with 422 and never writes storage", async (t) => {
  const fluidToken = configureFluidReadinessPreview();
  const dispatch = t.mock.method(agent, "dispatch");
  await withFluidOidcContext(fluidToken, async () => {
    t.mock.method(globalThis, "fetch", async () =>
      Response.json({ choices: [{ message: { content: JSON.stringify({ en: "<b>Private land</b>", th: "ที่ดินส่วนตัว" }) } }] }),
    );
    const res = await invoke("ai-copy", {
      body: { key: "home.land.heading", en: "Private land", th: "ที่ดินส่วนตัว", instruction: "Refine" },
    });
    assert.equal(res.status, 422);
  });
  assert.equal(dispatch.mock.callCount(), 0);
});

