import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { CONTENT } from "@/content";
import {
  applyTextOverrides,
  fetchCloudEditorState,
  getCachedCloudState,
  isDraftPreviewMode,
  readTextOverrides,
  subscribeOverridesChanged,
} from "@/lib/siteOverrides";

// English lives at the root ("/legacy"), Thai under a "/th" prefix ("/th/legacy").
export const LOCALES = ["en", "th"];

const LanguageContext = createContext(null);

export function stripLocale(pathname) {
  return pathname === "/th" ? "/" : pathname.startsWith("/th/") ? pathname.slice(3) : pathname;
}

export function localePath(lang, path) {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (lang !== "th") return clean;
  return clean === "/" ? "/th" : `/th${clean}`;
}

export function LanguageProvider({ lang, children }) {
  const location = useLocation();
  const [textOverrides, setTextOverrides] = useState(() => readTextOverrides());
  const [cloudText, setCloudText] = useState(() => getCachedCloudState()?.published?.text || { en: {}, th: {} });

  useEffect(() => {
    let active = true;
    fetchCloudEditorState().then((state) => {
      if (active && state?.published?.text) {
        setCloudText(state.published.text);
      }
    });
    return subscribeOverridesChanged((scope) => {
      if (scope === "all" || scope === "text") {
        setTextOverrides(readTextOverrides());
      }
      if (scope === "all" || scope === "cloud") {
        const cached = getCachedCloudState();
        if (cached?.published?.text) {
          setCloudText(cached.published.text);
        } else {
          fetchCloudEditorState(true).then((state) => {
            if (active && state?.published?.text) {
              setCloudText(state.published.text);
            }
          });
        }
      }
    });
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-lang", lang);
    document.documentElement.setAttribute("lang", lang);
  }, [lang]);

  const to = useCallback((path) => localePath(lang, path), [lang]);

  // The same page in the other language, keeping query and hash.
  const alternate = useMemo(() => {
    const other = lang === "th" ? "en" : "th";
    return `${localePath(other, stripLocale(location.pathname))}${location.search}${location.hash}`;
  }, [lang, location.pathname, location.search, location.hash]);

  const mergedCopy = useMemo(() => {
    const effective = isDraftPreviewMode()
      ? { ...(cloudText?.[lang] || {}), ...(textOverrides?.[lang] || {}) }
      : cloudText?.[lang] || {};
    return applyTextOverrides(CONTENT[lang], effective);
  }, [lang, cloudText, textOverrides]);

  const value = useMemo(
    () => ({ lang, t: mergedCopy, to, alternate }),
    [lang, mergedCopy, to, alternate],
  );
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export const useLanguage = () => useContext(LanguageContext);
