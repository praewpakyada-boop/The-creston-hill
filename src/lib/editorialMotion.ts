/**
 * THE CRESTON HILL — R07 Immersive Motion Tokens & Choreography.
 * Centralised single source of truth aligned with src/styles/tokens.css.
 * GPU-composited transform & opacity only; static fallback under prefers-reduced-motion.
 */
export const EDITORIAL_EASE: readonly [number, number, number, number] = [0.16, 1, 0.3, 1];

export const IMMERSIVE_TOKENS = {
  curtainDuration: 1.15,        // 1,150 ms — unhurried velvet curtain
  curtainExitDuration: 1.0,     // 1,000 ms
  pageTransitionDuration: 0.65, // 650 ms   — graceful cross-dissolve
  imageRevealDuration: 1.25,    // 1,250 ms — slow architectural unmask
  typeRevealDuration: 1.05,     // 1,050 ms — weightless editorial glide
  staggerStep: 0.11,            // 110 ms   — unhurried wave
  hoverScale: 1.035,            // 1.00 -> 1.035 max
  maxParallaxPercent: 4,        // ±4% max displacement
} as const;

export const EDITORIAL_VIEWPORT = {
  once: true,
  amount: 0.08,
  margin: "0px 0px 40px 0px",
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
 * Restrained architectural stagger delay (110 ms step, capped at 360 ms).
 */
export function getStaggerDelay(
  index: number,
  step: number = IMMERSIVE_TOKENS.staggerStep,
  maxDelay = 0.36,
): number {
  const safeIndex = Math.max(0, Math.floor(index));
  return Number(Math.min(safeIndex * step, maxDelay).toFixed(3));
}

/**
 * Typography & editorial content reveal: subtle 14px -> 0 glide over 1,050ms with luxury expo-out curve.
 */
export function getContentRevealProps({
  delay = 0,
  y = 14,
  duration = IMMERSIVE_TOKENS.typeRevealDuration,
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
 * Architectural image mask reveal: 1,250ms soft veil unmask + gentle 1.035 -> 1.00 settle.
 */
export function getImageRevealProps({
  delay = 0,
  y = 12,
  scale = IMMERSIVE_TOKENS.hoverScale,
  duration = IMMERSIVE_TOKENS.imageRevealDuration,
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
    initial: { opacity: 0, y, scale, clipPath: "inset(3% 0% 0% 0%)" },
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
