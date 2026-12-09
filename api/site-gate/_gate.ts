import crypto from "node:crypto";

export const SITE_GATE_COOKIE_NAME = "tch_site_gate";
export const SITE_GATE_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface SiteGateEnv {
  SITE_ACCESS_PASSWORD?: string;
  SITE_PASSWORD?: string;
  SITE_ACCESS_ENABLED?: string;
  SITE_ACCESS_SECRET?: string;
}

export function getConfiguredSitePassword(env: SiteGateEnv): string {
  const primary =
    typeof env.SITE_ACCESS_PASSWORD === "string" ? env.SITE_ACCESS_PASSWORD.trim() : "";
  if (primary) return primary;
  return typeof env.SITE_PASSWORD === "string" ? env.SITE_PASSWORD.trim() : "";
}

export function isSiteGateEnabled(env: SiteGateEnv): boolean {
  const flag =
    typeof env.SITE_ACCESS_ENABLED === "string" ? env.SITE_ACCESS_ENABLED.trim().toLowerCase() : "";
  if (flag === "false" || flag === "0" || flag === "off" || flag === "no") {
    return false;
  }
  return getConfiguredSitePassword(env).length > 0;
}

function sha256Buffer(value: string): Buffer {
  return crypto.createHash("sha256").update(value, "utf8").digest();
}

export function verifySitePassword(candidate: string, expectedPassword: string): boolean {
  const expected = expectedPassword.trim();
  if (!expected || typeof candidate !== "string") return false;
  return crypto.timingSafeEqual(sha256Buffer(candidate), sha256Buffer(expected));
}

export function createSiteGateToken(password: string, secret?: string): string {
  const key = (secret && secret.trim()) || `tch-prepublish-gate:${password.trim()}`;
  return crypto
    .createHmac("sha256", key)
    .update(`v1:${password.trim()}`, "utf8")
    .digest("base64url");
}

export function parseCookieHeader(cookieHeader: string | undefined): Record<string, string> {
  const result: Record<string, string> = {};
  if (!cookieHeader || typeof cookieHeader !== "string") return result;

  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=");
    if (idx <= 0) continue;
    const name = part.slice(0, idx).trim();
    const rawVal = part.slice(idx + 1).trim();
    if (!name) continue;
    try {
      result[name] = decodeURIComponent(rawVal);
    } catch {
      result[name] = rawVal;
    }
  }
  return result;
}

export function verifySiteGateCookie(
  cookieHeader: string | undefined,
  password: string,
  secret?: string,
): boolean {
  const configured = password.trim();
  if (!configured) return true;
  const cookies = parseCookieHeader(cookieHeader);
  const token = cookies[SITE_GATE_COOKIE_NAME];
  if (!token) return false;
  const expected = createSiteGateToken(configured, secret);
  return crypto.timingSafeEqual(sha256Buffer(token), sha256Buffer(expected));
}

export function buildSiteGateCookieHeader(
  token: string,
  options: { secure?: boolean; maxAge?: number } = {},
): string {
  const maxAge = typeof options.maxAge === "number" ? options.maxAge : SITE_GATE_MAX_AGE_SECONDS;
  const parts = [
    `${SITE_GATE_COOKIE_NAME}=${encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${maxAge}`,
  ];
  if (options.secure) {
    parts.push("Secure");
  }
  return parts.join("; ");
}

export function isHttpsRequest(req: any): boolean {
  return (
    Boolean(process.env.VERCEL) ||
    process.env.NODE_ENV === "production" ||
    String(req?.headers?.["x-forwarded-proto"] || "").includes("https")
  );
}

const STATIC_OR_DATA_EXT_RE =
  /\.(?:js|mjs|cjs|jsx|ts|tsx|css|map|json|xml|txt|webmanifest|png|jpe?g|webp|avif|gif|svg|ico|mp4|webm|mov|m4v|woff2?|ttf|otf|glb|pdf)$/i;

export function isSiteGateBypassPath(
  pathname: string,
  method = "GET",
  hasVercelSignature = false,
): boolean {
  if (
    pathname === "/api/site-gate/status" ||
    pathname === "/api/site-gate/unlock" ||
    pathname === "/api/site-gate/lock" ||
    pathname === "/api/health"
  ) {
    return true;
  }
  // Signed Vercel Blob upload-completed webhooks carry x-vercel-signature (verified by handleUpload)
  if (
    hasVercelSignature &&
    method.toUpperCase() === "POST" &&
    (pathname === "/api/editor" || pathname === "/api/media/upload-token" || pathname === "/api/media")
  ) {
    return true;
  }
  return false;
}

