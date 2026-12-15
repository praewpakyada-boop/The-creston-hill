import React, { useEffect, useRef, useState } from "react";

type CursorState = "default" | "emblem" | "explore" | "hidden";

const MOUNTAIN_PATHS = (
  <>
    <path
      d="M4 51.5C18 51.2 44 51.4 58 51.6C60.5 51.6 61.5 53.4 59 53.8C44 54.1 18 54 4 53.7C1.5 53.6 1.5 51.5 4 51.5Z"
      fill="currentColor"
    />
    <path
      d="M52 38.5C64 31.5 76 21.8 84 14.2C86.2 12.1 88.5 12.2 90.5 14.3L94.8 18.8C101.5 12.4 108.5 5.6 113.5 1.8C115.6 0.2 117.8 0.3 119.8 2.1L132.5 15.2L139.2 9.4C141.4 7.5 143.6 7.6 145.6 9.6C157.5 21.4 173.8 34.2 192.5 42.8C205.5 48.6 221 50.8 236 51.5C238.5 51.6 238.5 53.8 236 53.9C208 54.4 152 54.5 92 54.1C84 54.1 78.5 53.5 76.5 52.6C75.2 52 75.8 50.8 77.8 50.4C94 47.4 118 45.2 134 43.2C136.8 42.8 137.2 40.4 134.2 39.8C114 37.8 78 38.2 53 39.6C51.2 39.7 50.6 39.3 52 38.5Z"
      fill="currentColor"
    />
  </>
);

export const CrestonCursor: React.FC = () => {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const visibleRef = useRef(false);
  const [cursorState, setCursorState] = useState<CursorState>("default");
  const [exploreSubLabel, setExploreSubLabel] = useState("VIEW");
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      window.matchMedia("(pointer: coarse)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return undefined;
    }

    document.documentElement.classList.add("creston-custom-cursor");

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let animationFrameId = 0;

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      if (!visibleRef.current) {
        visibleRef.current = true;
        ringX = mouseX;
        ringY = mouseY;
        setIsVisible(true);
      }

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      }

      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, iframe, [data-native-cursor]")) {
        setCursorState("hidden");
        return;
      }

      const customZone = target?.closest("[data-cursor]") as HTMLElement | null;
      const interactiveEl = target?.closest('a, button, [role="button"], label[for]');

      if (customZone) {
        const mode = customZone.getAttribute("data-cursor") as CursorState;
        const sub = customZone.getAttribute("data-cursor-label") || "VIEW";
        setExploreSubLabel(sub);
        setCursorState(mode || "emblem");
      } else if (interactiveEl) {
        setCursorState("emblem");
      } else {
        setCursorState("default");
      }
    };

    const onMouseLeave = () => {
      visibleRef.current = false;
      setIsVisible(false);
    };

    const render = () => {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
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
    <>
      {/* Exact click hotspot dot (Default state only — clean borderless off-white dot) */}
      <div
        ref={dotRef}
        aria-hidden="true"
        className={`pointer-events-none fixed left-0 top-0 z-[9999] -ml-[4.5px] -mt-[4.5px] h-[9px] w-[9px] rounded-full bg-[#F5F0E6] shadow-[0_1px_5px_rgba(42,30,27,0.42)] transition-opacity duration-200 ${
          cursorState === "default" ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Borderless Off-White Mountain Emblem / Borderless Frosted Explore Badge */}
      <div
        ref={ringRef}
        aria-hidden="true"
        className={`pointer-events-none fixed left-0 top-0 z-[9998] flex items-center justify-center rounded-full transition-[width,height,margin,background-color,opacity,box-shadow] duration-300 ease-out ${
          cursorState === "default"
            ? "-ml-[4.5px] -mt-[4.5px] h-[9px] w-[9px] opacity-0"
            : cursorState === "emblem"
              ? "-ml-[18px] -mt-[10px] h-[20px] w-[36px] text-[#F5F0E6] drop-shadow-[0_1px_5px_rgba(32,22,17,0.55)]"
              : "-ml-[36px] -mt-[36px] h-[72px] w-[72px] bg-[#F5F0E6]/92 text-[#2A1E1B] shadow-[0_6px_24px_rgba(42,30,27,0.14)] backdrop-blur-md"
        }`}
      >
        {cursorState === "emblem" && (
          <svg
            width="34"
            height="11"
            viewBox="0 0 240 60"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {MOUNTAIN_PATHS}
          </svg>
        )}

        {cursorState === "explore" && (
          <div className="relative flex h-full w-full items-center justify-center">
            <svg
              viewBox="0 0 100 100"
              className="absolute inset-0 h-full w-full"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <path id="creston-cursor-top-arc" d="M 18,50 A 32,32 0 1,1 82,50" />
                <path id="creston-cursor-bottom-arc" d="M 18,52 A 32,32 0 0,0 82,52" />
              </defs>
              <text
                fill="currentColor"
                fontSize="9.5"
                fontWeight="500"
                letterSpacing="2.4"
                className="font-editorial-sans uppercase"
              >
                <textPath href="#creston-cursor-top-arc" startOffset="50%" textAnchor="middle">
                  EXPLORE
                </textPath>
              </text>
              <text
                fill="currentColor"
                fontSize="8.8"
                fontWeight="500"
                letterSpacing="2"
                opacity="0.78"
                className="font-editorial-sans uppercase"
              >
                <textPath href="#creston-cursor-bottom-arc" startOffset="50%" textAnchor="middle">
                  {exploreSubLabel}
                </textPath>
              </text>
            </svg>
            <svg
              width="28"
              height="9"
              viewBox="0 0 240 60"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="relative z-10"
            >
              {MOUNTAIN_PATHS}
            </svg>
          </div>
        )}
      </div>
    </>
  );
};

export default CrestonCursor;
