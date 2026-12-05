import { forwardRef, useRef } from "react";
import { m, useReducedMotion, useScroll, useSpring } from "framer-motion";
import {
  EDITORIAL_EASE,
  EDITORIAL_VIEWPORT,
  IMMERSIVE_TOKENS,
  KINETIC_EASE,
  getContentRevealProps,
  getHairlineRevealProps,
  getImageRevealProps,
  getKineticWordProps,
  getRouteTransitionProps,
  getScrollFadeProps,
  getScrollStaggerContainerVariants,
  getScrollStaggerItemVariants,
  getSectionRevealProps,
  getTextRevealProps,
} from "@/lib/editorialMotion";
import { useStaggerEntrance } from "@/hooks/useStaggerEntrance";

export const EASE = EDITORIAL_EASE;

/**
 * Editorial typography & content reveal (R07: 1,050ms, 14px -> 0, expo-out ease).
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

  const Tag = m[as] || m.div;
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
 * Smooth, quiet-luxury scroll-triggered fade-in for full content sections.
 * Uses amount: "some" viewport detection so tall editorial bands never stall on mobile,
 * and renders as a plain static element when prefers-reduced-motion is enabled.
 */
export const SectionReveal = forwardRef(function SectionReveal(
  {
    children,
    delay = 0,
    y = 14,
    duration = 0.92,
    className = "",
    as = "section",
    ...rest
  },
  ref,
) {
  const reduce = useReducedMotion();
  if (reduce) {
    const Static = as;
    return (
      <Static ref={ref} className={className} data-motion-reveal="static" {...rest}>
        {children}
      </Static>
    );
  }

  const Tag = m[as] || m.section;
  const motionProps = getSectionRevealProps({ delay, y, duration, reducedMotion: false });

  return (
    <Tag
      ref={ref}
      className={className}
      data-motion-reveal="section"
      initial={motionProps.initial}
      whileInView={motionProps.whileInView}
      viewport={motionProps.viewport}
      transition={motionProps.transition}
      {...rest}
    >
      {children}
    </Tag>
  );
});

/**
 * Quiet-luxury Framer Motion scroll-triggered reveal for editorial text blocks
 * (headings, paragraphs, quotes, and reading columns).
 * Uses a restrained 14px vertical settle and soft opacity fade; strictly static under reduced motion.
 */