export function isHtmlNavigationRequest(
  pathname: string,
  method = "GET",
  acceptHeader = "",
): boolean {
  const upper = method.toUpperCase();
  if (upper !== "GET" && upper !== "HEAD") return false;
  if (
    pathname.startsWith("/api/") ||
    pathname.startsWith("/assets/") ||
    pathname.startsWith("/media/") ||
    pathname.startsWith("/brand/") ||
    pathname.startsWith("/src/") ||
    pathname.startsWith("/@")
  ) {
    return false;
  }
  if (STATIC_OR_DATA_EXT_RE.test(pathname)) return false;
  const accept = acceptHeader.toLowerCase();
  if (!accept || accept.includes("text/html") || accept.includes("*/*")) {
    return true;
  }
  return false;
}

export function renderSiteGateHtml(pathname = "/"): string {
  const initialLang = pathname === "/th" || pathname.startsWith("/th/") ? "th" : "en";
  return `<!doctype html>
<html lang="${initialLang}" data-lang="${initialLang}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="robots" content="noindex, nofollow, noarchive" />
    <meta name="theme-color" content="#4A3B34" />
    <title>The Creston Hill — Pre-Publish Preview</title>
    <style>
      *, *::before, *::after { box-sizing: border-box; }
      html, body {
        margin: 0;
        min-height: 100dvh;
        background: #4A3B34;
        color: #4A3B34;
        font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        -webkit-font-smoothing: antialiased;
      }
      .gate-shell {
        position: relative;
        min-height: 100dvh;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 4.5rem 1.25rem 3rem;
      }
      .lang-btn {
        position: absolute;
        top: 1.5rem;
        right: 1.5rem;
        min-height: 44px;
        min-width: 44px;
        padding: 0.5rem 0.9rem;
        background: transparent;
        border: 1px solid rgba(247, 242, 234, 0.28);
        color: #F7F2EA;
        font-size: 11.5px;
        font-weight: 500;
        letter-spacing: 0.2em;
        text-transform: uppercase;
        cursor: pointer;
      }
      .lang-btn:hover { border-color: #F7F2EA; }
      .card {
        width: 100%;
        max-width: 28rem;
        background: #F7F2EA;
        border: 1px solid #D8D0C5;
        padding: 2.75rem 2.25rem;
        box-shadow: 0 32px 90px -30px rgba(42, 32, 26, 0.5);
      }
      .header { text-align: center; }
      .brand {
        font-family: Georgia, "Times New Roman", serif;
        font-size: 13px;
        letter-spacing: 0.28em;
        text-transform: uppercase;
        color: #4A3B34;
        margin: 0;
      }
      .rule {
        width: 2.25rem;
        height: 1px;
        background: #C4AD8A;
        margin: 1rem auto 1.25rem;
      }
      .eyebrow {
        font-size: 11px;
        letter-spacing: 0.22em;
        text-transform: uppercase;
        color: #81736A;
        margin: 0;
      }
      [data-lang="th"] .eyebrow,
      [data-lang="th"] .field-label,
      [data-lang="th"] .submit-btn {
        letter-spacing: 0;
      }
      h1 {
        font-family: Georgia, "Times New Roman", serif;
        font-weight: 400;
        font-size: 1.75rem;
        line-height: 1.25;
        color: #4A3B34;
        margin: 0.75rem 0 0;
      }
      .lead {
        font-size: 14.5px;
        line-height: 1.65;
        color: #625D58;
        margin: 0.9rem 0 0;
      }
      form { margin-top: 2rem; }
      .field-label {
        display: block;
        font-size: 11.5px;
        font-weight: 500;
        letter-spacing: 0.2em;
        text-transform: uppercase;
        color: #4A3B34;
      }
      .hint {
        font-size: 13px;
        color: #625D58;
        margin: 0.35rem 0 0;
      }
      .input-wrap {
        position: relative;
        margin-top: 0.65rem;
      }
      input {
        width: 100%;
        min-height: 48px;
        padding: 0.85rem 3.25rem 0.85rem 1rem;
        border: 1px solid rgba(74, 59, 52, 0.24);
        border-radius: 0;
        background: #EFE7DC;
        color: #4A3B34;
        font-size: 16px;
        outline: none;
      }
      input:focus { border-color: #81736A; }
      input[aria-invalid="true"] {
        border-color: #8C2F1B;
        background: rgba(140, 47, 27, 0.04);
      }
      .toggle-btn {
        position: absolute;
        right: 0.35rem;
        top: 50%;
        transform: translateY(-50%);
        min-height: 40px;
        padding: 0 0.6rem;
        background: transparent;
        border: 0;
        color: #625D58;
        font-size: 11px;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        cursor: pointer;
      }
      .error {
        display: none;
        margin: 0.75rem 0 0;
        padding-left: 0.75rem;
        border-left: 2px solid #8C2F1B;
        color: #8C2F1B;
        font-size: 13.5px;
        line-height: 1.45;
      }
      .error.visible { display: block; }
      .submit-btn {
        margin-top: 1.35rem;
        width: 100%;
        min-height: 48px;
        background: #4A3B34;
        border: 1px solid #4A3B34;
        color: #F7F2EA;
        font-size: 12px;
        font-weight: 500;
        letter-spacing: 0.2em;
        text-transform: uppercase;
        cursor: pointer;
      }
      .submit-btn:hover { background: #5D4B43; border-color: #5D4B43; }
      .submit-btn:disabled { opacity: 0.6; cursor: default; }
    </style>
  </head>
  <body>
    <main class="gate-shell" data-testid="site-password-gate">
      <button type="button" id="gate-lang" class="lang-btn" data-testid="site-gate-lang-toggle"></button>
      <div class="card">
        <div class="header">
          <p class="brand">The Creston Hill</p>
          <div class="rule" aria-hidden="true"></div>
          <p id="gate-eyebrow" class="eyebrow"></p>
          <h1 id="gate-title"></h1>
          <p id="gate-lead" class="lead"></p>
        </div>
        <form id="gate-form" novalidate data-testid="site-gate-form">
          <label for="gate-password" id="gate-label" class="field-label"></label>
          <p id="gate-hint" class="hint"></p>
          <div class="input-wrap">
            <input
              id="gate-password"
              name="password"
              type="password"
              required
              autocomplete="current-password"
              autocapitalize="none"
              autocorrect="off"
              spellcheck="false"
              aria-invalid="false"
              data-testid="site-gate-password-input"
            />
            <button type="button" id="gate-toggle" class="toggle-btn" data-testid="site-gate-toggle-visibility"></button>
          </div>
          <p id="gate-error" role="alert" class="error" data-testid="site-gate-error"></p>
          <button type="submit" id="gate-submit" class="submit-btn" data-testid="site-gate-submit"></button>
        </form>
      </div>
    </main>
    <script>
      (function () {
        var COPY = {
          en: {
            eyebrow: "PRE-PUBLISH EDITORIAL ACCESS",
            title: "The Creston Hill Preview",
            lead: "This site is currently locked for private review and editing before public launch. Enter the access password to continue.",
            label: "Access Password",
            hint: "Use the pre-publish password configured in your environment.",
            placeholder: "Enter access password",
            show: "Show",
            hide: "Hide",
            submit: "Unlock Site Preview",
            submitting: "Verifying…",
            emptyError: "Error: Please enter the site access password.",
            invalidError: "Error: Incorrect password. Please check your password and try again.",
            networkError: "Error: Unable to verify access right now. Please try again.",
            switchLang: "TH",
            switchAria: "เปลี่ยนเป็นภาษาไทย"
          },
          th: {
            eyebrow: "สิทธิ์การเข้าถึงก่อนเผยแพร่",
            title: "หน้าตรวจสอบ เดอะ เครสตัน ฮิลล์",
            lead: "เว็บไซต์นี้ถูกล็อกไว้สำหรับการตรวจสอบและแก้ไขก่อนเผยแพร่อย่างเป็นทางการ กรุณากรอกรหัสผ่านเพื่อเข้าชม",
            label: "รหัสผ่านเข้าชมเว็บไซต์",
            hint: "ใช้รหัสผ่านก่อนเผยแพร่ที่ตั้งค่าไว้ในระบบ",
            placeholder: "กรอกรหัสผ่าน",
            show: "แสดง",
            hide: "ซ่อน",
            submit: "ปลดล็อกหน้าตรวจสอบ",
            submitting: "กำลังตรวจสอบ…",
            emptyError: "ข้อผิดพลาด: กรุณากรอกรหัสผ่านเข้าชมเว็บไซต์",
            invalidError: "ข้อผิดพลาด: รหัสผ่านไม่ถูกต้อง กรุณาตรวจสอบและลองใหม่อีกครั้ง",
            networkError: "ข้อผิดพลาด: ไม่สามารถตรวจสอบสิทธิ์ได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง",
            switchLang: "EN",
            switchAria: "Switch to English"
          }
        };
        var lang = document.documentElement.getAttribute("data-lang") === "th" ? "th" : "en";
        var shown = false;
        var busy = false;
        var elLang = document.getElementById("gate-lang");
        var elEyebrow = document.getElementById("gate-eyebrow");
        var elTitle = document.getElementById("gate-title");
        var elLead = document.getElementById("gate-lead");
        var elLabel = document.getElementById("gate-label");
        var elHint = document.getElementById("gate-hint");
        var elInput = document.getElementById("gate-password");
        var elToggle = document.getElementById("gate-toggle");
        var elError = document.getElementById("gate-error");
        var elSubmit = document.getElementById("gate-submit");
        var elForm = document.getElementById("gate-form");

        function setError(msg) {
          elError.textContent = msg || "";
          if (msg) {
            elError.classList.add("visible");
            elInput.setAttribute("aria-invalid", "true");
          } else {
            elError.classList.remove("visible");
            elInput.setAttribute("aria-invalid", "false");
          }
        }

        function render() {
          var c = COPY[lang];
          document.documentElement.lang = lang;
          document.documentElement.setAttribute("data-lang", lang);
          elLang.textContent = c.switchLang;
          elLang.setAttribute("aria-label", c.switchAria);
          elEyebrow.textContent = c.eyebrow;
          elTitle.textContent = c.title;
          elLead.textContent = c.lead;
          elLabel.textContent = c.label;
          elHint.textContent = c.hint;
          elInput.placeholder = c.placeholder;
          elToggle.textContent = shown ? c.hide : c.show;
          elSubmit.textContent = busy ? c.submitting : c.submit;
          elSubmit.disabled = busy;
        }

        elLang.addEventListener("click", function () {
          lang = lang === "th" ? "en" : "th";
          setError("");
          render();
        });

        elToggle.addEventListener("click", function () {
          shown = !shown;
          elInput.type = shown ? "text" : "password";
          render();
        });

        elInput.addEventListener("input", function () {
          if (elError.textContent) setError("");
        });

        elForm.addEventListener("submit", function (e) {
          e.preventDefault();
          if (busy) return;
          var c = COPY[lang];
          var val = (elInput.value || "").trim();
          if (!val) {
            setError(c.emptyError);
            elInput.focus();
            return;
          }
          busy = true;
          setError("");
          render();
          fetch("/api/site-gate/unlock", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "same-origin",
            body: JSON.stringify({ password: elInput.value, lang: lang })
          })
            .then(function (res) {
              if (res.ok) {
                window.location.reload();
                return null;
              }
              return res.json().catch(function () { return null; });
            })
            .then(function (data) {
              if (data !== null) {
                busy = false;
                render();
                setError((data && data.message) || COPY[lang].invalidError);
                elInput.focus();
              }
            })
            .catch(function () {
              busy = false;
              render();
              setError(COPY[lang].networkError);
              elInput.focus();
            });
        });

        render();
        elInput.focus();
      })();
    </script>
  </body>
</html>`;
}

