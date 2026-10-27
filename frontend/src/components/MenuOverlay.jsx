import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { FullLogo } from "@/components/Logo";
import Img from "@/components/Img";
import { EASE } from "@/components/motion";
import { SECTIONS } from "@/data/nav";
import { CONTACT } from "@/data/estate";
import { lockScroll } from "@/lib/scroll";

export default function MenuOverlay({ open, onClose }) {
  const { t, to, alternate } = useLanguage();
  const reduce = useReducedMotion();
  const [preview, setPreview] = useState(SECTIONS[0]);
  const panel = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    lockScroll(true);
    const first = panel.current?.querySelector("a, button");
    first?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !panel.current) return;
      // Keep keyboard focus inside the menu while it is open.
      const items = panel.current.querySelectorAll("a, button");
      const firstItem = items[0];
      const lastItem = items[items.length - 1];
      if (e.shiftKey && document.activeElement === firstItem) {
        e.preventDefault();
        lastItem.focus();
      } else if (!e.shiftKey && document.activeElement === lastItem) {
        e.preventDefault();
        firstItem.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      lockScroll(false);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          id="site-menu"
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-label={t.nav.index}
          className="fixed inset-0 z-[60] flex flex-col overflow-y-auto bg-porcelain"
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
          data-testid="site-menu"
        >
          <div className="container-x flex h-[72px] shrink-0 items-center justify-between lg:h-[84px]">
            <Link to={to("/")} onClick={onClose} aria-label="The Creston Hill — Home">
              <FullLogo className="h-[13px] w-auto sm:h-[15px] lg:h-4" />
            </Link>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[44px] items-center gap-3 text-[11px] font-medium uppercase tracking-[0.22em] text-walnut"
              data-testid="menu-close-button"
            >
              {t.nav.close}
              <span aria-hidden="true" className="relative block h-4 w-4">
                <span className="absolute left-0 top-1/2 h-px w-full rotate-45 bg-current" />
                <span className="absolute left-0 top-1/2 h-px w-full -rotate-45 bg-current" />
              </span>
            </button>
          </div>

          <div className="container-x grid flex-1 gap-10 pb-10 pt-6 lg:grid-cols-12 lg:gap-16 lg:pt-10">
            <nav aria-label={t.nav.index} className="lg:col-span-7">
              <ol className="border-t border-walnut/10">
                {SECTIONS.map((s, i) => (
                  <motion.li
                    key={s.key}
                    initial={reduce ? false : { opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: EASE, delay: 0.08 + i * 0.04 }}
                    className="border-b border-walnut/10"
                  >
                    <Link
                      to={to(s.path)}
                      onClick={onClose}
                      onMouseEnter={() => setPreview(s)}
                      onFocus={() => setPreview(s)}
                      className="group flex items-baseline gap-5 py-3.5 sm:gap-8 sm:py-4"
                      data-testid={`menu-${s.key}-link`}
                    >
                      <span className="w-6 shrink-0 font-display text-sm text-walnut-muted">{s.num}</span>
                      <span className="font-display text-[28px] font-light leading-tight text-walnut transition-[transform,color] duration-500 ease-estate group-hover:translate-x-2 group-hover:text-bronze sm:text-4xl lg:text-[44px]">
                        {t.nav[s.key]}
                      </span>
                    </Link>
                  </motion.li>
                ))}
              </ol>
            </nav>

            <div className="flex flex-col justify-between gap-10 lg:col-span-5">
              <div className="relative hidden aspect-[4/5] overflow-hidden bg-limestone lg:block">
                <AnimatePresence mode="sync">
                  <motion.div
                    key={preview.key}
                    className="absolute inset-0"
                    initial={{ opacity: 0, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.9, ease: EASE }}
                  >
                    <Img src={preview.image} sizes="40vw" className="h-full w-full object-cover" />
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="grid gap-6 text-sm text-walnut-soft sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                <div>
                  <p className="eyebrow">{t.footer.contact}</p>
                  <a href={`tel:${CONTACT.tel}`} className="mt-3 block hover:text-walnut">
                    {CONTACT.phone}
                  </a>
                  <a href={`mailto:${CONTACT.email}`} className="mt-1 block hover:text-walnut">
                    {CONTACT.email}
                  </a>
                </div>
                <div className="flex flex-col items-start gap-3">
                  <Link to={to("/contact")} onClick={onClose} className="btn-solid" data-testid="menu-enquire-link">
                    {t.nav.enquire}
                  </Link>
                  <div className="flex gap-6 pt-1">
                    <Link to={alternate} onClick={onClose} className="link-line" aria-label={t.nav.switchLabel} data-testid="menu-language-link">
                      {t.nav.switchTo}
                    </Link>
                    <Link to={to("/private")} onClick={onClose} className="link-line" data-testid="menu-private-link">
                      {t.nav.private}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
