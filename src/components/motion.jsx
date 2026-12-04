import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import {
  EDITORIAL_EASE,
  EDITORIAL_VIEWPORT,
  IMMERSIVE_TOKENS,
  getContentRevealProps,
  getImageRevealProps,
} from "@/lib/editorialMotion";
import { useStaggerEntrance } from "@/hooks/useStaggerEntrance";

export const EASE = EDITORIAL_EASE;

/**
 * Editorial typography & content reveal (R07: 700ms, 22px -> 0, cubic-bezier(0.22, 1, 0.36, 1)).
 * Renders statically when prefers-reduced-motion is enabled.
 */
export function Reveal({
  children,
  delay = 0,
  y = 14,
  duration = IMMERSIVE_TOKENS.typeRevealDuration,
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
  y = 12,
  scale = IMMERSIVE_TOKENS.hoverScale,
  duration = IMMERSIVE_TOKENS.imageRevealDuration,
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
      className={`relative overflow-hidden ${className}`}
      data-motion-reveal="image"
      initial={motionProps.initial}
      whileInView={motionProps.whileInView}
      viewport={motionProps.viewport}
      transition={motionProps.transition}
      {...rest}
    >
      <motion.div
        className="relative h-full w-full will-change-transform"
        initial={{ scale }}
        whileInView={{ scale: 1 }}
        viewport={EDITORIAL_VIEWPORT}
        transition={{ duration, ease: EDITORIAL_EASE, delay }}
      >
        {children}
        {/* Subtle unified Khao Yai golden-hour 3D architectural render light glaze */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(155deg, rgba(255,246,230,0.08) 0%, rgba(255,246,230,0) 44%, rgba(42,32,26,0.11) 100%)",
          }}
        />
      </motion.div>
    </Tag>
  );
}

/**
 * Masked architectural headline lines rising smoothly from behind an overflow veil.
 */
export function Lines({ lines, delay = 0.12, inView = false, className = "" }) {
  const reduce = useReducedMotion();
  return lines.map((line, i) => (
    <span
      key={`${line}-${i}`}
      className={`block overflow-hidden pt-[0.18em] -mt-[0.18em] pb-[0.1em] ${className}`}
    >
      <motion.span
        className="block"
        initial={reduce ? false : { y: "104%", opacity: 0.01 }}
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
            : {
                duration: IMMERSIVE_TOKENS.typeRevealDuration,
                ease: EDITORIAL_EASE,
                delay: delay + i * IMMERSIVE_TOKENS.staggerStep,
              }
        }
      >
        {line}
      </motion.span>
    </span>
  ));
}

/**
 * Whisper-thin Champagne Stone scroll-progress hairline pinned along the very top edge.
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
 * Lightweight route transition (R07: 480ms, transform + opacity only).
 */
export function PageTransition({ routeKey, children }) {
  const reduce = useReducedMotion();
  if (reduce) {
    return <>{children}</>;
  }
  return (
    <motion.div
      key={routeKey}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: IMMERSIVE_TOKENS.pageTransitionDuration, ease: EDITORIAL_EASE }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Declarative WAAPI staggered entrance wrapper following the CSS `--ease-estate` curve.
 * Tag child text/image blocks with `data-stagger-item` (and optional `data-stagger-kind="text"|"image"`).
 */
export function StaggerGroup({
  children,
  as: Tag = "div",
  selector,
  staggerStepMs,
  maxDelayMs,
  durationMs,
  threshold,
  rootMargin,
  className = "",
  ...rest
}) {
  const groupRef = useRef(null);
  useStaggerEntrance(groupRef, {
    selector,
    staggerStepMs,
    maxDelayMs,
    durationMs,
    threshold,
    rootMargin,
  });

  return (
    <Tag ref={groupRef} className={className} data-stagger-group="true" {...rest}>
      {children}
    </Tag>
  );
}
