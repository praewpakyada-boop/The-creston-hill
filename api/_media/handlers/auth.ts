import {
  buildSessionCookieHeader,
  clearSessionCookieHeader,
  createSessionToken,
  getAuthConfig,
  readSession,
  requireAdminSession,
  verifyAdminCredentials,
} from "../lib/auth.js";
import { clientKeyFromRequest, revokeSession, takeLoginAttempt } from "../lib/sessionGuard.js";
import { appendAudit, getStorageMode, readStoreState, writeStoreState } from "../lib/store.js";

export default async function handler(req: any, res: any) {
  res.setHeader("Cache-Control", "no-store");
  const cfg = getAuthConfig();
  const storage = getStorageMode();

  if (req.method === "GET") {
    const user = await requireAdminSession(req);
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
      // Signature-valid session (revoked or not): its id is revoked server-side,
      // so a copied cookie stops working now rather than at expiry.
      const session = readSession(req);
      res.setHeader("Set-Cookie", clearSessionCookieHeader(req.headers));
      if (!session) {
        return res.status(200).json({ ok: true, authenticated: false, revoked: false });
      }
      const revoked = await revokeSession(session.sid, session.exp);
      if (!revoked) {
        console.error("[media] session revocation failed; the signed-out token stays valid until it expires");
        return res.status(503).json({
          ok: false,
          authenticated: false,
          revoked: false,
          error: "Signed out in this browser, but the session could not be revoked on the server. Try again.",
        });
      }
      if (storage.mode !== "unconfigured") {
        try {
          const state = await readStoreState();
          appendAudit(state, session.user.email, "auth.logout", "session", "Signed out of Private Media Manager");
          await writeStoreState(state);
        } catch {
          // Best-effort audit on logout
        }
      }
      return res.status(200).json({ ok: true, authenticated: false, revoked: true });
    }

    if (!cfg.configured) {
      return res.status(503).json({
        ok: false,
        error: "Server authentication is not configured. Set MEDIA_ADMIN_PASSWORD and MEDIA_SESSION_SECRET (32+ characters).",
      });
    }

    // Rate limit before the password is checked; every attempt counts, so
    // parallel guesses cannot slip past the limit. Fails closed (503).
    const gate = await takeLoginAttempt(clientKeyFromRequest(req));
    if (!gate.allowed) {
      if (gate.reason === "rate_limited") {
        res.setHeader("Retry-After", String(gate.retryAfterSeconds));
        return res.status(429).json({ ok: false, error: "Too many sign-in attempts. Try again later." });
      }
      return res.status(503).json({ ok: false, error: "Sign-in is temporarily unavailable." });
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
