import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  COOKIE_CONSENT_STORAGE_KEY,
  acceptAllConsent,
  parseStoredConsent,
  rejectNonEssentialConsent,
  saveCustomConsent,
  serializeConsent,
  shouldShowConsentBanner,
} from "@/utils/cookieConsent";

const CookieConsentContext = createContext(null);

function readConsentFromStorage() {
  if (typeof window === "undefined") return null;
  try {
    return parseStoredConsent(window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY));
  } catch {
    return null;
  }
}

function writeConsentToStorage(consent) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, serializeConsent(consent));
  } catch {
    // Ignore restricted storage environments.
  }
}

export function CookieConsentProvider({ children }) {
  const [consent, setConsent] = useState(() => readConsentFromStorage());
  const [preferencesOpen, setPreferencesOpen] = useState(false);

  useEffect(() => {
    if (typeof document === "undefined") return;
    if (!consent) {
      delete document.documentElement.dataset.cookieConsent;
      return;
    }
    document.documentElement.dataset.cookieConsent = consent.decision;
  }, [consent]);

  const persist = useCallback((next) => {
    writeConsentToStorage(next);
    setConsent(next);
    setPreferencesOpen(false);
    return next;
  }, []);

  const acceptAll = useCallback(() => persist(acceptAllConsent()), [persist]);

  const rejectNonEssential = useCallback(() => persist(rejectNonEssentialConsent()), [persist]);

  const savePreferences = useCallback(
    (prefs) => persist(saveCustomConsent(prefs)),
    [persist],
  );

  const openPreferences = useCallback(() => setPreferencesOpen(true), []);
  const closePreferences = useCallback(() => setPreferencesOpen(false), []);

  const value = useMemo(
    () => ({
      consent,
      bannerVisible: shouldShowConsentBanner(consent) && !preferencesOpen,
      preferencesOpen,
      acceptAll,
      rejectNonEssential,
      savePreferences,
      openPreferences,
      closePreferences,
    }),
    [
      consent,
      preferencesOpen,
      acceptAll,
      rejectNonEssential,
      savePreferences,
      openPreferences,
      closePreferences,
    ],
  );

  return (
    <CookieConsentContext.Provider value={value}>
      {children}
    </CookieConsentContext.Provider>
  );
}

export function useCookieConsent() {
  const ctx = useContext(CookieConsentContext);
  if (!ctx) {
    throw new Error("useCookieConsent must be used within CookieConsentProvider");
  }
  return ctx;
}
