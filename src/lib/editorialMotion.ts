/**
 * Bvlgari Residences–inspired Architectural Scroll Choreography.
 * Long expo-out deceleration curve [0.16, 1, 0.3, 1] with measured, unhurried luxury pacing.
 * Strictly motion-only: preserves all Candidate B layouts, Nine Neutrals, typography, and CI.
 */
export const EDITORIAL_EASE: readonly [number, number, number, number] = [0.16, 1, 0.3, 1];

export const EDITORIAL_VIEWPORT = {
  once: true,
  amount: "some",
  margin: "0px 0px -60px 0px",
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
 * Computes a restrained luxury stagger delay capped so longer grids stay cohesive.
 */
export function getStaggerDelay(index: number, step = 0.08, maxDelay = 0.36): number {
  const safeIndex = Math.max(0, Math.floor(index));
  return Number(Math.min(safeIndex * step, maxDelay).toFixed(3));
}

/**
 * Returns Framer Motion scroll-reveal props for editorial copy and content blocks.
 * Unhurried vertical glide (32px -> 0) over 1.05s with expo-out settling.
 */
export function getContentRevealProps({
  delay = 0,
  y = 32,
  duration = 1.05,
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
 * Returns Framer Motion scroll-reveal props for architectural photography containers.
 * Silky upward curtain unmask (clip-path inset 8% -> 0%) paired with slow scale settle.
 */
export function getImageRevealProps({
  delay = 0,
  y = 26,
  scale = 1.06,
  duration = 1.25,
  priority = false,
  reducedMotion = false,
}: ImageRevealOptions = {}) {
  if (priority || reducedMotion) {
    return {
      initial: false as const,
      whileInView: { opacity: 1, y: 0, scale: 1, clipPath: "inset(0% 0% 0% 0%)" },
      viewport: EDITORIAL_VIEWPORT,
      transition: { duration: 0 },
    };
  }

  return {
    initial: { opacity: 0, y, scale, clipPath: "inset(8% 0% 0% 0%)" },
    whileInView: { opacity: 1, y: 0, scale: 1, clipPath: "inset(0% 0% 0% 0%)" },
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
 * Deliberately omits transform properties so CSS focal-point crops, parallax, and hover zooms stay intact.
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
      duration: 1.0,
      ease: EDITORIAL_EASE,
    },
  };
}
