import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { PrimaryLogo } from "@/components/Logo";
import { EASE } from "@/components/motion";

const SESSION_KEY = "tch_preloader_shown";

function shouldSkipPreloader() {
  if (typeof window === "undefined") return true;
  const params = new URLSearchParams(window.location.search);
  if (params.get("autostart") === "1") return true;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
  try {
    if (window.sessionStorage.getItem(SESSION_KEY) === "1") return true;
  } catch {
    // Ignore restricted storage environments.
  }
  return false;
}

export default function Preloader() {
  const reduce = useReducedMotion();
  const [visible, setVisible] = useState(() => !shouldSkipPreloader());
  const [skipped, setSkipped] = useState(false);
  const [progress, setProgress] = useState(0);

  const dismiss = useCallback((immediate = false) => {
    try {
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Ignore storage errors.
    }
    if (immediate) setSkipped(true);
    setVisible(false);
  }, []);

  useEffect(() => {
    if (!visible) return undefined;

    let cancelled = false;
    const finish = () => {
      if (cancelled) return;
      setProgress(100);
      window.setTimeout(() => {
        if (!cancelled) dismiss();
      }, 140);
    };

    const tick = window.setInterval(() => {
      setProgress((prev) => (prev >= 92 ? 92 : prev + 8));
    }, 65);

    const minTimer = new Promise((resolve) => window.setTimeout(resolve, 720));
    const fontsReady = document.fonts?.ready?.catch(() => undefined) ?? Promise.resolve();
    const docReady =
      document.readyState === "complete"
        ? Promise.resolve()
        : new Promise((resolve) => window.addEventListener("load", resolve, { once: true }));

    // Strict R07 900-1200ms motion standard upper cap (1,050ms) so initial paint is never delayed.
    const maxCap = window.setTimeout(finish, 1050);

    Promise.all([minTimer, fontsReady, docReady]).then(() => {
      window.clearTimeout(maxCap);
      finish();
    });

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        window.clearTimeout(maxCap);
        dismiss();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      cancelled = true;
      window.clearInterval(tick);
      window.clearTimeout(maxCap);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [visible, dismiss]);

  const isThai = typeof window !== "undefined" && window.location.pathname.startsWith("/th");

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="site-preloader"
          role="status"
          aria-label={isThai ? "กำลังเปิดหน้าเว็บไซต์ เดอะ เครสตัน ฮิลล์" : "Loading The Creston Hill"}
          data-testid="site-preloader"
          initial={{ opacity: 1, y: "0%" }}
          exit={
            reduce || skipped
              ? { opacity: 0, transition: { duration: skipped ? 0.16 : 0 } }
              : { y: "-100%", transition: { duration: 0.95, ease: EASE } }
          }
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#351712] px-6 text-[#F7F3E8]"
        >
          {/* Subtle Khao Yai valley contour hairlines */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 900"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
          >
            <path d="M0 640 Q 360 470 720 560 T 1440 490" fill="none" stroke="#C4AD8A" strokeWidth="0.75" />
            <path d="M0 720 Q 420 560 840 630 T 1440 580" fill="none" stroke="#C4AD8A" strokeWidth="0.6" />
          </svg>

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE }}
            className="relative z-10 flex flex-col items-center"
          >
            <p className="mb-6 font-editorial-sans text-[10px] font-medium uppercase tracking-[0.32em] text-[#C4AD8A]">
              KHAO YAI · THAILAND
            </p>
            <PrimaryLogo dark className="h-20 w-auto sm:h-24" />
            <div className="mt-8 h-px w-44 overflow-hidden bg-[#F7F3E8]/15">
              <div
                aria-hidden="true"
                style={{ width: `${progress}%` }}
                className="h-full bg-[#C4AD8A] transition-[width] duration-150 ease-out"
              />
            </div>
            <span className="mt-3 font-display text-[15px] tracking-[0.2em] text-[#D8D0C5] tabular-nums">
              {String(progress).padStart(2, "0")}
            </span>
          </motion.div>

          <button
            type="button"
            onClick={() => dismiss(true)}
            data-testid="preloader-skip"
            className={`absolute bottom-7 right-7 z-10 border-b border-[#D8D0C5]/40 pb-1 font-editorial-sans text-[11px] text-[#D8D0C5] transition-colors duration-200 hover:border-[#F7F3E8] hover:text-[#F7F3E8] focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#F7F3E8] focus-visible:outline-offset-4 ${
              isThai ? "tracking-normal" : "uppercase tracking-[0.2em]"
            }`}
          >
            {isThai ? "ข้าม ↗" : "Skip Intro ↗"}
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
