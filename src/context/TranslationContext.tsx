import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { approvedText } from "@/content/approved-content";
import {
  CONTENT,
  DEFAULT_LOCALE,
  LOCALE_METADATA,
  SUPPORTED_LOCALES,
  getLocaleFromPathname,
  localePath,
  normalizeLocale,
  resolveTranslationKey,
  stripLocale,
  type Locale,
  type LocaleMetadata,
  type TranslationDictionary,
} from "@/content/registry";
import {
  applyTextOverrides,
  fetchCloudEditorState,
  getCachedCloudState,
  isDraftPreviewMode,
  readTextOverrides,
  subscribeOverridesChanged,
} from "@/lib/siteOverrides";

export const LOCALES = SUPPORTED_LOCALES;
export const LANGUAGE_STORAGE_KEY = "ch_preferred_lang";

export interface SwitchLanguageOptions {
  replace?: boolean;
  preserveScroll?: boolean;
}

export interface TranslateOptions {
  fallback?: string;
  params?: Record<string, string | number>;
}

export interface TranslationContextValue {
  /** Active language code ("en" | "th"). */
  lang: Locale;
  /** Alias for `lang` for semantic clarity. */
  locale: Locale;
  /** Convenience booleans for language-specific typography and layout. */
  isThai: boolean;
  isEnglish: boolean;
  /** Metadata for the active locale (labels, BCP-47 hrefLang, dateLocale, dir). */
  meta: LocaleMetadata;
  /** Supported locale list. */
  locales: readonly Locale[];
  /** Full merged translation dictionary for the active locale. */
  t: TranslationDictionary;
  /** Dot-path string lookup with automatic English fallback and interpolation. */
  translate: (key: string, options?: TranslateOptions | Record<string, string | number>) => string;
  /** Inline bilingual value selector. */
  pick: <T>(enValue: T, thValue: T) => T;
  /** Build a localized internal route path (e.g. to("/legacy") -> "/th/legacy" in Thai). */
  to: (path: string) => string;
  /** Path to the same page in the alternate language, preserving query string and hash. */
  alternate: string;
  /** Seamlessly switch to a specific language while preserving route, query, hash, and scroll. */
  setLanguage: (nextLocale: Locale, options?: SwitchLanguageOptions) => void;
  /** Seamlessly toggle between English and Thai. */
  toggleLanguage: (options?: SwitchLanguageOptions) => void;
}

export const TranslationContext = createContext<TranslationContextValue | null>(null);

function readStoredLocale(): Locale | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return raw === "en" || raw === "th" ? raw : null;
  } catch {
    return null;
  }
}

function writeStoredLocale(lang: Locale): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
  } catch {
    // Ignore storage errors in restricted/private contexts.
  }
}

export interface TranslationProviderProps {
  /** Optional explicit locale override (defaults to URL-derived locale when omitted). */
  lang?: Locale;
  children: ReactNode;
}

