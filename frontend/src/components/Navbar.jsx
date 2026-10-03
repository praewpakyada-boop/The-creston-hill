import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, Phone } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { FullLogo } from "@/components/Logo";

const LINKS = [
  { to: "/", k: "home" },
  { to: "/legacy", k: "legacy" },
  { to: "/estate", k: "estate" },
  { to: "/developments", k: "developments" },
  { to: "/amenities", k: "amenities" },
  { to: "/contact", k: "contact" },
];

function LangToggle({ compact = false }) {
  const { lang, setLang } = useLanguage();
  return (
    <div
      className="flex items-center rounded-full border border-ink/15 bg-white/60 p-0.5"
      data-testid="language-switcher"
    >
      {["en", "th"].map((l) => (
        <button
          key={l}
          data-testid={`lang-${l}-button`}
          onClick={() => setLang(l)}
          className={`rounded-full px-3 ${compact ? "py-1 text-[10px]" : "py-1.5 text-[11px]"} font-bold uppercase tracking-[0.18em] transition-colors duration-300 ${
            lang === l ? "bg-ink text-cream" : "text-mist hover:text-ink"
          }`}
        >
          {l === "en" ? "EN" : "ไทย"}
        </button>
      ))}
    </div>
  );
}

export default function Navbar() {
  const { t } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [location.pathname]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,border-color] duration-500 ${
          scrolled
            ? "border-b border-ink/5 bg-cream/85 shadow-soft backdrop-blur-xl"
            : "border-b border-transparent bg-cream/60 backdrop-blur-md"
        }`}
        data-testid="main-navbar"
      >
        <div className="container-x flex h-20 items-center justify-between">
          <Link to="/" aria-label="The Creston Hill — Home">
            <FullLogo />
          </Link>
          <nav className="hidden items-center gap-8 lg:flex" data-testid="desktop-nav">
            {LINKS.map((l) => (
              <NavLink
                key={l.k}
                to={l.to}
                data-testid={`nav-${l.k}-link`}
                className={({ isActive }) =>
                  `text-[13px] font-semibold tracking-wide transition-colors duration-300 ${
                    isActive ? "text-gold" : "text-ink/70 hover:text-ink"
                  }`
                }
              >
                {t.nav[l.k]}
              </NavLink>
            ))}
          </nav>
          <div className="hidden items-center gap-4 lg:flex">
            <LangToggle />
            <Link to="/contact?intent=visit" className="btn-primary !px-5 !py-2.5 !text-xs" data-testid="nav-book-visit-button">
              {t.common.bookVisit}
            </Link>
          </div>
          <div className="flex items-center gap-3 lg:hidden">
            <LangToggle compact />
            <button
              onClick={() => setOpen(true)}
              className="rounded-full border border-ink/15 bg-white/60 p-2.5"
              aria-label="Open menu"
              data-testid="mobile-menu-button"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[60] flex flex-col bg-cream"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            data-testid="mobile-menu"
          >
            <div className="container-x flex h-20 items-center justify-between">
              <FullLogo />
              <button
                onClick={() => setOpen(false)}
                className="rounded-full border border-ink/15 p-2.5"
                aria-label="Close menu"
                data-testid="mobile-menu-close-button"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="container-x mt-8 flex flex-1 flex-col gap-2">
              {LINKS.map((l, i) => (
                <motion.div
                  key={l.k}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.08 + i * 0.06, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                >
                  <NavLink
                    to={l.to}
                    data-testid={`mobile-nav-${l.k}-link`}
                    className={({ isActive }) =>
                      `block border-b border-ink/8 py-4 font-display text-3xl font-medium ${
                        isActive ? "text-gold" : "text-ink"
                      }`
                    }
                  >
                    {t.nav[l.k]}
                  </NavLink>
                </motion.div>
              ))}
            </nav>
            <div className="container-x pb-10">
              <a href="tel:+66807773636" className="btn-outline w-full justify-center" data-testid="mobile-call-button">
                <Phone className="h-4 w-4" /> {t.common.phone}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
