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

export interface ScrollStaggerContainerOptions {
  stagger?: number;
  delayChildren?: number;
  reducedMotion?: boolean;
}

export interface ScrollStaggerItemOptions {
  kind?: "text" | "image";
  y?: number;
  scale?: number;
  duration?: number;
  reducedMotion?: boolean;
}

/**
 * Framer Motion parent variants for scroll-triggered staggered text & image groups.
 * Strictly renders visible immediately with zero stagger when reduced motion is enabled.
 */
export function getScrollStaggerContainerVariants({
  stagger = IMMERSIVE_TOKENS.staggerStep,
  delayChildren = 0.04,
  reducedMotion = false,
}: ScrollStaggerContainerOptions = {}) {
  if (reducedMotion) {
    return {
      hidden: { opacity: 1 },
      visible: {
        opacity: 1,
        transition: { staggerChildren: 0, delayChildren: 0, duration: 0 },
      },
    };
  }

  return {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: stagger,
        delayChildren,
      },
    },
  };
}

/**
 * Framer Motion child item variants for gentle scroll-triggered text or architectural image fades.
 * Uses GPU-composited opacity & transform only, and renders statically under reduced motion.
 */
export function getScrollStaggerItemVariants({
  kind = "text",
  y,
  scale,
  duration,
  reducedMotion = false,
}: ScrollStaggerItemOptions = {}) {
  const isImage = kind === "image";
  const resolvedY = y ?? (isImage ? 14 : 16);
  const resolvedScale = scale ?? (isImage ? 1.025 : 1);
  const resolvedDuration =
    duration ?? (isImage ? IMMERSIVE_TOKENS.imageRevealDuration : IMMERSIVE_TOKENS.typeRevealDuration);

  if (reducedMotion) {
    return {
      hidden: { opacity: 1, y: 0, scale: 1 },
      visible: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: { duration: 0 },
      },
    };
  }

  return {
    hidden: { opacity: 0, y: resolvedY, scale: resolvedScale },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: resolvedDuration,
        ease: EDITORIAL_EASE,
      },
    },
  };
}

/**
 * Lightweight subtle scroll-fade props for headings, captions, and secondary editorial blocks.
 */
