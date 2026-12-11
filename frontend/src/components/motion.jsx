import { motion, useReducedMotion } from "framer-motion";

export const EASE = [0.22, 1, 0.36, 1];

// Fades content up as it enters the viewport; renders statically for reduced motion.
export function Reveal({ children, delay = 0, y = 24, className = "", as = "div", ...rest }) {
  const reduce = useReducedMotion();
  const Tag = motion[as];
  if (reduce) {
    const Static = as;
    return (
      <Static className={className} {...rest}>
        {children}
      </Static>
    );
  }
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 1.1, ease: EASE, delay }}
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
    <span key={i} className={`block overflow-hidden pb-[0.08em] ${className}`}>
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