export function TextReveal({
  children,
  delay = 0,
  y = 14,
  duration = 0.88,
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

  const Tag = m[as] || m.div;
  const motionProps = getTextRevealProps({ delay, y, duration, reducedMotion: false });

  return (
    <Tag
      className={className}
      data-motion-reveal="text"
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
 * Architectural hairline rule drawing softly left-to-right on scroll arrival.
 * Renders as a static rule when prefers-reduced-motion is enabled.
 */
export function HairlineReveal({
  delay = 0,
  duration = 0.95,
  className = "h-px w-full bg-[#D8D0C5]",
  ...rest
}) {
  const reduce = useReducedMotion();
  if (reduce) {
    return <div aria-hidden="true" className={className} data-motion-reveal="static" {...rest} />;
  }

  const motionProps = getHairlineRevealProps({ delay, duration, reducedMotion: false });

  return (
    <m.div
      aria-hidden="true"
      className={`origin-left ${className}`}
      data-motion-reveal="hairline"
      initial={motionProps.initial}
      whileInView={motionProps.whileInView}
      viewport={motionProps.viewport}
      transition={motionProps.transition}
      {...rest}
    />
  );
}

/**
 * Lightweight subtle Framer Motion scroll-fade wrapper for editorial copy, headings, and captions.
 * Strictly static at full opacity when prefers-reduced-motion is enabled.
 */
export function ScrollFade({
  children,
  delay = 0,
  y = 12,
  duration = 0.85,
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

  const Tag = m[as] || m.div;
  const motionProps = getScrollFadeProps({ delay, y, duration, reducedMotion: false });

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
 * Framer Motion scroll-triggered staggered group container.
 * Coordinates gentle entrance choreography across child ScrollStaggerItem blocks,
 * and short-circuits cleanly to a static element under prefers-reduced-motion.
 */
export function ScrollStagger({
  children,
  stagger = IMMERSIVE_TOKENS.staggerStep,
  delayChildren = 0.04,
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

  const Tag = m[as] || m.div;
  const variants = getScrollStaggerContainerVariants({
    stagger,
    delayChildren,
    reducedMotion: false,
  });

  return (
    <Tag
      className={className}
      data-motion-reveal="stagger"
      variants={variants}
      initial="hidden"
      whileInView="visible"
      viewport={EDITORIAL_VIEWPORT}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/**
 * Child item inside a ScrollStagger container for text blocks or architectural photographs.
 */
export function ScrollStaggerItem({
  children,
  kind = "text",
  y,
  scale,
  duration,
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

  const Tag = m[as] || m.div;
  const variants = getScrollStaggerItemVariants({
    kind,
    y,
    scale,
    duration,
    reducedMotion: false,
  });

  return (
    <Tag
      className={className}
      data-motion-reveal={kind === "image" ? "image" : "content"}
      variants={variants}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/**
 * Architectural photography curtain reveal (Bvlgari Residences–inspired):
 * Synchronizes the soft veil unmask and gentle overscale settle under a single
 * Framer Motion whileInView trigger, and renders statically under prefers-reduced-motion.
 */
export function ImageReveal({
  children,
  delay = 0,
  y = 12,
  scale = IMMERSIVE_TOKENS.hoverScale,
  duration = IMMERSIVE_TOKENS.imageRevealDuration,
  priority = false,
  glaze = false,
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

  const Tag = m[as] || m.div;
  const isFigure = as === "figure";
  const motionProps = getImageRevealProps({
    delay,
    y,
    scale: 1,
    duration,
    priority,
    reducedMotion: false,
  });

  const frameVariants = {
    hidden: isFigure ? { opacity: 0, y } : motionProps.initial,
    visible: {
      opacity: 1,
      y: 0,
      ...(isFigure ? {} : { scale: 1, clipPath: "inset(0% 0% 0% 0%)" }),
      transition: motionProps.transition,
    },
  };

  const innerVariants = {
    hidden: { scale: isFigure ? 1 : scale },
    visible: {
      scale: 1,
      transition: { duration, ease: EDITORIAL_EASE, delay },
    },
  };

  return (
    <Tag
      className={`relative ${isFigure ? "" : "overflow-hidden"} ${className}`.trim()}
      data-motion-reveal="image"
      variants={frameVariants}
      initial="hidden"
      whileInView="visible"
      viewport={motionProps.viewport}
      {...rest}
    >
      {isFigure ? (
        children
      ) : (
        <m.div className="relative h-full w-full" variants={innerVariants}>
          {children}
          {glaze && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "linear-gradient(155deg, rgba(255,246,230,0.08) 0%, rgba(255,246,230,0) 44%, rgba(42,32,26,0.11) 100%)",
              }}
            />
          )}
        </m.div>
      )}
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
      <m.span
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
      </m.span>
    </span>
  ));
}

/**
 * Awwwards SOTD vertical rolling hover label.
 * Place inside any parent with className="group" (or className="group/cta" with scope="cta"):
 * on hover, the label slides smoothly out upward while an identical crisp copy glides into view.
 */
export function RollingText({ children, className = "", scope = "group" }) {
  const reduce = useReducedMotion();
  if (reduce) {
    return <span className={`inline-block ${className}`}>{children}</span>;
  }

  const hoverTransform =
    scope === "cta" ? "group-hover/cta:-translate-y-full" : "group-hover:-translate-y-full";

  return (
    <span className={`relative inline-block overflow-hidden align-baseline leading-[1.2] ${className}`}>
      <span className={`block transition-transform duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${hoverTransform}`}>
        {children}
      </span>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-full block transition-transform duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${hoverTransform}`}
      >
        {children}
      </span>
    </span>
  );
}

/**
 * Awwwards-inspired masked kinetic word-by-word rise for editorial display quotes and statements.
 * Respects Thai typography (gliding cleanly as a single masked line when Thai script is detected)
 * and renders immediately and statically under prefers-reduced-motion.
 */
export function MaskedWordReveal({ text, delay = 0, step = 0.036, className = "" }) {
  const reduce = useReducedMotion();
  if (reduce || !text) {
    return <span className={className}>{text}</span>;
  }

  const hasThai = /[\u0E00-\u0E7F]/.test(text);
  if (hasThai) {
    const props = getKineticWordProps({ index: 0, delay, duration: 0.72, reducedMotion: false });
    return (
      <span className={`inline-block overflow-hidden align-bottom pt-[0.14em] -mt-[0.14em] pb-[0.12em] ${className}`}>
        <m.span
          className="inline-block origin-bottom-left"
          initial={props.initial}
          whileInView={props.whileInView}
          viewport={props.viewport}
          transition={props.transition}
        >
          {text}
        </m.span>
      </span>
    );
  }

  const words = text.split(/\s+/).filter(Boolean);
  return (
    <span className={className}>
      {words.map((word, idx) => {
        const props = getKineticWordProps({ index: idx, delay, step, reducedMotion: false });
        return (
          <span
            key={`${word}-${idx}`}
            className="inline-block overflow-hidden align-bottom pt-[0.14em] -mt-[0.14em] pb-[0.1em] mr-[0.26em] last:mr-0"
          >
            <m.span
              className="inline-block origin-bottom-left will-change-transform"
              initial={props.initial}
              whileInView={props.whileInView}
              viewport={props.viewport}
              transition={props.transition}
            >
              {word}
            </m.span>
          </span>
        );
      })}
    </span>
  );
}

/**
 * Whisper-thin luminous Champagne Stone scroll-progress hairline pinned along the very top edge.
 */
export function ScrollProgressBar() {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  if (reduce) return null;

  return (
    <m.div
      aria-hidden="true"
      data-testid="scroll-progress-bar"
      className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[2px] origin-left bg-gradient-to-r from-[#C4AD8A] via-[#DFCCA9] to-[#C4AD8A]"
      style={{ scaleX }}
    />
  );
}

/**
 * Quiet-luxury Framer Motion route transition supporting smooth enter & exit fade + subtle slide.
 * Designed to sit directly inside <AnimatePresence mode="wait">; renders statically under reduced motion.
 */
export function PageTransition({ routeKey, children }) {
  const reduce = useReducedMotion();
  if (reduce) {
    return (
      <div key={routeKey} data-route-transition="static">
        {children}
      </div>
    );
  }

  const transitionProps = getRouteTransitionProps({ reducedMotion: false });

  return (
    <m.div
      key={routeKey}
      data-route-transition="animated"
      initial={transitionProps.initial}
      animate={transitionProps.animate}
      exit={transitionProps.exit}
      className="will-change-[opacity,transform]"
    >
      {children}
    </m.div>
  );
}

/**
 * Unified lightweight Framer Motion scroll-triggered reveal facade.
 * Dispatches to quiet-luxury GPU-composited primitives while strictly honoring prefers-reduced-motion.
 */
export function ScrollReveal({ variant = "editorial", ...props }) {
  if (variant === "section") return <SectionReveal {...props} />;
  if (variant === "text") return <TextReveal {...props} />;
  if (variant === "image") return <ImageReveal {...props} />;
  if (variant === "fade") return <ScrollFade {...props} />;
  return <Reveal {...props} />;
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
