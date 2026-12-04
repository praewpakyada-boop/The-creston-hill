export {
  DEFAULT_LOCALE,
  LANGUAGE_STORAGE_KEY,
  LOCALES,
  LOCALE_METADATA,
  LanguageProvider,
  SUPPORTED_LOCALES,
  TranslationContext,
  TranslationProvider,
  getLocaleFromPathname,
  localePath,
  normalizeLocale,
  readStoredLocale,
  stripLocale,
  useLanguage,
} from "./TranslationContext";
export { useLocale, useTranslation } from "@/hooks/useTranslation";
export type {
  Locale,
  LocaleMetadata,
  SwitchLanguageOptions,
  TranslateOptions,
  TranslationContextValue,
  TranslationDictionary,
  TranslationProviderProps,
} from "./TranslationContext";
