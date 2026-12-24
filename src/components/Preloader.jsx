import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { PrimaryLogo } from "@/components/Logo";
import { useEntranceCurtain } from "@/hooks/useImmersiveMotion";

/**
 * Simplified quiet-monograph entrance curtain (Candidate D).
 * Minimal logo presentation, swift settle, zero ticking counters or visual noise.
 */
export default function Preloader() {
  const { pathname } = useLocation();
  const isHome = pathname === "/" || pathname === "/th" || pathname === "/th/";
  const { phase, visible, dismiss, skip } = useEntranceCurtain(isHome);

  useEffect(() => {
    if (!visible || phase !== "open") return undefined;

    let cancelled = false;
    const minTimer = new Promise((resolve) => window.setTimeout(resolve, 340));
    const fontsReady = document.fonts?.ready?.catch(() => undefined) ?? Promise.resolve();

    Promise.all([minTimer, fontsReady]).then(() => {
      if (!cancelled) dismiss();
    });

    const onKeyDown = (e) => {
      if (e.key === "Escape") skip();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      cancelled = true;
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
      className="ch-curtain fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#4A3B34] px-6 text-[#F7F2EA]"
    >
      <div className="relative z-10 flex flex-col items-center">
        <p className="mb-5 font-editorial-sans text-[10px] font-medium uppercase tracking-[0.3em] text-[#C4AD8A]">
          KHAO YAI · THAILAND
        </p>
        <PrimaryLogo dark className="h-18 w-auto sm:h-22" />
        <span aria-hidden="true" className="mt-7 block bg-[#C4AD8A] editorial-diamond editorial-diamond--small" />
      </div>

      <button
        type="button"
        onClick={skip}
        data-testid="preloader-skip"
        className={`absolute bottom-7 right-7 z-10 border-b border-[#D8D0C5]/40 pb-1 font-editorial-sans text-[11px] text-[#D8D0C5] transition-colors duration-200 hover:border-[#F7F2EA] hover:text-[#F7F2EA] focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#F7F2EA] focus-visible:outline-offset-4 ${
          isThai ? "tracking-normal" : "uppercase tracking-[0.2em]"
        }`}
      >
        {isThai ? "ข้าม ↗" : "Skip ↗"}
      </button>
    </div>
  );
}
