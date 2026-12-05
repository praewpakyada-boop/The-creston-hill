import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { PrimaryLogo } from "@/components/Logo";
import { KINETIC_EASE } from "@/lib/editorialMotion";

function resolveRouteLabel(pathname, isThai) {
  const clean = pathname.replace(/^\/th(?=\/|$)/, "") || "/";
  if (clean === "/" || clean === "/home") return isThai ? "หน้าแรก" : "THE ESTATE";
  if (clean.startsWith("/legacy")) return isThai ? "ปรัชญาโครงการ" : "THE LEGACY";
  if (clean.startsWith("/masterplan") || clean.startsWith("/collections/land"))
    return isThai ? "ผังแม่บทและแปลงที่ดิน" : "MASTERPLAN";
  if (clean.startsWith("/collections/creston-i")) return "CRESTON I";
  if (clean.startsWith("/collections/creston-ii")) return "CRESTON II";
  if (clean.startsWith("/collections/creston-iii")) return "CRESTON III";
  if (clean.startsWith("/collections/creston-iv")) return "CRESTON IV";
  if (clean.startsWith("/collections")) return isThai ? "คอลเลกชัน" : "COLLECTIONS";
  if (clean.startsWith("/lifestyles")) return isThai ? "ไลฟ์สไตล์และแกลเลอรี" : "LIFESTYLE & GALLERY";
  if (clean.startsWith("/location")) return isThai ? "ทำเลที่ตั้ง" : "LOCATION";
  if (clean.startsWith("/journal")) return isThai ? "บันทึกจากหุบเขา" : "THE JOURNAL";
  if (clean.startsWith("/enquiry") || clean.startsWith("/enquire"))
    return isThai ? "ติดต่อสอบถาม" : "PRIVATE ENQUIRY";
  return isThai ? "เดอะ เครสตัน ฮิลล์" : "THE CRESTON HILL";
}

export default function RouteTransitionLoader() {
  const { pathname } = useLocation();
  const reduce = useReducedMotion();
  const isFirstRender = useRef(true);
  const prevPathRef = useRef(pathname);
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const [label, setLabel] = useState("");

  useEffect(() => {
    // Skip very first page mount (initial load is handled by Preloader)
    if (isFirstRender.current) {
      isFirstRender.current = false;
      prevPathRef.current = pathname;
      return undefined;
    }

    if (prevPathRef.current === pathname) return undefined;
    prevPathRef.current = pathname;

    // Keep admin / editor tools snappy
    if (pathname.startsWith("/edit") || pathname.startsWith("/admin")) return undefined;

    const isThai = pathname.startsWith("/th");
    setLabel(resolveRouteLabel(pathname, isThai));
    setProgress(24);
    setVisible(true);

    let cancelled = false;
    const tick = window.setInterval(() => {
      setProgress((prev) => (prev >= 96 ? 96 : prev + 24));
    }, 45);

    // Brisk, youthful Awwwards curtain wipe hold
    const holdMs = reduce ? 120 : 280;
    const doneTimer = window.setTimeout(() => {
      if (cancelled) return;
      window.clearInterval(tick);
      setProgress(100);
      window.setTimeout(() => {
        if (!cancelled) setVisible(false);
      }, reduce ? 40 : 95);
    }, holdMs);

    return () => {
      cancelled = true;
      window.clearInterval(tick);
      window.clearTimeout(doneTimer);
    };
  }, [pathname, reduce]);

  const isThai = pathname.startsWith("/th");

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="route-loading-curtain"
          role="status"
          aria-live="polite"
          aria-label={isThai ? "กำลังเปิดหน้าเว็บไซต์" : "Loading page"}
          data-testid="route-transition-loader"
          initial={
            reduce
              ? { opacity: 0 }
              : { clipPath: "inset(100% 0% 0% 0%)", opacity: 1 }
          }
          animate={
            reduce
              ? { opacity: 1 }
              : { clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }
          }
          exit={
            reduce
              ? { opacity: 0 }
              : { clipPath: "inset(0% 0% 100% 0%)", opacity: 1 }
          }
          transition={
            reduce
              ? { duration: 0.14 }
              : { duration: 0.42, ease: KINETIC_EASE }
          }
          className="fixed inset-0 z-[95] flex flex-col items-center justify-center overflow-hidden bg-[#3A2E28] px-6 text-[#F7F2EA] will-change-[clip-path]"
        >
          {/* Crisp Champagne Top Edge Accent */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#C4AD8A]/70 to-transparent"
          />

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

          <div className="relative z-10 flex flex-col items-center">
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -14, scale: 0.98 }}
              transition={{ duration: 0.34, ease: KINETIC_EASE }}
              className="flex flex-col items-center"
            >
              <PrimaryLogo dark className="h-14 w-auto opacity-95 sm:h-16" />

              {/* Masked kinetic chapter label */}
              <div className="mt-6 overflow-hidden py-1">
                <motion.p
                  initial={reduce ? false : { y: "105%" }}
                  animate={{ y: "0%" }}
                  exit={reduce ? { opacity: 0 } : { y: "-105%" }}
                  transition={{ duration: 0.36, ease: KINETIC_EASE, delay: 0.04 }}
                  className={`font-display font-light text-[#F7F2EA] ${
                    isThai
                      ? "text-[22px] tracking-normal sm:text-[26px]"
                      : "text-[24px] uppercase tracking-[0.22em] sm:text-[30px]"
                  }`}
                >
                  {label}
                </motion.p>
              </div>

              <div className="mt-6 flex items-center gap-3.5">
                <div className="h-px w-36 overflow-hidden bg-[#F7F2EA]/18">
                  <div
                    aria-hidden="true"
                    style={{ width: `${progress}%` }}
                    className="h-full bg-[#C4AD8A] transition-[width] duration-150 ease-out"
                  />
                </div>
                <span className="font-editorial-sans text-[11px] tracking-[0.2em] text-[#C4AD8A] tabular-nums">
                  {String(progress).padStart(2, "0")}
                </span>
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
