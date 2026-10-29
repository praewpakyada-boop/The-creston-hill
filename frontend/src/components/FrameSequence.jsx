import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import Img from "@/components/Img";
import { EASE } from "@/components/motion";

// One photograph per frame: a sequence shown one image at a time, never tiled.
// Arrow keys or the buttons step through it; the caption names the current frame.
export default function FrameSequence({ frames, label, aspect = "aspect-[16/9] md:aspect-[2.2/1]", testid = "frame-sequence" }) {
  const { t } = useLanguage();
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const go = (d) => setI((n) => (n + d + frames.length) % frames.length);
  const current = frames[i];

  useEffect(() => {
    // Preload the next frame so stepping forward is instant.
    const next = new Image();
    next.src = frames[(i + 1) % frames.length].src;
  }, [i, frames]);

  return (
    <figure data-testid={testid}>
      <div
        className={`relative overflow-hidden bg-limestone ${aspect}`}
        tabIndex={0}
        role="group"
        aria-roledescription="slideshow"
        aria-label={label}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") go(-1);
          if (e.key === "ArrowRight") go(1);
        }}
      >
        <AnimatePresence initial={false}>
          <motion.div
            key={current.src}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={reduce ? { duration: 0 } : { duration: 0.9, ease: EASE }}
          >
            <Img src={current.src} alt={current.cap} sizes="100vw" className="h-full w-full object-cover" />
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="container-x mt-4 flex items-center justify-between gap-6">
        <figcaption className="text-sm text-walnut-soft" aria-live="polite">
          <span className="eyebrow mr-3">
            {String(i + 1).padStart(2, "0")} / {String(frames.length).padStart(2, "0")}
          </span>
          {current.cap}
        </figcaption>
        {frames.length > 1 && (
          <div className="flex shrink-0 border border-walnut/20">
            <button type="button" onClick={() => go(-1)} aria-label={t.common.previous} className="flex h-12 w-12 items-center justify-center hover:bg-limestone" data-testid={`${testid}-prev`}>
              ←
            </button>
            <button type="button" onClick={() => go(1)} aria-label={t.common.next} className="flex h-12 w-12 items-center justify-center border-l border-walnut/20 hover:bg-limestone" data-testid={`${testid}-next`}>
              →
            </button>
          </div>
        )}
      </div>
    </figure>
  );
}
