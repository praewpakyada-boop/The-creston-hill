import { parseCookies } from "./lightroom/_helpers.js";

export default function handler(req: any, res: any) {
  const clientId = process.env.ADOBE_CLIENT_ID || process.env.VITE_ADOBE_CLIENT_ID || "";
  const lrClientId = process.env.ADOBE_LR_CLIENT_ID || "";
  const cookies = parseCookies(req.headers?.cookie);
  const scopes = (
    process.env.ADOBE_SCOPES || "openid,AdobeID,firefly_api,ff_apis,read_organizations"
  )
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  res.setHeader("Cache-Control", "no-store");
  res.status(200).json({
    configured: Boolean(clientId),
    lightroomConfigured: Boolean(lrClientId),
    lightroomConnected: Boolean(cookies.lr_access_token),
    scopes,
  });
}
