export const EDITORIAL_EASE: readonly [number, number, number, number] = [0.22, 1, 0.36, 1];

export const EDITORIAL_VIEWPORT = {
  once: true,
  amount: "some",
} as const;

export interface ContentRevealOptions {
  delay?: number;
  y?: number;
  duration?: number;
  reducedMotion?: boolean;
}

export interface ImageRevealOptions {
  delay?: number;
  y?: number;
  scale?: number;
  duration?: number;
  priority?: boolean;
  reducedMotion?: boolean;
}

export interface LazyImageFadeOptions {
  priority?: boolean;
  reveal?: boolean;
  reducedMotion?: boolean;
}

/**
 * Computes a restrained stagger delay capped so longer lists never feel sluggish.
 */
export function getStaggerDelay(index: number, step = 0.08, maxDelay = 0.32): number {
  const safeIndex = Math.max(0, Math.floor(index));
  return Number(Math.min(safeIndex * step, maxDelay).toFixed(3));
}

/**
 * Returns Framer Motion scroll-reveal props for editorial copy and content blocks.
 * Design System V5: Fade + 16px upward movement, once only, 400-600ms calm pacing.
 */
export function getContentRevealProps({
  delay = 0,
  y = 16,
  duration = 0.55,
  reducedMotion = false,
}: ContentRevealOptions = {}) {
  if (reducedMotion) {
    return {
      initial: false as const,
      whileInView: { opacity: 1, y: 0 },
      viewport: EDITORIAL_VIEWPORT,
      transition: { duration: 0 },
    };
  }

  return {
    initial: { opacity: 0, y },
    whileInView: { opacity: 1, y: 0 },
    viewport: EDITORIAL_VIEWPORT,
    transition: {
      duration,
      ease: EDITORIAL_EASE,
      delay,
    },
  };
}

/**
 * Returns Framer Motion scroll-reveal props for framed photography containers.
 * Design System V5: Fade + 16px upward movement, once only, zero zoom-scroll.
 */
export function getImageRevealProps({
  delay = 0,
  y = 16,
  scale = 1,
  duration = 0.6,
  priority = false,
  reducedMotion = false,
}: ImageRevealOptions = {}) {
  if (priority || reducedMotion) {
    return {
      initial: false as const,
      whileInView: { opacity: 1, y: 0, scale: 1 },
      viewport: EDITORIAL_VIEWPORT,
      transition: { duration: 0 },
    };
  }

  return {
    initial: { opacity: 0, y, scale },
    whileInView: { opacity: 1, y: 0, scale: 1 },
    viewport: EDITORIAL_VIEWPORT,
    transition: {
      duration,
      ease: EDITORIAL_EASE,
      delay,
    },
  };
}

/**
 * Opacity-only scroll fade-in for individual <img> elements inside Img.jsx.
 * Deliberately omits transform properties so CSS focal-point crops and hover zooms stay intact.
 */
export function getLazyImageFadeConfig({
  priority = false,
  reveal = true,
  reducedMotion = false,
}: LazyImageFadeOptions = {}) {
  if (priority || !reveal || reducedMotion) {
    return {
      animate: false as const,
      initial: false as const,
      whileInView: undefined,
      viewport: undefined,
      transition: undefined,
    };
  }

  return {
    animate: true as const,
    initial: { opacity: 0 },
    whileInView: { opacity: 1 },
    viewport: { once: true, amount: 0.05 },
    transition: {
      duration: 0.85,
      ease: EDITORIAL_EASE,
    },
  };
}
