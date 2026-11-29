import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

/**
 * Bvlgari Residences–inspired scroll-linked parallax photography frame.
 * Glides interior media subtly across the scroll axis with a gentle cinema de-zoom
 * while keeping outer frame geometry 100% fixed (zero CLS, GPU transform only).
 * Automatically falls back to static stillness under prefers-reduced-motion.
 */
export default function ParallaxFrame({
  children,
  className = "",
  range = 4,
  zoom = true,
}) {
  const containerRef = useRef(null);
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  // Strict R07 Immersive Spec: maximum 4% parallax displacement, GPU transform only.
  const safeRange = Math.max(1, Math.min(4, Number(range) || 4));
  const y = useTransform(scrollYProgress, [0, 1], [`-${safeRange}%`, `${safeRange}%`]);
  const baseScale = 1 + (safeRange * 2) / 100;
  const scale = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    zoom ? [baseScale + 0.02, baseScale, baseScale + 0.01] : [baseScale, baseScale, baseScale],
  );

  if (reduce) {
    return (
      <div className={`relative overflow-hidden ${className}`}>
        <div className="h-full w-full">{children}</div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden ${className}`}
      data-motion-parallax="active"
    >
      <motion.div
        className="h-full w-full will-change-transform"
        style={{ y, scale }}
      >
        {children}
      </motion.div>
    </div>
  );
}
