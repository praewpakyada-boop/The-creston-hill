import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { put, get, del } from "@vercel/blob";

export interface FocalPoint {
  x: number; // 0..100
  y: number; // 0..100
}

export interface CropSpec {
  x: number; // 0..100
  y: number; // 0..100
  width: number; // 1..100
  height: number; // 1..100
  zoom?: number; // 1..3
}

export interface BilingualText {
  en: string;
  th: string;
}

export interface MediaAssetRecord {
  id: string;
  kind: "image" | "video";
  filename: string;
  mime: string;
  size: number;
  width?: number;
  height?: number;
  durationSec?: number;
  originalPath: string; // Protected private archive blob pathname
  variants: {
    display: string; // Best web-ready delivery blob pathname (or original for video)
    desktop?: string;
    mobile?: string;
    thumb?: string;
    poster?: string;
  };
  defaultAlt: BilingualText;
  defaultCaption: BilingualText;
  tags: string[];
  uploadedBy: string;
  createdAt: string;
}

export interface SlotAssignment {
  slotId: string;
  empty?: boolean; // Explicitly cleared by owner (show graceful fallback / hide optional section)
  assetId?: string | null;
  posterAssetId?: string | null; // Optional custom video poster
  desktopFocal?: FocalPoint;
  mobileFocal?: FocalPoint;
  crop?: CropSpec | null;
  alt?: BilingualText;
  caption?: BilingualText;
  // Optional language-specific asset override (default keeps EN & TH synchronized)
  langOverrides?: {
    en?: { assetId?: string | null; posterAssetId?: string | null; desktopFocal?: FocalPoint; mobileFocal?: FocalPoint };
    th?: { assetId?: string | null; posterAssetId?: string | null; desktopFocal?: FocalPoint; mobileFocal?: FocalPoint };
  };
  updatedAt: string;
  updatedBy: string;
}

export interface GalleryItemEntry {
  id: string;
  assetId?: string | null; // Uploaded library asset ID
  legacySrc?: string | null; // Preserved original approved static asset path until replaced/removed
  category?: string;
  span?: string;
  aspect?: string;
  desktopFocal?: FocalPoint;
  mobileFocal?: FocalPoint;
  alt?: BilingualText;
  caption?: BilingualText;
}

export interface GalleryAssignment {
  galleryId: string;
  empty?: boolean;
  items: GalleryItemEntry[];
  updatedAt: string;
  updatedBy: string;
}

export interface MediaSnapshot {
  slots: Record<string, SlotAssignment>;
  galleries: Record<string, GalleryAssignment>;
  updatedAt: string;
  updatedBy: string;
  revisionId: string;
}

export interface MediaRevisionRecord {
  revisionId: string;
  createdAt: string;
  createdBy: string;
  note: string;
  snapshot: MediaSnapshot;
}

export interface AuditEvent {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  target: string;
  detail: string;
}

export interface MediaStoreState {
  schemaVersion: number;
  published: MediaSnapshot;
  draft: MediaSnapshot & { hasUnpublishedChanges: boolean };
  library: MediaAssetRecord[];
  revisions: MediaRevisionRecord[];
  audit: AuditEvent[];
}

const STATE_PATHNAME = "cms/media-store.json";
const LOCAL_ROOT = path.resolve(process.cwd(), ".data/media-cms");
const MAX_REVISIONS = 25;
const MAX_AUDIT = 120;

/**
 * Preview deployments share the production Blob token, so their CMS state is kept
 * in a separate pathname: testing a preview can never alter production drafts or
 * the published media snapshot.
 */
export function getStatePathname(): string {
  return process.env.VERCEL_ENV === "preview" ? "cms/preview/media-store.json" : STATE_PATHNAME;
}

// Until Preview has a separately provisioned store, keep shared binaries read-only.
// CMS draft state remains isolated and editable; production uploads are unchanged.
export const PREVIEW_UPLOAD_ERROR = "Media uploads are disabled outside Production while Blob storage is shared.";
export function canWriteMediaBinaries(): boolean {
  return process.env.VERCEL_ENV !== "preview" && (!process.env.VERCEL || process.env.VERCEL_ENV === "production");
}

/**
 * Read-write token for the media CMS Blob store. The CMS only ever uses private
 * access, so this must belong to a *private* store. MEDIA_BLOB_READ_WRITE_TOKEN is
 * created by connecting the dedicated private store with the "MEDIA_BLOB" prefix;
 * the project-wide BLOB_READ_WRITE_TOKEN belongs to a public store in Vercel and
 * answers private reads with 400, so it is only a fallback (local development, tests).
 */
export function mediaBlobToken(): string {
  return (process.env.MEDIA_BLOB_READ_WRITE_TOKEN || process.env.BLOB_READ_WRITE_TOKEN || "").trim();
}

