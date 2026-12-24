import crypto from "node:crypto";
import { handleEditorialRewrite } from "./_lib/editorialRewrite.js";
import { get, list, put } from "@vercel/blob";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";

const STATE_PATHNAME = "site-editor/state.json";
const MAX_REVISIONS = 25;
// Owner-approved production release; never bypass from CMS.
// Non-production environments remain locked even after production is released.
const PRODUCTION_HOLD = false;
const PRIVATE_STATE_PATH = "site-editor/private-state-v3.json";
// Preview deployments share the production tokens. Their drafts are written to a
// separate pathname; production state is only ever read (never written) from preview.
const PREVIEW_PRIVATE_STATE_PATH = "site-editor/preview/private-state-v3.json";

function isPreviewDeployment(): boolean {
  return process.env.VERCEL_ENV === "preview";
}
function writableStatePath(): string {
  return isPreviewDeployment() ? PREVIEW_PRIVATE_STATE_PATH : PRIVATE_STATE_PATH;
}

interface TextOverrides {
  en: Record<string, string>;
  th: Record<string, string>;
}

interface EditorSnapshot {
  text: TextOverrides;
  media: Record<string, any>;
  galleries: Record<string, any>;
}

interface LibraryAsset {
  id: string;
  url: string;
  pathname: string;
  kind: "image" | "video";
  mime: string;
  fileName: string;
  size: number;
  uploadedAt: string;
}

interface RevisionRecord {
  revisionId: string;
  createdAt: string;
  note: string;
  snapshot: EditorSnapshot;
}

interface SiteEditorCloudState {
  schemaVersion: number;
  updatedAt: string;
  published: EditorSnapshot & {
    revisionId: string;
    publishedAt: string | null;
  };
  draft: EditorSnapshot & {
    updatedAt: string | null;
    hasUnpublishedChanges: boolean;
  };
  library: LibraryAsset[];
  revisions: RevisionRecord[];
}

function emptySnapshot(): EditorSnapshot {
  return {
    text: { en: {}, th: {} },
    media: {},
    galleries: {},
  };
}

function createInitialState(): SiteEditorCloudState {
  const now = new Date().toISOString();
  return {
    schemaVersion: 2,
    updatedAt: now,
    published: {
      ...emptySnapshot(),
      revisionId: "baseline",
      publishedAt: null,
    },
    draft: {
      ...emptySnapshot(),
      updatedAt: null,
      hasUnpublishedChanges: false,
    },
    library: [],
    revisions: [],
  };
}

function sanitizeSnapshot(raw: any): EditorSnapshot {
  const text = raw?.text && typeof raw.text === "object" ? raw.text : {};
  const media = raw?.media && typeof raw.media === "object" ? raw.media : {};
  const galleries = raw?.galleries && typeof raw.galleries === "object" ? raw.galleries : {};
  return {
    text: {
      en: text.en && typeof text.en === "object" ? text.en : {},
      th: text.th && typeof text.th === "object" ? text.th : {},
    },
    media,
    galleries,
  };
}

