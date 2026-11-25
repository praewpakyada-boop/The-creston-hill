import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import {
  EDITORIAL_EASE,
  EDITORIAL_VIEWPORT,
  getContentRevealProps,
  getImageRevealProps,
} from "@/lib/editorialMotion";

export const EASE = EDITORIAL_EASE;

/**
 * Editorial content reveal: glides content blocks upward with Bvlgari-inspired
 * long expo-out deceleration as they enter the viewport.
 * Renders statically when prefers-reduced-motion is enabled.
 */
export function Reveal({
  children,
  delay = 0,
  y = 32,
  duration = 1.05,
  className = "",
  as = "div",
  ...rest
}) {
  const reduce = useReducedMotion();
  if (reduce) {
    const Static = as;
    return (
      <Static className={className} data-motion-reveal="static" {...rest}>
        {children}
      </Static>
    );
  }

  const Tag = motion[as] || motion.div;
  const motionProps = getContentRevealProps({ delay, y, duration, reducedMotion: false });

  return (
    <Tag
      className={className}
      data-motion-reveal="content"
      initial={motionProps.initial}
      whileInView={motionProps.whileInView}
      viewport={motionProps.viewport}
      transition={motionProps.transition}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/**
 * Architectural photography curtain reveal (Bvlgari Residences–inspired):
 * Unmasks the frame smoothly from bottom-to-top via clip-path while the interior
 * photograph slowly settles from subtle overscale into stillness.
 */
export function ImageReveal({
  children,
  delay = 0,
  y = 26,
  scale = 1.06,
  duration = 1.25,
  priority = false,
  className = "",
  as = "div",
  ...rest
}) {
  const reduce = useReducedMotion();
  if (reduce || priority) {
    const Static = as;
    return (
      <Static className={className} data-motion-reveal="static" {...rest}>
        {children}
      </Static>
    );
  }

  const Tag = motion[as] || motion.div;
  const motionProps = getImageRevealProps({
    delay,
    y,
    scale: 1,
    duration,
    priority,
    reducedMotion: false,
  });

  return (
    <Tag
      className={`overflow-hidden ${className}`}
      data-motion-reveal="image"
      initial={motionProps.initial}
      whileInView={motionProps.whileInView}
      viewport={motionProps.viewport}
      transition={motionProps.transition}
      {...rest}
    >
      <motion.div
        className="h-full w-full will-change-transform"
        initial={{ scale }}
        whileInView={{ scale: 1 }}
        viewport={EDITORIAL_VIEWPORT}
        transition={{ duration: duration + 0.2, ease: EDITORIAL_EASE, delay }}
      >
        {children}
      </motion.div>
    </Tag>
  );
}

/**
 * Masked architectural headline lines rising smoothly from behind an overflow veil.
 * Set `inView={true}` for scroll-triggered section headings; default animates on mount (heroes).
 */
export function Lines({ lines, delay = 0.16, inView = false, className = "" }) {
  const reduce = useReducedMotion();
  return lines.map((line, i) => (
    <span
      key={`${line}-${i}`}
      className={`block overflow-hidden pt-[0.18em] -mt-[0.18em] pb-[0.1em] ${className}`}
    >
      <motion.span
        className="block will-change-transform"
        initial={reduce ? false : { y: "106%", opacity: 0.01 }}
        {...(inView
          ? {
              whileInView: { y: "0%", opacity: 1 },
              viewport: EDITORIAL_VIEWPORT,
            }
          : {
              animate: { y: "0%", opacity: 1 },
            })}
        transition={
          reduce
            ? { duration: 0 }
            : { duration: 1.15, ease: EDITORIAL_EASE, delay: delay + i * 0.11 }
        }
      >
        {line}
      </motion.span>
    </span>
  ));
}

/**
 * Whisper-thin Muted Gold scroll-progress hairline pinned along the very top edge.
 * Mirrors ultra-luxury monograph websites without adding any visual weight.
 */
export function ScrollProgressBar() {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 28,
    restDelta: 0.001,
  });

  if (reduce) return null;

  return (
    <motion.div
      aria-hidden="true"
      data-testid="scroll-progress-bar"
      className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[1.5px] origin-left bg-[#C4AD8A]/85"
      style={{ scaleX }}
    />
  );
}

/**
 * Silky route-entrance fade & settle on navigation between pages.
 */
export function PageTransition({ routeKey, children }) {
  const reduce = useReducedMotion();
  if (reduce) {
    return <>{children}</>;
  }
  return (
    <motion.div
      key={routeKey}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
    >
      {children}
    </motion.div>
  );
}
