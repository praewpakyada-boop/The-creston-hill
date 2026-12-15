import crypto from "node:crypto";
import { getLightroomConfig } from "./_helpers.js";

export default function handler(_req: any, res: any) {
  const { clientId, redirectUri, scope } = getLightroomConfig();

  if (!clientId) {
    res.status(500).json({ error: "ADOBE_LR_CLIENT_ID is not configured on the server." });
    return;
  }

  const state = crypto.randomBytes(16).toString("hex");
  const params = new URLSearchParams({
    client_id: clientId,
    scope,
    response_type: "code",
    redirect_uri: redirectUri,
    state,
  });

  const authorizeUrl = `https://ims-na1.adobelogin.com/ims/authorize/v2?${params.toString()}`;
  res.setHeader("Cache-Control", "no-store");
  res.redirect(302, authorizeUrl);
}
