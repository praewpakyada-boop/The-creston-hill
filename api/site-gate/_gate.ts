import crypto from "node:crypto";

export const SITE_GATE_COOKIE_NAME = "tch_site_gate";
export const SITE_GATE_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface SiteGateEnv {
  SITE_ACCESS_PASSWORD?: string;
  SITE_ACCESS_ENABLED?: string;
  SITE_ACCESS_SECRET?: string;
}

export function getConfiguredSitePassword(env: SiteGateEnv): string {
  return typeof env.SITE_ACCESS_PASSWORD === "string" ? env.SITE_ACCESS_PASSWORD.trim() : "";
}

export function isSiteGateEnabled(env: SiteGateEnv): boolean {
  const flag =
    typeof env.SITE_ACCESS_ENABLED === "string" ? env.SITE_ACCESS_ENABLED.trim().toLowerCase() : "";
  if (flag === "false" || flag === "0" || flag === "off" || flag === "no") {
    return false;
  }
  return getConfiguredSitePassword(env).length > 0;
}

function sha256Buffer(value: string): Buffer {
  return crypto.createHash("sha256").update(value, "utf8").digest();
}

export function verifySitePassword(candidate: string, expectedPassword: string): boolean {
  const expected = expectedPassword.trim();
  if (!expected || typeof candidate !== "string") return false;
  return crypto.timingSafeEqual(sha256Buffer(candidate), sha256Buffer(expected));
}

export function createSiteGateToken(password: string, secret?: string): string {
  const key = (secret && secret.trim()) || `tch-prepublish-gate:${password.trim()}`;
  return crypto
    .createHmac("sha256", key)
    .update(`v1:${password.trim()}`, "utf8")
    .digest("base64url");
}

export function parseCookieHeader(cookieHeader: string | undefined): Record<string, string> {
  const result: Record<string, string> = {};
  if (!cookieHeader || typeof cookieHeader !== "string") return result;

  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=");
    if (idx <= 0) continue;
    const name = part.slice(0, idx).trim();
    const rawVal = part.slice(idx + 1).trim();
    if (!name) continue;
    try {
      result[name] = decodeURIComponent(rawVal);
    } catch {
      result[name] = rawVal;
    }
  }
  return result;
}

export function verifySiteGateCookie(
  cookieHeader: string | undefined,
  password: string,
  secret?: string,
): boolean {
  const configured = password.trim();
  if (!configured) return true;
  const cookies = parseCookieHeader(cookieHeader);
  const token = cookies[SITE_GATE_COOKIE_NAME];
  if (!token) return false;
  const expected = createSiteGateToken(configured, secret);
  return crypto.timingSafeEqual(sha256Buffer(token), sha256Buffer(expected));
}

export function buildSiteGateCookieHeader(
  token: string,
  options: { secure?: boolean; maxAge?: number } = {},
): string {
  const maxAge = typeof options.maxAge === "number" ? options.maxAge : SITE_GATE_MAX_AGE_SECONDS;
  const parts = [
    `${SITE_GATE_COOKIE_NAME}=${encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${maxAge}`,
  ];
  if (options.secure) {
    parts.push("Secure");
  }
  return parts.join("; ");
}

export function isHttpsRequest(req: any): boolean {
  return (
    Boolean(process.env.VERCEL) ||
    process.env.NODE_ENV === "production" ||
    String(req?.headers?.["x-forwarded-proto"] || "").includes("https")
  );
}
