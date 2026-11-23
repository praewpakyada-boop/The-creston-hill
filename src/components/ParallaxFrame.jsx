import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

/**
 * Subtle editorial parallax container: translates the framed image gently on vertical scroll
 * without disrupting page rhythm or causing layout shift. Respects prefers-reduced-motion.
 */
export default function ParallaxFrame({ children, className = "", range = 6 }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : [`-${range}%`, `${range}%`]);

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <motion.div
        style={{ y }}
        className={`h-full w-full will-change-transform ${reduce ? "" : "scale-[1.12]"}`}
      >
        {children}
      </motion.div>
    </div>
  );
}