export function TranslationProvider({ lang: forcedLang, children }: TranslationProviderProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const activeLang: Locale = useMemo(() => {
    if (forcedLang) return normalizeLocale(forcedLang);
    return getLocaleFromPathname(location.pathname);
  }, [forcedLang, location.pathname]);

  const [textOverrides, setTextOverrides] = useState<Record<string, Record<string, string>>>(() =>
    readTextOverrides(),
  );
  const [cloudText, setCloudText] = useState<Record<string, Record<string, string>>>(
    () => getCachedCloudState()?.published?.text || { en: {}, th: {} },
  );

  useEffect(() => {
    let active = true;
    fetchCloudEditorState().then((state: { published?: { text?: Record<string, Record<string, string>> } } | null) => {
      if (active && state?.published?.text) {
        setCloudText(state.published.text);
      }
    });
    return subscribeOverridesChanged((scope: string) => {
      if (scope === "all" || scope === "text") {
        setTextOverrides(readTextOverrides());
      }
      if (scope === "all" || scope === "cloud") {
        const cached = getCachedCloudState();
        if (cached?.published?.text) {
          setCloudText(cached.published.text);
        } else {
          fetchCloudEditorState(true).then(
            (state: { published?: { text?: Record<string, Record<string, string>> } } | null) => {
              if (active && state?.published?.text) {
                setCloudText(state.published.text);
              }
            },
          );
        }
      }
    });
  }, []);

  useEffect(() => {
    const meta = LOCALE_METADATA[activeLang];
    document.documentElement.setAttribute("data-lang", activeLang);
    document.documentElement.setAttribute("lang", meta.hrefLang);
    document.documentElement.setAttribute("dir", meta.dir);
    if (!forcedLang) {
      writeStoredLocale(activeLang);
    }
  }, [activeLang, forcedLang]);

  const to = useCallback((path: string) => localePath(activeLang, path), [activeLang]);

  // The same page in the other language, keeping query and hash intact.
  const alternate = useMemo(() => {
    const other: Locale = activeLang === "th" ? "en" : "th";
    return `${localePath(other, stripLocale(location.pathname))}${location.search}${location.hash}`;
  }, [activeLang, location.pathname, location.search, location.hash]);

  const setLanguage = useCallback(
    (nextLocale: Locale, options?: SwitchLanguageOptions) => {
      const target = normalizeLocale(nextLocale, DEFAULT_LOCALE);
      writeStoredLocale(target);
      if (target === activeLang) return;
      const targetUrl = `${localePath(target, stripLocale(location.pathname))}${location.search}${location.hash}`;
      navigate(targetUrl, {
        replace: options?.replace ?? false,
        preventScrollReset: options?.preserveScroll ?? true,
      });
    },
    [activeLang, location.pathname, location.search, location.hash, navigate],
  );

  const toggleLanguage = useCallback(
    (options?: SwitchLanguageOptions) => {
      setLanguage(activeLang === "th" ? "en" : "th", options);
    },
    [activeLang, setLanguage],
  );

  const mergedCopy = useMemo<TranslationDictionary>(() => {
    const effective = isDraftPreviewMode()
      ? { ...(cloudText?.[activeLang] || {}), ...approvedText[activeLang], ...(textOverrides?.[activeLang] || {}) }
      : { ...(cloudText?.[activeLang] || {}), ...approvedText[activeLang] };
    return applyTextOverrides(CONTENT[activeLang], effective) as TranslationDictionary;
  }, [activeLang, cloudText, textOverrides]);

  const translate = useCallback(
    (key: string, options?: TranslateOptions | Record<string, string | number>): string => {
      const isStructured =
        options &&
        typeof options === "object" &&
        ("fallback" in options || "params" in options);
      const fallbackText = isStructured ? (options as TranslateOptions).fallback : undefined;
      const params = isStructured
        ? (options as TranslateOptions).params
        : (options as Record<string, string | number> | undefined);

      return resolveTranslationKey(mergedCopy, key, {
        fallbackDictionary: CONTENT[DEFAULT_LOCALE],
        fallbackText,
        params,
      });
    },
    [mergedCopy],
  );

  const pick = useCallback(
    <T,>(enValue: T, thValue: T): T => (activeLang === "th" ? thValue : enValue),
    [activeLang],
  );

  const value = useMemo<TranslationContextValue>(
    () => ({
      lang: activeLang,
      locale: activeLang,
      isThai: activeLang === "th",
      isEnglish: activeLang === "en",
      meta: LOCALE_METADATA[activeLang],
      locales: SUPPORTED_LOCALES,
      t: mergedCopy,
      translate,
      pick,
      to,
      alternate,
      setLanguage,
      toggleLanguage,
    }),
    [activeLang, mergedCopy, translate, pick, to, alternate, setLanguage, toggleLanguage],
  );

  return <TranslationContext.Provider value={value}>{children}</TranslationContext.Provider>;
}

/**
 * Safe fallback value used only if a component (like PageLoader) renders outside a provider.
 */
const FALLBACK_CONTEXT: TranslationContextValue = {
  lang: DEFAULT_LOCALE,
  locale: DEFAULT_LOCALE,
  isThai: false,
  isEnglish: true,
  meta: LOCALE_METADATA[DEFAULT_LOCALE],
  locales: SUPPORTED_LOCALES,
  t: CONTENT[DEFAULT_LOCALE],
  translate: (key, options) => {
    const isStructured =
      options && typeof options === "object" && ("fallback" in options || "params" in options);
    return resolveTranslationKey(CONTENT[DEFAULT_LOCALE], key, {
      fallbackText: isStructured ? (options as TranslateOptions).fallback : undefined,
      params: isStructured
        ? (options as TranslateOptions).params
        : (options as Record<string, string | number> | undefined),
    });
  },
  pick: (enValue) => enValue,
  to: (path) => localePath(DEFAULT_LOCALE, path),
  alternate: "/th",
  setLanguage: () => {},
  toggleLanguage: () => {},
};

export function useLanguage(): TranslationContextValue {
  const ctx = useContext(TranslationContext);
  return ctx ?? FALLBACK_CONTEXT;
}

export {
  DEFAULT_LOCALE,
  LOCALE_METADATA,
  SUPPORTED_LOCALES,
  getLocaleFromPathname,
  localePath,
  normalizeLocale,
  readStoredLocale,
  stripLocale,
};
export type { Locale, LocaleMetadata, TranslationDictionary };
export const LanguageProvider = TranslationProvider;
