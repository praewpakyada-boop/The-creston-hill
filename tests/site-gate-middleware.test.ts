import assert from "node:assert/strict";
import crypto from "node:crypto";
import test from "node:test";
import {
  SITE_GATE_COOKIE_NAME,
  createSiteGateToken,
  evaluateSiteGateRequest,
} from "../api/site-gate/_gate.ts";

test("passes through without gating when no site password is configured or gate is disabled", () => {
  for (const env of [
    {},
    { SITE_ACCESS_PASSWORD: "   " },
    { SITE_ACCESS_PASSWORD: crypto.randomBytes(16).toString("hex"), SITE_ACCESS_ENABLED: "false" },
  ]) {
    for (const pathname of ["/", "/th", "/assets/index-abc12345.js", "/media/hero-valley.mp4", "/api/editor"]) {
      const res = evaluateSiteGateRequest({
        pathname,
        method: "GET",
        acceptHeader: "text/html",
        env,
      });
      assert.deepEqual(res, { allowed: true, gated: false });
    }
  }
});

test("blocks unauthenticated HTML, JS bundles, media, and API routes when SITE_ACCESS_PASSWORD or SITE_PASSWORD is set", () => {
  const syntheticPass = crypto.randomBytes(16).toString("hex");
  for (const env of [{ SITE_ACCESS_PASSWORD: syntheticPass }, { SITE_PASSWORD: syntheticPass }]) {
    // Gate endpoints remain reachable so visitors can check status and submit password
    for (const bypass of ["/api/site-gate/status", "/api/site-gate/unlock", "/api/site-gate/lock", "/api/health"]) {
      const ok = evaluateSiteGateRequest({ pathname: bypass, method: "POST", env });
      assert.deepEqual(ok, { allowed: true, gated: true });
    }

    // HTML navigation receives 401 self-contained gate page with zero application bundles or media
    const enDoc = evaluateSiteGateRequest({
      pathname: "/collections",
      method: "GET",
      acceptHeader: "text/html,application/xhtml+xml",
      env,
    });
    assert.equal(enDoc.allowed, false);
    if (!enDoc.allowed) {
      assert.equal(enDoc.status, 401);
      assert.match(enDoc.headers["Content-Type"], /text\/html/);
      assert.match(enDoc.headers["Cache-Control"], /no-store/);
      assert.match(enDoc.body, /data-testid="site-password-gate"/);
      assert.doesNotMatch(enDoc.body, /\/assets\/index-/);
    }

    const thDoc = evaluateSiteGateRequest({
      pathname: "/th/legacy",
      method: "GET",
      acceptHeader: "text/html",
      env,
    });
    assert.equal(thDoc.allowed, false);
    if (!thDoc.allowed) {
      assert.match(thDoc.body, /<html lang="th" data-lang="th">/);
    }

    // Static bundles, photos, videos, sitemaps, and non-gate APIs return 401 JSON (never leaked)
    for (const assetPath of [
      "/assets/index-fxJex3M6.js",
      "/assets/index-CauhVQYu.css",
      "/assets/masterplan.webp",
      "/media/hero-valley.mp4",
      "/sitemap.xml",
      "/api/editor",
      "/api/media/state",
      "/api/enquiries",
    ]) {
      const blocked = evaluateSiteGateRequest({
        pathname: assetPath,
        method: "GET",
        acceptHeader: "*/*",
        env,
      });
      assert.equal(blocked.allowed, false, `Expected ${assetPath} to be blocked`);
      if (!blocked.allowed) {
        assert.equal(blocked.status, 401);
        assert.match(blocked.headers["Content-Type"], /application\/json/);
      }
    }
  }
});

test("allows HTML, bundles, media, and APIs only with a valid signed tch_site_gate cookie and rejects tampering", () => {
  const pass = crypto.randomBytes(18).toString("hex");
  const secret = crypto.randomBytes(24).toString("hex");
  const env = { SITE_ACCESS_PASSWORD: pass, SITE_ACCESS_SECRET: secret };
  const validToken = createSiteGateToken(pass, secret);
  const validCookie = `${SITE_GATE_COOKIE_NAME}=${encodeURIComponent(validToken)}`;

  for (const pathname of ["/", "/th", "/assets/index-fxJex3M6.js", "/media/hero-valley.mp4", "/api/editor"]) {
    const allowed = evaluateSiteGateRequest({
      pathname,
      method: "GET",
      cookieHeader: validCookie,
      acceptHeader: "*/*",
      env,
    });
    assert.deepEqual(allowed, { allowed: true, gated: true });

    const tampered = evaluateSiteGateRequest({
      pathname,
      method: "GET",
      cookieHeader: `${SITE_GATE_COOKIE_NAME}=tampered`,
      acceptHeader: "*/*",
      env,
    });
    assert.equal(tampered.allowed, false);
  }
});
