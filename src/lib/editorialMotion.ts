/**
 * THE CRESTON HILL — R07 Immersive Motion Tokens & Choreography.
 * Centralised single source of truth aligned with src/styles/tokens.css.
 * GPU-composited transform & opacity only; static fallback under prefers-reduced-motion.
 */
export const EDITORIAL_EASE: readonly [number, number, number, number] = [0.22, 1, 0.36, 1];

export const IMMERSIVE_TOKENS = {
  curtainDuration: 1.05,        // 1,050 ms (spec: 900–1,200 ms)
  curtainExitDuration: 0.95,    // 950 ms   (spec: 900–1,200 ms)
  pageTransitionDuration: 0.48, // 480 ms   (spec: 400–600 ms)
  imageRevealDuration: 0.9,     // 900 ms   (spec: 800–1,000 ms)
  typeRevealDuration: 0.7,      // 700 ms   (spec: 600–800 ms)
  staggerStep: 0.1,             // 100 ms   (spec: 80–120 ms)
  hoverScale: 1.035,            // 1.00 -> 1.035 max
  maxParallaxPercent: 4,        // ±4% max displacement
} as const;

export const EDITORIAL_VIEWPORT = {
  once: true,
  amount: "some",
  margin: "0px 0px -48px 0px",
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
 * Restrained architectural stagger delay (100 ms step, capped at 360 ms).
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
 * Typography & editorial content reveal: 22px -> 0 over 700ms with cubic-bezier(0.22, 1, 0.36, 1).
 */
export function getContentRevealProps({
  delay = 0,
  y = 22,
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
 * Architectural image mask reveal: 900ms subtle clip-path unmask + restrained 1.035 -> 1.00 settle.
 */
export function getImageRevealProps({
  delay = 0,
  y = 18,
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
    initial: { opacity: 0, y, scale, clipPath: "inset(6% 0% 0% 0%)" },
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
