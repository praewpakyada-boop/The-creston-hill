import { useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

/**
 * Awwwards-inspired Magnetic Luxury Wrapper.
 * Gently pulls primary CTAs toward the pointer (±8px max) on desktop fine-pointer devices,
 * springing back with calm editorial damping. Static on touch & reduced-motion.
 */
export default function MagneticButton({ children, strength = 0.22, maxOffset = 8, className = "" }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 220, damping: 22, mass: 0.4 });
  const springY = useSpring(y, { stiffness: 220, damping: 22, mass: 0.4 });

  if (reduce) {
    return <span className={`inline-block ${className}`}>{children}</span>;
  }

  const handleMouseMove = (e) => {
    if (!ref.current) return;
    if (typeof window !== "undefined" && !window.matchMedia("(pointer: fine)").matches) return;
    const rect = ref.current.getBoundingClientRect();
    const relX = e.clientX - (rect.left + rect.width / 2);
    const relY = e.clientY - (rect.top + rect.height / 2);
    const nextX = Math.max(-maxOffset, Math.min(maxOffset, relX * strength));
    const nextY = Math.max(-maxOffset, Math.min(maxOffset, relY * strength));
    x.set(nextX);
    y.set(nextY);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.span
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ x: springX, y: springY }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.span>
  );
}