export function getStorageMode(): { mode: "vercel-blob" | "local-fs" | "unconfigured"; access: "private" } {
  const hasToken = Boolean(mediaBlobToken());
  const isVercel = Boolean(process.env.VERCEL);
  // State, drafts, revisions, library media and original archives share this store.
  // Never allow public Blob access, and never silently fall back on invalid configuration.
  const access = (process.env.BLOB_STORE_ACCESS || "private").trim().toLowerCase();
  if (access !== "private") {
    return { mode: "unconfigured", access: "private" };
  }
  if (hasToken) {
    return { mode: "vercel-blob", access: "private" };
  }
  if (!isVercel) {
    return { mode: "local-fs", access: "private" };
  }
  return { mode: "unconfigured", access: "private" };
}

export function createEmptyState(): MediaStoreState {
  const now = new Date().toISOString();
  const baseSnapshot: MediaSnapshot = {
    slots: {},
    galleries: {},
    updatedAt: now,
    updatedBy: "system",
    revisionId: "rev-initial",
  };
  return {
    schemaVersion: 1,
    published: { ...baseSnapshot },
    // Draft edits must never mutate the published maps, including on first save.
    draft: { ...baseSnapshot, slots: {}, galleries: {}, hasUnpublishedChanges: false },
    library: [],
    revisions: [],
    audit: [],
  };
}

function localFilePath(blobPathname: string): string {
  const safe = blobPathname.replace(/^\/+/, "").replace(/\.\./g, "");
  return path.join(LOCAL_ROOT, safe);
}

export class MediaStoreReadError extends Error {
  constructor() {
    super("Media store is unavailable. Please retry later.");
    this.name = "MediaStoreReadError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isSnapshot(value: unknown): boolean {
  return (
    isRecord(value) &&
    isRecord(value.slots) &&
    isRecord(value.galleries) &&
    typeof value.updatedAt === "string" &&
    typeof value.updatedBy === "string" &&
    typeof value.revisionId === "string"
  );
}

export function parseStoreState(text: string): MediaStoreState {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new MediaStoreReadError();
  }
  if (
    !isRecord(parsed) ||
    parsed.schemaVersion !== 1 ||
    !isSnapshot(parsed.published) ||
    !isSnapshot(parsed.draft) ||
    !isRecord(parsed.draft) ||
    typeof parsed.draft.hasUnpublishedChanges !== "boolean" ||
    !Array.isArray(parsed.library) ||
    !Array.isArray(parsed.revisions) ||
    !Array.isArray(parsed.audit)
  ) {
    throw new MediaStoreReadError();
  }
  return parsed as unknown as MediaStoreState;
}

/**
 * Reads the CMS state. Only a confirmed-absent store (Blob 404 / local ENOENT)
 * initialises fresh defaults; any other failure throws MediaStoreReadError so a
 * subsequent write can never overwrite real published content with empty state.
 */
/**
 * States created because the store holds no state yet (confirmed absent, or no
 * storage configured), as opposed to states read from storage. A failed read
 * never reaches this set: it throws MediaStoreReadError instead.
 */
const initialStates = new WeakSet<MediaStoreState>();
function initialState(): MediaStoreState {
  const state = createEmptyState();
  initialStates.add(state);
  return state;
}

/** "stored" = read from storage; "initial" = storage confirmed empty (or unconfigured). */
export function getStateSource(state: MediaStoreState): "stored" | "initial" {
  return initialStates.has(state) ? "initial" : "stored";
}

export async function readStoreState(): Promise<MediaStoreState> {
  const storage = getStorageMode();
  const statePath = getStatePathname();
  if (storage.mode === "unconfigured") {
    return initialState();
  }
  try {
    if (storage.mode === "local-fs") {
      let text: string;
      try {
        text = fs.readFileSync(localFilePath(statePath), "utf8");
      } catch (err) {
        if ((err as NodeJS.ErrnoException).code === "ENOENT") return initialState();
        throw err;
      }
      return parseStoreState(text);
    }
    const res = await get(statePath, { access: storage.access, token: mediaBlobToken(), useCache: false });
    // @vercel/blob get() returns null only for 404; auth/network failures throw.
    if (res === null) return initialState();
    if (res.statusCode !== 200 || !res.stream) throw new MediaStoreReadError();
    return parseStoreState(await new Response(res.stream).text());
  } catch (err) {
    // Diagnostic only: error class and SDK message, never tokens or state contents.
    const name = err instanceof Error ? err.constructor.name : typeof err;
    const message = err instanceof Error ? err.message.replace(/vercel_blob_rw_[A-Za-z0-9_]+/g, "[redacted]").slice(0, 160) : "";
    console.error(`[media] state read failed (${getStorageMode().mode}): ${name}: ${message}`);
    throw new MediaStoreReadError();
  }
}

