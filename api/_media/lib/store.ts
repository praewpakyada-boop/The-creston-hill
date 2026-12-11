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

function getStatePathname(): string {
  return process.env.VERCEL_ENV === "preview"
    ? "cms/preview/media-store.json"
    : "cms/media-store.json";
}
const LOCAL_ROOT = path.resolve(process.cwd(), ".data/media-cms");
const MAX_REVISIONS = 25;
const MAX_AUDIT = 120;

export function getStorageMode(): { mode: "vercel-blob" | "local-fs" | "unconfigured"; access: "private" } {
  const hasToken = Boolean((process.env.BLOB_READ_WRITE_TOKEN || "").trim());
  const isVercel = Boolean(process.env.VERCEL);
  // State, drafts, revisions, library media, and original archives share this store.
  // Never allow public Blob access or silently fall back on invalid configuration.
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
    draft: { ...baseSnapshot, hasUnpublishedChanges: false },
    library: [],
    revisions: [],
    audit: [],
  };
}

function localFilePath(blobPathname: string): string {
  const safe = blobPathname.replace(/^\/+/, "").replace(/\.\./g, "");
  return path.join(LOCAL_ROOT, safe);
}

export async function readStoreState(): Promise<MediaStoreState> {
  const storage = getStorageMode();
  const statePath = getStatePathname();
  if (storage.mode === "unconfigured") {
    return createEmptyState();
  }
  if (storage.mode === "local-fs") {
    const fp = localFilePath(statePath);
    if (!fs.existsSync(fp)) return createEmptyState();
    try {
      const parsed = JSON.parse(fs.readFileSync(fp, "utf8")) as MediaStoreState;
      return parsed && parsed.published && parsed.draft ? parsed : createEmptyState();
    } catch {
      return createEmptyState();
    }
  }
  try {
    const res = await get(statePath, { access: storage.access, useCache: false });
    if (!res || res.statusCode !== 200 || !res.stream) {
      return createEmptyState();
    }
    const text = await new Response(res.stream).text();
    const parsed = JSON.parse(text) as MediaStoreState;
    return parsed && parsed.published && parsed.draft ? parsed : createEmptyState();
  } catch {
    return createEmptyState();
  }
}

export async function writeStoreState(state: MediaStoreState): Promise<void> {
  const storage = getStorageMode();
  const statePath = getStatePathname();
  if (storage.mode === "unconfigured") {
    throw new Error("Private Vercel Blob storage is required. Configure BLOB_READ_WRITE_TOKEN for a private store and BLOB_STORE_ACCESS=private.");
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
    const fp = localFilePath(statePath);
    fs.mkdirSync(path.dirname(fp), { recursive: true });
    fs.writeFileSync(fp, payload, "utf8");
    return;
  }

  await put(statePath, payload, {
    access: storage.access,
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
  const storage = getStorageMode();
  if (storage.mode === "unconfigured") {
    throw new Error("Private Vercel Blob storage is required. Configure BLOB_READ_WRITE_TOKEN for a private store and BLOB_STORE_ACCESS=private.");
  }
  if (storage.mode === "local-fs") {
    const fp = localFilePath(pathname);
    fs.mkdirSync(path.dirname(fp), { recursive: true });
    fs.writeFileSync(fp, body);
    return { pathname, url: `local://${pathname}` };
  }
  const result = await put(pathname, Buffer.from(body), {
    access: storage.access,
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
    const res = await get(pathname, { access: storage.access, useCache: false });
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

export async function deleteBinaryObjects(pathnames: string[]): Promise<void> {
  const unique = Array.from(new Set(pathnames.filter(Boolean)));
  if (!unique.length) return;
  const storage = getStorageMode();
  if (storage.mode === "local-fs") {
    for (const p of unique) {
      const fp = localFilePath(p);
      if (fs.existsSync(fp)) fs.unlinkSync(fp);
    }
    return;
  }
  if (storage.mode === "vercel-blob") {
    await del(unique).catch(() => {});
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
