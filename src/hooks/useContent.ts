import { useMemo } from "react";
import { useLanguage } from "@/context/LanguageContext";
import {
  CONTACT,
  IMG,
  RESIDENCES,
  ZONES,
  coverOf,
  getCollectionsContent,
  getHomeContent,
  getLegacyContent,
  getLifestylesContent,
  getLocationContent,
  resolveLocalized,
  resolveResidence,
} from "@/data/contentStore";
import type { LocalizedText } from "@/types/content";

export function useHomeContent() {
  const { lang } = useLanguage();
  return useMemo(() => getHomeContent(lang), [lang]);
}

export function useLegacyContent() {
  const { lang } = useLanguage();
  return useMemo(() => getLegacyContent(lang), [lang]);
}

export function useLifestylesContent() {
  const { lang } = useLanguage();
  return useMemo(() => getLifestylesContent(lang), [lang]);
}

export function useLocationContent() {
  const { lang } = useLanguage();
  return useMemo(() => getLocationContent(lang), [lang]);
}

export function useCollectionsContent() {
  const { lang } = useLanguage();
  return useMemo(() => getCollectionsContent(lang), [lang]);
}

export function useContent() {
  const { lang, isThai } = useLanguage();

  return useMemo(
    () => ({
      lang,
      isThai,
      resolve: (value: LocalizedText) => resolveLocalized(value, lang),
      home: getHomeContent(lang),
      legacy: getLegacyContent(lang),
      lifestyles: getLifestylesContent(lang),
      location: getLocationContent(lang),
      collections: getCollectionsContent(lang),
      estate: {
        contact: CONTACT,
        img: IMG,
        zones: ZONES,
        residences: RESIDENCES,
        resolveResidence,
        coverOf,
      },
    }),
    [lang, isThai],
  );
}
