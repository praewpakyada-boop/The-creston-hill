import crypto from "node:crypto";
import { isSessionActive, newSessionId } from "./sessionGuard.js";

export const MEDIA_SESSION_COOKIE = "ch_media_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours
const MIN_SESSION_SECRET_LENGTH = 32;

export interface MediaAdminUser {
  email: string;
  role: "owner" | "admin";
  name: string;
}

interface SessionPayload {
  sub: string;
  role: "owner" | "admin";
  name: string;
  /** Random session id; logout revokes it server-side (see sessionGuard.ts). */
  sid: string;
  iat: number;
  exp: number;
}

export interface VerifiedSession {
  user: MediaAdminUser;
  sid: string;
  exp: number;
}

export function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        out[key] = decodeURIComponent(val);
      } catch {
        out[key] = val;
      }
    }
  }
  return out;
}

export function getAuthConfig() {
  const password = (process.env.MEDIA_ADMIN_PASSWORD || "").trim();
  const email = (process.env.MEDIA_ADMIN_EMAIL || "owner@crestonhill.com").trim().toLowerCase();
  const name = (process.env.MEDIA_ADMIN_NAME || "The Creston Hill Owner").trim();
  const secret = (process.env.MEDIA_SESSION_SECRET || "").trim();
  const isVercel = Boolean(process.env.VERCEL);
  // Any deployed runtime (Vercel or a self-hosted NODE_ENV=production server) must be
  // configured explicitly. The well-known local password and the password-derived
  // session secret are development conveniences only and never apply when deployed.
  const isDeployed = isVercel || process.env.NODE_ENV === "production";
  const effectivePassword = password || (!isDeployed ? "creston-local-dev" : "");
  const effectiveSecret = isDeployed
    ? secret.length >= MIN_SESSION_SECRET_LENGTH
      ? secret
      : ""
    : secret ||
      (effectivePassword
        ? crypto.createHash("sha256").update(`ch-media-session::${effectivePassword}`).digest("hex")
        : "");
  return {
    configured: Boolean(effectivePassword && effectiveSecret),
    email,
    name,
    password: effectivePassword,
    secret: effectiveSecret,
    isVercel,
  };
}

function safeEqualString(a: string, b: string): boolean {
  const ha = crypto.createHash("sha256").update(a, "utf8").digest();
  const hb = crypto.createHash("sha256").update(b, "utf8").digest();
  return crypto.timingSafeEqual(ha, hb);
}

export function verifyAdminCredentials(emailInput: string, passwordInput: string): MediaAdminUser | null {
  const cfg = getAuthConfig();
  if (!cfg.configured) return null;
  const normEmail = String(emailInput || "").trim().toLowerCase();
  const normPass = String(passwordInput || "");
  if (!normPass) return null;
  // Allow either exact configured email or empty email if single-owner mode, while always enforcing password
  const emailMatches = !normEmail || safeEqualString(normEmail, cfg.email);
  const passMatches = safeEqualString(normPass, cfg.password);
  if (!emailMatches || !passMatches) return null;
  return { email: cfg.email, role: "owner", name: cfg.name };
}

function signPayload(b64Payload: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(b64Payload).digest("base64url");
}

export function createSessionToken(user: MediaAdminUser): string {
  const cfg = getAuthConfig();
  const now = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    sub: user.email,
    role: user.role,
    name: user.name,
    sid: newSessionId(),
    iat: now,
    exp: now + SESSION_TTL_SECONDS,
  };
  const b64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = signPayload(b64, cfg.secret);
  return `${b64}.${sig}`;
}

/**
 * Signature and expiry check only. Callers must also confirm the session id has
 * not been revoked: use requireAdminSession, which does both.
 */
export function verifySessionCookie(cookieHeader: string | undefined): VerifiedSession | null {
  const cfg = getAuthConfig();
  if (!cfg.configured) return null;
  const cookies = parseCookies(cookieHeader);
  const raw = cookies[MEDIA_SESSION_COOKIE];
  if (!raw || !raw.includes(".")) return null;
  const [b64, sig] = raw.split(".");
  if (!b64 || !sig) return null;
  const expected = signPayload(b64, cfg.secret);
  if (!safeEqualString(sig, expected)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(b64, "base64url").toString("utf8")) as SessionPayload;
    const now = Math.floor(Date.now() / 1000);
    if (!parsed.sub || !parsed.exp || parsed.exp <= now) return null;
    // Tokens issued before server-side revocation existed carry no sid: reject them.
    if (typeof parsed.sid !== "string" || !parsed.sid) return null;
    return {
      user: {
        email: parsed.sub,
        role: parsed.role === "admin" ? "admin" : "owner",
        name: parsed.name || cfg.name,
      },
      sid: parsed.sid,
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}

export function buildSessionCookieHeader(token: string, reqHeaders?: Record<string, any>): string {
  const isHttps =
    process.env.NODE_ENV === "production" ||
    Boolean(process.env.VERCEL) ||
    String(reqHeaders?.["x-forwarded-proto"] || "").includes("https");
  const secure = isHttps ? "; Secure" : "";
  return `${MEDIA_SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_TTL_SECONDS}${secure}`;
}

export function clearSessionCookieHeader(reqHeaders?: Record<string, any>): string {
  const isHttps =
    process.env.NODE_ENV === "production" ||
    Boolean(process.env.VERCEL) ||
    String(reqHeaders?.["x-forwarded-proto"] || "").includes("https");
  const secure = isHttps ? "; Secure" : "";
  return `${MEDIA_SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`;
}

export function readSession(req: { headers?: Record<string, any> }): VerifiedSession | null {
  const cookie = typeof req.headers?.cookie === "string" ? req.headers.cookie : undefined;
  return verifySessionCookie(cookie);
}

/**
 * The owner, when the request carries a valid, unexpired and unrevoked session.
 * Fails closed: if revocation cannot be checked (no shared store, storage
 * error), the request is treated as unauthenticated.
 */
export async function requireAdminSession(req: { headers?: Record<string, any> }): Promise<MediaAdminUser | null> {
  const session = readSession(req);
  if (!session) return null;
  return (await isSessionActive(session.sid)) ? session.user : null;
}
