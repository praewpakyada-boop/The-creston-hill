// Full-Operation Site Editor overrides & Cloud CMS client:
// - Cloud persistence via Vercel Blob (/api/editor) for ALL visitors across all devices
// - Direct browser-to-Blob upload (@vercel/blob/client) supporting high-res photos & videos up to 250MB
// - Local instant draft cache (localStorage + IndexedDB fallback) for zero-latency live preview
// - Real-time cross-tab / iframe sync via BroadcastChannel + window events

import { upload as blobUpload, uploadPresigned } from "@vercel/blob/client";

export const TEXT_OVERRIDES_KEY = "ch_site_text_overrides_v1";
export const MEDIA_OVERRIDES_KEY = "ch_site_media_overrides_v1";
export const GALLERY_OVERRIDES_KEY = "ch_site_gallery_overrides_v1";
export const OVERRIDES_EVENT = "ch:site-overrides-updated";

const DB_NAME = "ch_site_editor_media_db";
const DB_VERSION = 1;
const BLOB_STORE = "blobs";

let dbPromise = null;
const objectUrlCache = new Map();

function hasBrowser() {
  return typeof window !== "undefined";
}

function openMediaDb() {
  if (!hasBrowser() || !("indexedDB" in window)) {
    return Promise.resolve(null);
  }
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(BLOB_STORE)) {
          db.createObjectStore(BLOB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return dbPromise;
}

export async function saveMediaBlob(blobKey, fileOrBlob) {
  const db = await openMediaDb();
  if (!db) {
    throw new Error("IndexedDB is unavailable in this browser.");
  }
  await new Promise((resolve, reject) => {
    const tx = db.transaction(BLOB_STORE, "readwrite");
    tx.objectStore(BLOB_STORE).put(fileOrBlob, blobKey);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error("Failed to store media blob."));
  });
  if (objectUrlCache.has(blobKey)) {
    URL.revokeObjectURL(objectUrlCache.get(blobKey));
    objectUrlCache.delete(blobKey);
  }
  const url = URL.createObjectURL(fileOrBlob);
  objectUrlCache.set(blobKey, url);
  return url;
}

