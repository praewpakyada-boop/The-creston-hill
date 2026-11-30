import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { CONTENT } from "@/content";
import {
  applyTextOverrides,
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

  useEffect(() => {
    return subscribeOverridesChanged((scope) => {
      if (scope === "all" || scope === "text") {
        setTextOverrides(readTextOverrides());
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

  const mergedCopy = useMemo(
    () => applyTextOverrides(CONTENT[lang], textOverrides?.[lang]),
    [lang, textOverrides],
  );

  const value = useMemo(
    () => ({ lang, t: mergedCopy, to, alternate }),
    [lang, mergedCopy, to, alternate],
  );
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export const useLanguage = () => useContext(LanguageContext);
