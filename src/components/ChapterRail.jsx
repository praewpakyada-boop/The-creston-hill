import { useEffect, useState } from "react";

/**
 * Awwwards-inspired ultra-minimal 1px architectural chapter rail.
 * Visible on xl+ desktop viewports only; alternates left / right across pages
 * and allows calm one-click navigation across page sections.
 */
export default function ChapterRail({ chapters = [], side = "right" }) {
  const [activeId, setActiveId] = useState(chapters[0]?.id || "");
  const isLeft = side === "left";
  const [ordered, setOrdered] = useState(chapters);
  useEffect(() => {
    const sync = () => {
      const next = [...chapters].sort((a, b) => {
        const left = document.getElementById(a.id), right = document.getElementById(b.id);
        if (!left || !right) return 0;
        return left.compareDocumentPosition(right) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : left === right ? 0 : 1;
      });
      setOrdered(previous => previous.length === next.length && previous.every((item, index) => item.id === next[index].id && item.label === next[index].label) ? previous : next);
    };
    sync();
    const root = document.getElementById("main");
    const observer = new MutationObserver(sync);
    if (root) observer.observe(root, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [chapters]);

  useEffect(() => {
    if (!chapters.length || typeof window === "undefined") return;
    setActiveId(chapters[0]?.id || "");
    const elements = chapters
      .map((c) => document.getElementById(c.id))
      .filter(Boolean);
    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: [0, 0.15, 0.4] },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [chapters]);

  if (!chapters.length) return null;

  return (
    <nav
      aria-label="Page chapters"
      data-testid="home-chapter-rail"
      data-rail-side={side}
      className={`pointer-events-none fixed top-1/2 z-40 hidden -translate-y-1/2 flex-col gap-3.5 xl:flex ${
        isLeft ? "left-3 items-start" : "right-3 items-end"
      }`}
    >
      {ordered.map((chapter, idx) => {
        const isActive = activeId === chapter.id;
        const tick = (
          <span
            aria-hidden="true"
            className={`block h-px transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              isActive
                ? "w-5 bg-[#4A3B34]"
                : "w-2.5 bg-[#81736A]/65 group-hover:w-5 group-hover:bg-[#4A3B34]"
            }`}
          />
        );
        const pill = (
          <span
            className={`pointer-events-none rounded-sm border border-[#D8D0C5]/80 bg-[#F7F2EA]/96 px-2.5 py-1 font-editorial-sans text-[10px] uppercase tracking-[0.2em] text-[#4A3B34] shadow-[0_8px_24px_-12px_rgba(74,59,52,0.28)] backdrop-blur-xs transition-all duration-300 ${
              isLeft
                ? "-translate-x-1.5 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
                : "translate-x-1.5 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
            }`}
          >
            {String(idx + 1).padStart(2, "0")} · {chapter.label}
          </span>
        );

        return (
          <button
            key={chapter.id}
            type="button"
            onClick={() => {
              const target = document.getElementById(chapter.id);
              target?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
            }}
            aria-label={`${String(idx + 1).padStart(2, "0")} ${chapter.label}`}
            aria-current={isActive ? "true" : undefined}
            className="group pointer-events-auto flex items-center gap-3 py-1 focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#4A3B34] focus-visible:outline-offset-4"
          >
            {isLeft ? (
              <>
                {tick}
                {pill}
              </>
            ) : (
              <>
                {pill}
                {tick}
              </>
            )}
          </button>
        );
      })}
    </nav>
  );
}