export type SiteGateDecision =
  | { allowed: true; gated: boolean }
  | {
      allowed: false;
      status: 401;
      headers: Record<string, string>;
      body: string;
    };

export function evaluateSiteGateRequest(params: {
  pathname: string;
  method?: string;
  cookieHeader?: string;
  acceptHeader?: string;
  hasVercelSignature?: boolean;
  env?: SiteGateEnv;
}): SiteGateDecision {
  const env = params.env ?? process.env;
  if (!isSiteGateEnabled(env)) {
    return { allowed: true, gated: false };
  }

  const method = (params.method || "GET").toUpperCase();
  if (isSiteGateBypassPath(params.pathname, method, Boolean(params.hasVercelSignature))) {
    return { allowed: true, gated: true };
  }

  const configured = getConfiguredSitePassword(env);
  const unlocked = verifySiteGateCookie(
    params.cookieHeader,
    configured,
    env.SITE_ACCESS_SECRET,
  );
  if (unlocked) {
    return { allowed: true, gated: true };
  }

  const baseHeaders: Record<string, string> = {
    "Cache-Control": "private, no-store, max-age=0, must-revalidate",
    "X-Robots-Tag": "noindex, nofollow, noarchive",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "SAMEORIGIN",
  };

  if (isHtmlNavigationRequest(params.pathname, method, params.acceptHeader || "")) {
    return {
      allowed: false,
      status: 401,
      headers: {
        ...baseHeaders,
        "Content-Type": "text/html; charset=utf-8",
      },
      body: renderSiteGateHtml(params.pathname),
    };
  }

  return {
    allowed: false,
    status: 401,
    headers: {
      ...baseHeaders,
      "Content-Type": "application/json; charset=utf-8",
    },
    body: JSON.stringify({
      ok: false,
      error: "Pre-publish access password required.",
    }),
  };
}
