import { buildSiteGateCookieHeader, isHttpsRequest } from "./_gate.js";

export default function handler(req: any, res: any) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  res.setHeader(
    "Set-Cookie",
    buildSiteGateCookieHeader("", { secure: isHttpsRequest(req), maxAge: 0 }),
  );
  return res.status(200).json({ ok: true });
}
