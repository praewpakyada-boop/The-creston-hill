import { useCallback, useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import { useHeaderTone } from "@/components/HeaderTone";
import { PrimaryLogo } from "@/components/Logo";
import MenuOverlay from "@/components/MenuOverlay";
import { PRIMARY_NAV } from "@/data/nav";

const LEFT_NAV = PRIMARY_NAV.slice(0, 4);
const RIGHT_NAV = PRIMARY_NAV.slice(4, 7);

function channelToLinear(c) {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}
function relativeLuminance(r, g, b) {
  return 0.2126 * channelToLinear(r) + 0.7152 * channelToLinear(g) + 0.0722 * channelToLinear(b);
}
function parseOpaqueBgLuminance(el) {
  let node = el;
  while (node && node !== document.documentElement) {
    const bg = window.getComputedStyle(node).backgroundColor;
    const m = bg && bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/i);
    if (m) {
      const a = m[4] !== undefined ? parseFloat(m[4]) : 1;
      if (a >= 0.85) return relativeLuminance(+m[1], +m[2], +m[3]);
    }
    node = node.parentElement;
  }
  return relativeLuminance(247, 242, 234);
}

// Sample a horizontal slice [xStartFrac..xEndFrac] of the top 76px band of a rendered <img> or <video>
function sampleMediaSliceLuminance(mediaEl, xStartFrac, xEndFrac, canvasRef) {
  if (!mediaEl) return null;
  const isVideo = mediaEl.tagName === "VIDEO";
  const natW = isVideo ? mediaEl.videoWidth : mediaEl.naturalWidth;
  const natH = isVideo ? mediaEl.videoHeight : mediaEl.naturalHeight;
  if (!natW || !natH) return null;
  if (isVideo && mediaEl.readyState < 2) return null;
  if (!isVideo && !mediaEl.complete) return null;

  const rect = mediaEl.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return null;

  try {
    if (!canvasRef.current) {
      const c = document.createElement("canvas");
      c.width = 16;
      c.height = 4;
      canvasRef.current = c;
    }
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return null;

    const elemAspect = rect.width / rect.height;
    const mediaAspect = natW / natH;
    let sx = 0,
      sy = 0,
      sw = natW,
      sh = natH;
    if (mediaAspect > elemAspect) {
      sw = natH * elemAspect;
      sx = (natW - sw) * 0.5;
    } else {
      sh = natW / elemAspect;
      sy = (natH - sh) * 0.4;
    }

    const topOffsetRatio = Math.max(0, -rect.top) / rect.height;
    const bandHeightRatio = Math.min(1 - topOffsetRatio, 76 / rect.height);
    if (bandHeightRatio <= 0.01) return null;

    const sliceX = sx + sw * xStartFrac;
    const sliceW = Math.max(2, sw * (xEndFrac - xStartFrac));
    const sampleY = sy + sh * topOffsetRatio;
    const sampleH = Math.max(2, sh * bandHeightRatio);

    ctx.clearRect(0, 0, 16, 4);
    ctx.drawImage(mediaEl, sliceX, sampleY, sliceW, sampleH, 0, 0, 16, 4);
    const data = ctx.getImageData(0, 0, 16, 4).data;
    let sum = 0,
      count = 0;
    for (let i = 0; i < data.length; i += 4) {
      sum += relativeLuminance(data[i], data[i + 1], data[i + 2]);
      count += 1;
    }
    return count > 0 ? sum / count : null;
  } catch {
    return null;
  }
}

// Compute best canonical foreground ("light" = #F7F2EA, "dark" = #4A3B34) with hysteresis
function chooseTone(lum, prevTone) {
  // Crossover luminance where #F7F2EA (L=0.893) and #4A3B34 (L=0.048) achieve equal WCAG contrast is L ≈ 0.254
  if (lum > 0.30) return "dark";
  if (lum < 0.21) return "light";
  return prevTone;
}

