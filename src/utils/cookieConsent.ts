export const COOKIE_CONSENT_STORAGE_KEY = 'tch_cookie_consent_v1';
export const COOKIE_CONSENT_VERSION = 1;

export type ConsentDecision = 'accepted' | 'rejected' | 'custom';

export interface CookiePreferences {
  essential: true;
  analytics: boolean;
  preferences: boolean;
  media: boolean;
}

export interface StoredCookieConsent extends CookiePreferences {
  version: number;
  decision: ConsentDecision;
  updatedAt: string;
}

export function createDefaultPreferences(): CookiePreferences {
  return {
    essential: true,
    analytics: false,
    preferences: false,
    media: false,
  };
}

export function acceptAllConsent(now: Date = new Date()): StoredCookieConsent {
  return {
    version: COOKIE_CONSENT_VERSION,
    essential: true,
    analytics: true,
    preferences: true,
    media: true,
    decision: 'accepted',
    updatedAt: now.toISOString(),
  };
}

export function rejectNonEssentialConsent(now: Date = new Date()): StoredCookieConsent {
  return {
    version: COOKIE_CONSENT_VERSION,
    essential: true,
    analytics: false,
    preferences: false,
    media: false,
    decision: 'rejected',
    updatedAt: now.toISOString(),
  };
}

export function saveCustomConsent(
  prefs: Partial<Omit<CookiePreferences, 'essential'>>,
  now: Date = new Date(),
): StoredCookieConsent {
  const analytics = Boolean(prefs.analytics);
  const preferences = Boolean(prefs.preferences);
  const media = Boolean(prefs.media);

  let decision: ConsentDecision = 'custom';
  if (analytics && preferences && media) {
    decision = 'accepted';
  } else if (!analytics && !preferences && !media) {
    decision = 'rejected';
  }

  return {
    version: COOKIE_CONSENT_VERSION,
    essential: true,
    analytics,
    preferences,
    media,
    decision,
    updatedAt: now.toISOString(),
  };
}

export function parseStoredConsent(raw: string | null | undefined): StoredCookieConsent | null {
  if (!raw || typeof raw !== 'string') return null;

  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return null;
    if (parsed.version !== COOKIE_CONSENT_VERSION) return null;

    const decision = parsed.decision;
    if (decision !== 'accepted' && decision !== 'rejected' && decision !== 'custom') {
      return null;
    }

    const updatedAt = typeof parsed.updatedAt === 'string' && parsed.updatedAt.length > 0
      ? parsed.updatedAt
      : new Date(0).toISOString();

    return {
      version: COOKIE_CONSENT_VERSION,
      essential: true,
      analytics: decision !== 'rejected' && parsed.analytics === true,
      preferences: Boolean(parsed.preferences),
      media: Boolean(parsed.media),
      decision,
      updatedAt,
    };
  } catch {
    return null;
  }
}

export function serializeConsent(consent: StoredCookieConsent): string {
  return JSON.stringify({
    ...consent,
    version: COOKIE_CONSENT_VERSION,
    essential: true,
  });
}

export function shouldShowConsentBanner(stored: StoredCookieConsent | null): boolean {
  return stored === null;
}