export async function writeStoreState(state: MediaStoreState): Promise<void> {
  const storage = getStorageMode();
  if (storage.mode === "unconfigured") {
    throw new Error("Persistent storage is not configured. Connect a Vercel Blob store (BLOB_READ_WRITE_TOKEN).");
  }
  // Keep revision and audit arrays bounded
  if (state.revisions.length > MAX_REVISIONS) {
    state.revisions = state.revisions.slice(0, MAX_REVISIONS);
  }
  if (state.audit.length > MAX_AUDIT) {
    state.audit = state.audit.slice(0, MAX_AUDIT);
  }

  const payload = JSON.stringify(state, null, 2);
  if (storage.mode === "local-fs") {
    const fp = localFilePath(getStatePathname());
    fs.mkdirSync(path.dirname(fp), { recursive: true });
    fs.writeFileSync(fp, payload, "utf8");
    return;
  }

  await put(getStatePathname(), payload, {
    access: storage.access,
    token: mediaBlobToken(),
    contentType: "application/json; charset=utf-8",
    addRandomSuffix: false,
    allowOverwrite: true,
  });
}

export async function putBinaryObject(
  pathname: string,
  body: Buffer | Uint8Array,
  contentType: string,
): Promise<{ pathname: string; url: string }> {
  if (!canWriteMediaBinaries()) throw new Error(PREVIEW_UPLOAD_ERROR);
  const storage = getStorageMode();
  if (storage.mode === "unconfigured") {
    throw new Error("Persistent storage is not configured (BLOB_READ_WRITE_TOKEN missing).");
  }
  if (storage.mode === "local-fs") {
    const fp = localFilePath(pathname);
    fs.mkdirSync(path.dirname(fp), { recursive: true });
    fs.writeFileSync(fp, body);
    return { pathname, url: `local://${pathname}` };
  }
  const result = await put(pathname, Buffer.from(body), {
    access: storage.access,
    token: mediaBlobToken(),
    contentType,
    addRandomSuffix: false,
    allowOverwrite: true,
  });
  return { pathname: result.pathname, url: result.url };
}

export async function readBinaryObject(
  pathname: string,
): Promise<{ stream: ReadableStream<Uint8Array> | null; buffer?: Buffer; contentType: string; size?: number } | null> {
  const storage = getStorageMode();
  if (storage.mode === "unconfigured") return null;
  if (storage.mode === "local-fs") {
    const fp = localFilePath(pathname);
    if (!fs.existsSync(fp)) return null;
    const buffer = fs.readFileSync(fp);
    const ext = path.extname(fp).toLowerCase();
    const mimeMap: Record<string, string> = {
      ".jpg": "image/jpeg",
      ".jpeg": "image/jpeg",
      ".png": "image/png",
      ".webp": "image/webp",
      ".avif": "image/avif",
      ".mp4": "video/mp4",
      ".webm": "video/webm",
    };
    return { stream: null, buffer, contentType: mimeMap[ext] || "application/octet-stream", size: buffer.length };
  }
  try {
    const res = await get(pathname, { access: storage.access, token: mediaBlobToken(), useCache: false });
    if (!res || res.statusCode !== 200 || !res.stream) return null;
    return {
      stream: res.stream,
      contentType: res.blob.contentType || "application/octet-stream",
      size: res.blob.size,
    };
  } catch {
    return null;
  }
}

/**
 * Binary media objects live only under these two shapes. Anything else (CMS
 * state under cms/, editor state, other namespaces) is never a deletion target.
 */
const ORIGINAL_PATH = /^originals\/[A-Za-z0-9][A-Za-z0-9._-]{0,200}$/;
const VARIANT_PATH = /^variants\/[A-Za-z0-9][A-Za-z0-9._-]{0,120}\/[A-Za-z0-9][A-Za-z0-9._-]{0,80}$/;

export function isOriginalPath(p: string): boolean {
  return ORIGINAL_PATH.test(p) && !p.includes("..");
}

export function isBinaryMediaPath(p: string): boolean {
  return (ORIGINAL_PATH.test(p) || VARIANT_PATH.test(p)) && !p.includes("..");
}

export async function deleteBinaryObjects(pathnames: string[]): Promise<void> {
  // Only well-formed binary media paths can ever be deleted.
  const unique = Array.from(new Set(pathnames.filter((p) => typeof p === "string" && isBinaryMediaPath(p))));
  if (!unique.length) return;
  // Preview deployments share the production Blob store: they never delete binaries,
  // so a preview session cannot remove objects that production state references.
  if (process.env.VERCEL_ENV === "preview") return;
  const storage = getStorageMode();
  if (storage.mode === "local-fs") {
    for (const p of unique) {
      const fp = localFilePath(p);
      if (fs.existsSync(fp)) fs.unlinkSync(fp);
    }
    return;
  }
  if (storage.mode === "vercel-blob") {
    await del(unique, { token: mediaBlobToken() }).catch(() => {});
  }
}

