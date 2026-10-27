import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, Phone, User } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import { FullLogo } from "@/components/Logo";

const LINKS = [
  { to: "/estate", k: "estate" },
  { to: "/masterplan", k: "masterplan" },
  { to: "/residences", k: "residences" },
  { to: "/developments", k: "developments" },
  { to: "/amenities", k: "amenities" },
  { to: "/contact", k: "contact" },
];

const MOBILE_LINKS = [
  { to: "/", k: "home" },
  { to: "/estate", k: "estate" },
  { to: "/masterplan", k: "masterplan" },
  { to: "/residences", k: "residences" },
  { to: "/legacy", k: "legacy" },
  { to: "/developments", k: "developments" },
  { to: "/amenities", k: "amenities" },
  { to: "/experience", k: "experience" },
  { to: "/contact", k: "contact" },
];

function LangToggle({ compact = false }) {
  const { lang, setLang } = useLanguage();
  return (
    <div className="flex items-center rounded-full border border-ink/15 bg-white/60 p-0.5" data-testid="language-switcher">
      {["en", "th"].map((l) => (
        <button
          key={l}
          data-testid={compact ? `lang-${l}-button-mobile` : `lang-${l}-button`}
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
  const { user } = useAuth();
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
        <div className="container-x flex h-20 items-center justify-between gap-8">
          <Link to="/" aria-label="The Creston Hill — Home" className="shrink-0">
            <FullLogo />
          </Link>
          <nav className="hidden items-center gap-6 xl:flex" data-testid="desktop-nav">
            {LINKS.map((l) => (
              <NavLink
                key={l.k}
                to={l.to}
                data-testid={`nav-${l.k}-link`}
                className={({ isActive }) =>
                  `whitespace-nowrap text-[12px] font-semibold tracking-wide transition-colors duration-300 ${
                    isActive ? "text-gold" : "text-ink/70 hover:text-ink"
                  }`
                }
              >
                {t.nav[l.k]}
              </NavLink>
            ))}
          </nav>
          <div className="hidden items-center gap-4 xl:flex">
            {user ? (
              <Link
                to="/private"
                className="flex items-center gap-2 rounded-full border border-ink/15 bg-white/60 px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.14em] text-ink transition-colors duration-300 hover:border-gold"
                data-testid="nav-private-access-link"
              >
                <User className="h-3.5 w-3.5 text-gold" />
                {t.auth.privateAccess}
              </Link>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-2 rounded-full border border-ink/15 bg-white/60 px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.14em] text-ink transition-colors duration-300 hover:border-gold"
                data-testid="nav-signin-link"
              >
                <User className="h-3.5 w-3.5 text-gold" />
                {t.auth.signIn}
              </Link>
            )}
            <LangToggle />
            <Link to="/contact?intent=visit" className="btn-primary !px-5 !py-2.5 !text-xs" data-testid="nav-book-visit-button">
              {t.common.bookVisit}
            </Link>
          </div>
          <div className="flex items-center gap-3 xl:hidden">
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
            className="fixed inset-0 z-[60] flex flex-col overflow-y-auto bg-cream"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            data-testid="mobile-menu"
          >
            <div className="container-x flex h-20 shrink-0 items-center justify-between">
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
            <nav className="container-x mt-4 flex flex-1 flex-col">
              {MOBILE_LINKS.map((l, i) => (
                <motion.div
                  key={l.k}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 + i * 0.045, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                >
                  <NavLink
                    to={l.to}
                    data-testid={`mobile-nav-${l.k}-link`}
                    className={({ isActive }) =>
                      `block border-b border-ink/8 py-3.5 font-display text-2xl font-medium md:text-3xl ${
                        isActive ? "text-gold" : "text-ink"
                      }`
                    }
                  >
                    {t.nav[l.k]}
                  </NavLink>
                </motion.div>
              ))}
            </nav>
            <div className="container-x shrink-0 space-y-3 pb-8 pt-6">
              <a href="tel:+66807773636" className="btn-outline w-full justify-center" data-testid="mobile-call-button">
                <Phone className="h-4 w-4" /> {t.common.phone}
              </a>
              <Link
                to={user ? "/private" : "/login"}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-ink/15 py-3.5 text-sm font-semibold text-ink"
                data-testid="mobile-auth-link"
              >
                <User className="h-4 w-4 text-gold" />
                {user ? t.auth.privateAccess : t.auth.signIn}
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
