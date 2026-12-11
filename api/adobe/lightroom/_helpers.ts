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

export function getLightroomConfig() {
  const clientId = (process.env.ADOBE_LR_CLIENT_ID || "").trim();
  const clientSecret = (process.env.ADOBE_LR_CLIENT_SECRET || "").trim();
  const host = (
    process.env.VERCEL_PROJECT_PRODUCTION_URL ||
    process.env.VERCEL_URL ||
    "the-creston-hill.vercel.app"
  )
    .trim()
    .replace(/^https?:\/\//i, "");
  const redirectUri = (process.env.ADOBE_LR_REDIRECT_URI || `https://${host}/studio`).trim();
  const scope = (
    process.env.ADOBE_LR_SCOPES || "openid,lr_partner_apis,lr_partner_rendition_apis"
  ).trim();
  return { clientId, clientSecret, redirectUri, scope };
}

export function parseLightroomJson<T = any>(rawText: string): T {
  const cleaned = rawText.replace(/^\s*while\s*\(\s*1\s*\)\s*\{\s*\}\s*/, "");
  return JSON.parse(cleaned) as T;
}

export function buildTokenCookie(token: string, maxAgeSeconds = 82800): string {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `lr_access_token=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSeconds}${secure}`;
}

export function clearTokenCookie(): string {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `lr_access_token=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`;
}
