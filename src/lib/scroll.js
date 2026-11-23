// Holds the Lenis smooth-scroll instance so overlays can pause page scrolling.
let lenis = null;
let isLocked = false;
let prevHtmlOverflow = "";
let prevBodyOverscroll = "";

export const setLenis = (instance) => {
  lenis = instance;
};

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
