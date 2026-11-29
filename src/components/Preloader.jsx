import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { PrimaryLogo } from "@/components/Logo";
import { useEntranceCurtain } from "@/hooks/useImmersiveMotion";

export default function Preloader() {
  const { pathname } = useLocation();
  const isHome = pathname === "/" || pathname === "/th" || pathname === "/th/";
  const { phase, visible, dismiss, skip } = useEntranceCurtain(isHome);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!visible || phase !== "open") return undefined;

    let cancelled = false;
    const tick = window.setInterval(() => {
      setProgress((prev) => (prev >= 92 ? 92 : prev + 10));
    }, 60);

    const minTimer = new Promise((resolve) => window.setTimeout(resolve, 680));
    const fontsReady = document.fonts?.ready?.catch(() => undefined) ?? Promise.resolve();
    const docReady =
      document.readyState === "complete"
        ? Promise.resolve()
        : new Promise((resolve) => window.addEventListener("load", resolve, { once: true }));

    Promise.all([minTimer, fontsReady, docReady]).then(() => {
      if (cancelled) return;
      setProgress(100);
      window.setTimeout(() => {
        if (!cancelled) dismiss();
      }, 100);
    });

    const onKeyDown = (e) => {
      if (e.key === "Escape") skip();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      cancelled = true;
      window.clearInterval(tick);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [visible, phase, dismiss, skip]);

  if (!visible) return null;

  const isThai = pathname.startsWith("/th");

  return (
    <div
      role="status"
      aria-label={isThai ? "กำลังเปิดหน้าเว็บไซต์ เดอะ เครสตัน ฮิลล์" : "Loading The Creston Hill"}
      data-testid="site-preloader"
      data-curtain-phase={phase}
      className="ch-curtain fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#351712] px-6 text-[#F7F3E8]"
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
      </div>

      <button
        type="button"
        onClick={skip}
        data-testid="preloader-skip"
        className={`absolute bottom-7 right-7 z-10 border-b border-[#D8D0C5]/40 pb-1 font-editorial-sans text-[11px] text-[#D8D0C5] transition-colors duration-200 hover:border-[#F7F3E8] hover:text-[#F7F3E8] focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#F7F3E8] focus-visible:outline-offset-4 ${
          isThai ? "tracking-normal" : "uppercase tracking-[0.2em]"
        }`}
      >
        {isThai ? "ข้าม ↗" : "Skip Intro ↗"}
      </button>
    </div>
  );
}