function privateToken(): string {
  return (
    process.env.SITE_EDITOR_PRIVATE_BLOB_TOKEN ||
    process.env.SITE_EDITOR_PRIVATE_READ_WRITE_TOKEN ||
    ""
  ).trim();
}
function editorSecret(): string {
  return (process.env.SITE_EDITOR_PIN || "").trim();
}
function isCloudConfigured(): boolean {
  return Boolean(privateToken() && process.env.BLOB_READ_WRITE_TOKEN && editorSecret().length >= 24);
}
function checkPin(req: any): boolean {
  const expected = editorSecret();
  const encoded = req?.headers?.["x-editor-pin-encoded"];
  let provided = req?.headers?.["x-editor-pin"];
  if (encoded !== undefined) {
    if (typeof encoded !== "string" || encoded.length > 6144) return false;
    try {
      provided = decodeURIComponent(encoded);
    } catch {
      return false;
    }
  }
  if (expected.length < 24 || typeof provided !== "string" || provided.length > 512) return false;
  const hash = (value: string) => crypto.createHash("sha256").update(value).digest();
  return crypto.timingSafeEqual(hash(expected), hash(provided));
}
function normalizeState(parsed: any): SiteEditorCloudState {
  if (!parsed || typeof parsed !== "object" || !parsed.published || !parsed.draft) {
    throw new Error("Invalid CMS state.");
  }
  return {
    schemaVersion: 2,
    updatedAt: parsed.updatedAt || new Date().toISOString(),
    published: {
      ...sanitizeSnapshot(parsed.published),
      revisionId: parsed.published.revisionId || "baseline",
      publishedAt: parsed.published.publishedAt || null,
    },
    draft: {
      ...sanitizeSnapshot(parsed.draft),
      updatedAt: parsed.draft.updatedAt || null,
      hasUnpublishedChanges: Boolean(parsed.draft.hasUnpublishedChanges),
    },
    library: Array.isArray(parsed.library) ? parsed.library : [],
    revisions: Array.isArray(parsed.revisions) ? parsed.revisions : [],
  };
}
async function readCloudState(): Promise<SiteEditorCloudState> {
  const token = privateToken();
  if (token) {
    // Preview reads its own state first, then seeds read-only from production state.
    const paths = isPreviewDeployment() ? [PREVIEW_PRIVATE_STATE_PATH, PRIVATE_STATE_PATH] : [PRIVATE_STATE_PATH];
    for (const statePath of paths) {
      const result = await get(statePath, { access: "private", token, useCache: false });
      if (result) {
        if (result.statusCode !== 200 || !result.stream) throw new Error("Private CMS state unavailable.");
        return normalizeState(JSON.parse(await new Response(result.stream).text()));
      }
    }
  }
  // Read-only migration fallback: preserve the existing published revision and drafts.
  // Never write another public state file. Remove the legacy blob after verified migration.
  if (!process.env.BLOB_READ_WRITE_TOKEN) return createInitialState();
  const { blobs } = await list({ prefix: STATE_PATHNAME, limit: 5 });
  const exact = blobs.find((b) => b.pathname === STATE_PATHNAME);
  if (!exact) return createInitialState();
  const resp = await fetch(exact.url, { cache: "no-store" });
  if (!resp.ok) throw new Error("Legacy CMS state unavailable.");
  return normalizeState(await resp.json());
}
async function writeCloudState(state: SiteEditorCloudState): Promise<void> {
  if (!isCloudConfigured()) throw new Error("Private CMS storage or editor authentication is not configured.");
  state.updatedAt = new Date().toISOString();
  await put(writableStatePath(), JSON.stringify(state), {
    token: privateToken(),
    access: "private",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: true,
    cacheControlMaxAge: 0,
  });
}

function resolveAction(req: any): string {
  const q = req?.query?.action;
  if (typeof q === "string" && q.trim()) return q.trim().toLowerCase();
  try {
    const u = new URL(String(req?.url || ""), "http://localhost");
    const a = u.searchParams.get("action");
    if (a) return a.trim().toLowerCase();
  } catch {
    // ignore
  }
  return "state";
}

