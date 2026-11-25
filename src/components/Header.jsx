import { useCallback, useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import { useHeaderTone } from "@/components/HeaderTone";
import { PrimaryLogo } from "@/components/Logo";
import MenuOverlay from "@/components/MenuOverlay";
import { PRIMARY_NAV } from "@/data/nav";

const LEFT_NAV = PRIMARY_NAV.slice(0, 4);
const RIGHT_NAV = PRIMARY_NAV.slice(4, 7);

// Relative luminance per WCAG 2.2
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
      if (a >= 0.85) {
        return relativeLuminance(+m[1], +m[2], +m[3]);
      }
    }
    node = node.parentElement;
  }
  // Default Pearl Ivory #F7F2EA luminance
  return relativeLuminance(247, 242, 234);
}

// Sample top-band luminance of a rendered hero <img> or <video> using an offscreen 24x4 canvas.
// Returns null if media is not ready or cross-origin tainted.
function sampleMediaTopBandLuminance(mediaEl, canvasRef) {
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
      c.width = 24;
      c.height = 4;
      canvasRef.current = c;
    }
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return null;

    // Account for object-cover cropping so we sample the exact slice visible behind the 76px header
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
      sy = (natH - sh) * 0.4; // matches object-[50%_40%] / center
    }

    // Portion of the visible element occupied by the top 0..76px header band
    const topOffsetRatio = Math.max(0, -rect.top) / rect.height;
    const bandHeightRatio = Math.min(1 - topOffsetRatio, 76 / rect.height);
    if (bandHeightRatio <= 0.01) return null;

    const sampleY = sy + sh * topOffsetRatio;
    const sampleH = Math.max(2, sh * bandHeightRatio);

    ctx.clearRect(0, 0, 24, 4);
    ctx.drawImage(mediaEl, sx, sampleY, sw, sampleH, 0, 0, 24, 4);
    const data = ctx.getImageData(0, 0, 24, 4).data;
    let sum = 0;
    let count = 0;
    for (let i = 0; i < data.length; i += 4) {
      sum += relativeLuminance(data[i], data[i + 1], data[i + 2]);
      count += 1;
    }
    return count > 0 ? sum / count : null;
  } catch {
    return null;
  }
}

