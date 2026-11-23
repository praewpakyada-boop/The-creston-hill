import { motion, useReducedMotion } from "framer-motion";
import {
  EDITORIAL_EASE,
  getContentRevealProps,
  getImageRevealProps,
} from "@/lib/editorialMotion";

export const EASE = EDITORIAL_EASE;

/**
 * Editorial content reveal: fades content blocks gently upward as they enter the viewport.
 * Renders statically when prefers-reduced-motion is enabled.
 */
export function Reveal({
  children,
  delay = 0,
  y = 20,
  duration = 0.9,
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
 * Editorial photography frame reveal: subtly fades in and settles framed imagery
 * as the reader scrolls down the page. Priority hero frames bypass initial hiding.
 */
export function ImageReveal({
  children,
  delay = 0,
  y = 16,
  scale = 1.02,
  duration = 1.05,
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
    scale,
    duration,
    priority,
    reducedMotion: false,
  });

  return (
    <Tag
      className={className}
      data-motion-reveal="image"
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

// Headline lines rising from a mask, one after another.
export function Lines({ lines, delay = 0.2, className = "" }) {
  const reduce = useReducedMotion();
  return lines.map((line, i) => (
    <span key={i} className={`block overflow-hidden pt-[0.22em] -mt-[0.22em] pb-[0.12em] ${className}`}>
      <motion.span
        className="block"
        initial={reduce ? false : { y: "105%" }}
        animate={{ y: 0 }}
        transition={{ duration: 1.3, ease: EASE, delay: delay + i * 0.12 }}
      >
        {line}
      </motion.span>
    </span>
  ));
}
