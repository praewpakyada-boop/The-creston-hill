import { useCallback, useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useReducedMotion } from "framer-motion";
import Img from "@/components/Img";
import { EASE } from "@/components/motion";

// A wide photograph you can pan through by dragging, with buttons and arrow keys.
export default function PanoramaViewer({ src, alt, badge, hint, leftLabel, rightLabel }) {
  const reduce = useReducedMotion();
  const frame = useRef(null);
  const img = useRef(null);
  const [limit, setLimit] = useState(0);
  const x = useMotionValue(0);

  const measure = useCallback(() => {
    if (!frame.current || !img.current) return;
    const max = Math.max(0, img.current.offsetWidth - frame.current.offsetWidth);
    setLimit(max);
    x.set(-max / 2);
  }, [x]);

  useEffect(() => {
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  const nudge = (dir) => {
    const step = (frame.current?.offsetWidth || 600) * 0.4;
    const target = Math.max(-limit, Math.min(0, x.get() - dir * step));
    if (reduce) {
      x.set(target);
      return;
    }
    animate(x, target, { duration: 0.9, ease: EASE });
  };

  return (
    <div>
      <div
        ref={frame}
        tabIndex={0}
        role="group"
        aria-label={`${alt}. ${hint}`}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") nudge(-1);
          if (e.key === "ArrowRight") nudge(1);
        }}
        className="relative touch-pan-y overflow-hidden bg-walnut"
        data-testid="panorama-viewer"
      >
        <motion.div drag="x" dragConstraints={{ left: -limit, right: 0 }} dragElastic={0.04} style={{ x }} className="w-max cursor-grab active:cursor-grabbing">
          <Img ref={img} src={src} alt={alt} onLoad={measure} sizes="200vw" className="h-[56svh] w-auto max-w-none select-none md:h-[72svh]" />
        </motion.div>
        <span className="media-badge pointer-events-none absolute left-4 top-4">{badge}</span>
        <div className="absolute bottom-4 right-4 flex border border-porcelain/30 bg-walnut/60 text-porcelain backdrop-blur">
          <button type="button" onClick={() => nudge(-1)} aria-label={leftLabel} className="flex h-11 w-11 items-center justify-center hover:bg-walnut">
            ←
          </button>
          <button type="button" onClick={() => nudge(1)} aria-label={rightLabel} className="flex h-11 w-11 items-center justify-center border-l border-porcelain/30 hover:bg-walnut">
            →
          </button>
        </div>
      </div>
      <p className="caption mt-3">{hint}</p>
    </div>
  );
}
