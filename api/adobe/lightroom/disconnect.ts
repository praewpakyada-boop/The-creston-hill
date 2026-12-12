import { clearTokenCookie } from "./_helpers.js";

export default function handler(_req: any, res: any) {
  res.setHeader("Set-Cookie", clearTokenCookie());
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json({ connected: false });
}
