import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { MaskedLines } from "@/components/motion";

export default function PageHero({ image, overline, lines, lead, tall = false, children, testid = "page-hero" }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const scale = useTransform(scrollYProgress, [0, 1], [1.04, 1.16]);

  return (
    <section
      ref={ref}
      className={`relative flex items-end overflow-hidden ${tall ? "min-h-[96vh]" : "min-h-[68vh] md:min-h-[74vh]"}`}
      data-testid={testid}
    >
      <motion.div style={{ y, scale }} className="absolute inset-0 will-change-transform">
        <img src={image} alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-cream/70 via-cream/15 to-cream" />
        <div className="absolute inset-0 bg-gradient-to-r from-cream/55 via-transparent to-transparent" />
      </motion.div>
      <div className="container-x relative pb-16 pt-40 md:pb-24">
        {overline && (
          <motion.p
            className="overline mb-5"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.25 }}
          >
            {overline}
          </motion.p>
        )}
        <h1 className="font-display text-5xl font-medium leading-[1.04] tracking-tight text-ink sm:text-6xl lg:text-7xl">
          <MaskedLines lines={lines} delay={0.35} />
        </h1>
        {lead && (
          <motion.p
            className="mt-6 max-w-xl text-base leading-relaxed text-mist md:text-lg"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.85 }}
          >
            {lead}
          </motion.p>
        )}
        {children && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 1.05 }}
            className="mt-9"
          >
            {children}
          </motion.div>
        )}
      </div>
    </section>
  );
}
