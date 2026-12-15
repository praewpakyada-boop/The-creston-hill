import { buildTokenCookie, getLightroomConfig } from "./_helpers.js";

export default async function handler(req: any, res: any) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const { clientId, clientSecret, redirectUri } = getLightroomConfig();
  if (!clientId || !clientSecret) {
    res.status(500).json({ error: "Lightroom OAuth credentials are not configured on the server." });
    return;
  }

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  const code = typeof body.code === "string" ? body.code.trim() : "";

  if (!code) {
    res.status(400).json({ error: "Missing authorization code." });
    return;
  }

  try {
    const form = new URLSearchParams({
      grant_type: "authorization_code",
      client_id: clientId,
      client_secret: clientSecret,
      code,
      redirect_uri: redirectUri,
    });

    const tokenRes = await fetch("https://ims-na1.adobelogin.com/ims/token/v3", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: form.toString(),
    });

    const data = await tokenRes.json().catch(() => ({}));
    if (!tokenRes.ok || !data.access_token) {
      res.status(tokenRes.status || 400).json({
        error: data.error_description || data.error || "Failed to exchange Adobe Lightroom token.",
      });
      return;
    }

    const expiresIn = typeof data.expires_in === "number" ? data.expires_in : 82800;
    res.setHeader("Set-Cookie", buildTokenCookie(data.access_token, expiresIn));
    res.status(200).json({ connected: true, expiresIn });
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : "Unexpected error exchanging Lightroom token.",
    });
  }
}
