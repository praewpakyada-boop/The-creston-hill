/**
 * Owner Site Editor (/api/editor) access control and draft safety, with the
 * Vercel Blob SDK exercised against a mocked HTTP layer (no real store).
 */
import assert from "node:assert/strict";
import crypto from "node:crypto";
import test, { after, afterEach, beforeEach } from "node:test";
import { MockAgent, getGlobalDispatcher, setGlobalDispatcher } from "undici";
import editorHandler from "../api/editor.ts";
import { createSiteGateToken, SITE_GATE_COOKIE_NAME } from "../src/utils/siteGate.ts";

const gateKeys = ["SITE_ACCESS_PASSWORD", "SITE_PASSWORD", "SITE_ACCESS_SECRET", "SITE_ACCESS_ENABLED"];
const keys = [...gateKeys, "BLOB_READ_WRITE_TOKEN", "SITE_EDITOR_PRIVATE_READ_WRITE_TOKEN", "SITE_EDITOR_PRIVATE_BLOB_TOKEN", "SITE_EDITOR_PIN", "VERCEL_ENV", "VERCEL_GIT_COMMIT_REF", "VERCEL_BLOB_RETRIES", "VERCEL_BLOB_API_URL"];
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
  for (const key of gateKeys) delete process.env[key];
  process.env.BLOB_READ_WRITE_TOKEN = `vercel_blob_rw_pubstore_${crypto.randomBytes(16).toString("hex")}`;
  process.env.SITE_EDITOR_PRIVATE_READ_WRITE_TOKEN = `vercel_blob_rw_privstore_${crypto.randomBytes(16).toString("hex")}`;
  delete process.env.SITE_EDITOR_PRIVATE_BLOB_TOKEN;
  process.env.SITE_EDITOR_PIN = PIN;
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

