// Holds the Lenis smooth-scroll instance so overlays can pause page scrolling.
let lenis = null;
let isLocked = false;
let prevHtmlOverflow = "";
let prevBodyOverscroll = "";

export const setLenis = (instance) => {
  lenis = instance;
};

export function scrollToTopImmediate() {
  if (lenis) {
    lenis.scrollTo(0, { immediate: true, force: true });
  }
  if (typeof window !== "undefined") {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }
}

export function scrollToHashTarget(hash) {
  if (typeof document === "undefined" || !hash) return false;
  const id = hash.replace(/^#/, "");
  const target = document.getElementById(id);
  if (!target) return false;
  if (lenis) {
    lenis.scrollTo(target, { immediate: true, force: true });
  } else {
    target.scrollIntoView({ behavior: "instant" });
  }
  return true;
}

export function lockScroll(locked) {
  const next = Boolean(locked);
  if (lenis) {
    next ? lenis.stop() : lenis.start();
  }
  if (typeof document === "undefined" || next === isLocked) return;
  isLocked = next;
  const html = document.documentElement;
  const body = document.body;
  if (next) {
    prevHtmlOverflow = html.style.overflow;
    prevBodyOverscroll = body.style.overscrollBehavior;
    html.style.overflow = "hidden";
    body.style.overscrollBehavior = "none";
  } else {
    html.style.overflow = prevHtmlOverflow;
    body.style.overscrollBehavior = prevBodyOverscroll;
  }
}