export function getScrollFadeProps({
  delay = 0,
  y = 12,
  duration = 0.85,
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

export const QUIET_TEXT_VIEWPORT = {
  once: true,
  amount: 0.12,
  margin: "0px 0px -24px 0px",
} as const;

/**
 * Quiet-luxury editorial text block reveal:
 * Subtle vertical glide (14px -> 0) and gentle opacity fade over 880ms with expo-out deceleration.
 * Strictly renders statically at full opacity when prefers-reduced-motion is enabled.
 */
export function getTextRevealProps({
  delay = 0,
  y = 14,
  duration = 0.88,
  reducedMotion = false,
}: ContentRevealOptions = {}) {
  if (reducedMotion) {
    return {
      initial: false as const,
      whileInView: { opacity: 1, y: 0 },
      viewport: QUIET_TEXT_VIEWPORT,
      transition: { duration: 0 },
    };
  }

  return {
    initial: { opacity: 0, y },
    whileInView: { opacity: 1, y: 0 },
    viewport: QUIET_TEXT_VIEWPORT,
    transition: {
      duration,
      ease: EDITORIAL_EASE,
      delay,
    },
  };
}

/**
 * Architectural hairline rule reveal (scaleX 0 -> 1 from left origin).
 * Static full-width line when prefers-reduced-motion is enabled.
 */
export function getHairlineRevealProps({
  delay = 0,
  duration = 0.95,
  reducedMotion = false,
}: Pick<ContentRevealOptions, "delay" | "duration" | "reducedMotion"> = {}) {
  if (reducedMotion) {
    return {
      initial: false as const,
      whileInView: { scaleX: 1, opacity: 1 },
      viewport: EDITORIAL_VIEWPORT,
      transition: { duration: 0 },
    };
  }

  return {
    initial: { scaleX: 0, opacity: 0.35 },
    whileInView: { scaleX: 1, opacity: 1 },
    viewport: EDITORIAL_VIEWPORT,
    transition: {
      duration,
      ease: EDITORIAL_EASE,
      delay,
    },
  };
}

/**
 * Viewport observer configuration tailored for full content sections.
 * Uses amount: "some" so tall editorial sections on mobile or short viewports
 * always trigger smoothly as soon as they cross cleanly into view.
 */
export const SECTION_VIEWPORT = {
  once: true,
  amount: "some" as const,
  margin: "0px 0px -36px 0px",
} as const;

/**
 * Smooth, quiet-luxury section entrance fade-in (opacity 0 -> 1, subtle 14px -> 0 glide)
 * with expo-out deceleration. Renders immediately and statically under prefers-reduced-motion.
 */
export function getSectionRevealProps({
  delay = 0,
  y = 14,
  duration = 0.92,
  reducedMotion = false,
}: ContentRevealOptions = {}) {
  if (reducedMotion) {
    return {
      initial: false as const,
      whileInView: { opacity: 1, y: 0 },
      viewport: SECTION_VIEWPORT,
      transition: { duration: 0 },
    };
  }

  return {
    initial: y === 0 ? { opacity: 0 } : { opacity: 0, y },
    whileInView: y === 0 ? { opacity: 1 } : { opacity: 1, y: 0 },
    viewport: SECTION_VIEWPORT,
    transition: {
      duration,
      ease: EDITORIAL_EASE,
      delay,
    },
  };
}

/**
 * Contemporary Awwwards Winner kinetic timing curve & tactile spring:
 * Crisper initial acceleration with butter-smooth settle for a fresher, younger feel.
 */
export const KINETIC_EASE: readonly [number, number, number, number] = [0.22, 1, 0.36, 1];

export const KINETIC_SPRING = {
  type: "spring" as const,
  stiffness: 380,
  damping: 32,
  mass: 0.78,
} as const;

export interface KineticWordOptions {
  index?: number;
  delay?: number;
  step?: number;
  duration?: number;
  reducedMotion?: boolean;
}

/**
 * Masked word-by-word editorial rise (Awwwards SOTD kinetic typography).
 * Rises out of an overflow mask with a subtle 1.5deg tilt settle; static under reduced motion.
 */
export function getKineticWordProps({
  index = 0,
  delay = 0,
  step = 0.038,
  duration = 0.62,
  reducedMotion = false,
}: KineticWordOptions = {}) {
  if (reducedMotion) {
    return {
      initial: false as const,
      whileInView: { y: "0%", opacity: 1, rotate: 0 },
      viewport: EDITORIAL_VIEWPORT,
      transition: { duration: 0 },
    };
  }

  const safeIndex = Math.max(0, Math.floor(index));
  const wordDelay = Number((delay + Math.min(safeIndex * step, 0.42)).toFixed(3));

  return {
    initial: { y: "108%", opacity: 0.01, rotate: 1.5 },
    whileInView: { y: "0%", opacity: 1, rotate: 0 },
    viewport: EDITORIAL_VIEWPORT,
    transition: {
      duration,
      ease: KINETIC_EASE,
      delay: wordDelay,
    },
  };
}

export interface RouteTransitionOptions {
  y?: number;
  exitY?: number;
  duration?: number;
  exitDuration?: number;
  reducedMotion?: boolean;
}

/**
 * Quiet-luxury Framer Motion page route transition (smooth fade-in + subtle vertical slide).
 * Coordinates cleanly with AnimatePresence mode="wait" and renders immediately without motion
 * when prefers-reduced-motion is enabled.
 */
export function getRouteTransitionProps({
  y = 16,
  exitY = -12,
  duration = 0.44,
  exitDuration = 0.26,
  reducedMotion = false,
}: RouteTransitionOptions = {}) {
  if (reducedMotion) {
    return {
      initial: false as const,
      animate: { opacity: 1, y: 0, transition: { duration: 0 } },
      exit: { opacity: 1, y: 0, transition: { duration: 0 } },
    };
  }

  return {
    initial: { opacity: 0, y },
    animate: {
      opacity: 1,
      y: 0,
      transition: {
        duration,
        ease: EDITORIAL_EASE,
      },
    },
    exit: {
      opacity: 0,
      y: exitY,
      transition: {
        duration: exitDuration,
        ease: KINETIC_EASE,
      },
    },
  };
}


