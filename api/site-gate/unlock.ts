import {
  buildSiteGateCookieHeader,
  createSiteGateToken,
  getConfiguredSitePassword,
  isHttpsRequest,
  isSiteGateEnabled,
  verifySitePassword,
} from "./_gate.js";

function parseBody(req: any): Record<string, unknown> {
  if (!req?.body) return {};
  if (typeof req.body === "string") {
    try {
      const parsed = JSON.parse(req.body);
      return parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : {};
    } catch {
      return {};
    }
  }
  return typeof req.body === "object" ? (req.body as Record<string, unknown>) : {};
}

export default async function handler(req: any, res: any) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const body = parseBody(req);
  const lang = body.lang === "th" ? "th" : "en";
  const enabled = isSiteGateEnabled(process.env);
  if (!enabled) {
    return res.status(200).json({ ok: true, enabled: false });
  }

  const candidate = typeof body.password === "string" ? body.password : "";
  const configured = getConfiguredSitePassword(process.env);
  if (!verifySitePassword(candidate, configured)) {
    await new Promise((resolve) => setTimeout(resolve, 250));
    return res.status(401).json({
      ok: false,
      message:
        lang === "th"
          ? "ข้อผิดพลาด: รหัสผ่านไม่ถูกต้อง กรุณาตรวจสอบและลองใหม่อีกครั้ง"
          : "Error: Incorrect password. Please check your password and try again.",
    });
  }

  const token = createSiteGateToken(configured, process.env.SITE_ACCESS_SECRET);
  res.setHeader("Set-Cookie", buildSiteGateCookieHeader(token, { secure: isHttpsRequest(req) }));
  return res.status(200).json({ ok: true, enabled: true });
}
