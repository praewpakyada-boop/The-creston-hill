import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import { useHeaderTone } from "@/components/HeaderTone";
import { PrimaryLogo } from "@/components/Logo";
import MenuOverlay from "@/components/MenuOverlay";
import { PRIMARY_NAV } from "@/data/nav";

const LEFT_NAV = PRIMARY_NAV.slice(0, 4);
const RIGHT_NAV = PRIMARY_NAV.slice(4, 7);

export default function Header() {
  const { lang, t, to, alternate } = useLanguage();
  const { overlay } = useHeaderTone();
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const menuButton = useRef(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 80);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const isThai = lang === "th";
  const hasHeroOverlay = Boolean(overlay);
  const isOverHeroAtTop = hasHeroOverlay && !scrolled && !open;
  const isScrolledSolid = scrolled && !open;

  // Transparent at scrollY = 0 (parchment over dark hero imagery, espresso over light/soft-wash pages like /enquiry),
  // transitioning to solid #F7F2EA (Pearl Ivory) past 80px scroll.
  const headerStyle = isScrolledSolid
    ? {
        backgroundColor: "#F7F2EA",
        color: "#4A3B34",
        borderBottom: "1px solid rgba(74, 59, 52, 0.12)",
      }
    : isOverHeroAtTop
      ? {
          backgroundColor: "transparent",
          backgroundImage:
            "linear-gradient(180deg, rgba(42, 33, 28, 0.80) 0%, rgba(42, 33, 28, 0.68) 78%, rgba(42, 33, 28, 0) 100%)",
          color: "#F7F2EA",
          textShadow: "0 1px 10px rgba(24, 18, 14, 0.35)",
          borderBottom: "none",
        }
      : {
          backgroundColor: "transparent",
          color: "#4A3B34",
          borderBottom: "none",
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
        className="creston-header"
        style={headerStyle}
        data-testid="site-header"
        data-header-mode={isScrolledSolid ? "solid-ivory" : isOverHeroAtTop ? "hero-transparent" : "page-transparent"}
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
              dark={isOverHeroAtTop}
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

          {/* Far Right: EN / TH */}
          <Link
            to={alternate}
            hrefLang={lang === "th" ? "en" : "th"}
            aria-label={lang === "th" ? "EN TH — Switch to English" : "EN TH — เปลี่ยนเป็นภาษาไทย"}
            className="creston-header-lang creston-header-focus transition-opacity duration-200 hover:opacity-80"
            data-testid="header-language-link"
          >
            <span className={lang === "en" ? "font-medium opacity-100" : "font-light opacity-85"}>EN</span>
            <span aria-hidden="true" className="font-light opacity-75">/</span>
            <span className={lang === "th" ? "font-medium opacity-100" : "font-light opacity-85"}>TH</span>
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
