import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { PrimaryLogo } from "@/components/Logo";
import { EDITORIAL_EASE } from "@/lib/editorialMotion";

function resolveRouteLabel(pathname, isThai) {
  const clean = pathname.replace(/^\/th(?=\/|$)/, "") || "/";
  if (clean === "/" || clean === "/home") return isThai ? "หน้าแรก" : "THE ESTATE";
  if (clean.startsWith("/legacy")) return isThai ? "ปรัชญาโครงการ" : "PHILOSOPHY";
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
    setProgress(18);
    setVisible(true);

    let cancelled = false;
    const tick = window.setInterval(() => {
      setProgress((prev) => (prev >= 94 ? 94 : prev + 16));
    }, 55);

    const holdMs = reduce ? 180 : 480;
    const doneTimer = window.setTimeout(() => {
      if (cancelled) return;
      window.clearInterval(tick);
      setProgress(100);
      window.setTimeout(() => {
        if (!cancelled) setVisible(false);
      }, reduce ? 60 : 140);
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
          initial={{ opacity: 0.96 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0.16 : 0.42, ease: EDITORIAL_EASE }}
          className="fixed inset-0 z-[95] flex flex-col items-center justify-center overflow-hidden bg-[#4A3B34] px-6 text-[#F7F2EA]"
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

          <div className="relative z-10 flex flex-col items-center">
            <p
              className={`mb-5 font-editorial-sans text-[#C4AD8A] ${
                isThai ? "text-[12px] tracking-normal" : "text-[10px] font-medium uppercase tracking-[0.32em]"
              }`}
            >
              {label}
            </p>
            <PrimaryLogo dark className="h-16 w-auto sm:h-20" />
            <div className="mt-7 h-px w-40 overflow-hidden bg-[#F7F2EA]/15">
              <div
                aria-hidden="true"
                style={{ width: `${progress}%` }}
                className="h-full bg-[#C4AD8A] transition-[width] duration-150 ease-out"
              />
            </div>
            <span className="mt-3 font-display text-[13px] tracking-[0.22em] text-[#D8D0C5] tabular-nums">
              {String(progress).padStart(2, "0")}
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
