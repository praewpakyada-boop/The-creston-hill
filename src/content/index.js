import en from "./en";
import th from "./th";

export const CONTENT = { en, th };
export {
  CONTENT_NAMESPACES,
  DEFAULT_LOCALE,
  LOCALE_METADATA,
  SUPPORTED_LOCALES,
  getLocaleFromPathname,
  getNamespaceContent,
  interpolateTranslation,
  isSupportedLocale,
  localePath,
  normalizeLocale,
  resolveTranslationKey,
  stripLocale,
} from "./registry";