export default function Header() {
  const { lang, t, to, alternate } = useLanguage();
  const { overlay } = useHeaderTone();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  const initialTone = overlay === "light" ? "light" : "dark";
  const [tones, setTones] = useState(() => ({
    left: initialTone,
    center: initialTone,
    right: initialTone,
    lang: initialTone,
  }));
  const tonesRef = useRef(tones);
  tonesRef.current = tones;

  const headerRef = useRef(null);
  const menuButton = useRef(null);
  const canvasRef = useRef(null);

  const probeZoneLuminance = useCallback(
    (xStartFrac, xEndFrac) => {
      const headerEl = headerRef.current;
      const midX = window.innerWidth * ((xStartFrac + xEndFrac) * 0.5);
      const probeY = 38;
      const stack = document.elementsFromPoint(midX, probeY);

      // Find any visible hero/section media directly underneath this horizontal zone
      let foundSection = null;
      for (const el of stack) {
        if (!el || el === document.documentElement || el === document.body) continue;
        if (headerEl && (el === headerEl || headerEl.contains(el))) continue;
        if (el.tagName === "VIDEO" || el.tagName === "IMG") {
          const lum = sampleMediaSliceLuminance(el, xStartFrac, xEndFrac, canvasRef);
          if (lum !== null) return lum;
        }
        if (!foundSection) {
          foundSection = el.closest("section, footer, main") || el;
        }
      }

      if (foundSection) {
        const video = foundSection.querySelector('video[data-testid="hero-ambient-video"], video');
        const img = foundSection.querySelector("img");
        const vidRect = video ? video.getBoundingClientRect() : null;
        const imgRect = img ? img.getBoundingClientRect() : null;

        if (video && vidRect && vidRect.top <= 76 && vidRect.bottom >= 20 && !video.paused && video.readyState >= 2) {
          const lum = sampleMediaSliceLuminance(video, xStartFrac, xEndFrac, canvasRef);
          if (lum !== null) return lum;
        }
        if (img && imgRect && imgRect.top <= 76 && imgRect.bottom >= 20 && imgRect.width >= window.innerWidth * 0.6) {
          const lum = sampleMediaSliceLuminance(img, xStartFrac, xEndFrac, canvasRef);
          if (lum !== null) return lum;
        }
        return parseOpaqueBgLuminance(foundSection);
      }

      return overlay === "light" ? 0.12 : relativeLuminance(247, 242, 234);
    },
    [overlay],
  );

  const evaluateAdaptiveTones = useCallback(() => {
    if (typeof window === "undefined" || typeof document === "undefined") return;
    const cur = tonesRef.current;
    const nextLeft = chooseTone(probeZoneLuminance(0.08, 0.42), cur.left);
    const nextCenter = chooseTone(probeZoneLuminance(0.45, 0.55), cur.center);
    const nextRight = chooseTone(probeZoneLuminance(0.56, 0.84), cur.right);
    const nextLang = chooseTone(probeZoneLuminance(0.86, 0.97), cur.lang);

    if (
      nextLeft !== cur.left ||
      nextCenter !== cur.center ||
      nextRight !== cur.right ||
      nextLang !== cur.lang
    ) {
      setTones({ left: nextLeft, center: nextCenter, right: nextRight, lang: nextLang });
    }
  }, [probeZoneLuminance]);

  useEffect(() => {
    setOpen(false);
    const base = overlay === "light" ? "light" : "dark";
    setTones({ left: base, center: base, right: base, lang: base });
    const t1 = window.setTimeout(evaluateAdaptiveTones, 140);
    const t2 = window.setTimeout(evaluateAdaptiveTones, 700);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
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
    const videoInterval = window.setInterval(evaluateAdaptiveTones, 700);

    return () => {
      window.removeEventListener("scroll", scheduleEval);
      window.removeEventListener("resize", scheduleEval);
      window.clearInterval(videoInterval);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [evaluateAdaptiveTones]);

  const isThai = lang === "th";
  const inkFor = (tone) => (tone === "light" ? "#F7F2EA" : "#4A3B34");

  // 100% Transparent Header across ALL states — zero background, zero scrim, zero gradient, zero blur, zero shadow.
  const headerStyle = {
    backgroundColor: "transparent",
    backgroundImage: "none",
    backdropFilter: "none",
    WebkitBackdropFilter: "none",
    boxShadow: "none",
    borderBottom: "none",
    color: inkFor(tones.center),
  };

  const navLangClass = isThai ? "creston-header-nav--th" : "creston-header-nav--en";
  const linkLangClass = isThai ? "creston-header-link--th" : "creston-header-link--en";
  const menuLabel = isThai ? "เมนู" : "MENU";

  const activeUnderline = (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 -bottom-[4px] h-px bg-current"
    />
  );

  return (
    <>
      <header
        ref={headerRef}
        className="creston-header"
        style={headerStyle}
        data-testid="site-header"
        data-header-mode="transparent-adaptive-4zone"
        data-header-fg={tones.center}
        data-header-zones={`${tones.left}/${tones.center}/${tones.right}/${tones.lang}`}
      >
        <div className="creston-header-inner">
          {/* Column 1: Left Primary Nav */}
          <div
            className="flex w-full min-w-0 items-end justify-end max-[1099px]:hidden transition-colors duration-300"
            style={{ color: inkFor(tones.left) }}
          >
            <nav
              aria-label="Primary"
              className={`creston-header-nav creston-header-nav--left ${navLangClass}`}
            >
              {LEFT_NAV.map((item) => (
                <NavLink
                  key={item.key}
                  to={to(item.path)}
                  end={item.path === "/"}
                  className={`creston-header-link creston-header-focus ${linkLangClass}`}
                  data-testid={`header-${item.key}-link`}
                >
                  {({ isActive }) => (
                    <>
                      <span>{t.nav[item.key]}</span>
                      {isActive && activeUnderline}
                    </>
                  )}
                </NavLink>
              ))}
            </nav>
          </div>

          {/* Column 2: Centered Primary Stacked Logo */}
          <Link
            to={to("/")}
            aria-label={isThai ? "เดอะ เครสตัน ฮิลล์ — หน้าแรก" : "The Creston Hill — home"}
            className="creston-header-focus flex shrink-0 items-center justify-center transition-opacity duration-200 hover:opacity-85"
            style={{ color: inkFor(tones.center) }}
            data-testid="header-brand-link"
          >
            <PrimaryLogo
              dark={tones.center === "light"}
              className="h-[44px] w-auto object-contain"
            />
          </Link>

          {/* Column 3: Right Secondary Nav | Mobile Hamburger */}
          <div
            className="flex w-full min-w-0 items-end justify-start max-[1099px]:w-auto max-[1099px]:items-center max-[1099px]:justify-end transition-colors duration-300"
            style={{ color: inkFor(tones.right) }}
          >
            <nav
              aria-label="Secondary"
              className={`creston-header-nav creston-header-nav--right ${navLangClass}`}
            >
              {RIGHT_NAV.map((item) => (
                <NavLink
                  key={item.key}
                  to={to(item.path)}
                  className={`creston-header-link creston-header-focus ${linkLangClass}`}
                  data-testid={`header-${item.key}-link`}
                >
                  {({ isActive }) => (
                    <>
                      <span>{t.nav[item.key]}</span>
                      {isActive && activeUnderline}
                    </>
                  )}
                </NavLink>
              ))}
            </nav>

            <button
              ref={menuButton}
              type="button"
              onClick={() => setOpen(true)}
              aria-label={menuLabel}
              aria-expanded={open}
              aria-controls="site-menu"
              style={{ color: inkFor(tones.lang) }}
              className="creston-header-mobile-only creston-header-focus h-[44px] w-[44px] items-center justify-end transition-opacity duration-200 hover:opacity-75"
              data-testid="header-menu-button"
            >
              <svg width="22" height="16" viewBox="0 0 22 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                <line x1="1" y1="2" x2="21" y2="2" />
                <line x1="1" y1="8" x2="21" y2="8" />
                <line x1="1" y1="14" x2="21" y2="14" />
              </svg>
            </button>
          </div>

          {/* Far Right: EN / TH */}
          <Link
            to={alternate}
            hrefLang={lang === "th" ? "en" : "th"}
            aria-label={lang === "th" ? "EN TH — Switch to English" : "EN TH — เปลี่ยนเป็นภาษาไทย"}
            style={{ color: inkFor(tones.lang) }}
            className="creston-header-lang creston-header-focus transition-colors duration-300 hover:opacity-85"
            data-testid="header-language-link"
          >
            <span className={lang === "en" ? "font-medium opacity-100" : "font-light opacity-95"}>EN</span>
            <span aria-hidden="true" className="font-light opacity-85">/</span>
            <span className={lang === "th" ? "font-medium opacity-100" : "font-light opacity-95"}>TH</span>
          </Link>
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
