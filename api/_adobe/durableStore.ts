/**
 * Small JSON key/value store with compare-and-swap writes, used for Adobe job
 * ownership records and request metering.
 *
 * - `vercel-blob`: private Vercel Blob objects with ETag (`ifMatch`) conditional
 *   writes, so every server instance shares the same records and counters.
 * - `memory`: per-process map. Local development and tests only; deployed
 *   runtimes refuse to run Adobe jobs without a shared store (see resolve…).
 */
import { BlobPreconditionFailedError, get, put } from "@vercel/blob";

export interface StoredJson<T> {
  value: T;
  etag: string;
}

export interface DurableJsonStore {
  readonly kind: "vercel-blob" | "memory";
  read<T>(key: string): Promise<StoredJson<T> | null>;
  /**
   * Writes `value`. With `etag: null` the write only succeeds when the key does
   * not exist yet; with an etag it only succeeds when the stored etag matches.
   * Returns false on a write conflict (another writer got there first).
   */
  write<T>(key: string, value: T, expect: { etag: string | null }): Promise<boolean>;
}

const KEY_PATTERN = /^[a-z0-9][a-z0-9/_.-]{0,200}$/;

function assertKey(key: string) {
  if (!KEY_PATTERN.test(key) || key.includes("..")) throw new Error("Invalid store key.");
}

/** Upper bound on records kept by the local per-process memory store. */
export const MEMORY_STORE_MAX_ENTRIES = 5000;

/**
 * Records idle longer than this may be pruned when the store is full. It is
 * longer than the longest quota window (one day), so an active counter is
 * never dropped and reset early.
 */
export const MEMORY_STORE_IDLE_MS = 25 * 60 * 60_000;

export function createMemoryStore(
  maxEntries = MEMORY_STORE_MAX_ENTRIES,
  now: () => number = Date.now,
): DurableJsonStore {
  const data = new Map<string, { json: string; etag: number; writtenAt: number }>();
  let seq = 0;

  /** Drops idle records (never session revocations). Returns true if room was made. */
  function pruneIdle(): boolean {
    const cutoff = now() - MEMORY_STORE_IDLE_MS;
    for (const [key, entry] of data) {
      if (entry.writtenAt < cutoff && !key.startsWith("revoked/")) data.delete(key);
    }
    return data.size < maxEntries;
  }

  return {
    kind: "memory",
    async read<T>(key: string) {
      assertKey(key);
      const hit = data.get(key);
      return hit ? { value: JSON.parse(hit.json) as T, etag: String(hit.etag) } : null;
    },
    async write<T>(key: string, value: T, expect: { etag: string | null }) {
      assertKey(key);
      const hit = data.get(key);
      if (expect.etag === null ? Boolean(hit) : !hit || String(hit.etag) !== expect.etag) return false;
      // When full, a brand-new key is refused (fail closed: callers treat it as
      // a conflict and deny the request) rather than evicting a live record,
      // which would reset a quota counter. Revocations are always recorded.
      if (!hit && data.size >= maxEntries && !pruneIdle() && !key.startsWith("revoked/")) return false;
      seq += 1;
      data.set(key, { json: JSON.stringify(value), etag: seq, writtenAt: now() });
      return true;
    },
  };
}

export function createBlobStore(prefix = "adobe-jobs"): DurableJsonStore {
  const path = (key: string) => `${prefix}/${key}.json`;
  return {
    kind: "vercel-blob",
    async read<T>(key: string) {
      assertKey(key);
      // get() resolves null only for a missing object; any other failure throws.
      const res = await get(path(key), { access: "private", useCache: false });
      if (res === null) return null;
      if (res.statusCode !== 200 || !res.stream) throw new Error("Unexpected Blob read result.");
      const text = await new Response(res.stream).text();
      return { value: JSON.parse(text) as T, etag: res.blob.etag };
    },
    async write<T>(key: string, value: T, expect: { etag: string | null }) {
      assertKey(key);
      try {
        await put(path(key), JSON.stringify(value), {
          access: "private",
          addRandomSuffix: false,
          contentType: "application/json",
          cacheControlMaxAge: 60,
          ...(expect.etag === null ? { allowOverwrite: false } : { ifMatch: expect.etag }),
        });
        return true;
      } catch (err) {
        if (err instanceof BlobPreconditionFailedError) return false;
        // A create-only write that finds an existing object is also a conflict;
        // the caller re-reads and retries, and gives up (fails closed) if it persists.
        if (expect.etag === null) return false;
        throw err;
      }
    },
  };
}

export function isDeployedRuntime(env: NodeJS.ProcessEnv = process.env): boolean {
  return Boolean(env.VERCEL) || env.NODE_ENV === "production";
}

/**
 * Shared store when a Blob token is configured; per-process memory only for
 * local development. Returns null for a deployed runtime without a shared
 * store, so callers fail closed instead of metering per instance.
 */
export function resolveDurableStore(
  env: NodeJS.ProcessEnv = process.env,
  prefix = "adobe-jobs",
): DurableJsonStore | null {
  if ((env.BLOB_READ_WRITE_TOKEN || "").trim()) return createBlobStore(prefix);
  if (isDeployedRuntime(env)) return null;
  // Reuse one memory store per prefix for the life of the process. Callers
  // resolve the store on every request, so a fresh map each time would drop
  // records such as session revocations and quota counters between requests.
  let store = localMemoryStores.get(prefix);
  if (!store) {
    store = createMemoryStore();
    localMemoryStores.set(prefix, store);
  }
  return store;
}

const localMemoryStores = new Map<string, DurableJsonStore>();

/**
 * Atomically adds one to the counter at `key` (compare-and-swap). Returns false
 * when the counter is already at `limit`, or when the write keeps conflicting:
 * metering fails closed rather than over-admitting.
 */
export async function consumeQuota(store: DurableJsonStore, key: string, limit: number): Promise<boolean> {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const current = await store.read<{ count: number }>(key);
    const count = current?.value.count ?? 0;
    if (count >= limit) return false;
    if (await store.write(key, { count: count + 1 }, { etag: current?.etag ?? null })) return true;
  }
  return false;
}
