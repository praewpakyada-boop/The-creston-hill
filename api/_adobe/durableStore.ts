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
  write<T>(key: string, value: T, expect: { etag: string | null; ttlMs?: number }): Promise<boolean>;
}

const KEY_PATTERN = /^[a-z0-9][a-z0-9/_.-]{0,200}$/;

function assertKey(key: string) {
  if (!KEY_PATTERN.test(key) || key.includes("..")) throw new Error("Invalid store key.");
}

/** Upper bound on records kept by the local per-process memory store. */
export const MEMORY_STORE_MAX_ENTRIES = 5000;

export function createMemoryStore(
  maxEntries = MEMORY_STORE_MAX_ENTRIES,
  now: () => number = Date.now,
): DurableJsonStore {
  const data = new Map<string, { json: string; etag: number; expiresAt: number }>();
  let seq = 0;

  function live(key: string) {
    const hit = data.get(key);
    if (hit && hit.expiresAt <= now()) {
      data.delete(key);
      return undefined;
    }
    return hit;
  }

  function pruneExpired(): void {
    const t = now();
    for (const [key, entry] of data) if (entry.expiresAt <= t) data.delete(key);
  }

  return {
    kind: "memory",
    async read<T>(key: string) {
      assertKey(key);
      const hit = live(key);
      return hit ? { value: JSON.parse(hit.json) as T, etag: String(hit.etag) } : null;
    },
    async write<T>(key: string, value: T, expect: { etag: string | null; ttlMs?: number }) {
      assertKey(key);
      const hit = live(key);
      if (expect.etag === null ? Boolean(hit) : !hit || String(hit.etag) !== expect.etag) return false;
      if (!hit && data.size >= maxEntries) {
        pruneExpired();
        // Still full: refuse the new key (callers deny the request) rather than
        // evicting a live record such as a quota counter or a revocation.
        if (data.size >= maxEntries) return false;
      }
      seq += 1;
      const ttl = expect.ttlMs && expect.ttlMs > 0 ? expect.ttlMs : Infinity;
      data.set(key, { json: JSON.stringify(value), etag: seq, expiresAt: now() + ttl });
      return true;
    },
  };
}

/** Same private store as the media CMS; see mediaBlobToken() in api/_media/lib/store.ts. */
function blobToken(env: NodeJS.ProcessEnv = process.env): string {
  return (env.MEDIA_BLOB_READ_WRITE_TOKEN || env.BLOB_READ_WRITE_TOKEN || "").trim();
}

export type BlobStoreCredentials = { token: string } | { storeId: string; oidcToken?: string };

export function createBlobStore(prefix = "adobe-jobs", credentials?: BlobStoreCredentials): DurableJsonStore {
  const path = (key: string) => `${prefix}/${key}.json`;
  const auth = () => credentials ?? { token: blobToken() };
  return {
    kind: "vercel-blob",
    async read<T>(key: string) {
      assertKey(key);
      // get() resolves null only for a missing object; any other failure throws.
      const res = await get(path(key), { access: "private", ...auth(), useCache: false });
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
          ...auth(),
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
  if (blobToken(env)) return createBlobStore(prefix);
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
export async function consumeQuota(
  store: DurableJsonStore,
  key: string,
  limit: number,
  ttlMs?: number,
): Promise<boolean> {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const current = await store.read<{ count: number }>(key);
    const count = current?.value.count ?? 0;
    if (count >= limit) return false;
    if (await store.write(key, { count: count + 1 }, { etag: current?.etag ?? null, ttlMs })) return true;
  }
  return false;
}
