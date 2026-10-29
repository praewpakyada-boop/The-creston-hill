import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import Img from "@/components/Img";
import { Lines, Reveal, EASE } from "@/components/motion";
import { useOverlayHeader } from "@/components/HeaderTone";

/**
 * Page opening. With `image`: a full-bleed photograph with light type over a walnut
 * shade (the header switches to light). Without: a typographic opening on porcelain.
 */
export default function PageHero({ eyebrow, lines, lead, image, imagePosition = "object-center", caption, children, height = "tall", testid = "page-hero" }) {
  useOverlayHeader(Boolean(image));
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "14%"]);

  if (!image) {
    return (
      <section className="container-x pb-14 pt-36 md:pb-20 md:pt-48 lg:pt-56" data-testid={testid}>
        <Reveal>
          <p className="eyebrow eyebrow-rule">{eyebrow}</p>
        </Reveal>
        <h1 className="display-xl mt-7 max-w-5xl text-walnut">
          <Lines lines={lines} />
        </h1>
        {lead && (
          <Reveal delay={0.35}>
            <p className="lead mt-8 max-w-2xl">{lead}</p>
          </Reveal>
        )}
        {children && <Reveal delay={0.45}>{children}</Reveal>}
      </section>
    );
  }

  return (
    <section
      ref={ref}
      className={`relative flex items-end overflow-hidden bg-walnut ${height === "full" ? "min-h-[100svh]" : "min-h-[88svh] md:min-h-[92svh]"}`}
      data-testid={testid}
    >
      <motion.div style={{ y }} className="absolute inset-0 will-change-transform">
        <Img src={image} alt="" priority className={`h-full w-full animate-slow-zoom object-cover ${imagePosition}`} />
        <div className="absolute inset-0 bg-gradient-to-t from-walnut/80 via-walnut/25 to-walnut/10" />
        <div className="absolute inset-0 bg-gradient-to-r from-walnut/40 via-transparent to-transparent" />
      </motion.div>

      <div className="container-x relative pb-14 pt-40 text-porcelain md:pb-20">
        <motion.p
          className="eyebrow eyebrow-rule eyebrow-rule-light !text-porcelain/80"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, ease: EASE, delay: 0.15 }}
        >
          {eyebrow}
        </motion.p>
        <h1 className="display-xl mt-6 max-w-5xl">
          <Lines lines={lines} delay={0.3} />
        </h1>
        {lead && (
          <motion.p
            className="mt-7 max-w-xl text-[15px] leading-[1.75] text-porcelain/85 md:text-[17px]"
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, ease: EASE, delay: 0.75 }}
          >
            {lead}
          </motion.p>
        )}
        {children && (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, ease: EASE, delay: 0.95 }}
          >
            {children}
          </motion.div>
        )}
        {caption && <p className="caption absolute bottom-6 right-5 hidden !text-porcelain/60 sm:right-8 md:block lg:right-14 xl:right-20">{caption}</p>}
      </div>
    </section>
  );
}