export default function Header() {
  const { lang, t, to, alternate } = useLanguage();
  const { overlay } = useHeaderTone();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  // "light" = Pearl Ivory #F7F2EA + Warm Parchment Logo (for dark backgrounds)
  // "dark"  = Dark Walnut #4A3B34 + Deep Espresso Logo (for light backgrounds)
  const [fgTone, setFgTone] = useState(() => (overlay === "light" ? "light" : "dark"));
  const fgToneRef = useRef(fgTone);
  fgToneRef.current = fgTone;

  const headerRef = useRef(null);
  const menuButton = useRef(null);
  const canvasRef = useRef(null);

  const evaluateAdaptiveTone = useCallback(() => {
    if (typeof window === "undefined" || typeof document === "undefined") return;
    const headerEl = headerRef.current;
    const probeY = 38;
    const probeXs = [window.innerWidth * 0.2, window.innerWidth * 0.5, window.innerWidth * 0.8];

    let sampledLums = [];

    for (const px of probeXs) {
      const stack = document.elementsFromPoint(px, probeY);
      const target = stack.find((el) => {
        if (!el || el === document.documentElement || el === document.body) return false;
        if (headerEl && (el === headerEl || headerEl.contains(el))) return false;
        return true;
      });
      if (!target) {
        sampledLums.push(relativeLuminance(247, 242, 234));
        continue;
      }

      // Check if sitting directly over a hero media section (video or image)
      const heroSection = target.closest('[data-testid="home-hero"], [data-testid*="hero"]');
      if (heroSection) {
        const video = heroSection.querySelector('video[data-testid="hero-ambient-video"]');
        const img = heroSection.querySelector("img");
        const mediaLum =
          (video && !video.paused && video.readyState >= 2
            ? sampleMediaTopBandLuminance(video, canvasRef)
            : null) ?? sampleMediaTopBandLuminance(img, canvasRef);
        if (mediaLum !== null) {
          sampledLums.push(mediaLum);
          continue;
        }
        // Fallback if hero media hasn't decoded yet
        sampledLums.push(overlay === "light" ? 0.14 : 0.85);
        continue;
      }

      sampledLums.push(parseOpaqueBgLuminance(target));
    }

    if (sampledLums.length === 0) return;
    const avgLum = sampledLums.reduce((a, b) => a + b, 0) / sampledLums.length;

    // Hysteresis prevents distracting foreground flickering across changing video frames:
    // Pearl Ivory (#F7F2EA, L=0.893) vs Dark Walnut (#4A3B34, L=0.048) crossover is L ≈ 0.18–0.22
    // Switch to dark ink (#4A3B34) when underlying background is bright (L > 0.27);
    // Switch to light ink (#F7F2EA) when underlying background is dark (L < 0.19).
    const cur = fgToneRef.current;
    let next = cur;
    if (avgLum > 0.27) next = "dark";
    else if (avgLum < 0.19) next = "light";

    if (next !== cur) {
      setFgTone(next);
    }
  }, [overlay]);

  useEffect(() => {
    setOpen(false);
    // Reset initial tone cleanly on route change before first paint probe
    setFgTone(overlay === "light" ? "light" : "dark");
    const t1 = window.setTimeout(evaluateAdaptiveTone, 120);
    const t2 = window.setTimeout(evaluateAdaptiveTone, 650);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [pathname, overlay, evaluateAdaptiveTone]);

  useEffect(() => {
    let rafId = null;
    const scheduleEval = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        evaluateAdaptiveTone();
      });
    };

    window.addEventListener("scroll", scheduleEval, { passive: true });
    window.addEventListener("resize", scheduleEval, { passive: true });
    // Gentle periodic sampling for changing ambient hero video frames (no flicker)
    const videoInterval = window.setInterval(evaluateAdaptiveTone, 700);

    return () => {
      window.removeEventListener("scroll", scheduleEval);
      window.removeEventListener("resize", scheduleEval);
      window.clearInterval(videoInterval);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [evaluateAdaptiveTone]);

  const isThai = lang === "th";
  const isLightForeground = fgTone === "light";

  // 100% Transparent Header across ALL states (scrollY = 0 and scrolled):
  // Zero background colour, zero scrim, zero gradient, zero backdrop blur, zero box shadow.
  const headerStyle = {
    backgroundColor: "transparent",
    backgroundImage: "none",
    backdropFilter: "none",
    WebkitBackdropFilter: "none",
    boxShadow: "none",
    borderBottom: "none",
    color: isLightForeground ? "#F7F2EA" : "#4A3B34",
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
        data-header-mode="transparent-adaptive"
        data-header-fg={fgTone}
      >
        <div className="creston-header-inner">
          {/* Column 1: Left Primary Nav (hidden on mobile so logo sits flush-left) */}
          <div className="flex w-full min-w-0 items-end justify-end max-[1099px]:hidden">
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

          {/* Column 2: Centered Primary Stacked Logo (Desktop) | Flush-Left (Mobile) */}
          <Link
            to={to("/")}
            aria-label={isThai ? "เดอะ เครสตัน ฮิลล์ — หน้าแรก" : "The Creston Hill — home"}
            className="creston-header-focus flex shrink-0 items-center justify-center transition-opacity duration-200 hover:opacity-85"
            data-testid="header-brand-link"
          >
            <PrimaryLogo
              dark={isLightForeground}
              className="h-[44px] w-auto object-contain"
            />
          </Link>

          {/* Column 3: Right Secondary Nav | Mobile Hamburger (flush-right) */}
          <div className="flex w-full min-w-0 items-end justify-start max-[1099px]:w-auto max-[1099px]:items-center max-[1099px]:justify-end">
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
              className="creston-header-mobile-only creston-header-focus h-[44px] w-[44px] items-center justify-end text-current transition-opacity duration-200 hover:opacity-75"
              data-testid="header-menu-button"
            >
              <svg width="22" height="16" viewBox="0 0 22 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                <line x1="1" y1="2" x2="21" y2="2" />
                <line x1="1" y1="8" x2="21" y2="8" />
                <line x1="1" y1="14" x2="21" y2="14" />
              </svg>
            </button>
          </div>

          {/* Far Right: EN / TH — full opacity to preserve maximum readability over transparent backgrounds */}
          <Link
            to={alternate}
            hrefLang={lang === "th" ? "en" : "th"}
            aria-label={lang === "th" ? "EN TH — Switch to English" : "EN TH — เปลี่ยนเป็นภาษาไทย"}
            className="creston-header-lang creston-header-focus transition-opacity duration-200 hover:opacity-85"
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
