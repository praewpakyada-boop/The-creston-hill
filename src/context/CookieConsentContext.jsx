import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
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
  const latestConsent = useRef(consent);
  const analyticsActive = useRef(false);

  useEffect(() => {
    analyticsActive.current = true;
    return () => { analyticsActive.current = false; };
  }, []);

  // The SDK script survives component unmounts. Its retained callback must read
  // current consent, not the opt-in value captured when the script first loaded.
  const filterAnalyticsEvent = useCallback((event) => (
    analyticsActive.current && latestConsent.current?.analytics === true ? event : null
  ), []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    if (!consent) {
      delete document.documentElement.dataset.cookieConsent;
      return;
    }
    document.documentElement.dataset.cookieConsent = consent.decision;
  }, [consent]);

  const persist = useCallback((next) => {
    // Revoke immediately, even before React commits or if storage is unavailable.
    latestConsent.current = next;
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
      filterAnalyticsEvent,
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
      filterAnalyticsEvent,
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
