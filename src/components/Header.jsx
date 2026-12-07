import { useCallback, useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { useHeaderTone } from "@/components/HeaderTone";
import { PrimaryLogo } from "@/components/Logo";
import { RollingText } from "@/components/motion";
import { KINETIC_SPRING } from "@/lib/editorialMotion";
import MenuOverlay from "@/components/MenuOverlay";
import { PRIMARY_NAV } from "@/data/nav";

const LEFT_NAV = ["home", "legacy", "masterplan"].map(key => PRIMARY_NAV.find(item => item.key === key)).filter(Boolean);
const RIGHT_NAV = ["collections", "lifestyles", "location"].map(key => PRIMARY_NAV.find(item => item.key === key)).filter(Boolean);

// Canonical warm ivory & dark walnut foreground tokens
const INK_LIGHT_HEX = "#F5F1E9"; // Warm Ivory
const INK_DARK_HEX = "#4A3B34"; // Dark Walnut

function channelToLinear(c) {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

function relativeLuminance(r, g, b) {
  return 0.2126 * channelToLinear(r) + 0.7152 * channelToLinear(g) + 0.0722 * channelToLinear(b);
}

function contrastRatio(l1, l2) {
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

const L_LIGHT = relativeLuminance(247, 242, 234); // 0.8927
const L_DARK = relativeLuminance(74, 59, 52); // 0.0480
const L_PEARL_BG = L_LIGHT;

// Hysteresis margin (in WCAG contrast ratio units) prevents flickering over subtle video movement
const HYSTERESIS_MARGIN = 0.55;
const WCAG_AA_TARGET = 4.5;

function parseObjectPosition(mediaEl) {
  const raw = window.getComputedStyle(mediaEl).objectPosition || "50% 50%";
  const parts = raw.trim().split(/\s+/);
  const toFrac = (tok, fallback) => {
    if (!tok) return fallback;
    if (tok === "left" || tok === "top") return 0;
    if (tok === "center") return 0.5;
    if (tok === "right" || tok === "bottom") return 1;
    if (tok.endsWith("%")) {
      const v = parseFloat(tok);
      return Number.isFinite(v) ? Math.max(0, Math.min(1, v / 100)) : fallback;
    }
    return fallback;
  };
  return {
    ox: toFrac(parts[0], 0.5),
    oy: toFrac(parts[1], 0.5),
  };
}

function parseOpaqueBgLuminance(el) {
  let node = el;
  while (node && node !== document.documentElement) {
    const bg = window.getComputedStyle(node).backgroundColor;
    const m = bg && bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/i);
    if (m) {
      const a = m[4] !== undefined ? parseFloat(m[4]) : 1;
      if (a >= 0.85) {
        const l = relativeLuminance(+m[1], +m[2], +m[3]);
        return { mean: l, p10: l, p90: l };
      }
    }
    node = node.parentElement;
  }
  return { mean: L_PEARL_BG, p10: L_PEARL_BG, p90: L_PEARL_BG };
}

// Sample the exact viewport bounding box (box) against an underlying <img> or <video>,
// incorporating any uncovered canvas area (fallbackBgL) so partial photo overlaps never mis-flip tone.
function sampleMediaRectLuminance(mediaEl, box, canvasRef, fallbackBgL = L_PEARL_BG) {
  if (!mediaEl) return null;
  const style = window.getComputedStyle(mediaEl);
  if (style.visibility === "hidden" || parseFloat(style.opacity || "1") < 0.15) return null;

  const isVideo = mediaEl.tagName === "VIDEO";
  const natW = isVideo ? mediaEl.videoWidth : mediaEl.naturalWidth;
  const natH = isVideo ? mediaEl.videoHeight : mediaEl.naturalHeight;
  if (!natW || !natH) return null;
  if (isVideo && mediaEl.readyState < 2) return null;
  if (!isVideo && !mediaEl.complete) return null;

  const mRect = mediaEl.getBoundingClientRect();
  if (mRect.width <= 0 || mRect.height <= 0) return null;

  const ix0 = Math.max(box.left, mRect.left);
  const iy0 = Math.max(box.top, mRect.top);
  const ix1 = Math.min(box.right, mRect.right);
  const iy1 = Math.min(box.bottom, mRect.bottom);
  const boxW = Math.max(1, box.right - box.left);
  const boxH = Math.max(1, box.bottom - box.top);
  const interW = Math.max(0, ix1 - ix0);
  const interH = Math.max(0, iy1 - iy0);
  const areaCoverage = (interW * interH) / (boxW * boxH);
  if (interW < 4 || interH < 4 || areaCoverage < 0.35) return null;

  try {
    if (!canvasRef.current) {
      const c = document.createElement("canvas");
      c.width = 16;
      c.height = 8;
      canvasRef.current = c;
    }
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return null;

    const { ox, oy } = parseObjectPosition(mediaEl);
    const elemAspect = mRect.width / mRect.height;
    const mediaAspect = natW / natH;
    let sx = 0;
    let sy = 0;
    let sw = natW;
    let sh = natH;

    if (mediaAspect > elemAspect) {
      sw = natH * elemAspect;
      sx = (natW - sw) * ox;
    } else {
      sh = natW / elemAspect;
      sy = (natH - sh) * oy;
    }

    const u0 = (ix0 - mRect.left) / mRect.width;
    const u1 = (ix1 - mRect.left) / mRect.width;
    const v0 = (iy0 - mRect.top) / mRect.height;
    const v1 = (iy1 - mRect.top) / mRect.height;

    const cropX = sx + sw * u0;
    const cropY = sy + sh * v0;
    const cropW = Math.max(2, sw * (u1 - u0));
    const cropH = Math.max(2, sh * (v1 - v0));

    ctx.clearRect(0, 0, 16, 8);
    ctx.drawImage(mediaEl, cropX, cropY, cropW, cropH, 0, 0, 16, 8);
    const data = ctx.getImageData(0, 0, 16, 8).data;

    const lums = [];
    for (let i = 0; i < data.length; i += 4) {
      lums.push(relativeLuminance(data[i], data[i + 1], data[i + 2]));
    }
    if (!lums.length) return null;
    // Append proportional samples of the uncovered surface so partial overlaps reflect true full-glyph luminance
    if (areaCoverage < 0.96) {
      const extraCount = Math.round(lums.length * ((1 - areaCoverage) / areaCoverage));
      for (let k = 0; k < extraCount; k += 1) lums.push(fallbackBgL);
    }
    lums.sort((a, b) => a - b);
    const mean = lums.reduce((acc, v) => acc + v, 0) / lums.length;
    const p10 = lums[Math.floor(lums.length * 0.1)];
    const p90 = lums[Math.min(lums.length - 1, Math.floor(lums.length * 0.9))];
    return { mean, p10, p90 };
  } catch {
    return null;
  }
}

// Contrast-aware selection evaluating BOTH Pearl Ivory (#F7F2EA) and Dark Walnut (#4A3B34) independently
function selectContrastTone(stats, prevTone, prevContrast = 0) {
  const meanLight = contrastRatio(L_LIGHT, stats.mean);
  const meanDark = contrastRatio(L_DARK, stats.mean);
  const worstLight = contrastRatio(L_LIGHT, stats.p90);
  const worstDark = contrastRatio(L_DARK, stats.p10);

  // Prefer the tone with reliable worst-decile contrast; sampling is not a WCAG guarantee.
  const scoreLight = worstLight >= WCAG_AA_TARGET ? 100 + worstLight : worstLight;
  const scoreDark = worstDark >= WCAG_AA_TARGET ? 100 + worstDark : worstDark;

  const bestTone = scoreLight >= scoreDark ? "light" : "dark";
  const bestScore = bestTone === "light" ? scoreLight : scoreDark;
  const prevScore = prevTone === "light" ? scoreLight : scoreDark;
  const prevMean = prevTone === "light" ? meanLight : meanDark;
  const bestMean = bestTone === "light" ? meanLight : meanDark;

  let chosenTone = prevTone;
  if (bestTone !== prevTone) {
    // On initial settle (prevContrast === 0), choose the strictly higher-contrast tone immediately.
    // Afterwards, switch if previous tone falls below AA or candidate exceeds hysteresis margin.
    if (
      prevContrast === 0 ||
      (prevMean < WCAG_AA_TARGET && bestMean > prevMean + 0.2) ||
      bestScore - prevScore >= HYSTERESIS_MARGIN
    ) {
      chosenTone = bestTone;
    }
  }

  const chosenContrast = chosenTone === "light" ? worstLight : worstDark;
  return {
    tone: chosenTone,
    contrast: Number(chosenContrast.toFixed(2)),
    lightContrast: Number(meanLight.toFixed(2)),
    darkContrast: Number(meanDark.toFixed(2)),
  };
}

const ALL_KEYS = [
  ...LEFT_NAV.map((i) => i.key),
  "brand",
  ...RIGHT_NAV.map((i) => i.key),
  "lang",
  "menu",
];

function makeInitialMap(baseTone) {
  const out = {};
  for (const k of ALL_KEYS) {
    out[k] = { tone: baseTone, contrast: 0, lightContrast: 0, darkContrast: 0 };
  }
  return out;
}

export default function Header() {
  const { lang, t, to, alternate } = useLanguage();
  const { overlay } = useHeaderTone();
  const { pathname } = useLocation();
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);

  const initialTone = overlay === "light" ? "light" : "dark";
  const [decisions, setDecisions] = useState(() => makeInitialMap(initialTone));
  const decisionsRef = useRef(decisions);
  decisionsRef.current = decisions;

  const headerRef = useRef(null);
  const menuButton = useRef(null);
  const canvasRef = useRef(null);
  const itemRefs = useRef({});

  const registerItem = useCallback((key) => (node) => {
    if (node) itemRefs.current[key] = node;
    else delete itemRefs.current[key];
  }, []);

  const probeElementLuminance = useCallback(
    (el) => {
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;

      const headerEl = headerRef.current;
      const cx = Math.max(1, Math.min(window.innerWidth - 1, rect.left + rect.width * 0.5));
      const cy = Math.max(1, Math.min(window.innerHeight - 1, rect.top + rect.height * 0.5));
      const stack = document.elementsFromPoint(cx, cy);

      // Sample the exact rendered glyph bounding box (no outward bleed onto adjacent photo seams)
      const sampleBox = {
        left: Math.max(0, rect.left),
        top: Math.max(0, rect.top),
        right: Math.min(window.innerWidth, rect.right),
        bottom: Math.min(window.innerHeight, rect.bottom),
      };

      let foundSection = null;
      for (const node of stack) {
        if (!node || node === document.documentElement || node === document.body) continue;
        if (headerEl && (node === headerEl || headerEl.contains(node))) continue;

        // If an opaque solid background element sits directly behind this element without
        // containing intersecting media (e.g. left 40% editorial split column on V4 Home or Enquiry),
        // respect its exact surface luminance immediately.
        const st = window.getComputedStyle(node);
        const bgMatch = st.backgroundColor && st.backgroundColor.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/i);
        if (bgMatch) {
          const alpha = bgMatch[4] !== undefined ? parseFloat(bgMatch[4]) : 1;
          if (alpha >= 0.9 && node.tagName !== "SECTION" && node.tagName !== "MAIN") {
            const hasDirectMedia = node.tagName === "DIV" && node.querySelector("video, img");
            if (!hasDirectMedia) {
              const l = relativeLuminance(+bgMatch[1], +bgMatch[2], +bgMatch[3]);
              return { mean: l, p10: l, p90: l };
            }
          }
        }

        if (node.tagName === "VIDEO" || node.tagName === "IMG") {
          const fallbackBg = parseOpaqueBgLuminance(node.parentElement).mean;
          const stats = sampleMediaRectLuminance(node, sampleBox, canvasRef, fallbackBg);
          if (stats) return stats;
        }
        if (!foundSection) {
          foundSection = node.closest("section, footer, main") || node;
        }
      }

      if (foundSection) {
        const secBg = parseOpaqueBgLuminance(foundSection);
        // Check visible media children intersecting this element's exact box
        const medias = foundSection.querySelectorAll("video, img");
        // Prefer visible playing video, then visible covering image (topmost in DOM order last)
        for (let i = medias.length - 1; i >= 0; i -= 1) {
          const m = medias[i];
          const stats = sampleMediaRectLuminance(m, sampleBox, canvasRef, secBg.mean);
          if (stats) return stats;
        }
        if (medias.length && overlay) {
          const l = overlay === "light" ? 0.12 : L_PEARL_BG;
          return { mean: l, p10: l, p90: l };
        }
        return secBg;
      }

      const fallbackL = overlay === "light" ? 0.12 : L_PEARL_BG;
      return { mean: fallbackL, p10: fallbackL, p90: fallbackL };
    },
    [overlay],
  );

  // Enforce canonical Dark Walnut top scrim & crisp Pearl Ivory ink across all light-overlay full-bleed heroes
  const isStableLightHero = overlay === "light";

  const evaluateAdaptiveTones = useCallback(() => {
    if (typeof window === "undefined" || typeof document === "undefined") return;
    // Keep navigation completely stable in warm ivory over video heroes with dedicated legibility scrims
    if (isStableLightHero) return;
    // Scroll-away header sits at y = 0..85px; skip re-probing when scrolled out of view or tab is hidden.
    if (document.hidden || window.scrollY > 120) return;
    const cur = decisionsRef.current;
    let changed = false;
    const next = { ...cur };

    for (const key of ALL_KEYS) {
      const el = key === "menu" ? menuButton.current : itemRefs.current[key];
      if (!el) continue;
      const stats = probeElementLuminance(el);
      if (!stats) continue;
      const prev = cur[key] || { tone: initialTone, contrast: 0, lightContrast: 0, darkContrast: 0 };
      const evaluated = selectContrastTone(stats, prev.tone, prev.contrast);
      if (
        evaluated.tone !== prev.tone ||
        Math.abs(evaluated.contrast - prev.contrast) >= 0.05
      ) {
        next[key] = evaluated;
        changed = true;
      }
    }

    // Keep the centered brand emblem unified with the surrounding navigation tone
    // on transparent hero overlays so it never flips into an isolated dark island
    // over sunlit stone/sky highlights while adjacent nav items stay light.
    if (next.brand && overlay) {
      const navKeys = [...LEFT_NAV.map((i) => i.key), ...RIGHT_NAV.map((i) => i.key)];
      const lightNavCount = navKeys.filter((k) => next[k]?.tone === "light").length;
      if (lightNavCount >= Math.ceil(navKeys.length * 0.6) && next.brand.tone !== "light") {
        next.brand = { ...next.brand, tone: "light" };
        changed = true;
      }
    }

    if (changed) {
      setDecisions(next);
    }
  }, [probeElementLuminance, initialTone, isStableLightHero]);

  useEffect(() => {
    setOpen(false);
    const base = overlay === "light" ? "light" : "dark";
    const fresh = makeInitialMap(base);
    decisionsRef.current = fresh;
    setDecisions(fresh);
    const raf = window.requestAnimationFrame(evaluateAdaptiveTones);
    const t1 = window.setTimeout(evaluateAdaptiveTones, 60);
    const t2 = window.setTimeout(evaluateAdaptiveTones, 280);
    const t3 = window.setTimeout(evaluateAdaptiveTones, 750);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [pathname, overlay, evaluateAdaptiveTones]);

  useEffect(() => {
    let rafId = null;
    const scheduleEval = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        evaluateAdaptiveTones();
      });
    };

    window.addEventListener("scroll", scheduleEval, { passive: true });
    window.addEventListener("resize", scheduleEval, { passive: true });
    window.addEventListener("load", scheduleEval, { passive: true });
    const videoInterval = window.setInterval(evaluateAdaptiveTones, 550);

    return () => {
      window.removeEventListener("scroll", scheduleEval);
      window.removeEventListener("resize", scheduleEval);
      window.removeEventListener("load", scheduleEval);
      window.clearInterval(videoInterval);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [evaluateAdaptiveTones]);

  const isThai = lang === "th";
  const toneOf = (key) => (isStableLightHero ? "light" : decisions[key]?.tone || initialTone);
  const contrastOf = (key) => decisions[key]?.contrast ?? 0;
  const inkFor = (key) => (toneOf(key) === "light" ? INK_LIGHT_HEX : INK_DARK_HEX);

  const isLightHeader = toneOf("brand") === "light";

  // Canonical CI v0.96 hero top scrim over full-bleed heroes; clean Pearl Ivory over light content routes
  const headerStyle = {
    backgroundColor: isStableLightHero ? "transparent" : "transparent",
    backgroundImage: isStableLightHero
      ? "linear-gradient(180deg, rgba(74, 59, 52, 0.86) 0%, rgba(74, 59, 52, 0.80) 78%, rgba(74, 59, 52, 0) 100%)"
      : "none",
    backdropFilter: "none",
    WebkitBackdropFilter: "none",
    boxShadow: "none",
    borderBottom: isLightHeader
      ? "1px solid rgba(247, 242, 234, 0.22)"
      : "1px solid rgba(74, 59, 52, 0.14)",
    color: inkFor("brand"),
  };

  const navLangClass = isThai ? "creston-header-nav--th" : "creston-header-nav--en";
  const linkLangClass = isThai ? "creston-header-link--th" : "creston-header-link--en";
  const menuLabel = isThai ? "เมนู" : "MENU";

  const activeUnderline = reduce ? (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 -bottom-[4px] h-px bg-current"
    />
  ) : (
    <motion.span
      layoutId="creston-nav-active-bar"
      transition={KINETIC_SPRING}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 -bottom-[4px] h-px bg-current"
    />
  );

  const renderDesktopNavItem = (item) =>
    item.key === "collections" ? (
      <div key={item.key} className="group/collections relative flex items-end">
        <NavLink
          ref={registerItem(item.key)}
          to={to(item.path)}
          style={{ color: inkFor(item.key) }}
          className={`group creston-header-link creston-header-focus inline-flex flex-row items-center gap-1 whitespace-nowrap transition-colors duration-200 ${linkLangClass}`}
          data-testid={`header-${item.key}-link`}
          data-fg-tone={toneOf(item.key)}
          data-fg-contrast={contrastOf(item.key)}
        >
          {({ isActive }) => (
            <>
              <span className="inline-flex items-center gap-1 whitespace-nowrap">
                <RollingText>{t.nav[item.key]}</RollingText>
                <svg
                  width="8"
                  height="5"
                  viewBox="0 0 9 6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  aria-hidden="true"
                  className="shrink-0 opacity-75 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/collections:rotate-180"
                >
                  <path d="M1 1.25L4.5 4.75L8 1.25" />
                </svg>
              </span>
              {isActive && activeUnderline}
            </>
          )}
        </NavLink>
        <div className="pointer-events-none invisible absolute left-0 top-full z-40 translate-y-2 pt-3 opacity-0 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-focus-within/collections:pointer-events-auto group-focus-within/collections:visible group-focus-within/collections:translate-y-0 group-focus-within/collections:opacity-100 group-hover/collections:pointer-events-auto group-hover/collections:visible group-hover/collections:translate-y-0 group-hover/collections:opacity-100">
          <ul className="min-w-[196px] border border-[#D8D0C5] bg-[#F7F2EA]/95 py-2 text-left text-[#4A3B34] backdrop-blur-md">
            {[
              { path: "/collections/creston-i", label: "Creston I" },
              { path: "/collections/creston-ii", label: "Creston II" },
              { path: "/collections/creston-iii", label: "Creston III" },
              { path: "/collections/creston-iv", label: "Creston IV" },
            ].map((sub, idx) => (
              <li key={sub.path}>
                <Link
                  to={to(sub.path)}
                  className={`group/sub flex items-center justify-between px-5 py-2.5 font-editorial-sans text-[#4A3B34] transition-colors duration-200 hover:bg-[#EFE7DC] ${
                    isThai ? "text-[14px] tracking-normal" : "text-[11px] uppercase tracking-[0.16em]"
                  }`}
                >
                  <span className="transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/sub:translate-x-1">
                    {sub.label}
                  </span>
                  <span aria-hidden="true" className="font-display text-[11px] tracking-[0.14em] text-[#A49386] transition-colors group-hover/sub:text-[#4A3B34]">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    ) : (
      <NavLink
        key={item.key}
        ref={registerItem(item.key)}
        to={to(item.path)}
        end={item.path === "/"}
        style={{ color: inkFor(item.key) }}
        className={`group creston-header-link creston-header-focus transition-colors duration-200 ${linkLangClass}`}
        data-testid={`header-${item.key}-link`}
        data-fg-tone={toneOf(item.key)}
        data-fg-contrast={contrastOf(item.key)}
      >
        {({ isActive }) => (
          <>
            <RollingText>
              {item.key === "legacy" && !isThai
                ? t.nav.legacy || "PHILOSOPHY"
                : item.key === "lifestyles" && !isThai
                  ? "LIFESTYLE & GALLERY"
                  : item.key === "enquiry"
                    ? isThai
                      ? "สอบถามข้อมูล"
                      : "ENQUIRY"
                    : t.nav[item.key]}
            </RollingText>
            {item.key === "enquiry" && !isActive && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 -bottom-[4px] h-px bg-current opacity-45"
              />
            )}
            {isActive && activeUnderline}
          </>
        )}
      </NavLink>
    );

  return (
    <>
      <header
        ref={headerRef}
        className="creston-header"
        style={headerStyle}
        data-testid="site-header"
        data-header-mode={isStableLightHero ? "transparent-stable-ivory" : "transparent-per-element"}
        data-header-behavior="transparent-scroll-away"
        data-header-fg={toneOf("brand")}
      >
        <div className="creston-header-inner">
          {/* Column 1: Left Primary Nav (3 items) | Mobile Menu Button (Left) */}
          <div className="flex w-full min-w-0 items-end justify-end max-[1099px]:w-auto max-[1099px]:items-center max-[1099px]:justify-start">
            <nav
              aria-label="Primary"
              className={`creston-header-nav creston-header-nav--left ${navLangClass}`}
            >
              {LEFT_NAV.map(renderDesktopNavItem)}
            </nav>

            <button
              ref={menuButton}
              type="button"
              onClick={() => setOpen(true)}
              aria-label={menuLabel}
              aria-expanded={open}
              aria-controls="site-menu"
              style={{ color: inkFor("menu") }}
              className="creston-header-mobile-only creston-header-focus h-[44px] w-[44px] items-center justify-start transition-colors duration-300 hover:opacity-80"
              data-testid="header-menu-button"
              data-fg-tone={toneOf("menu")}
              data-fg-contrast={contrastOf("menu")}
            >
              <svg width="22" height="16" viewBox="0 0 22 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                <line x1="1" y1="2" x2="21" y2="2" />
                <line x1="1" y1="8" x2="21" y2="8" />
                <line x1="1" y1="14" x2="21" y2="14" />
              </svg>
            </button>
          </div>

          {/* Column 2: Centered Primary Stacked Logo */}
          <Link
            ref={registerItem("brand")}
            to={to("/")}
            aria-label={isThai ? "เดอะ เครสตัน ฮิลล์ — หน้าแรก" : "The Creston Hill — home"}
            className="creston-header-focus flex shrink-0 items-center justify-center transition-opacity duration-200 hover:opacity-85"
            style={{ color: inkFor("brand") }}
            data-testid="header-brand-link"
            data-fg-tone={toneOf("brand")}
            data-fg-contrast={contrastOf("brand")}
          >
            <PrimaryLogo
              dark={toneOf("brand") === "light"}
              className="h-[44px] w-auto object-contain"
            />
          </Link>

          {/* Column 3: Right Secondary Nav (3 items) + Desktop/Mobile EN / TH */}
          <div className="flex w-full min-w-0 items-end justify-start max-[1099px]:w-auto max-[1099px]:items-center max-[1099px]:justify-end">
            <nav
              aria-label="Secondary"
              className={`creston-header-nav creston-header-nav--right ${navLangClass}`}
            >
              {RIGHT_NAV.map(renderDesktopNavItem)}
            </nav>

            <Link
              ref={registerItem("lang")}
              to={alternate}
              preventScrollReset
              hrefLang={lang === "th" ? "en" : "th"}
              style={{ color: inkFor("lang") }}
              className="creston-header-lang creston-header-focus transition-colors duration-150 hover:opacity-85"
              data-testid="header-language-link"
              data-fg-tone={toneOf("lang")}
              data-fg-contrast={contrastOf("lang")}
            >
              <span className={lang === "en" ? "font-medium opacity-100" : "font-normal opacity-75"}>EN</span>
              <span aria-hidden="true" className="font-normal opacity-60">/</span>
              <span className={lang === "th" ? "font-medium opacity-100" : "font-normal opacity-75"}>TH</span>
              <span className="sr-only">
                {lang === "th" ? " — Switch to English" : " — เปลี่ยนเป็นภาษาไทย"}
              </span>
            </Link>
          </div>
        </div>
      </header>

      <MenuOverlay
        open={open}
        onClose={() => {
          setOpen(false);
          menuButton.current?.focus();
        }}
      />
    </>
  );
}
