import { useEffect, useRef } from "react";
import { Link, NavLink } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { PrimaryLogo } from "@/components/Logo";
import { EASE } from "@/components/motion";
import { PRIMARY_NAV } from "@/data/nav";
import { isJournalLive } from "@/data/journal";
import { lockScroll } from "@/lib/scroll";

export default function MenuOverlay({ open, onClose }) {
  const { lang, t, to, alternate } = useLanguage();
  const reduce = useReducedMotion();
  const panel = useRef(null);
  const isThai = lang === "th";

  useEffect(() => {
    if (!open) return undefined;
    lockScroll(true);
    const first = panel.current?.querySelector("a, button");
    first?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !panel.current) return;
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
          className="fixed inset-0 z-[60] flex h-dvh flex-col overflow-y-auto overscroll-contain bg-[#4A3B34] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] pt-[env(safe-area-inset-top)] text-[#F7F2EA]"
          data-cursor-theme="dark"
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: EASE }}
          data-testid="site-menu"
        >
          <div className="border-b border-[#A49386]/35">
            <div className="mx-auto grid h-[84px] w-full max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center px-6 sm:px-9 lg:px-12">
              <div />
              <Link to={to("/")} onClick={onClose} aria-label="The Creston Hill — Home" className="creston-header-focus flex items-center justify-center">
                <PrimaryLogo dark className="h-auto w-[96px] max-h-[62px] object-contain" />
              </Link>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className={`inline-flex min-h-[44px] items-center font-editorial-sans text-[12px] font-normal text-[#F4EFEA] transition-opacity duration-300 hover:opacity-75 ${
                    isThai ? "tracking-normal leading-[1.6]" : "uppercase tracking-[0.22em]"
                  }`}
                  data-testid="menu-close-button"
                >
                  {t.nav.close}
                </button>
              </div>
            </div>
          </div>

          <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-between px-6 py-12 sm:px-9 lg:px-12">
            <nav aria-label={t.nav.index}>
              <ul className="space-y-5">
                {PRIMARY_NAV.filter((item) => item.key !== "enquiry" && (item.key !== "journal" || isJournalLive())).map((item) => (
                  <li key={item.key}>
                    <NavLink
                      to={to(item.path)}
                      end={item.path === "/"}
                      onClick={onClose}
                      className={({ isActive }) =>
                        `relative inline-flex min-h-[44px] items-center font-display text-[30px] font-light transition-colors duration-300 sm:text-[32px] ${
                          isThai ? "leading-[1.6] tracking-normal" : "leading-[1.2]"
                        } ${isActive ? "text-[#F4EFEA]" : "text-[#F4EFEA]/80 hover:text-[#F4EFEA]"}`
                      }
                      data-testid={`menu-${item.key}-link`}
                    >
                      {({ isActive }) => (
                        <>
                          <span>{t.nav[item.key]}</span>
                          {isActive && (
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-x-0 -bottom-[6px] h-px bg-[#C4AD8A]"
                            />
                          )}
                        </>
                      )}
                    </NavLink>
                    {item.key === "collections" && (
                      <div className="mt-2 flex flex-col gap-1.5 pl-5">
                        <NavLink
                          to={to("/collections/land")}
                          onClick={onClose}
                          className={({ isActive }) =>
                            `inline-flex min-h-[38px] items-center gap-2.5 font-editorial-sans text-[12px] font-medium transition-colors duration-300 ${
                              isThai ? "leading-[1.6] tracking-normal" : "uppercase tracking-[0.2em]"
                            } ${isActive ? "text-[#C4AD8A]" : "text-[#F4EFEA]/75 hover:text-[#F4EFEA]"}`
                          }
                          data-testid="menu-land-collection-link"
                        >
                          <span aria-hidden="true" className="inline-block bg-[#C4AD8A]/80 editorial-diamond editorial-diamond--small" />
                          <span>{t.land.editorial.landNavLabel}</span>
                        </NavLink>
                        {[
                          { slug: "creston-i", label: "Creston I" },
                          { slug: "creston-ii", label: "Creston II" },
                          { slug: "creston-iii", label: "Creston III" },
                          { slug: "creston-iv", label: "Creston IV" },
                        ].map((refItem) => (
                          <NavLink
                            key={refItem.slug}
                            to={to(`/collections/${refItem.slug}`)}
                            onClick={onClose}
                            className={({ isActive }) =>
                              `inline-flex min-h-[36px] items-center gap-2.5 font-editorial-sans text-[12px] font-normal transition-colors duration-300 ${
                                isThai ? "leading-[1.6] tracking-normal" : "uppercase tracking-[0.18em]"
                              } ${isActive ? "text-[#C4AD8A]" : "text-[#F4EFEA]/72 hover:text-[#F4EFEA]"}`
                            }
                            data-testid={`menu-${refItem.slug}-link`}
                          >
                            <span aria-hidden="true" className="inline-block bg-[#C4AD8A]/60 editorial-diamond editorial-diamond--small" />
                            <span>{refItem.label}</span>
                          </NavLink>
                        ))}
                        <NavLink
                          to={to("/collections/architectural-language")}
                          onClick={onClose}
                          className={({ isActive }) =>
                            `inline-flex min-h-[38px] items-center gap-2.5 font-editorial-sans text-[12px] font-medium transition-colors duration-300 ${
                              isThai ? "leading-[1.6] tracking-normal" : "uppercase tracking-[0.2em]"
                            } ${isActive ? "text-[#C4AD8A]" : "text-[#F4EFEA]/75 hover:text-[#F4EFEA]"}`
                          }
                          data-testid="menu-arch-lang-link"
                        >
                          <span aria-hidden="true" className="inline-block bg-[#C4AD8A]/80 editorial-diamond editorial-diamond--small" />
                          <span>{isThai ? "ภาษาสถาปัตยกรรม" : "ARCHITECTURAL LANGUAGE"}</span>
                        </NavLink>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </nav>

            <div className="mt-12 flex flex-wrap items-center justify-between gap-6 border-t border-[rgba(244,239,234,0.25)] pt-8">
              <Link
                to={to("/enquiry")}
                onClick={onClose}
                className={`btn-outline-luxury font-editorial-sans ${
                  isThai ? "tracking-normal leading-[1.6]" : ""
                }`}
                data-testid="menu-enquire-link"
              >
                <span>{t.nav.enquiry}</span>
              </Link>

              <Link
                to={alternate}
                hrefLang={lang === "th" ? "en" : "th"}
                onClick={onClose}
                aria-label={t.nav.switchLabel}
                className="inline-flex min-h-[44px] items-center gap-2 font-editorial-sans text-[12px] font-normal uppercase tracking-[0.22em] text-[#F4EFEA]"
                data-testid="menu-language-link"
              >
                <span className={lang === "en" ? "font-medium text-[#F4EFEA]" : "opacity-55"}>EN</span>
                <span aria-hidden="true" className="opacity-45">/</span>
                <span className={lang === "th" ? "font-medium text-[#F4EFEA]" : "opacity-55"}>TH</span>
              </Link>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