export async function getMediaBlobUrl(blobKey) {
  if (!blobKey || !hasBrowser()) return null;
  if (objectUrlCache.has(blobKey)) {
    return objectUrlCache.get(blobKey);
  }
  const db = await openMediaDb();
  if (!db) return null;
  const blob = await new Promise((resolve) => {
    try {
      const tx = db.transaction(BLOB_STORE, "readonly");
      const req = tx.objectStore(BLOB_STORE).get(blobKey);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  if (!blob) return null;
  const url = URL.createObjectURL(blob);
  objectUrlCache.set(blobKey, url);
  return url;
}

export async function deleteMediaBlob(blobKey) {
  if (!blobKey || !hasBrowser()) return;
  if (objectUrlCache.has(blobKey)) {
    URL.revokeObjectURL(objectUrlCache.get(blobKey));
    objectUrlCache.delete(blobKey);
  }
  const db = await openMediaDb();
  if (!db) return;
  await new Promise((resolve) => {
    try {
      const tx = db.transaction(BLOB_STORE, "readwrite");
      tx.objectStore(BLOB_STORE).delete(blobKey);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function clearAllMediaBlobs() {
  if (!hasBrowser()) return;
  for (const url of objectUrlCache.values()) {
    URL.revokeObjectURL(url);
  }
  objectUrlCache.clear();
  const db = await openMediaDb();
  if (!db) return;
  await new Promise((resolve) => {
    try {
      const tx = db.transaction(BLOB_STORE, "readwrite");
      tx.objectStore(BLOB_STORE).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

let broadcastChannel = null;
function getChannel() {
  if (!hasBrowser() || typeof BroadcastChannel === "undefined") return null;
  if (!broadcastChannel) {
    try {
      broadcastChannel = new BroadcastChannel("ch_site_overrides");
    } catch {
      return null;
    }
  }
  return broadcastChannel;
}

export function notifyOverridesChanged(scope = "all") {
  if (!hasBrowser()) return;
  window.dispatchEvent(new CustomEvent(OVERRIDES_EVENT, { detail: { scope, ts: Date.now() } }));
  try {
    getChannel()?.postMessage({ scope, ts: Date.now() });
  } catch {
    // ignore
  }
}

export function subscribeOverridesChanged(callback) {
  if (!hasBrowser()) return () => {};
  const onCustom = (e) => callback(e?.detail?.scope || "all");
  const onStorage = (e) => {
    if (
      e.key === TEXT_OVERRIDES_KEY ||
      e.key === MEDIA_OVERRIDES_KEY ||
      e.key === GALLERY_OVERRIDES_KEY ||
      e.key === null
    ) {
      callback("all");
    }
  };
  window.addEventListener(OVERRIDES_EVENT, onCustom);
  window.addEventListener("storage", onStorage);

  const ch = getChannel();
  const onMessage = (e) => callback(e?.data?.scope || "all");
  if (ch) ch.addEventListener("message", onMessage);

  return () => {
    window.removeEventListener(OVERRIDES_EVENT, onCustom);
    window.removeEventListener("storage", onStorage);
    if (ch) ch.removeEventListener("message", onMessage);
  };
}

// ── CLOUD PUBLISHED CACHE (Shared across LanguageContext & MediaContext) ─────

let cachedCloudState = null;
let inflightCloudPromise = null;

export function getCachedCloudState() {
  return cachedCloudState;
}

export function setCachedCloudState(state) {
  cachedCloudState = state;
  notifyOverridesChanged("cloud");
}

export async function fetchCloudEditorState(force = false) {
  if (!hasBrowser()) return null;
  if (cachedCloudState && !force) return cachedCloudState;
  if (inflightCloudPromise && !force) return inflightCloudPromise;

  inflightCloudPromise = fetch(`/api/editor?action=state&t=${Date.now()}`, {
    cache: "no-store",
  })
    .then(async (res) => {
      if (!res.ok) return null;
      const data = await res.json();
      cachedCloudState = data;
      return data;
    })
    .catch(() => null)
    .finally(() => {
      inflightCloudPromise = null;
    });

  return inflightCloudPromise;
}

export async function fetchAdminEditorState(pin = "") {
  const res = await fetch(`/api/editor?action=admin-state&t=${Date.now()}`, {
    cache: "no-store",
    headers: pin ? { "x-editor-pin-encoded": encodeURIComponent(pin) } : {},
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data?.error || `Admin authentication failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  setCachedCloudState(data);
  return data;
}

function editorHeaders(pin = "") {
  const headers = { "Content-Type": "application/json" };
  if (pin) headers["x-editor-pin-encoded"] = encodeURIComponent(pin);
  return headers;
}

export async function saveCloudDraft(snapshot, pin = "") {
  const res = await fetch("/api/editor?action=save-draft", {
    method: "POST",
    headers: editorHeaders(pin),
    body: JSON.stringify(snapshot),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data?.error || `Save draft failed (${res.status})`);
    err.status = res.status;
    err.serverUpdatedAt = data?.serverUpdatedAt || null;
    throw err;
  }
  setCachedCloudState(data);
  return data;
}

export async function restoreCloudDraftRevision(revisionId, pin = "") {
  const res = await fetch("/api/editor?action=restore-draft", {
    method: "POST",
    headers: editorHeaders(pin),
    body: JSON.stringify({ revisionId }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Draft restore failed (${res.status})`);
  }
  setCachedCloudState(data);
  return data;
}

export async function updatePreviewWorkflow(stage, note = "", pin = "") {
  const res = await fetch("/api/editor?action=preview-workflow", {
    method: "POST",
    headers: editorHeaders(pin),
    body: JSON.stringify({ stage, note }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Preview workflow update failed (${res.status})`);
  }
  setCachedCloudState(data);
  return data;
}

export async function publishCloudSnapshot(snapshot, note = "", pin = "") {
  const res = await fetch("/api/editor?action=publish", {
    method: "POST",
    headers: editorHeaders(pin),
    body: JSON.stringify({ ...snapshot, note }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Publish failed (${res.status})`);
  }
  setCachedCloudState(data);
  return data;
}

export async function rollbackCloudRevision(revisionId, pin = "") {
  const res = await fetch("/api/editor?action=rollback", {
    method: "POST",
    headers: editorHeaders(pin),
    body: JSON.stringify({ revisionId }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Rollback failed (${res.status})`);
  }
  setCachedCloudState(data);
  return data;
}

const ALLOWED_UPLOAD_CONTENT_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
  "video/mp4",
  "video/webm",
  "video/quicktime",
]);

function resolveUploadContentType(file, isVideo) {
  const raw = String(file?.type || "").toLowerCase().split(";")[0].trim();
  if (ALLOWED_UPLOAD_CONTENT_TYPES.has(raw)) return raw;
  if (raw === "image/jpg") return "image/jpeg";
  if (raw === "video/x-m4v") return "video/mp4";
  const name = String(file?.name || "").toLowerCase();
  if (name.endsWith(".png")) return "image/png";
  if (name.endsWith(".webp")) return "image/webp";
  if (name.endsWith(".avif")) return "image/avif";
  if (name.endsWith(".gif")) return "image/gif";
  if (name.endsWith(".webm")) return "video/webm";
  if (name.endsWith(".mov")) return "video/quicktime";
  return isVideo ? "video/mp4" : "image/jpeg";
}

export async function uploadFileToCloud(file, pin = "", privateDraft = false) {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const isVideo = file.type.startsWith("video/") || /\.(mp4|webm|mov|m4v)$/i.test(file.name);
  const contentType = resolveUploadContentType(file, isVideo);
  const folder = isVideo ? "site-editor/videos" : "site-editor/photos";
  // Resolve the server-selected namespace; never upload into another preview's draft.
  const studio = privateDraft ? await fetchAdminEditorState(pin) : null;
  if (privateDraft && (!studio?.privateDraftMedia || !studio?.studioMediaPrefix)) {
    throw new Error("Private draft storage is unavailable for this preview.");
  }
  const pathname = privateDraft
    ? `${studio.studioMediaPrefix}${isVideo ? "videos" : "photos"}/${Date.now()}-${safeName.slice(0, 180)}`
    : `${folder}/${Date.now()}-${safeName}`;

  const uploadFn = privateDraft ? uploadPresigned : blobUpload;
  const blob = await uploadFn(pathname, file, {
    access: privateDraft ? "private" : "public",
    contentType,
    multipart: file.size > 10 * 1024 * 1024,
    handleUploadUrl: privateDraft ? "/api/editor?action=upload-presigned" : "/api/editor?action=upload-token",
    headers: pin ? { "x-editor-pin-encoded": encodeURIComponent(pin) } : undefined,
  });

  // Register in cloud media library
  const regRes = await fetch("/api/editor?action=register-asset", {
    method: "POST",
    headers: editorHeaders(pin),
    body: JSON.stringify({
      url: blob.url,
      pathname: blob.pathname,
      kind: isVideo ? "video" : "image",
      mime: contentType,
      fileName: file.name,
      size: file.size,
    }),
  });
  const regData = await regRes.json().catch(() => ({}));
  if (!regRes.ok || !regData.ok || !regData?.asset?.url) {
    throw new Error(regData.error || "Media upload completed but library registration failed. No replacement applied.");
  }
  return {
    url: regData.asset.url,
    pathname: blob.pathname,
    kind: isVideo ? "video" : "image",
    mime: contentType,
    fileName: file.name,
    size: file.size,
    library: regData?.library || null,
  };
}

export async function deleteCloudAsset(url, pin = "") {
  const res = await fetch("/api/editor?action=delete-asset", {
    method: "POST",
    headers: editorHeaders(pin),
    body: JSON.stringify({ url }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || "Failed to delete cloud asset.");
  }
  return data;
}

export function isDraftPreviewMode() {
  if (!hasBrowser()) return false;
  try {
    return window.parent !== window &&
      window.parent.location.origin === window.location.origin &&
      /^\/(?:th\/)?edit\/?$/.test(window.parent.location.pathname) &&
      new URLSearchParams(window.location.search).get("editorPreview") === "draft";
  } catch {
    return false;
  }
}

// ── TEXT OVERRIDES ───────────────────────────────────────────────────────────

export function readTextOverrides() {
  if (!hasBrowser()) return { en: {}, th: {} };
  try {
    const raw = window.localStorage.getItem(TEXT_OVERRIDES_KEY);
    if (!raw) return { en: {}, th: {} };
    const parsed = JSON.parse(raw);
    return {
      en: parsed?.en && typeof parsed.en === "object" ? parsed.en : {},
      th: parsed?.th && typeof parsed.th === "object" ? parsed.th : {},
    };
  } catch {
    return { en: {}, th: {} };
  }
}

export function writeTextOverrides(next) {
  if (!hasBrowser()) return;
  const normalized = {
    en: next?.en && typeof next.en === "object" ? next.en : {},
    th: next?.th && typeof next.th === "object" ? next.th : {},
  };
  window.localStorage.setItem(TEXT_OVERRIDES_KEY, JSON.stringify(normalized));
  notifyOverridesChanged("text");
}

export function setTextOverride(lang, dotPath, value, defaultValue = undefined) {
  const current = readTextOverrides();
  const bucket = { ...(current[lang] || {}) };
  if (defaultValue !== undefined && value === defaultValue) {
    delete bucket[dotPath];
  } else {
    bucket[dotPath] = value;
  }
  writeTextOverrides({ ...current, [lang]: bucket });
}

export function clearTextOverride(lang, dotPath) {
  const current = readTextOverrides();
  const bucket = { ...(current[lang] || {}) };
  delete bucket[dotPath];
  writeTextOverrides({ ...current, [lang]: bucket });
}

export function clearAllTextOverrides() {
  writeTextOverrides({ en: {}, th: {} });
}

export function applyTextOverrides(baseContent, flatMap) {
  if (!flatMap || typeof flatMap !== "object") return baseContent;
  const entries = Object.entries(flatMap);
  if (!entries.length) return baseContent;

  const clone = structuredClone(baseContent);
  for (const [path, val] of entries) {
    if (typeof val !== "string") continue;
    const segments = path.split(".");
    let cursor = clone;
    let valid = true;
    for (let i = 0; i < segments.length - 1; i += 1) {
      const seg = segments[i];
      if (cursor == null || typeof cursor !== "object" || !(seg in cursor)) {
        valid = false;
        break;
      }
      cursor = cursor[seg];
    }
    const last = segments[segments.length - 1];
    if (valid && cursor != null && typeof cursor === "object" && last in cursor) {
      cursor[last] = val;
    }
  }
  return clone;
}

export function flattenContentStrings(obj, prefix = "") {
  const results = [];
  if (obj == null) return results;

  if (typeof obj === "string") {
    results.push({ path: prefix, value: obj });
    return results;
  }

  if (Array.isArray(obj)) {
    obj.forEach((item, idx) => {
      const nextPrefix = prefix ? `${prefix}.${idx}` : String(idx);
      results.push(...flattenContentStrings(item, nextPrefix));
    });
    return results;
  }

  if (typeof obj === "object") {
    for (const [key, val] of Object.entries(obj)) {
      if (key === "confirmed" || key === "href" || key === "to" || key === "key" || key === "slug") {
        continue;
      }
      const nextPrefix = prefix ? `${prefix}.${key}` : key;
      results.push(...flattenContentStrings(val, nextPrefix));
    }
  }
  return results;
}

// ── MEDIA OVERRIDES ──────────────────────────────────────────────────────────

export function readMediaOverrides() {
  if (!hasBrowser()) return {};
  try {
    const raw = window.localStorage.getItem(MEDIA_OVERRIDES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function writeMediaOverrides(next) {
  if (!hasBrowser()) return;
  window.localStorage.setItem(MEDIA_OVERRIDES_KEY, JSON.stringify(next && typeof next === "object" ? next : {}));
  notifyOverridesChanged("media");
}

export function setMediaOverride(slotId, override) {
  const current = readMediaOverrides();
  writeMediaOverrides({
    ...current,
    [slotId]: {
      ...override,
      updatedAt: new Date().toISOString(),
    },
  });
}

export async function clearMediaOverride(slotId) {
  const current = readMediaOverrides();
  const prev = current[slotId];
  if (prev?.blobKey) {
    await deleteMediaBlob(prev.blobKey);
  }
  const next = { ...current };
  delete next[slotId];
  writeMediaOverrides(next);
}

export async function clearAllMediaOverrides() {
  await clearAllMediaBlobs();
  writeMediaOverrides({});
}

export async function resolveAllMediaBlobUrls(mediaOverrides) {
  const urls = {};
  const entries = Object.entries(mediaOverrides || {});
  await Promise.all(
    entries.map(async ([slotId, item]) => {
      if (item?.blobKey) {
        const url = await getMediaBlobUrl(item.blobKey);
        if (url) urls[slotId] = url;
      }
    }),
  );
  return urls;
}

// ── GALLERY OVERRIDES ────────────────────────────────────────────────────────

export function readGalleryOverrides() {
  if (!hasBrowser()) return {};
  try {
    const raw = window.localStorage.getItem(GALLERY_OVERRIDES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function writeGalleryOverrides(next) {
  if (!hasBrowser()) return;
  window.localStorage.setItem(
    GALLERY_OVERRIDES_KEY,
    JSON.stringify(next && typeof next === "object" ? next : {}),
  );
  notifyOverridesChanged("gallery");
}

export function setGalleryOverride(galleryId, items) {
  const current = readGalleryOverrides();
  writeGalleryOverrides({
    ...current,
    [galleryId]: {
      items,
      updatedAt: new Date().toISOString(),
    },
  });
}

export function clearGalleryOverride(galleryId) {
  const current = readGalleryOverrides();
  const next = { ...current };
  delete next[galleryId];
  writeGalleryOverrides(next);
}

export function clearAllGalleryOverrides() {
  writeGalleryOverrides({});
}

// ── EXPORT / IMPORT ──────────────────────────────────────────────────────────

export function exportOverridesBundle(snapshot = null) {
  const snap = snapshot || {
    text: readTextOverrides(),
    media: readMediaOverrides(),
    galleries: readGalleryOverrides(),
  };
  return {
    schemaVersion: 2,
    exportedAt: new Date().toISOString(),
    project: "The Creston Hill",
    text: snap.text || { en: {}, th: {} },
    media: snap.media || {},
    galleries: snap.galleries || {},
  };
}

export function importOverridesBundle(bundle) {
  if (!bundle || typeof bundle !== "object") {
    throw new Error("Invalid backup file format.");
  }
  if (bundle.text && typeof bundle.text === "object") {
    writeTextOverrides(bundle.text);
  }
  if (bundle.media && typeof bundle.media === "object") {
    writeMediaOverrides(bundle.media);
  }
  if (bundle.galleries && typeof bundle.galleries === "object") {
    writeGalleryOverrides(bundle.galleries);
  }
}

// ── CSV & GOOGLE SHEETS SYNC HELPERS ─────────────────────────────────────────

function csvEscape(value) {
  const str = String(value ?? "");
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildCopyCsv(rows) {
  const header = ["path", "label", "en", "th"];
  const lines = [header.join(",")];
  for (const r of rows) {
    lines.push([r.path, r.label, r.currentEn, r.currentTh].map(csvEscape).join(","));
  }
  // UTF-8 BOM ensures Thai text renders cleanly in Excel and Google Sheets
  return `\uFEFF${lines.join("\r\n")}`;
}

export function parseCsvTable(csvText) {
  const text = String(csvText || "").replace(/^\uFEFF/, "");
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\r" || ch === "\n") {
      if (ch === "\r" && text[i + 1] === "\n") i += 1;
      row.push(field);
      if (row.some((cell) => cell.trim() !== "")) rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    if (row.some((cell) => cell.trim() !== "")) rows.push(row);
  }
  return rows;
}

export function normalizeGoogleSheetCsvUrl(rawUrl) {
  const trimmed = String(rawUrl || "").trim();
  if (!trimmed) return "";
  const match = trimmed.match(/docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
  if (match && !trimmed.includes("format=csv") && !trimmed.includes("output=csv")) {
    const sheetId = match[1];
    const gidMatch = trimmed.match(/[?&#]gid=(\d+)/);
    const gid = gidMatch ? `&gid=${gidMatch[1]}` : "";
    return `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv${gid}`;
  }
  return trimmed;
}

