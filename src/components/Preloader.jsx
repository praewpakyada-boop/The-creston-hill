import { useEffect, useState } from "react";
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

  useEffect(() => {
    if (!visible) return undefined;

    let cancelled = false;
    const finish = () => {
      if (cancelled) return;
      try {
        window.sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        // Ignore storage errors.
      }
      setVisible(false);
    };

    const minTimer = new Promise((resolve) => window.setTimeout(resolve, 420));
    const fontsReady = document.fonts?.ready?.catch(() => undefined) ?? Promise.resolve();
    const docReady =
      document.readyState === "complete"
        ? Promise.resolve()
        : new Promise((resolve) => window.addEventListener("load", resolve, { once: true }));

    // Hard upper cap so initial paint is never blocked by slow third-party resources.
    const maxCap = window.setTimeout(finish, 900);

    Promise.all([minTimer, fontsReady, docReady]).then(() => {
      window.clearTimeout(maxCap);
      finish();
    });

    return () => {
      cancelled = true;
      window.clearTimeout(maxCap);
    };
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="site-preloader"
          role="status"
          aria-label="Loading The Creston Hill"
          data-testid="site-preloader"
          initial={{ opacity: 1 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, transition: { duration: 0.65, ease: EASE } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-espresso px-6 text-porcelain"
        >
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE }}
            className="flex flex-col items-center"
          >
            <PrimaryLogo dark className="h-20 w-auto sm:h-24" />
            <div className="mt-8 h-px w-36 overflow-hidden bg-porcelain/15">
              <motion.span
                aria-hidden="true"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.7, ease: EASE }}
                className="block h-full w-full origin-left bg-mushroom"
              />
            </div>
            <p className="mt-4 text-[12px] font-medium uppercase tracking-[0.3em] text-champagne/85">
              KHAO YAI · THAILAND
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
