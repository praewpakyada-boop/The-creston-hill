import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import { useHeaderTone } from "@/components/HeaderTone";
import { FullLogo } from "@/components/Logo";
import MenuOverlay from "@/components/MenuOverlay";
import { SECTIONS } from "@/data/nav";

export default function Header() {
  const { t, to, alternate } = useLanguage();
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
        } ${light ? "border-b border-walnut/10 bg-[#FAF9F6] md:border-transparent md:bg-transparent" : "border-b border-walnut/10 bg-[#FAF9F6] md:bg-porcelain"}`}
        data-testid="site-header"
      >
        <div className="container-x relative flex h-[72px] items-center justify-between gap-6 lg:h-[84px]">
          <Link to={to("/")} aria-label="The Creston Hill — Home" className="shrink-0" data-testid="header-home-link">
            <FullLogo dark={false} className="h-[19px] w-auto sm:h-[21px] md:hidden" />
            <FullLogo dark={light} className="hidden h-4 w-auto md:block" />
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-5 xl:flex 2xl:gap-8">
            {SECTIONS.map((s) => (
              <NavLink
                key={s.key}
                to={to(s.path)}
                className={({ isActive }) =>
                  `relative whitespace-nowrap py-2 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors duration-300 ${
                    light ? "text-porcelain/85 hover:text-porcelain" : "text-walnut-soft hover:text-walnut"
                  } ${isActive ? (light ? "text-porcelain" : "text-walnut") + " after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-current" : ""}`
                }
                data-testid={`header-${s.key}-link`}
              >
                {t.nav[s.key]}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-5">
            <Link
              to={alternate}
              hrefLang={t.nav.switchTo === "EN" ? "en" : "th"}
              aria-label={t.nav.switchLabel}
              className={`hidden px-2 py-2 text-[12px] font-medium tracking-[0.12em] sm:inline-flex ${light ? "text-porcelain/85 hover:text-porcelain" : "text-walnut-soft hover:text-walnut"}`}
              data-testid="header-language-link"
            >
              {t.nav.switchTo}
            </Link>
            <Link
              to={to("/enquiry")}
              className={`hidden lg:inline-flex xl:hidden ${light ? "btn-light" : "btn-line"} min-h-[42px] px-5`}
              data-testid="header-enquire-link"
            >
              {t.nav.enquire}
            </Link>
            <button
              ref={menuButton}
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="site-menu"
              className={`group inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-3 px-2 text-[11px] font-medium uppercase tracking-[0.22em] text-[#351812] ${light ? "md:text-porcelain" : "md:text-walnut"}`}
              data-testid="header-menu-button"
            >
              <span className="sr-only sm:not-sr-only xl:sr-only">{t.nav.menu}</span>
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
