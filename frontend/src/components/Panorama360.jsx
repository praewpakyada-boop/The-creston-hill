import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { MoveHorizontal } from "lucide-react";

export default function Panorama360({ src, hint, badge }) {
  const containerRef = useRef(null);
  const imgRef = useRef(null);
  const [limit, setLimit] = useState(0);

  const measure = () => {
    const c = containerRef.current;
    const i = imgRef.current;
    if (c && i) setLimit(Math.max(0, i.offsetWidth - c.offsetWidth));
  };

  useEffect(() => {
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative overflow-hidden rounded-3xl border border-ink/8 bg-parch shadow-soft"
      data-testid="panorama-360"
    >
      <motion.div
        drag="x"
        dragConstraints={{ left: -limit, right: 0 }}
        dragElastic={0.06}
        className="w-max cursor-grab active:cursor-grabbing"
        initial={{ x: 0 }}
      >
        <img
          ref={imgRef}
          src={src}
          onLoad={measure}
          alt=""
          draggable={false}
          className="h-[48vh] w-auto max-w-none object-cover md:h-[62vh]"
        />
      </motion.div>
      <div className="pointer-events-none absolute left-4 top-4 rounded-full bg-ink/70 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-cream backdrop-blur">
        {badge}
      </div>
      <div className="pointer-events-none absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-cream/85 px-5 py-2 text-xs font-semibold text-ink shadow-soft backdrop-blur">
        <MoveHorizontal className="h-4 w-4 text-gold" />
        {hint}
      </div>
    </div>
  );
}
