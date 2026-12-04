import { useMemo } from "react";
import {
  useLanguage,
  type Locale,
  type LocaleMetadata,
  type SwitchLanguageOptions,
  type TranslateOptions,
  type TranslationContextValue,
  type TranslationDictionary,
} from "@/context/TranslationContext";
import { getNamespaceContent, type TranslationNamespace } from "@/content/registry";

export interface NamespacedTranslationValue<N extends TranslationNamespace>
  extends TranslationContextValue {
  /** Strongly-typed content section for the requested namespace (e.g. `home`, `footer`, `contact`). */
  section: TranslationDictionary[N];
}

/**
 * Custom hook providing access to the active English/Thai translation dictionary,
 * dot-path lookup with English fallback (`translate`), inline bilingual picker (`pick`),
 * localized routing (`to`, `alternate`), and seamless language switching (`setLanguage`, `toggleLanguage`).
 *
 * Pass an optional namespace (e.g. `useTranslation("contact")`) to receive a typed `section`
 * scoped directly to that feature's copy.
 */
export function useTranslation(): TranslationContextValue;
export function useTranslation<N extends TranslationNamespace>(
  namespace: N,
): NamespacedTranslationValue<N>;
export function useTranslation<N extends TranslationNamespace>(namespace?: N) {
  const ctx = useLanguage();

  return useMemo(() => {
    if (!namespace) return ctx;
    return {
      ...ctx,
      section: getNamespaceContent(ctx.t, namespace),
    };
  }, [ctx, namespace]);
}

export function useLocale(): {
  lang: Locale;
  locale: Locale;
  isThai: boolean;
  isEnglish: boolean;
  meta: LocaleMetadata;
  locales: readonly Locale[];
  setLanguage: (nextLocale: Locale, options?: SwitchLanguageOptions) => void;
  toggleLanguage: (options?: SwitchLanguageOptions) => void;
} {
  const { lang, locale, isThai, isEnglish, meta, locales, setLanguage, toggleLanguage } =
    useLanguage();
  return useMemo(
    () => ({ lang, locale, isThai, isEnglish, meta, locales, setLanguage, toggleLanguage }),
    [lang, locale, isThai, isEnglish, meta, locales, setLanguage, toggleLanguage],
  );
}

export type {
  Locale,
  LocaleMetadata,
  SwitchLanguageOptions,
  TranslateOptions,
  TranslationContextValue,
  TranslationDictionary,
  TranslationNamespace,
};
