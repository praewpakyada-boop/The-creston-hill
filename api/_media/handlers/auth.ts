import {
  buildSessionCookieHeader,
  clearSessionCookieHeader,
  createSessionToken,
  getAuthConfig,
  requireAdminSession,
  verifyAdminCredentials,
} from "../lib/auth.js";
import { appendAudit, getStorageMode, readStoreState, writeStoreState } from "../lib/store.js";

export default async function handler(req: any, res: any) {
  res.setHeader("Cache-Control", "no-store");
  const cfg = getAuthConfig();
  const storage = getStorageMode();

  if (req.method === "GET") {
    const user = requireAdminSession(req);
    return res.status(200).json({
      authenticated: Boolean(user),
      user: user || null,
      authConfigured: cfg.configured,
      storageMode: storage.mode,
      storageAccess: storage.access,
    });
  }

  if (req.method === "POST") {
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
    const action = String(body.action || req.query?.action || "login");

    if (action === "logout") {
      const existing = requireAdminSession(req);
      res.setHeader("Set-Cookie", clearSessionCookieHeader(req.headers));
      if (existing && storage.mode !== "unconfigured") {
        try {
          const state = await readStoreState();
          appendAudit(state, existing.email, "auth.logout", "session", "Signed out of Private Media Manager");
          await writeStoreState(state);
        } catch {
          // Best-effort audit on logout
        }
      }
      return res.status(200).json({ ok: true, authenticated: false });
    }

    if (!cfg.configured) {
      return res.status(503).json({
        ok: false,
        error: "Server authentication is not configured. Set MEDIA_ADMIN_PASSWORD and MEDIA_SESSION_SECRET (32+ characters).",
      });
    }

    const email = String(body.email || "");
    const password = String(body.password || "");
    const user = verifyAdminCredentials(email, password);
    if (!user) {
      // Mild constant delay to deter brute-force attempts
      await new Promise((r) => setTimeout(r, 350));
      return res.status(401).json({
        ok: false,
        error: "Invalid administrator credentials.",
      });
    }

    const token = createSessionToken(user);
    res.setHeader("Set-Cookie", buildSessionCookieHeader(token, req.headers));

    if (storage.mode !== "unconfigured") {
      try {
        const state = await readStoreState();
        appendAudit(state, user.email, "auth.login", "session", "Authenticated into Private Media Manager");
        await writeStoreState(state);
      } catch {
        // Non-blocking
      }
    }

    return res.status(200).json({
      ok: true,
      authenticated: true,
      user,
      storageMode: storage.mode,
    });
  }

  res.setHeader("Allow", "GET, POST");
  return res.status(405).json({ error: "Method not allowed" });
}
