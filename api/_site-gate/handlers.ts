import {
  buildSiteGateCookieHeader,
  createSiteGateToken,
  getConfiguredSitePassword,
  isSiteGateEnabled,
  verifySiteGateCookie,
  verifySitePassword,
  type SiteGateEnv,
} from "../../src/utils/siteGate.js";

/**
 * Framework-neutral pre-publish site gate handlers shared by the Vercel
 * functions in api/site-gate/* and the local Express server (server.ts),
 * so both runtimes read the same variables and behave identically.
 */

interface GateRequest {
  method?: string;
  headers?: Record<string, any>;
  body?: any;
  secure?: boolean;
}

interface GateResponse {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => { json: (body: Record<string, unknown>) => void; end?: () => void };
}

const FAILED_ATTEMPT_DELAY_MS = 350;

function readEnv(): SiteGateEnv {
  return process.env as SiteGateEnv;
}

function isHttps(req: GateRequest): boolean {
  const proto = String(req.headers?.["x-forwarded-proto"] || "");
  return Boolean(req.secure) || proto.split(",")[0].trim() === "https" || Boolean(process.env.VERCEL);
}

function parseBody(req: GateRequest): Record<string, unknown> {
  if (!req.body) return {};
  if (typeof req.body === "string") {
    try {
      const parsed = JSON.parse(req.body);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }
  return typeof req.body === "object" ? req.body : {};
}

/** True when the request carries a valid gate cookie, or the gate is off. */
export function isSiteGateUnlocked(req: GateRequest, env: SiteGateEnv = readEnv()): boolean {
  if (!isSiteGateEnabled(env)) return true;
  const cookie = typeof req.headers?.cookie === "string" ? req.headers.cookie : undefined;
  return verifySiteGateCookie(cookie, getConfiguredSitePassword(env), env.SITE_ACCESS_SECRET);
}

export function siteGateStatusHandler(req: GateRequest, res: GateResponse) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    return res.status(405).json({ error: "Method not allowed" });
  }
  const env = readEnv();
  const enabled = isSiteGateEnabled(env);
  return res.status(200).json({ enabled, unlocked: enabled ? isSiteGateUnlocked(req, env) : true });
}

export async function siteGateUnlockHandler(req: GateRequest, res: GateResponse) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }
  const env = readEnv();
  const body = parseBody(req);
  const lang = body.lang === "th" ? "th" : "en";
  if (!isSiteGateEnabled(env)) {
    return res.status(200).json({ ok: true, enabled: false });
  }

  const candidate = typeof body.password === "string" ? body.password : "";
  const configured = getConfiguredSitePassword(env);
  // verifySitePassword rejects everything when no password is configured (fail-closed).
  if (!verifySitePassword(candidate, configured)) {
    await new Promise((r) => setTimeout(r, FAILED_ATTEMPT_DELAY_MS));
    return res.status(401).json({
      ok: false,
      message:
        lang === "th"
          ? "ข้อผิดพลาด: รหัสผ่านไม่ถูกต้อง กรุณาตรวจสอบและลองใหม่อีกครั้ง"
          : "Error: Incorrect password. Please check your password and try again.",
    });
  }

  const token = createSiteGateToken(configured, env.SITE_ACCESS_SECRET);
  res.setHeader("Set-Cookie", buildSiteGateCookieHeader(token, { secure: isHttps(req) }));
  return res.status(200).json({ ok: true, enabled: true });
}

export function siteGateLockHandler(req: GateRequest, res: GateResponse) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }
  res.setHeader("Set-Cookie", buildSiteGateCookieHeader("", { secure: isHttps(req), maxAge: 0 }));
  return res.status(200).json({ ok: true });
}
