import React, { useEffect, useRef, useState } from "react";

type CursorState = "default" | "interactive" | "media" | "hidden";

function normalizeMediaLabel(raw: string | null): string {
  const upper = (raw || "").trim().toUpperCase();
  if (upper === "FLOOR PLAN" || upper === "PLAN") return "FLOOR PLAN";
  if (upper === "VIEW PLATE" || upper === "VIEW" || upper === "PLATE") return "VIEW PLATE";
  return "EXPLORE";
}

export const CrestonCursor: React.FC = () => {
  const cursorRef = useRef<HTMLDivElement>(null);
  const visibleRef = useRef(false);
  const [cursorState, setCursorState] = useState<CursorState>("default");
  const [badgeLabel, setBadgeLabel] = useState("EXPLORE");
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      !window.matchMedia("(pointer: fine)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return undefined;
    }

    document.documentElement.classList.add("creston-custom-cursor");

    let mouseX = -100;
    let mouseY = -100;
    let curX = -100;
    let curY = -100;
    let animationFrameId = 0;

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      if (!visibleRef.current) {
        visibleRef.current = true;
        curX = mouseX;
        curY = mouseY;
        setIsVisible(true);
      }

      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, iframe, [contenteditable='true'], [data-native-cursor]")) {
        setCursorState("hidden");
        return;
      }

      const customZone = target?.closest("[data-cursor]") as HTMLElement | null;
      const interactiveEl = target?.closest('a, button, [role="button"], label[for]');

      if (customZone) {
        const mode = customZone.getAttribute("data-cursor");
        if (mode === "explore" || mode === "media" || customZone.hasAttribute("data-cursor-label")) {
          setBadgeLabel(normalizeMediaLabel(customZone.getAttribute("data-cursor-label")));
          setCursorState("media");
        } else {
          setCursorState("interactive");
        }
      } else if (interactiveEl) {
        setCursorState("interactive");
      } else {
        setCursorState("default");
      }
    };

    const onMouseLeave = () => {
      visibleRef.current = false;
      setIsVisible(false);
    };

    const render = () => {
      curX += (mouseX - curX) * 0.22;
      curY += (mouseY - curY) * 0.22;

      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${curX}px, ${curY}px, 0)`;
      }
      animationFrameId = requestAnimationFrame(render);
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);
    animationFrameId = requestAnimationFrame(render);

    return () => {
      document.documentElement.classList.remove("creston-custom-cursor");
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseleave", onMouseLeave);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  if (!isVisible || cursorState === "hidden") return null;

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className={`pointer-events-none fixed left-0 top-0 z-[9999] flex items-center justify-center rounded-none border border-[#4A3B34] transition-[width,height,margin,background-color,color,padding] duration-200 ease-out ${
        cursorState === "media"
          ? "-ml-[54px] -mt-[16px] h-[32px] min-w-[108px] bg-[#F7F2EA] px-3 text-[#4A3B34]"
          : cursorState === "interactive"
            ? "-ml-[8px] -mt-[8px] h-[16px] w-[16px] bg-[#4A3B34]/12"
            : "-ml-[6px] -mt-[6px] h-[12px] w-[12px] bg-transparent"
      }`}
    >
      {cursorState === "media" && (
        <span className="whitespace-nowrap font-editorial-sans text-[10px] font-medium uppercase tracking-[0.18em]">
          {badgeLabel}
        </span>
      )}
    </div>
  );
};

export default CrestonCursor;