function parseBody(req: any): any {
  if (!req?.body) return {};
  if (typeof req.body === "string") {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return req.body;
}

export default async function handler(req: any, res: any) {
  res.setHeader("Cache-Control", "no-store, max-age=0");
  const action = resolveAction(req);
  const cloudEnabled = isCloudConfigured();
  const pinRequired = true;
  const productionHold = PRODUCTION_HOLD || process.env.VERCEL_ENV !== "production";
  res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive");

  // Public readers receive only the published snapshot, never draft or revision history.
  if (req.method === "GET" && action === "state") {
    try {
      const state = await readCloudState();
      return res.status(200).json({ cloudEnabled, pinRequired, productionHold, published: state.published });
    } catch {
      return res.status(503).json({ error: "Published CMS state unavailable." });
    }
  }
  if (!cloudEnabled) {
    return res.status(503).json({ error: "Secure CMS configuration required.", cloudEnabled: false, pinRequired });
  }
  if (!checkPin(req)) {
    return res.status(401).json({ error: "Administrator authentication required.", pinRequired });
  }
  if (req.method === "GET" && action === "admin-state") {
    try {
      return res.status(200).json({ cloudEnabled, pinRequired, productionHold, ...await readCloudState() });
    } catch {
      return res.status(503).json({ error: "Private CMS state unavailable." });
    }
  }
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed." });
  }
  if (productionHold && ["publish", "rollback", "delete-asset"].includes(action)) {
    return res.status(423).json({ error: "Production HOLD: live changes are locked." });
  }
  const body = parseBody(req);
  if (action === "ai-rewrite") return handleEditorialRewrite(body, res);

  // ── CLIENT BLOB UPLOAD TOKEN (Supports large MP4/WebM videos up to 250MB) ──
  if (action === "upload-token") {
    try {
      const jsonResponse = await handleUpload({
        body: body as HandleUploadBody,
        request: req,
        onBeforeGenerateToken: async () => ({
          allowedContentTypes: [
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/avif",
            "image/gif",
            "video/mp4",
            "video/webm",
            "video/quicktime",
          ],
          maximumSizeInBytes: 250 * 1024 * 1024,
          addRandomSuffix: true,
        }),
        onUploadCompleted: async () => {
          // Library registration is performed explicitly by the client via register-asset
        },
      });
      return res.status(200).json(jsonResponse);
    } catch (err: any) {
      return res.status(400).json({ error: "Upload token generation failed." });
    }
  }

  // ── SAVE DRAFT ─────────────────────────────────────────────────────────────
  if (action === "save-draft") {
    try {
      const state = await readCloudState();
      const snap = sanitizeSnapshot(body);
      state.draft = {
        ...snap,
        updatedAt: new Date().toISOString(),
        hasUnpublishedChanges: true,
      };
      await writeCloudState(state);
      return res.status(200).json({ ok: true, cloudEnabled: true, ...state });
    } catch (err: any) {
      return res.status(500).json({ error: "Failed to save draft." });
    }
  }

  // ── PUBLISH TO ALL VISITORS ────────────────────────────────────────────────
  if (action === "publish") {
    try {
      const state = await readCloudState();
      const now = new Date().toISOString();
      const snap =
        body?.text || body?.media || body?.galleries
          ? sanitizeSnapshot(body)
          : sanitizeSnapshot(state.draft);
      const revisionId = `rev_${Date.now()}_${crypto.randomBytes(3).toString("hex")}`;
      const note =
        typeof body?.note === "string" && body.note.trim()
          ? body.note.trim().slice(0, 140)
          : "Published from Site Editor";

      state.draft = {
        ...snap,
        updatedAt: now,
        hasUnpublishedChanges: false,
      };
      state.published = {
        ...snap,
        revisionId,
        publishedAt: now,
      };
      state.revisions = [
        {
          revisionId,
          createdAt: now,
          note,
          snapshot: snap,
        },
        ...state.revisions,
      ].slice(0, MAX_REVISIONS);

      await writeCloudState(state);
      return res.status(200).json({ ok: true, cloudEnabled: true, ...state });
    } catch (err: any) {
      return res.status(500).json({ error: "Failed to publish changes." });
    }
  }

  // ── ROLLBACK TO REVISION ───────────────────────────────────────────────────
  if (action === "rollback") {
    try {
      const revisionId = String(body?.revisionId || "").trim();
      const state = await readCloudState();
      const now = new Date().toISOString();

      let targetSnap: EditorSnapshot;
      let targetNote: string;

      if (revisionId === "baseline") {
        targetSnap = emptySnapshot();
        targetNote = "Restored original baseline website";
      } else {
        const found = state.revisions.find((r) => r.revisionId === revisionId);
        if (!found) {
          return res.status(404).json({ error: "Revision not found." });
        }
        targetSnap = sanitizeSnapshot(found.snapshot);
        targetNote = `Rolled back to ${found.note}`;
      }

      const newRevId = `rev_${Date.now()}_${crypto.randomBytes(3).toString("hex")}`;
      state.draft = {
        ...targetSnap,
        updatedAt: now,
        hasUnpublishedChanges: false,
      };
      state.published = {
        ...targetSnap,
        revisionId: newRevId,
        publishedAt: now,
      };
      state.revisions = [
        {
          revisionId: newRevId,
          createdAt: now,
          note: targetNote,
          snapshot: targetSnap,
        },
        ...state.revisions,
      ].slice(0, MAX_REVISIONS);

      await writeCloudState(state);
      return res.status(200).json({ ok: true, cloudEnabled: true, ...state });
    } catch (err: any) {
      return res.status(500).json({ error: "Rollback failed." });
    }
  }

  // ── REGISTER UPLOADED ASSET IN LIBRARY ─────────────────────────────────────
  if (action === "register-asset") {
    try {
      const url = String(body?.url || "").trim();
      const pathname = String(body?.pathname || "");
      if (!/^site-editor\/(photos|videos)\//.test(pathname)) return res.status(400).json({ error: "Invalid asset pathname." });
      const { blobs } = await list({ prefix: pathname, limit: 5 });
      if (!blobs.some((blob) => blob.pathname === pathname && blob.url === url)) return res.status(400).json({ error: "Asset is not registered in this media store." });
      const state = await readCloudState();
      const asset: LibraryAsset = {
        id: `ast_${Date.now()}_${crypto.randomBytes(3).toString("hex")}`,
        url,
        pathname: String(body?.pathname || ""),
        kind: body?.kind === "video" ? "video" : "image",
        mime: String(body?.mime || (body?.kind === "video" ? "video/mp4" : "image/jpeg")),
        fileName: String(body?.fileName || "Uploaded media"),
        size: Number(body?.size || 0),
        uploadedAt: new Date().toISOString(),
      };
      state.library = [asset, ...state.library.filter((a) => a.url !== url)].slice(0, 120);
      await writeCloudState(state);
      return res.status(200).json({ ok: true, asset, library: state.library });
    } catch (err: any) {
      return res.status(500).json({ error: "Failed to register asset." });
    }
  }

  // Destructive asset deletion remains disabled until separately approved.
  if (action === "delete-asset") return res.status(423).json({ error: "Asset deletion is locked." });

  return res.status(400).json({ error: `Unknown action: ${action}` });
}