async function invoke(action: string, init: { method?: string; body?: any; pin?: string | null; cookie?: string } = {}) {
  let status = 0;
  let payload: any;
  const res = { setHeader() {}, status(c: number) { status = c; return this; }, json(v: unknown) { payload = v; return this; } };
  const headers: Record<string, string> = {};
  if (init.cookie) headers.cookie = init.cookie;
  if (init.pin !== null) headers["x-editor-pin"] = init.pin ?? PIN;
  await editorHandler({ method: init.method || "POST", url: `/api/editor?action=${action}`, query: { action }, body: init.body, headers }, res);
  return { status, payload };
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

test("configured site gate blocks CMS state before storage, even with an admin PIN", async (t) => {
  const dispatch = t.mock.method(agent, "dispatch");
  process.env.SITE_ACCESS_PASSWORD = "synthetic-site-password";
  for (const cookie of [undefined, `${SITE_GATE_COOKIE_NAME}=invalid`]) {
    const r = await invoke("state", { method: "GET", cookie });
    assert.equal(r.status, 401);
    assert.equal(r.payload.published, undefined);
  }
  assert.equal(dispatch.mock.callCount(), 0);
});

test("unlocked site readers receive published state but no administrator access", async () => {
  process.env.SITE_ACCESS_PASSWORD = "synthetic-site-password";
  process.env.SITE_ACCESS_SECRET = "synthetic-site-secret";
  const cookie = `${SITE_GATE_COOKIE_NAME}=${createSiteGateToken(process.env.SITE_ACCESS_PASSWORD, process.env.SITE_ACCESS_SECRET)}`;
  interceptRead("site-editor/private-state-v3.json", { status: 200, body: JSON.stringify(stateFixture()) });
  const r = await invoke("state", { method: "GET", pin: null, cookie });
  assert.equal(r.status, 200);
  assert.equal(r.payload.published.text.en["home.title"], "Approved EN");
  assert.equal(r.payload.draft, undefined);
  assert.equal((await invoke("admin-state", { method: "GET", pin: null, cookie })).status, 401);
  agent.assertNoPendingInterceptors();
});

test("CMS state respects forced-on, legacy password and explicit public-release settings", async (t) => {
  const dispatch = t.mock.method(agent, "dispatch");
  process.env.SITE_ACCESS_ENABLED = "true";
  assert.equal((await invoke("state", { method: "GET", pin: null })).status, 401);
  delete process.env.SITE_ACCESS_ENABLED;
  process.env.SITE_PASSWORD = "synthetic-legacy-password";
  assert.equal((await invoke("state", { method: "GET", pin: null })).status, 401);
  assert.equal(dispatch.mock.callCount(), 0);
  process.env.SITE_ACCESS_ENABLED = "false";
  interceptRead("site-editor/private-state-v3.json", { status: 200, body: JSON.stringify(stateFixture()) });
  assert.equal((await invoke("state", { method: "GET", pin: null })).status, 200);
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

test("Candidate D preview isolates draft, enforces layout/media guards, detects conflicts, runs preview workflow, and restores draft without touching production", async () => {
  process.env.VERCEL_ENV = "preview";
  process.env.VERCEL_GIT_COMMIT_REF = "preview/heritage-editorial-candidate-d";
  const pathname = "site-editor/preview/heritage-editorial-candidate-d/private-state-v3.json";
  const baseline = stateFixture();
  const richLayout = {
    collections: {
      order: ["collections-arch", "collections-land-summary"],
      hidden: ["collections-land-summary"],
      spacing: "generous",
      variant: "monograph",
      mediaAlign: "center",
      mediaAspect: "16/10",
    },
  };

  // Unauthenticated access rejected; production actions stay blocked by 423 HOLD
  assert.equal((await invoke("restore-draft", { pin: null, body: {} })).status, 401);
  assert.equal((await invoke("preview-workflow", { pin: null, body: { stage: "review" } })).status, 401);
  assert.equal((await invoke("publish", { body: {} })).status, 423);
  assert.equal((await invoke("rollback", { body: { revisionId: "baseline" } })).status, 423);
  assert.equal((await invoke("delete-asset", { body: { url: "x" } })).status, 423);

  // Invalid layout (hiding protected section collections-arch) rejected with 422
  interceptRead(pathname, { status: 200, body: JSON.stringify(baseline) });
  assert.equal(
    (await invoke("save-draft", {
      body: { ...baseline.draft, layout: { collections: { order: ["collections-land-summary", "collections-arch"], hidden: ["collections-arch"] } } },
    })).status,
    422,
  );

  // Excluded media asset (ARCH-004 / ARCH-008) rejected with 422
  interceptRead(pathname, { status: 200, body: JSON.stringify(baseline) });
  assert.equal(
    (await invoke("save-draft", {
      body: { ...baseline.draft, media: { "home.estate.photograph": { src: "/assets/ARCH-004.jpg", fileName: "ARCH-004.jpg" } } },
    })).status,
    422,
  );

  // Valid layout saves cleanly, records revision history, and never alters published state
  interceptRead(pathname, { status: 200, body: JSON.stringify(baseline) });
  let written: any;
  interceptWrite(pathname, (b) => { written = b; });
  const saved = await invoke("save-draft", { body: { ...baseline.draft, layout: richLayout, changeSummary: "Reorder collections" } });
  assert.equal(saved.status, 200);
  assert.deepEqual(written.draft.layout, richLayout);
  assert.deepEqual(written.published, baseline.published);
  assert.equal(written.revisions.length, 1);
  assert.equal(written.revisions[0].note, "Reorder collections");
  assert.equal(written.revisions[0].author, "Owner");

  // Optimistic conflict detection returns 409 on stale expectedUpdatedAt
  interceptRead(pathname, { status: 200, body: JSON.stringify(written) });
  assert.equal(
    (await invoke("save-draft", { body: { ...written.draft, expectedUpdatedAt: "2020-01-01T00:00:00.000Z" } })).status,
    409,
  );

  // Preview workflow stages advance inside isolated preview without modifying production published state
  interceptRead(pathname, { status: 200, body: JSON.stringify(written) });
  interceptWrite(pathname, (b) => { written = b; });
  const workflowRes = await invoke("preview-workflow", { body: { stage: "preview-published", note: "Candidate D review" } });
  assert.equal(workflowRes.status, 200);
  assert.equal(written.previewWorkflow.stage, "preview-published");
  assert.deepEqual(written.previewPublished.layout, richLayout);
  assert.deepEqual(written.published, baseline.published);

  // Restore draft rolls back to previous revision without altering published state
  const previousRevision = written.revisions[written.revisions.length - 1].revisionId;
  interceptRead(pathname, { status: 200, body: JSON.stringify(written) });
  interceptWrite(pathname, (b) => { written = b; });
  const restored = await invoke("restore-draft", { body: { revisionId: previousRevision } });
  assert.equal(restored.status, 200);
  assert.deepEqual(written.draft.layout ?? {}, {});
  assert.equal(written.draft.hasUnpublishedChanges, true);
  assert.deepEqual(written.published, baseline.published);
  agent.assertNoPendingInterceptors();
});

test("Heritage layout schema validates ordering, protected sections, spacing, and media framing", async () => {
  const { isHeritageLayout, sectionOrder, reorderSections, hiddenSections } = await import("../src/lib/heritageLayout.ts");
  assert.equal(isHeritageLayout({ home: ["home-intro", "home-intro"] }), false);
  assert.equal(isHeritageLayout({ malicious: [] }), false);
  assert.equal(
    isHeritageLayout({
      home: {
        order: ["home-intro", "home-quote-section", "home-intro-pillars", "home-architectural-references", "home-materiality", "home-legacy", "home-photograph"],
        hidden: ["home-quote-section"],
        spacing: "generous",
        variant: "monograph",
        mediaAlign: "left",
        mediaAspect: "16/9",
      },
    }),
    true,
  );
  assert.equal(
    isHeritageLayout({
      home: {
        order: ["home-intro", "home-quote-section", "home-intro-pillars", "home-architectural-references", "home-materiality", "home-legacy", "home-photograph"],
        hidden: ["home-intro"],
      },
    }),
    false,
  );
  const cfg = { collections: { order: ["collections-arch", "collections-land-summary"], hidden: ["collections-land-summary"] } };
  const order = sectionOrder("collections", cfg);
  const hidden = hiddenSections("collections", cfg);
  assert.deepEqual(
    reorderSections(["hero", "collections-land-summary", "fixed", "collections-arch", "footer"], order, (x) => x, hidden),
    ["hero", "collections-arch", "fixed", "footer"],
  );
  // Philosophy Five-Dimension layout protects opening statement and Chapter I (The Land)
  assert.equal(
    isHeritageLayout({
      philosophy: {
        order: [
          "legacy-intro-title",
          "legacy-dimension-land",
          "legacy-dimension-architecture",
          "legacy-dimension-individuality",
          "legacy-valley-interlude",
          "legacy-dimension-environment",
          "legacy-dimension-permanence",
        ],
        hidden: ["legacy-dimension-land"],
      },
    }),
    false,
  );
});

test("Five Brand Dimensions framework governs all 19 canonical routes and AI Brand Intelligence guards", async () => {
  const {
    BRAND_DIMENSION_IDS,
    ROUTE_BRAND_GOVERNANCE,
    buildBrandDimensionPromptGuidance,
    getDefaultDimensionForKey,
    isValidBrandDimension,
  } = await import("../src/lib/brandDimensions.ts");
  const { parseRewrite, validateRewrite } = await import("../api/_lib/editorialRewrite.ts");

  assert.deepEqual([...BRAND_DIMENSION_IDS], [
    "the-land",
    "the-architecture",
    "the-individuality",
    "the-environment",
    "the-permanence",
  ]);
  assert.equal(ROUTE_BRAND_GOVERNANCE.length, 19);
  assert.equal(isValidBrandDimension("the-permanence"), true);
  assert.equal(isValidBrandDimension("luxury-resort"), false);
  assert.equal(getDefaultDimensionForKey("legacy.dimensions.architecture.body"), "the-architecture");
  assert.equal(getDefaultDimensionForKey("legacy.dimensions.permanence.thesis"), "the-permanence");
  assert.match(buildBrandDimensionPromptGuidance("the-permanence", "Philosophy essay"), /CHAPTER V · THE PERMANENCE/);

  // parseRewrite accepts valid Brand Dimension and rejects invalid Brand Dimension
  const parsed = parseRewrite({
    key: "legacy.dimensions.land.body",
    lang: "en",
    source: "Every parcel traces the natural valley contours.",
    instruction: "Refine British English clarity",
    brandDimension: "the-land",
    pagePurpose: "Philosophy essay",
  });
  assert.equal(parsed?.brandDimension, "the-land");
  assert.equal(
    parseRewrite({
      key: "legacy.dimensions.land.body",
      lang: "en",
      source: "Every parcel traces the natural valley contours.",
      instruction: "",
      brandDimension: "invalid-dimension",
    }),
    null,
  );

  // validateRewrite blocks resort/hotel positioning, guaranteed returns, show house, and excluded media
  assert.equal(validateRewrite("Private estate in Khao Yai", "Luxury resort retreat in Khao Yai"), null);
  assert.equal(validateRewrite("Private estate in Khao Yai", "Guaranteed return on investment in Khao Yai"), null);
  assert.equal(validateRewrite("บ้านในเขาใหญ่", "รีสอร์ตและโรงแรมในเขาใหญ่"), null);
  assert.equal(validateRewrite("บ้านในเขาใหญ่", "การันตีผลตอบแทนการลงทุนในเขาใหญ่"), null);
  assert.equal(validateRewrite("Completed reference", "ARCH-004 completed reference"), null);

  // ai-copy rejects invalid Brand Dimension before any network call
  process.env.VERCEL_ENV = "preview";
  process.env.VERCEL_GIT_COMMIT_REF = "preview/heritage-editorial-candidate-d";
  const invalidDimRes = await invoke("ai-copy", {
    body: {
      key: "legacy.dimensions.land.body",
      en: "Every parcel traces the natural valley contours.",
      th: "ที่ดินแต่ละแปลงวางผังตามแนวลาดธรรมชาติของหุบเขา",
      instruction: "Refine tone",
      brandDimension: "resort-mode",
    },
  });
  assert.equal(invalidDimRes.status, 400);
});

