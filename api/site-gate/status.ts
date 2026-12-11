import {
  getConfiguredSitePassword,
  isSiteGateEnabled,
  verifySiteGateCookie,
} from "./_gate.js";

export default function handler(req: any, res: any) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive");

  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const enabled = isSiteGateEnabled(process.env);
  if (!enabled) {
    return res.status(200).json({ enabled: false, unlocked: true });
  }

  const configured = getConfiguredSitePassword(process.env);
  const unlocked = verifySiteGateCookie(
    typeof req.headers?.cookie === "string" ? req.headers.cookie : undefined,
    configured,
    process.env.SITE_ACCESS_SECRET,
  );

  return res.status(200).json({ enabled: true, unlocked });
}
