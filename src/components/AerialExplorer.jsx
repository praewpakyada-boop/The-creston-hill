import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { useMedia } from "@/context/MediaContext";
import { VisualSlotBadge, buildCropStyle } from "@/components/media/EditableMedia";
import Img from "@/components/Img";
import { EASE } from "@/components/motion";
import { IMG } from "@/data/estate";

// Where each destination sits in the aerial visualisation (fractions of the image) and how far
// to zoom. These are viewpoints only: no boundary is drawn, because none has been verified.
export const DESTINATIONS = [
  { key: "overview", x: 0.5, y: 0.5, scale: 1 },
  { key: "creston", x: 0.56, y: 0.46, scale: 1.45, to: "/collections/land" },
];

// Translate (in % of the frame) that brings a point to the centre at a given zoom, kept inside the image.
const offset = (f, s) => Math.min(0, Math.max((1 - s) * 100, (0.5 - f * s) * 100));

export default function AerialExplorer({ active, onSelect }) {
  const { lang, t, to } = useLanguage();
  const { resolveSlot } = useMedia();
  const a = t.masterplan.aerial;
  const reduce = useReducedMotion();
  const dest = DESTINATIONS.find((d) => d.key === active) || DESTINATIONS[0];
  const copy = a.places[dest.key];
  const aerialResolved = resolveSlot("masterplan.aerial", lang, { src: IMG.estateAerial, alt: a.alt });

  return (
    <div
      className="grid gap-10 lg:grid-cols-12 lg:gap-14"
      data-testid="aerial-explorer"
      data-cursor="explore"
      data-cursor-label="VIEW PLOT"
    >
      <div className="lg:col-span-8">
        <div className="relative aspect-[1672/941] overflow-hidden bg-limestone" data-testid="aerial-stage">
          <motion.div
            className="absolute inset-0"
            style={{ transformOrigin: "0 0" }}
            initial={false}
            animate={{ x: `${offset(dest.x, dest.scale)}%`, y: `${offset(dest.y, dest.scale)}%`, scale: dest.scale }}
            transition={reduce ? { duration: 0 } : { duration: 1.4, ease: EASE }}
          >
            {!aerialResolved.empty && aerialResolved.src && (
              <Img
                src={aerialResolved.src}
                alt={aerialResolved.alt || a.alt}
                priority
                sizes="(min-width: 1024px) 64vw, 100vw"
                style={buildCropStyle(aerialResolved)}
                className="h-full w-full object-cover"
              />
            )}
          </motion.div>
          <span className="media-badge absolute left-3 top-3">{a.badge}</span>
          <VisualSlotBadge slotId="masterplan.aerial" empty={aerialResolved.empty} position="bottom-right" />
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
                className={`group flex min-h-[52px] w-full items-center justify-between gap-4 py-3 text-left font-display text-[22px] font-light transition-[color,transform] duration-[400ms] ease-estate hover:translate-x-1 ${
                  d.key === dest.key ? "text-walnut" : "text-walnut-muted hover:text-walnut"
                }`}
                data-testid={`aerial-${d.key}-button`}
              >
                {a.places[d.key].name}
                <span
                  aria-hidden="true"
                  className={`h-px bg-mushroom transition-[width,opacity] duration-[400ms] ease-estate ${
                    d.key === dest.key ? "w-8 opacity-100" : "w-0 opacity-0 group-hover:w-5 group-hover:opacity-60"
                  }`}
                />
              </button>
            </li>
          ))}
        </ul>

        <div className="mt-8" aria-live="polite" data-testid="aerial-panel">
          {copy.label && <p className="eyebrow">{copy.label}</p>}
          <p className="mt-3 text-[15px] leading-relaxed text-walnut-soft">{copy.text}</p>
          {dest.to && (
            <Link to={to(dest.to)} className="link-line mt-6 inline-flex items-center gap-2" data-testid={`aerial-${dest.key}-link`}>
              <span>{copy.cta}</span>
              <ArrowRight className="btn-arrow h-3.5 w-3.5 shrink-0" strokeWidth={1.35} aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
