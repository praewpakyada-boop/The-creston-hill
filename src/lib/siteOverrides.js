// Live Site Editor overrides store:
// - Text copy overrides (EN / TH) persisted in localStorage
// - Media slot metadata persisted in localStorage
// - Uploaded image & video binary blobs persisted in IndexedDB (supports large MP4/WebM files)
// - Real-time cross-tab / iframe sync via BroadcastChannel + window event

export const TEXT_OVERRIDES_KEY = "ch_site_text_overrides_v1";
export const MEDIA_OVERRIDES_KEY = "ch_site_media_overrides_v1";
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
    // ignore channel errors
  }
}

export function subscribeOverridesChanged(callback) {
  if (!hasBrowser()) return () => {};
  const onCustom = (e) => callback(e?.detail?.scope || "all");
  const onStorage = (e) => {
    if (e.key === TEXT_OVERRIDES_KEY || e.key === MEDIA_OVERRIDES_KEY || e.key === null) {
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

// Non-destructive deep apply of dot-path overrides (supports array indices like "home.hero.lines.0")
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

// Flatten an object tree into [{ path, value }] for all editable string leaves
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
      // Skip non-editorial technical flags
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

export function countActiveOverrides() {
  const text = readTextOverrides();
  const media = readMediaOverrides();
  return {
    textEn: Object.keys(text.en || {}).length,
    textTh: Object.keys(text.th || {}).length,
    media: Object.keys(media || {}).length,
    total:
      Object.keys(text.en || {}).length +
      Object.keys(text.th || {}).length +
      Object.keys(media || {}).length,
  };
}

export function exportOverridesBundle() {
  return {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    project: "The Creston Hill",
    text: readTextOverrides(),
    media: readMediaOverrides(),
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
}
