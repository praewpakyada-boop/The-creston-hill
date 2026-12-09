import assert from "node:assert/strict";
import crypto from "node:crypto";
import { mock, test } from "node:test";

let stored: any = null;
const writes: string[] = [];
let uploadCalls = 0;
mock.module("@vercel/blob", {
  namedExports: {
    get: async () => stored ? { statusCode: 200, stream: new Response(JSON.stringify(stored)).body } : null,
    list: async () => ({ blobs: [] }),
    put: async (path: string, value: string, options: any) => {
      assert.equal(options.access, "private");
      writes.push(path);
      stored = JSON.parse(value);
      return {};
    },
  },
});
mock.module("@vercel/blob/client", {
  namedExports: {
    handleUpload: async ({ body, request, onBeforeGenerateToken }: any) => {
      uploadCalls++;
      if (body.type === "blob.upload-completed") {
        // The real SDK validates the callback signature, not the editor PIN.
        if (!request.headers["x-vercel-signature"]) throw new Error("Invalid callback signature");
      } else {
        await onBeforeGenerateToken(body.payload.pathname);
      }
      return { type: body.type };
    },
  },
});
const { default: handler } = await import("../api/editor.ts");

const pin = crypto.randomBytes(32).toString("hex");
process.env.SITE_EDITOR_PIN = pin;
process.env.SITE_EDITOR_PRIVATE_READ_WRITE_TOKEN = crypto.randomBytes(32).toString("hex");
process.env.BLOB_READ_WRITE_TOKEN = crypto.randomBytes(32).toString("hex");
process.env.VERCEL_ENV = "preview";

async function invoke(action: string, body?: any, headers: Record<string, string> = {}, method = "POST") {
  let status = 0;
  let data: any;
  await handler({ method, query: { action }, headers, body }, {
    setHeader() {},
    status(code: number) { status = code; return this; },
    json(value: any) { data = value; return this; },
  });
  return { status, data };
}

test("secure editor saves drafts, publishes explicitly and isolates preview state", async () => {
  const snapshot = { text: { en: { "home.title": "Preview edit" }, th: {} }, media: {}, galleries: {} };
  assert.equal((await invoke("publish", snapshot)).status, 401);
  const draft = await invoke("save-draft", snapshot, { "x-editor-pin": pin });
  assert.equal(draft.status, 200);
  const publicDraft = await invoke("state", undefined, {}, "GET");
  assert.equal(publicDraft.status, 200);
  assert.deepEqual(publicDraft.data.published.text.en, {});
  assert.equal(publicDraft.data.draft, undefined);
  assert.equal(publicDraft.data.library, undefined);
  const published = await invoke("publish", snapshot, { "x-editor-pin": pin });
  assert.equal(published.status, 200);
  assert.equal(published.data.draft.hasUnpublishedChanges, false);
  const publicPublished = await invoke("state", undefined, {}, "GET");
  assert.equal(publicPublished.data.published.text.en["home.title"], "Preview edit");
  assert.ok(writes.every(path => path === "site-editor/preview/private-state-v3.json"));
  assert.equal((await invoke("delete-asset", {}, { "x-editor-pin": pin })).status, 423);
});

test("upload callbacks reach SDK signature verification without the owner's PIN", async () => {
  const before = uploadCalls;
  const unsigned = await invoke("upload-token", { type: "blob.upload-completed" });
  assert.equal(unsigned.status, 400);
  assert.equal(uploadCalls, before + 1);
  const signed = await invoke("upload-token", { type: "blob.upload-completed" }, { "x-vercel-signature": "synthetic-signature" });
  assert.equal(signed.status, 200);
  const tokenBody = { type: "blob.generate-client-token", payload: { pathname: "site-editor/videos/test.mp4" } };
  assert.equal((await invoke("upload-token", tokenBody)).status, 401);
  assert.equal((await invoke("upload-token", tokenBody, { "x-editor-pin": pin })).status, 200);
  tokenBody.payload.pathname = "outside-editor/test.mp4";
  assert.equal((await invoke("upload-token", tokenBody, { "x-editor-pin": pin })).status, 400);
});

test("missing administrator configuration fails closed", async () => {
  delete process.env.SITE_EDITOR_PIN;
  assert.equal((await invoke("publish", {})).status, 503);
  process.env.SITE_EDITOR_PIN = pin;
});
