import { useEffect, useRef } from "react";
import { Link, NavLink } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { PrimaryLogo } from "@/components/Logo";
import MagneticButton from "@/components/MagneticButton";
import { RollingText } from "@/components/motion";
import { KINETIC_EASE } from "@/lib/editorialMotion";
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

  const navItems = PRIMARY_NAV.filter((item) => item.key !== "journal" || isJournalLive());

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          id="site-menu"
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-label={t.nav.index}
          className="fixed inset-0 z-[60] flex h-dvh flex-col overflow-y-auto overscroll-contain bg-[#3A2E28] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] pt-[env(safe-area-inset-top)] text-[#F7F2EA] will-change-[clip-path]"
          data-cursor-theme="dark"
          initial={reduce ? { opacity: 0 } : { clipPath: "inset(0% 0% 100% 0%)" }}
          animate={reduce ? { opacity: 1 } : { clipPath: "inset(0% 0% 0% 0%)" }}
          exit={reduce ? { opacity: 0 } : { clipPath: "inset(0% 0% 100% 0%)" }}
          transition={{ duration: reduce ? 0.16 : 0.56, ease: KINETIC_EASE }}
          data-testid="site-menu"
        >
          <div className="border-b border-[#A49386]/30">
            <div className="mx-auto grid h-[84px] w-full max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center px-6 sm:px-9 lg:px-12">
              <div />
              <Link
                to={to("/")}
                onClick={onClose}
                aria-label="The Creston Hill — Home"
                className="creston-header-focus flex items-center justify-center transition-opacity duration-200 hover:opacity-85"
              >
                <PrimaryLogo dark className="h-auto w-[96px] max-h-[62px] object-contain" />
              </Link>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className={`group inline-flex min-h-[44px] items-center font-editorial-sans text-[12px] font-normal text-[#F4EFEA] transition-opacity duration-200 hover:opacity-80 ${
                    isThai ? "tracking-normal leading-[1.6]" : "uppercase tracking-[0.22em]"
                  }`}
                  data-testid="menu-close-button"
                >
                  <RollingText>{t.nav.close}</RollingText>
                </button>
              </div>
            </div>
          </div>

          <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-between px-6 py-12 sm:px-9 lg:px-12">
            <nav aria-label={t.nav.index}>
              <ul className="space-y-4 sm:space-y-5">
                {navItems.map((item, idx) => (
                  <li key={item.key} className="overflow-hidden">
                    <motion.div
                      initial={reduce ? false : { y: "105%", opacity: 0 }}
                      animate={{ y: "0%", opacity: 1 }}
                      exit={reduce ? { opacity: 0 } : { y: "35%", opacity: 0 }}
                      transition={{
                        duration: reduce ? 0 : 0.52,
                        ease: KINETIC_EASE,
                        delay: reduce ? 0 : 0.1 + idx * 0.045,
                      }}
                    >
                      <NavLink
                        to={to(item.path)}
                        end={item.path === "/"}
                        onClick={onClose}
                        className={({ isActive }) =>
                          `group relative inline-flex min-h-[44px] items-baseline gap-4 font-display text-[30px] font-light transition-colors duration-300 sm:text-[36px] ${
                            isThai ? "leading-[1.55] tracking-normal" : "leading-[1.16]"
                          } ${isActive ? "text-[#F7F2EA]" : "text-[#F7F2EA]/78 hover:text-[#F7F2EA]"}`
                        }
                        data-testid={`menu-${item.key}-link`}
                      >
                        {({ isActive }) => (
                          <>
                            <span
                              aria-hidden="true"
                              className="font-editorial-sans text-[11px] tracking-[0.2em] text-[#C4AD8A]/85 tabular-nums"
                            >
                              {String(idx + 1).padStart(2, "0")}
                            </span>
                            <span className="relative">
                              <RollingText>{t.nav[item.key]}</RollingText>
                              {isActive && (
                                <span
                                  aria-hidden="true"
                                  className="pointer-events-none absolute inset-x-0 -bottom-[4px] h-px bg-[#C4AD8A]"
                                />
                              )}
                            </span>
                          </>
                        )}
                      </NavLink>
                      {item.key === "collections" && (
                        <div className="mt-2 flex flex-col gap-1.5 pl-9">
                          <NavLink
                            to={to("/collections/land")}
                            onClick={onClose}
                            className={({ isActive }) =>
                              `group inline-flex min-h-[38px] items-center gap-2.5 font-editorial-sans text-[12px] font-medium transition-colors duration-300 ${
                                isThai ? "leading-[1.6] tracking-normal" : "uppercase tracking-[0.2em]"
                              } ${isActive ? "text-[#C4AD8A]" : "text-[#F4EFEA]/75 hover:text-[#F4EFEA]"}`
                            }
                            data-testid="menu-land-collection-link"
                          >
                            <span aria-hidden="true" className="inline-block h-px w-3 bg-[#C4AD8A]/80 transition-all duration-300 group-hover:w-5" />
                            <span>{t.land.editorial.landNavLabel}</span>
                          </NavLink>
                          <NavLink
                            to={to("/legacy#architectural-language")}
                            onClick={onClose}
                            className={({ isActive }) =>
                              `group inline-flex min-h-[38px] items-center gap-2.5 font-editorial-sans text-[12px] font-medium transition-colors duration-300 ${
                                isThai ? "leading-[1.6] tracking-normal" : "uppercase tracking-[0.2em]"
                              } ${isActive ? "text-[#C4AD8A]" : "text-[#F4EFEA]/75 hover:text-[#F4EFEA]"}`
                            }
                            data-testid="menu-arch-lang-link"
                          >
                            <span aria-hidden="true" className="inline-block h-px w-3 bg-[#C4AD8A]/80 transition-all duration-300 group-hover:w-5" />
                            <span>{isThai ? "ภาษาสถาปัตยกรรม" : "ARCHITECTURAL LANGUAGE"}</span>
                          </NavLink>
                        </div>
                      )}
                    </motion.div>
                  </li>
                ))}
              </ul>
            </nav>

            <motion.div
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduce ? 0 : 0.45, ease: KINETIC_EASE, delay: reduce ? 0 : 0.32 }}
              className="mt-12 flex flex-wrap items-center justify-between gap-6 border-t border-[rgba(244,239,234,0.22)] pt-8"
            >
              <MagneticButton>
                <Link
                  to={to("/enquiry")}
                  onClick={onClose}
                  className={`group btn-outline-luxury font-editorial-sans ${
                    isThai ? "tracking-normal leading-[1.6]" : ""
                  }`}
                  data-testid="menu-enquire-link"
                >
                  <RollingText>{isThai ? "สอบถามข้อมูล →" : "ENQUIRE →"}</RollingText>
                </Link>
              </MagneticButton>

              <Link
                to={alternate}
                preventScrollReset
                hrefLang={lang === "th" ? "en" : "th"}
                onClick={onClose}
                aria-label={t.nav.switchLabel}
                className="group inline-flex min-h-[44px] items-center gap-2 font-editorial-sans text-[12px] font-normal uppercase tracking-[0.22em] text-[#F4EFEA]"
                data-testid="menu-language-link"
              >
                <span className={lang === "en" ? "font-medium text-[#F4EFEA]" : "opacity-55 transition-opacity group-hover:opacity-90"}>EN</span>
                <span aria-hidden="true" className="opacity-45">/</span>
                <span className={lang === "th" ? "font-medium text-[#F4EFEA]" : "opacity-55 transition-opacity group-hover:opacity-90"}>TH</span>
              </Link>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
