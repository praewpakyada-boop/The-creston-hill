import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import Img from "@/components/Img";
import { EASE } from "@/components/motion";
import { IMG } from "@/data/estate";

// Where each destination sits in the aerial visualisation (fractions of the image) and how far
// to zoom. These are viewpoints only: no boundary is drawn, because none has been verified.
export const DESTINATIONS = [
  { key: "overview", x: 0.5, y: 0.5, scale: 1 },
  { key: "banyan", x: 0.3, y: 0.72, scale: 1.9, to: "/developments" },
  { key: "creston", x: 0.63, y: 0.8, scale: 1.9, to: "/collections/land" },
  { key: "veya", x: 0.85, y: 0.72, scale: 2.4 },
];

// Translate (in % of the frame) that brings a point to the centre at a given zoom, kept inside the image.
const offset = (f, s) => Math.min(0, Math.max((1 - s) * 100, (0.5 - f * s) * 100));

export default function AerialExplorer({ active, onSelect }) {
  const { t, to } = useLanguage();
  const a = t.masterplan.aerial;
  const reduce = useReducedMotion();
  const dest = DESTINATIONS.find((d) => d.key === active) || DESTINATIONS[0];
  const copy = a.places[dest.key];

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-14" data-testid="aerial-explorer">
      <div className="lg:col-span-8">
        <div className="relative aspect-[1672/941] overflow-hidden bg-limestone" data-testid="aerial-stage">
          <motion.div
            className="absolute inset-0"
            style={{ transformOrigin: "0 0" }}
            initial={false}
            animate={{ x: `${offset(dest.x, dest.scale)}%`, y: `${offset(dest.y, dest.scale)}%`, scale: dest.scale }}
            transition={reduce ? { duration: 0 } : { duration: 1.4, ease: EASE }}
          >
            <Img src={IMG.estateAerial} alt={a.alt} priority sizes="(min-width: 1024px) 64vw, 100vw" className="h-full w-full object-cover" />
          </motion.div>
          <span className="absolute left-3 top-3 bg-porcelain/90 px-2.5 py-1 text-[10px] uppercase tracking-[0.2em] text-walnut-soft">{a.badge}</span>
        </div>
        <p className="caption mt-3">{a.caption}</p>
      </div>

      <div className="lg:col-span-4">
        <p className="eyebrow">{a.directory}</p>
        <ul className="mt-5 border-t border-walnut/12" role="list">
          {DESTINATIONS.map((d) => (
            <li key={d.key} className="border-b border-walnut/12">
              <button
                type="button"
                onClick={() => onSelect(d.key)}
                aria-pressed={d.key === dest.key}
                className={`flex min-h-[52px] w-full items-center justify-between gap-4 py-3 text-left font-display text-[22px] font-light transition-colors ${
                  d.key === dest.key ? "text-walnut" : "text-walnut-muted hover:text-walnut"
                }`}
                data-testid={`aerial-${d.key}-button`}
              >
                {a.places[d.key].name}
                <span aria-hidden="true" className={`h-px w-8 bg-bronze transition-opacity ${d.key === dest.key ? "opacity-100" : "opacity-0"}`} />
              </button>
            </li>
          ))}
        </ul>

        <div className="mt-8" aria-live="polite" data-testid="aerial-panel">
          {copy.label && <p className="eyebrow">{copy.label}</p>}
          <p className="mt-3 text-[15px] leading-relaxed text-walnut-soft">{copy.text}</p>
          {dest.to && (
            <Link to={to(dest.to)} className="link-line mt-6" data-testid={`aerial-${dest.key}-link`}>
              {copy.cta}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
