import { useEffect, type RefObject } from "react";
import Lenis from "lenis";
import { setLenis } from "@/lib/scroll";

const LUXURY_EASE = (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t));

function isNestedScrollable(target: EventTarget | null): boolean {
  let el = target instanceof HTMLElement ? target : null;
  while (el && el !== document.body && el !== document.documentElement) {
    if (
      el.hasAttribute("data-lenis-prevent") ||
      el.hasAttribute("data-lenis-prevent-wheel") ||
      el.tagName === "IFRAME" ||
      el.tagName === "TEXTAREA" ||
      el.tagName === "SELECT" ||
      el.getAttribute("role") === "dialog" ||
      el.getAttribute("aria-modal") === "true"
    ) {
      return true;
    }
    const style = window.getComputedStyle(el);
    const overflowY = style.overflowY;
    if (
      (overflowY === "auto" || overflowY === "scroll") &&
      el.scrollHeight > el.clientHeight + 4
    ) {
      return true;
    }
    el = el.parentElement;
  }
  return false;
}

interface SectionBounds {
  top: number;
  bottom: number;
  height: number;
}

function getPageSections(mainEl: HTMLElement): SectionBounds[] {
  const scrollY = window.scrollY;
  const candidates: HTMLElement[] = [];

  // Collect direct section blocks from the active page wrapper inside <main>
  const rawSections = mainEl.querySelectorAll<HTMLElement>("section");
  rawSections.forEach((sec) => {
    // Skip nested sections (e.g. a section inside another section)
    const parentSection = sec.parentElement?.closest("section");
    if (parentSection && mainEl.contains(parentSection)) return;
    if (sec.offsetHeight < 180) return;
    candidates.push(sec);
  });

  // Include footer as the final calm resting stop
  const footer = document.querySelector<HTMLElement>('footer[data-testid="site-footer"]');
  if (footer && footer.offsetHeight >= 180) {
    candidates.push(footer);
  }

  const bounds = candidates
    .map((el) => {
      const rect = el.getBoundingClientRect();
      const top = Math.max(0, Math.round(rect.top + scrollY));
      const height = Math.round(rect.height);
      return { top, bottom: top + height, height };
    })
    .sort((a, b) => a.top - b.top);

  // Deduplicate stops that sit within 40px of each other
  const merged: SectionBounds[] = [];
  for (const item of bounds) {
    const prev = merged[merged.length - 1];
    if (prev && Math.abs(item.top - prev.top) < 40) {
      prev.bottom = Math.max(prev.bottom, item.bottom);
      prev.height = prev.bottom - prev.top;
    } else {
      merged.push(item);
    }
  }
  return merged;
}

/**
 * Velvet Luxury Scroll (Lenis inertia + Gentle Section Magnetic Dwell).
 * - Smooths mousewheel & trackpad momentum on desktop fine-pointer devices.
 * - Creates a calm resting pause at each section so one deliberate scroll advances
 *   gracefully to the next chapter without rushing past multiple sections.
 * - Tall sections scroll freely inside and step cleanly at their top/bottom boundaries.
 * - Automatically disabled on reduced-motion, touch devices, and editor routes.
 */
export function useLuxuryScroll(
  mainRef: RefObject<HTMLElement | null>,
  routeKey: string,
): void {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const lenis = new Lenis({
      lerp: 0.075,
      wheelMultiplier: 0.82,
      smoothWheel: true,
      syncTouch: false,
      easing: LUXURY_EASE,
    });

    setLenis(lenis);

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    let lockUntil = 0;
    let lastWheelAt = 0;
    let wheelBurstAbsorbed = false;

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (document.documentElement.style.overflow === "hidden") return;
      if (isNestedScrollable(e.target)) return;

      const mainEl = mainRef.current;
      if (!mainEl) return;

      const now = performance.now();
      const gap = now - lastWheelAt;
      lastWheelAt = now;

      // Absorb trailing trackpad/wheel inertia while settling into a section stop
      if (now < lockUntil) {
        e.preventDefault();
        e.stopImmediatePropagation();
        wheelBurstAbsorbed = true;
        return;
      }

      // If the user hasn't lifted/paused after a snap burst, keep absorbing tiny inertia tail
      if (wheelBurstAbsorbed && gap < 120 && Math.abs(e.deltaY) < 42) {
        e.preventDefault();
        e.stopImmediatePropagation();
        return;
      }
      wheelBurstAbsorbed = false;

      const delta = e.deltaY;
      if (Math.abs(delta) < 10) return;

      const sections = getPageSections(mainEl);
      if (sections.length < 2) return;

      const scrollY = window.scrollY;
      const vh = window.innerHeight;
      const goingDown = delta > 0;

      // Locate active section index
      let idx = 0;
      for (let i = 0; i < sections.length; i++) {
        if (scrollY + 96 >= sections[i].top) {
          idx = i;
        } else {
          break;
        }
      }

      const current = sections[idx];
      const isCompact = current.height <= vh * 1.18;

      const glideTo = (targetY: number) => {
        e.preventDefault();
        e.stopImmediatePropagation();
        const maxScroll = Math.max(
          0,
          document.documentElement.scrollHeight - window.innerHeight,
        );
        const clamped = Math.min(maxScroll, Math.max(0, targetY));
        lockUntil = now + 960;
        wheelBurstAbsorbed = true;
        lenis.scrollTo(clamped, {
          duration: 1.15,
          easing: LUXURY_EASE,
          lock: false,
        });
      };

      if (goingDown) {
        const next = sections[idx + 1];
        if (!next) return;

        // Compact section: step cleanly to next section and dwell
        if (isCompact) {
          glideTo(next.top);
          return;
        }

        // Tall section: allow free velvet scroll inside, then step cleanly at bottom edge
        if (scrollY + vh >= current.bottom - 36) {
          glideTo(next.top);
        }
      } else {
        const prev = sections[idx - 1];
        if (!prev) {
          if (scrollY > 24 && scrollY < current.top + 80) {
            glideTo(0);
          }
          return;
        }

        const prevTarget =
          prev.height > vh * 1.18 ? Math.max(prev.top, prev.bottom - vh) : prev.top;

        // Compact section: step cleanly back to previous section and dwell
        if (isCompact) {
          glideTo(prevTarget);
          return;
        }

        // Tall section: allow free velvet scroll inside, then step cleanly at top edge
        if (scrollY <= current.top + 36) {
          glideTo(prevTarget);
        }
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false, capture: true });

    return () => {
      window.removeEventListener("wheel", onWheel, { capture: true });
      window.cancelAnimationFrame(rafId);
      setLenis(null);
      lenis.destroy();
    };
  }, [mainRef, routeKey]);
}
