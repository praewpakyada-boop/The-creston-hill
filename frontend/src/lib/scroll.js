// Holds the Lenis smooth-scroll instance so overlays can pause page scrolling.
let lenis = null;

export const setLenis = (instance) => {
  lenis = instance;
};

export function lockScroll(locked) {
  document.documentElement.style.overflow = locked ? "hidden" : "";
  if (lenis) locked ? lenis.stop() : lenis.start();
}
