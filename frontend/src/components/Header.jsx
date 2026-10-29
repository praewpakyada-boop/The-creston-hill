import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import { useHeaderTone } from "@/components/HeaderTone";
import { FullLogo, PrimaryLogo } from "@/components/Logo";
import MenuOverlay from "@/components/MenuOverlay";
import { SECTIONS } from "@/data/nav";

// Enquiry is the call to action on the right; the other six destinations split either side of the logo.
const LEFT = SECTIONS.slice(0, 3);
const RIGHT = SECTIONS.slice(3, 6);

function NavItem({ s, light }) {
  const { t, to } = useLanguage();
  return (
    <NavLink
      to={to(s.path)}
      className={({ isActive }) =>
        `relative whitespace-nowrap py-2 text-[11px] font-medium uppercase tracking-[0.15em] transition-colors duration-300 ${
          light ? "text-porcelain/85 hover:text-porcelain" : "text-walnut-soft hover:text-walnut"
        } ${isActive ? (light ? "text-porcelain" : "text-walnut") + " after:absolute after:inset-x-0 after:-bottom-1 after:h-px after:bg-bronze" : ""}`
      }
      data-testid={`header-${s.key}-link`}
    >
      {t.nav[s.key]}
    </NavLink>
  );
}

function LanguageLink({ light, className = "" }) {
  const { t, alternate } = useLanguage();
  return (
    <Link
      to={alternate}
      hrefLang={t.nav.switchTo === "EN" ? "en" : "th"}
      aria-label={t.nav.switchLabel}
      className={`px-2 py-2 text-[12px] font-medium tracking-[0.12em] ${light ? "text-porcelain/85 hover:text-porcelain" : "text-walnut-soft hover:text-walnut"} ${className}`}
      data-testid="header-language-link"
    >
      {t.nav.switchTo}
    </Link>
  );
}

export default function Header() {
  const { t, to } = useLanguage();
  const { overlay } = useHeaderTone();
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const lastY = useRef(0);
  const menuButton = useRef(null);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      // Step out of the way while reading down; return on any upward scroll.
      setHidden(y > 160 && y > lastY.current + 4);
      if (Math.abs(y - lastY.current) > 4) lastY.current = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  const light = overlay && !scrolled && !open;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[transform,background-color,border-color] duration-700 ease-estate ${
          hidden && !open ? "-translate-y-full" : "translate-y-0"
        } ${light ? "border-b border-transparent bg-transparent" : "border-b border-walnut/10 bg-porcelain/92 backdrop-blur-md"}`}
        data-testid="site-header"
      >
        {light && <div aria-hidden="true" className="pointer-events-none absolute inset-0 -bottom-10 bg-gradient-to-b from-walnut/45 to-transparent" />}
        {/* Wide screens: the stacked primary logo centred, the seven destinations split three and three,
            with Enquiry as the outlined "Enquire privately" call to action. */}
        <div className="relative mx-auto hidden h-[100px] max-w-[1800px] grid-cols-[1fr_auto_1fr] items-center gap-8 px-10 xl:grid 2xl:px-16">
          <nav aria-label="Primary" className="flex items-center justify-between gap-6 pr-4">
            {LEFT.map((s) => (
              <NavItem key={s.key} s={s} light={light} />
            ))}
          </nav>
          <Link to={to("/")} aria-label="The Creston Hill — Home" className="flex justify-center px-6" data-testid="header-home-link">
            <PrimaryLogo dark={light} className="h-[70px] w-auto" />
          </Link>
          <div className="flex items-center justify-end gap-6 2xl:gap-9">
            <nav aria-label={t.nav.secondary} className="flex flex-1 items-center justify-between gap-6">
              {RIGHT.map((s) => (
                <NavItem key={s.key} s={s} light={light} />
              ))}
            </nav>
            <LanguageLink light={light} className="inline-flex" />
            <NavLink
              to={to("/enquiry")}
              className={`${light ? "btn-light" : "btn-line"} min-h-[44px] whitespace-nowrap px-5`}
              data-testid="header-enquire-link"
            >
              {t.nav.enquire}
            </NavLink>
          </div>
        </div>

        {/* Narrower screens: signature logo, language, enquiry and the full-screen menu. */}
        <div className="container-x relative flex h-[72px] items-center justify-between gap-6 lg:h-[84px] xl:hidden">
          <Link to={to("/")} aria-label="The Creston Hill — Home" className="shrink-0" data-testid="header-home-link-compact">
            <FullLogo dark={light} className="h-[13px] w-auto sm:h-[15px] lg:h-4" />
          </Link>

          <div className="flex items-center gap-2 sm:gap-5">
            <LanguageLink light={light} className="hidden sm:inline-flex" />
            <Link to={to("/enquiry")} className={`hidden lg:inline-flex ${light ? "btn-light" : "btn-line"} min-h-[42px] px-5`} data-testid="header-enquire-link-compact">
              {t.nav.enquire}
            </Link>
            <button
              ref={menuButton}
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="site-menu"
              className={`group inline-flex min-h-[44px] items-center gap-3 pl-3 text-[11px] font-medium uppercase tracking-[0.22em] ${light ? "text-porcelain" : "text-walnut"}`}
              data-testid="header-menu-button"
            >
              <span className="sr-only sm:not-sr-only">{t.nav.menu}</span>
              <span aria-hidden="true" className="flex w-7 flex-col gap-[7px]">
                <span className="h-px w-full bg-current transition-transform duration-500 group-hover:translate-x-1" />
                <span className="h-px w-2/3 bg-current transition-[width] duration-500 group-hover:w-full" />
              </span>
            </button>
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
