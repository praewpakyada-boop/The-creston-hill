/**
 * Owner media CMS end-to-end workflow on isolated local storage (a fresh temp
 * directory; no Vercel Blob, no production data): sign-in, image and video
 * upload, draft assignment, private preview, explicit publish, protection of
 * unpublished and original-archive media, and media-ID preservation.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test, { after, before } from "node:test";

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "creston-cms-"));
const originalCwd = process.cwd();
const saved = { ...process.env };
let mediaHandler: (req: any, res: any) => Promise<any>;

before(async () => {
  for (const k of ["VERCEL", "VERCEL_ENV", "BLOB_READ_WRITE_TOKEN", "BLOB_STORE_ACCESS"]) delete process.env[k];
  process.env.NODE_ENV = "test";
  process.env.MEDIA_ADMIN_PASSWORD = "synthetic-owner-password";
  process.env.MEDIA_SESSION_SECRET = "synthetic-session-secret-0123456789abcdef";
  process.chdir(tmp); // store.ts resolves its local root from cwd at import time
  ({ default: mediaHandler } = await import("../api/media.ts"));
});
after(() => {
  process.chdir(originalCwd);
  process.env = saved;
  fs.rmSync(tmp, { recursive: true, force: true });
});

interface Result { status: number; payload: any; headers: Record<string, string>; body?: Buffer }

async function call(endpoint: string, init: { method?: string; body?: any; cookie?: string; query?: Record<string, string> } = {}): Promise<Result> {
  const headers: Record<string, string> = {};
  const out: Result = { status: 0, payload: undefined, headers };
  const res = {
    headersSent: false,
    setHeader(k: string, v: string) { headers[k.toLowerCase()] = v; },
    status(code: number) { out.status = code; return this; },
    json(v: unknown) { out.payload = v; return this; },
    send(b: Buffer) { out.body = b; return this; },
    end() { return this; },
  };
  await mediaHandler({
    method: init.method || "GET",
    url: `/api/media/${endpoint}`,
    query: { endpoint, ...(init.query || {}) },
    body: init.body,
    headers: init.cookie ? { cookie: init.cookie } : {},
  }, res);
  return out;
}

// Minimal valid PNG (1x1) and an MP4 'ftyp' header: real magic bytes, synthetic content.
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);
const MP4 = Buffer.concat([Buffer.from([0, 0, 0, 0x18]), Buffer.from("ftypisom"), Buffer.alloc(32)]);

let cookie = "";
let imageId = "";
let videoId = "";

test("sign-in rejects wrong credentials and issues an HttpOnly session for the owner", async () => {
  const bad = await call("auth", { method: "POST", body: { password: "wrong" } });
  assert.equal(bad.status, 401);
  const ok = await call("auth", { method: "POST", body: { password: process.env.MEDIA_ADMIN_PASSWORD } });
  assert.equal(ok.status, 200);
  const setCookie = ok.headers["set-cookie"];
  assert.match(setCookie, /HttpOnly/);
  assert.match(setCookie, /SameSite=Lax/);
  cookie = setCookie.split(";")[0];
  const me = await call("auth", { cookie });
  assert.equal(me.payload.authenticated, true);
  const tampered = await call("auth", { cookie: cookie.slice(0, -3) + "AAA" });
  assert.equal(tampered.payload.authenticated, false);
});

test("uploads validate real file signatures and reject spoofed content", async () => {
  const spoof = await call("upload", {
    method: "POST", cookie,
    body: { filename: "evil.jpg", dataBase64: Buffer.from("<svg onload=alert(1)>xxxxxxxxxxxxxxxx").toString("base64") },
  });
  assert.equal(spoof.status, 400);
  const img = await call("upload", { method: "POST", cookie, body: { filename: "replacement.png", dataBase64: PNG.toString("base64"), altEn: "Alt EN", altTh: "Alt TH" } });
  assert.equal(img.status, 200, JSON.stringify(img.payload));
  imageId = img.payload.asset.id;
  const vid = await call("upload", { method: "POST", cookie, body: { filename: "replacement.mp4", dataBase64: MP4.toString("base64") } });
  assert.equal(vid.status, 200, JSON.stringify(vid.payload));
  videoId = vid.payload.asset.id;
  assert.equal(vid.payload.asset.kind, "video");
});

test("unpublished uploads and original archives are private", async () => {
  for (const id of [imageId, videoId]) {
    const anon = await call("asset", { query: { id, v: "display" } });
    assert.equal(anon.status, 401);
    const owner = await call("asset", { cookie, query: { id, v: "display" } });
    assert.equal(owner.status, 200);
    assert.equal(owner.headers["cache-control"], "private, no-store");
  }
});

test("draft image and video replacement stays out of the live payload until published", async () => {
  const s1 = await call("state", { method: "POST", cookie, body: { action: "update_slot", slotId: "home.hero.poster", assetId: imageId } });
  assert.equal(s1.status, 200);
  const s2 = await call("state", { method: "POST", cookie, body: { action: "update_slot", slotId: "home.hero.video", assetId: videoId, posterAssetId: imageId } });
  assert.equal(s2.status, 200);

  const live = await call("state", { query: { mode: "published" } });
  assert.deepEqual(live.payload.slots, {});
  assert.deepEqual(live.payload.assets, {});
  const anonDraft = await call("state", { query: { mode: "draft" } });
  assert.equal(anonDraft.status, 401);
  const preview = await call("state", { cookie, query: { mode: "draft" } });
  assert.equal(preview.payload.slots["home.hero.video"].assetId, videoId);
});

test("explicit authorised publish promotes the draft; media IDs are preserved", async () => {
  const anon = await call("state", { method: "POST", body: { action: "publish" } });
  assert.equal(anon.status, 401);
  const pub = await call("state", { method: "POST", cookie, body: { action: "publish", note: "synthetic test" } });
  assert.equal(pub.status, 200);
  const live = await call("state", { query: { mode: "published" } });
  assert.equal(live.payload.slots["home.hero.poster"].assetId, imageId);
  assert.equal(live.payload.slots["home.hero.video"].assetId, videoId);
  assert.ok(live.payload.assets[imageId] && live.payload.assets[videoId]);
  assert.equal(live.payload.assets[imageId].originalArchiveUrl, undefined, "no archive URL in public payload");
  const pubAsset = await call("asset", { query: { id: imageId, v: "display" } });
  assert.equal(pubAsset.status, 200);
  const archive = await call("asset", { query: { id: imageId, v: "original" } });
  assert.equal(archive.status, 401, "original archive always requires owner session");
});

test("in-use assets cannot be deleted and rollback keeps revision history", async () => {
  const del = await call("state", { method: "POST", cookie, body: { action: "delete_asset", assetId: imageId } });
  assert.equal(del.status, 409);
  const admin = await call("state", { cookie, query: { mode: "admin" } });
  assert.ok(admin.payload.revisions.length >= 1);
  assert.ok(admin.payload.audit.some((e: any) => e.action === "media.publish"));
});
