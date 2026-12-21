import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { localePath, stripLocale } from "@/context/LanguageContext";
import { PUBLICATION_GATES } from "@/data/publication";

export const SITE_URL = "https://www.crestonhill.com";
const DEFAULT_IMAGE = "/og-image.jpg";

function setMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function setLink(rel, href, hreflang) {
  const selector = hreflang ? `link[rel="${rel}"][hreflang="${hreflang}"]` : `link[rel="${rel}"]:not([hreflang])`;
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    if (hreflang) el.setAttribute("hreflang", hreflang);
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

/**
 * Title, description, canonical, hreflang alternates and Open Graph / Twitter tags
 * for the current route. `options.image` is a site-relative image path.
 */
export default function usePageMeta(title, description, options = {}) {
  const { pathname } = useLocation();
  const { image = DEFAULT_IMAGE, noindex = false, type = "website", jsonLd = null } = options;
  const serializedJsonLd = jsonLd ? JSON.stringify(jsonLd) : "";

  useEffect(() => {
    const base = stripLocale(pathname);
    const lang = pathname === "/th" || pathname.startsWith("/th/") ? "th" : "en";
    const url = `${SITE_URL}${localePath(lang, base)}`;
    const imageUrl = image.startsWith("http") ? image : new URL(image, window.location.origin).href;
    const isPreviewHost = typeof window !== "undefined" && (window.location.hostname.endsWith(".vercel.app") || window.location.hostname === "localhost");

    document.documentElement.lang = lang;
    document.documentElement.setAttribute("data-lang", lang);

    if (title) document.title = title;
    if (description) setMeta("name", "description", description);
    const publicationApproved = PUBLICATION_GATES.canonicalLogoSvgApproved && PUBLICATION_GATES.cadastralGeometryApproved && PUBLICATION_GATES.developerLegalNameApproved && PUBLICATION_GATES.officialContactApproved && PUBLICATION_GATES.enquiryBackendVerified;
    setMeta("name", "robots", noindex || isPreviewHost || PUBLICATION_GATES.productionReleasePending || !publicationApproved ? "noindex, nofollow" : "index, follow");

    setLink("canonical", url);
    setLink("alternate", `${SITE_URL}${localePath("en", base)}`, "en");
    setLink("alternate", `${SITE_URL}${localePath("th", base)}`, "th");
    setLink("alternate", `${SITE_URL}${localePath("en", base)}`, "x-default");

    setMeta("property", "og:type", type);
    setMeta("property", "og:site_name", "The Creston Hill");
    setMeta("property", "og:locale", lang === "th" ? "th_TH" : "en_GB");
    setMeta("property", "og:locale:alternate", lang === "th" ? "en_GB" : "th_TH");
    setMeta("property", "og:url", url);
    setMeta("property", "og:image", imageUrl);
    if (title) setMeta("property", "og:title", title);
    if (description) setMeta("property", "og:description", description);
    setMeta("name", "twitter:card", "summary_large_image");
    if (title) setMeta("name", "twitter:title", title);
    if (description) setMeta("name", "twitter:description", description);
    setMeta("name", "twitter:image", imageUrl);

    const existingScript = document.head.querySelector('script[data-page-jsonld="true"]');
    if (serializedJsonLd) {
      const script = existingScript || document.createElement("script");
      script.setAttribute("type", "application/ld+json");
      script.setAttribute("data-page-jsonld", "true");
      script.textContent = serializedJsonLd;
      if (!existingScript) document.head.appendChild(script);
    } else if (existingScript) {
      existingScript.remove();
    }

    return () => {
      if (serializedJsonLd) {
        document.head.querySelector('script[data-page-jsonld="true"]')?.remove();
      }
    };
  }, [title, description, image, noindex, type, serializedJsonLd, pathname]);
}