export function appendAudit(state: MediaStoreState, actor: string, action: string, target: string, detail: string) {
  state.audit.unshift({
    id: `aud-${crypto.randomBytes(6).toString("hex")}`,
    timestamp: new Date().toISOString(),
    actor,
    action,
    target,
    detail,
  });
}

export function collectReferencedAssetIds(snapshot: MediaSnapshot): Set<string> {
  const ids = new Set<string>();
  for (const s of Object.values(snapshot.slots || {})) {
    if (!s || s.empty) continue;
    if (s.assetId) ids.add(s.assetId);
    if (s.posterAssetId) ids.add(s.posterAssetId);
    if (s.langOverrides?.en?.assetId) ids.add(s.langOverrides.en.assetId);
    if (s.langOverrides?.en?.posterAssetId) ids.add(s.langOverrides.en.posterAssetId);
    if (s.langOverrides?.th?.assetId) ids.add(s.langOverrides.th.assetId);
    if (s.langOverrides?.th?.posterAssetId) ids.add(s.langOverrides.th.posterAssetId);
  }
  for (const g of Object.values(snapshot.galleries || {})) {
    if (!g || g.empty) continue;
    for (const item of g.items || []) {
      if (item.assetId) ids.add(item.assetId);
    }
  }
  return ids;
}

export function buildUsageMap(state: MediaStoreState): Record<string, { publishedSlots: string[]; draftSlots: string[] }> {
  const map: Record<string, { publishedSlots: string[]; draftSlots: string[] }> = {};
  const addRef = (assetId: string | null | undefined, slotLabel: string, bucket: "publishedSlots" | "draftSlots") => {
    if (!assetId) return;
    if (!map[assetId]) map[assetId] = { publishedSlots: [], draftSlots: [] };
    if (!map[assetId][bucket].includes(slotLabel)) map[assetId][bucket].push(slotLabel);
  };
  const scan = (snap: MediaSnapshot, bucket: "publishedSlots" | "draftSlots") => {
    for (const [slotId, s] of Object.entries(snap.slots || {})) {
      if (!s || s.empty) continue;
      addRef(s.assetId, slotId, bucket);
      addRef(s.posterAssetId, `${slotId}:poster`, bucket);
      addRef(s.langOverrides?.en?.assetId, `${slotId}:en`, bucket);
      addRef(s.langOverrides?.th?.assetId, `${slotId}:th`, bucket);
    }
    for (const [galId, g] of Object.entries(snap.galleries || {})) {
      if (!g || g.empty) continue;
      for (const item of g.items || []) addRef(item.assetId, galId, bucket);
    }
  };
  scan(state.published, "publishedSlots");
  scan(state.draft, "draftSlots");
  return map;
}

export function buildPublicAssetUrls(asset: MediaAssetRecord, includeOriginal = false) {
  const base = `/api/media/asset?id=${encodeURIComponent(asset.id)}`;
  return {
    id: asset.id,
    kind: asset.kind,
    filename: asset.filename,
    mime: asset.mime,
    size: asset.size,
    width: asset.width,
    height: asset.height,
    displayUrl: `${base}&v=display`,
    desktopUrl: asset.variants.desktop ? `${base}&v=desktop` : `${base}&v=display`,
    mobileUrl: asset.variants.mobile ? `${base}&v=mobile` : `${base}&v=display`,
    thumbUrl: asset.variants.thumb ? `${base}&v=thumb` : `${base}&v=display`,
    posterUrl: asset.variants.poster ? `${base}&v=poster` : null,
    ...(includeOriginal ? { originalArchiveUrl: `${base}&v=original` } : {}),
    defaultAlt: asset.defaultAlt,
    defaultCaption: asset.defaultCaption,
    tags: asset.tags,
    createdAt: asset.createdAt,
  };
}

export function serializePublicPayload(state: MediaStoreState, mode: "published" | "draft" = "published") {
  const snap = mode === "draft" ? state.draft : state.published;
  const refIds = collectReferencedAssetIds(snap);
  const assets: Record<string, ReturnType<typeof buildPublicAssetUrls>> = {};
  for (const a of state.library) {
    if (mode === "draft" || refIds.has(a.id)) {
      assets[a.id] = buildPublicAssetUrls(a, mode === "draft");
    }
  }
  return {
    mode,
    revisionId: snap.revisionId,
    updatedAt: snap.updatedAt,
    slots: snap.slots,
    galleries: snap.galleries,
    assets,
  };
}
