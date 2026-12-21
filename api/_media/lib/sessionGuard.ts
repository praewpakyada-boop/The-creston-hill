/**
 * Server-side controls for the owner media session (Phase 04 S2/S3):
 *
 * - Login rate limiting: every login attempt consumes one unit from a per-client
 *   and a global counter in a 15-minute window. Counters live in the shared
 *   durable store (private Vercel Blob with ETag compare-and-swap when
 *   deployed), so the limit holds across all function instances and against
 *   parallel requests. Client identifiers are hashed before storage.
 * - Session revocation: every session token carries a random id (`sid`).
 *   Logout writes a revocation record for that id; every authenticated request
 *   checks it, so a copied cookie stops working at logout instead of at expiry.
 *
 * Both fail closed: a deployed runtime without shared storage, or a storage
 * error, refuses the login (503) and treats the session as unauthenticated.
 */
import crypto from "node:crypto";
import { consumeQuota, resolveDurableStore, type DurableJsonStore } from "../../_adobe/durableStore.js";

export const LOGIN_WINDOW_MS = 15 * 60_000;

export interface LoginLimits {
  perClientPerWindow: number;
  globalPerWindow: number;
}

function positiveInt(raw: string | undefined, fallback: number): number {
  const n = Number.parseInt(String(raw ?? ""), 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

export function loginLimitsFromEnv(env: NodeJS.ProcessEnv = process.env): LoginLimits {
  return {
    perClientPerWindow: positiveInt(env.MEDIA_LOGIN_LIMIT_PER_CLIENT, 10),
    globalPerWindow: positiveInt(env.MEDIA_LOGIN_LIMIT_GLOBAL, 60),
  };
}

// Production and every other environment (Preview, development) keep separate
// counters and revocation records, so Preview can never affect Production.
function storePrefix(env: NodeJS.ProcessEnv): string {
  return env.VERCEL_ENV === "production" ? "media-auth/production" : "media-auth/preview";
}

let storeOverride: DurableJsonStore | null | undefined;

/** Tests only: replace the session store (undefined restores the default). */
export function setSessionStoreForTests(store: DurableJsonStore | null | undefined): void {
  storeOverride = store;
}

export function resolveSessionStore(env: NodeJS.ProcessEnv = process.env): DurableJsonStore | null {
  if (storeOverride !== undefined) return storeOverride;
  return resolveDurableStore(env, storePrefix(env));
}

function firstHeader(value: unknown): string {
  const raw = Array.isArray(value) ? value[0] : value;
  return typeof raw === "string" ? raw.split(",")[0].trim() : "";
}

/**
 * Client address for login throttling. Forwarding headers are trusted only on
 * Vercel, whose proxy overwrites them; anywhere else (the local dev server on
 * the LAN) they are client-controlled, so the socket address is used instead.
 */
export function clientKeyFromRequest(
  req: { headers?: Record<string, any>; socket?: { remoteAddress?: string } },
  env: NodeJS.ProcessEnv = process.env,
): string {
  if (!env.VERCEL) return String(req.socket?.remoteAddress || "") || "unknown";
  const h = req.headers || {};
  return (
    firstHeader(h["x-vercel-forwarded-for"]) ||
    firstHeader(h["x-forwarded-for"]) ||
    firstHeader(h["x-real-ip"]) ||
    String(req.socket?.remoteAddress || "") ||
    "unknown"
  );
}

function hashClient(clientKey: string): string {
  return crypto.createHash("sha256").update(`media-login::${clientKey || "unknown"}`).digest("hex").slice(0, 32);
}

export type LoginGateDecision =
  | { allowed: true }
  | { allowed: false; reason: "rate_limited"; retryAfterSeconds: number }
  | { allowed: false; reason: "unavailable" };

/** Consumes one login attempt for this client before the password is checked. */
export async function takeLoginAttempt(
  clientKey: string,
  limits: LoginLimits = loginLimitsFromEnv(),
  now = Date.now(),
  store: DurableJsonStore | null = resolveSessionStore(),
): Promise<LoginGateDecision> {
  if (!store) return { allowed: false, reason: "unavailable" };
  const window = Math.floor(now / LOGIN_WINDOW_MS);
  const retryAfterSeconds = Math.max(1, Math.ceil(((window + 1) * LOGIN_WINDOW_MS - now) / 1000));
  try {
    if (!(await consumeQuota(store, `login/${window}/client-${hashClient(clientKey)}`, limits.perClientPerWindow, 2 * LOGIN_WINDOW_MS))) {
      return { allowed: false, reason: "rate_limited", retryAfterSeconds };
    }
    if (!(await consumeQuota(store, `login/${window}/global`, limits.globalPerWindow, 2 * LOGIN_WINDOW_MS))) {
      return { allowed: false, reason: "rate_limited", retryAfterSeconds };
    }
    return { allowed: true };
  } catch {
    return { allowed: false, reason: "unavailable" };
  }
}

const SID_PATTERN = /^[a-f0-9]{32}$/;

export function newSessionId(): string {
  return crypto.randomBytes(16).toString("hex");
}

/** True only when the store confirms the session id has not been revoked. */
export async function isSessionActive(
  sid: string,
  store: DurableJsonStore | null = resolveSessionStore(),
): Promise<boolean> {
  if (!SID_PATTERN.test(sid) || !store) return false;
  try {
    return (await store.read(`revoked/${sid}`)) === null;
  } catch {
    return false;
  }
}

/** Records the session id as revoked. Returns false if the record could not be written. */
export async function revokeSession(
  sid: string,
  exp: number,
  store: DurableJsonStore | null = resolveSessionStore(),
): Promise<boolean> {
  if (!SID_PATTERN.test(sid) || !store) return false;
  try {
    if (await store.write(
        `revoked/${sid}`,
        { revokedAt: new Date().toISOString(), exp },
        // Keep the record until the signed session itself expires (plus a minute of clock skew).
        { etag: null, ttlMs: Math.max(60_000, exp * 1000 - Date.now() + 60_000) },
      )) return true;
    // Create-only write conflicted: the session is already revoked if the record exists.
    return (await store.read(`revoked/${sid}`)) !== null;
  } catch {
    return false;
  }
}
