import en from "./en";
import th from "./th";

export const SUPPORTED_LOCALES = ["en", "th"] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

export interface LocaleMetadata {
  code: Locale;
  label: string;
  nativeLabel: string;
  shortLabel: string;
  hrefLang: string;
  ogLocale: string;
  dateLocale: string;
  dir: "ltr";
}

export const LOCALE_METADATA: Record<Locale, LocaleMetadata> = {
  en: {
    code: "en",
    label: "English",
    nativeLabel: "English",
    shortLabel: "EN",
    hrefLang: "en",
    ogLocale: "en_GB",
    dateLocale: "en-GB",
    dir: "ltr",
  },
  th: {
    code: "th",
    label: "Thai",
    nativeLabel: "ภาษาไทย",
    shortLabel: "TH",
    hrefLang: "th",
    ogLocale: "th_TH",
    dateLocale: "th-TH",
    dir: "ltr",
  },
};

export type TranslationDictionary = typeof en;
export type TranslationNamespace = keyof TranslationDictionary;

export const CONTENT: Record<Locale, TranslationDictionary> = {
  en,
  th: th as unknown as TranslationDictionary,
};

export const CONTENT_NAMESPACES = Object.keys(en) as TranslationNamespace[];

export function isSupportedLocale(value: unknown): value is Locale {
  return value === "en" || value === "th";
}

export function normalizeLocale(input: unknown, fallback: Locale = DEFAULT_LOCALE): Locale {
  if (typeof input !== "string") return fallback;
  const cleaned = input.trim().toLowerCase();
  if (cleaned === "th" || cleaned.startsWith("th-") || cleaned.startsWith("th_") || cleaned === "/th" || cleaned.startsWith("/th/")) {
    return "th";
  }
  if (cleaned === "en" || cleaned.startsWith("en-") || cleaned.startsWith("en_")) {
    return "en";
  }
  return fallback;
}

export function getLocaleFromPathname(pathname: string): Locale {
  return pathname === "/th" || pathname.startsWith("/th/") ? "th" : "en";
}

export function stripLocale(pathname: string): string {
  if (!pathname) return "/";
  return pathname === "/th" ? "/" : pathname.startsWith("/th/") ? pathname.slice(3) : pathname;
}

export function localePath(lang: Locale | string, path: string): string {
  const normalized = normalizeLocale(lang);
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (normalized !== "th") return clean;
  return clean === "/" ? "/th" : `/th${clean}`;
}

function getNestedValue(source: unknown, keyPath: string): unknown {
  if (!source || typeof source !== "object" || !keyPath) return undefined;
  const segments = keyPath.split(".");
  let current: unknown = source;
  for (const segment of segments) {
    if (current == null || typeof current !== "object" || !(segment in current)) {
      return undefined;
    }
    current = (current as Record<string, unknown>)[segment];
  }
  return current;
}

export function interpolateTranslation(
  template: string,
  params?: Record<string, string | number>,
): string {
  if (!params) return template;
  return template.replace(/\{\{\s*(\w+)\s*\}\}|\{(\w+)\}/g, (match, doubleKey, singleKey) => {
    const token = doubleKey ?? singleKey;
    return token in params ? String(params[token]) : match;
  });
}

export function resolveTranslationKey(
  dictionary: TranslationDictionary,
  key: string,
  options?: {
    fallbackDictionary?: TranslationDictionary;
    fallbackText?: string;
    params?: Record<string, string | number>;
  },
): string {
  const primary = getNestedValue(dictionary, key);
  if (typeof primary === "string") {
    return interpolateTranslation(primary, options?.params);
  }
  if (options?.fallbackDictionary) {
    const fallbackVal = getNestedValue(options.fallbackDictionary, key);
    if (typeof fallbackVal === "string") {
      return interpolateTranslation(fallbackVal, options?.params);
    }
  }
  if (typeof options?.fallbackText === "string") {
    return interpolateTranslation(options.fallbackText, options?.params);
  }
  return key;
}

export function getNamespaceContent<N extends TranslationNamespace>(
  dictionary: TranslationDictionary,
  namespace: N,
): TranslationDictionary[N] {
  return dictionary[namespace];
}
