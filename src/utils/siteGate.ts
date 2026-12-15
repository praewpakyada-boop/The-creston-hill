import crypto from 'node:crypto';

export const SITE_GATE_COOKIE_NAME = 'tch_site_gate';
export const SITE_GATE_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface SiteGateEnv {
  /** Canonical pre-publish password. */
  SITE_ACCESS_PASSWORD?: string;
  /** Legacy alias, honoured only when SITE_ACCESS_PASSWORD is unset (backward compatibility). */
  SITE_PASSWORD?: string;
  /** Optional explicit switch: "false" disables the gate, "true" forces it on (fail-closed). */
  SITE_ACCESS_ENABLED?: string;
  SITE_ACCESS_SECRET?: string;
}

const FALSE_FLAGS = new Set(['false', '0', 'off', 'no']);
const TRUE_FLAGS = new Set(['true', '1', 'on', 'yes']);

function clean(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

/**
 * Resolves the configured password. SITE_ACCESS_PASSWORD wins; the legacy
 * SITE_PASSWORD name is used only when the canonical name is unset or blank.
 */
export function getConfiguredSitePassword(env: SiteGateEnv): string {
  return clean(env.SITE_ACCESS_PASSWORD) || clean(env.SITE_PASSWORD);
}

/**
 * Gate is on when a password is configured, unless explicitly disabled.
 * SITE_ACCESS_ENABLED=true without any password keeps the gate ON and locked
 * (fail-closed): no password can unlock it until one is configured.
 */
export function isSiteGateEnabled(env: SiteGateEnv): boolean {
  const flag = clean(env.SITE_ACCESS_ENABLED).toLowerCase();
  if (FALSE_FLAGS.has(flag)) {
    return false;
  }
  if (TRUE_FLAGS.has(flag)) {
    return true;
  }
  return getConfiguredSitePassword(env).length > 0;
}

function sha256Buffer(value: string): Buffer {
  return crypto.createHash('sha256').update(value, 'utf8').digest();
}

export function verifySitePassword(candidate: string, expectedPassword: string): boolean {
  const expected = expectedPassword.trim();
  if (!expected || typeof candidate !== 'string') return false;
  const a = sha256Buffer(candidate);
  const b = sha256Buffer(expected);
  return crypto.timingSafeEqual(a, b);
}

export function createSiteGateToken(password: string, secret?: string): string {
  const key = (secret && secret.trim()) || `tch-prepublish-gate:${password.trim()}`;
  return crypto
    .createHmac('sha256', key)
    .update(`v1:${password.trim()}`, 'utf8')
    .digest('base64url');
}

export function parseCookieHeader(cookieHeader: string | undefined): Record<string, string> {
  const result: Record<string, string> = {};
  if (!cookieHeader || typeof cookieHeader !== 'string') return result;

  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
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
  // Fail closed: with no configured password no cookie can be valid.
  if (!configured) return false;
  const cookies = parseCookieHeader(cookieHeader);
  const token = cookies[SITE_GATE_COOKIE_NAME];
  if (!token) return false;
  const expected = createSiteGateToken(configured, secret);
  const a = sha256Buffer(token);
  const b = sha256Buffer(expected);
  return crypto.timingSafeEqual(a, b);
}

export function buildSiteGateCookieHeader(
  token: string,
  options: { secure?: boolean; maxAge?: number } = {},
): string {
  const maxAge = typeof options.maxAge === 'number' ? options.maxAge : SITE_GATE_MAX_AGE_SECONDS;
  const parts = [
    `${SITE_GATE_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAge}`,
  ];
  if (options.secure) {
    parts.push('Secure');
  }
  return parts.join('; ');
}
