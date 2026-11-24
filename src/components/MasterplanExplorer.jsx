import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useMotionValue, animate } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import Img from "@/components/Img";
import { EASE } from "@/components/motion";
import { IMG, ZONES } from "@/data/estate";
import { PUBLICATION_GATES } from "@/data/publication";
import { shouldMountZoneOverlay } from "@/lib/mediaLoading";

const MIN = 1;
const MAX = 3;

/**
 * The archive masterplan with one highlight overlay per zone. The overlays were traced
 * from the plan's own zone colours, so a highlighted zone is exactly what the plan shows.
 * `compact` drops the zoom controls (used on the home page).
 */
export default function MasterplanExplorer({ compact = false, onOpenFull }) {
  const { t } = useLanguage();
  const e = t.masterplan.explorer;
  const [active, setActive] = useState(null);
  const [hover, setHover] = useState(null);
  const [loadedZones, setLoadedZones] = useState(() => new Set());
  const [scale, setScale] = useState(1);
  const frame = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const shown = hover ?? active;

  useEffect(() => {
    if (!shown) return;
    setLoadedZones((prev) => {
      if (prev.has(shown)) return prev;
      const next = new Set(prev);
      next.add(shown);
      return next;
    });
  }, [shown]);

  // Keep the plan inside the frame for the current zoom.
  const bounds = useCallback(
    (s) => {
      const el = frame.current;
      if (!el) return { x: 0, y: 0 };
      return { x: (el.offsetWidth * (s - 1)) / 2, y: (el.offsetHeight * (s - 1)) / 2 };
    },
    []
  );

  const zoomTo = useCallback(
    (next) => {
      const s = Math.min(MAX, Math.max(MIN, next));
      const b = bounds(s);
      setScale(s);
      animate(x, Math.max(-b.x, Math.min(b.x, x.get())), { duration: 0.5, ease: EASE });
      animate(y, Math.max(-b.y, Math.min(b.y, y.get())), { duration: 0.5, ease: EASE });
    },
    [bounds, x, y]
  );

  useEffect(() => {
    if (compact) return undefined;
    const el = frame.current;
    if (!el) return undefined;
    // Ctrl/⌘ + wheel (and trackpad pinch, which browsers report the same way) zooms.
    const onWheel = (ev) => {
      if (!ev.ctrlKey && !ev.metaKey) return;
      ev.preventDefault();
      zoomTo(scale * (ev.deltaY < 0 ? 1.15 : 0.87));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [compact, scale, zoomTo]);

  const b = bounds(scale);
  const pick = (key) => setActive((cur) => (cur === key ? null : key));

  if (!PUBLICATION_GATES.cadastralGeometryApproved) {
    return (
      <div className="border-y border-walnut/12 bg-ivory px-6 py-14 md:px-12" data-testid="masterplan-explorer" role="status">
        <p className="eyebrow">{t.masterplan.explorer.eyebrow}</p>
        <h3 className="display-md mt-5">{t.masterplan.explorer.title}</h3>
        <p className="lead mt-6 max-w-2xl">
          {t.nav.switchTo === "EN"
            ? "แผนผังแปลงและขอบเขตอยู่ระหว่างการตรวจสอบกับ CAD/GIS จึงยังไม่เปิดใช้งานการไฮไลต์พื้นที่"
            : "Plot and estate boundaries are being reconciled against CAD/GIS records. Interactive boundary highlights remain unavailable."}
        </p>
      </div>
    );
  }

  return (
    <div className={compact ? "" : "grid gap-10 lg:grid-cols-12 lg:gap-14"} data-testid="masterplan-explorer">
      <div className={compact ? "" : "lg:col-span-8"}>
        <div
          ref={frame}
          className="relative overflow-hidden bg-creston-ivory"
          style={{ aspectRatio: "1160 / 825", touchAction: scale > 1 ? "none" : "pan-y" }}
        >
          <motion.div
            className={`absolute inset-0 ${scale > 1 ? "cursor-grab active:cursor-grabbing" : ""}`}
            style={{ x, y, scale }}
            drag={!compact && scale > 1}
            dragConstraints={{ left: -b.x, right: b.x, top: -b.y, bottom: b.y }}
            dragElastic={0.04}
            dragMomentum={false}
          >
            <Img
              src={IMG.masterplan}
              alt={e.heading}
              sizes="(min-width: 1024px) 60vw, 100vw"
              className={`h-full w-full object-contain transition-[filter] duration-700 ${shown ? "saturate-[.35]" : ""}`}
            />
            {ZONES.map((z) =>
              shouldMountZoneOverlay(shown, loadedZones, z.key) ? (
                <img
                  key={z.key}
                  src={`/assets/masterplan/zone-${z.key}.png`}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  decoding="async"
                  fetchPriority="low"
                  draggable={false}
                  className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-500 ${shown === z.key ? "opacity-100" : "opacity-0"}`}
                />
              ) : null,
            )}
          </motion.div>

          {!compact && (
            <div className="absolute right-3 top-3 flex flex-col border border-walnut/15 bg-porcelain/95 backdrop-blur">
              {[
                { label: e.zoomIn, sym: "+", fn: () => zoomTo(scale + 0.5), off: scale >= MAX },
                { label: e.zoomOut, sym: "−", fn: () => zoomTo(scale - 0.5), off: scale <= MIN },
                { label: e.reset, sym: "↺", fn: () => zoomTo(1), off: scale === 1 },
              ].map((c) => (
                <button
                  key={c.label}
                  type="button"
                  onClick={c.fn}
                  disabled={c.off}
                  aria-label={c.label}
                  title={c.label}
                  className="flex h-11 w-11 items-center justify-center text-lg text-walnut transition-colors hover:bg-limestone disabled:text-walnut/25 disabled:hover:bg-transparent [&:not(:last-child)]:border-b [&:not(:last-child)]:border-walnut/10"
                >
                  {c.sym}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
          <p className="caption max-w-xl normal-case tracking-[0.04em]">{e.caption}</p>
          {onOpenFull && (
            <button type="button" onClick={onOpenFull} className="link-line" data-testid="masterplan-full-button">
              {t.common.viewFull}
            </button>
          )}
        </div>
      </div>

      <div className={compact ? "mt-10" : "lg:col-span-4"}>
        {!compact && (
          <>
            <h2 className="display-md">{e.title}</h2>
            <p className="lead mt-4">{e.hint}</p>
          </>
        )}
        <ul
          className={`${compact ? "grid grid-cols-4 gap-px bg-walnut/10 sm:grid-cols-8" : "mt-8 border-t border-walnut/10"}`}
          onMouseLeave={() => setHover(null)}
        >
          {ZONES.map((z) => {
            const on = shown === z.key;
            return (
              <li key={z.key} className={compact ? "bg-ivory" : "border-b border-walnut/10"}>
                <button
                  type="button"
                  onClick={() => pick(z.key)}
                  onMouseEnter={() => setHover(z.key)}
                  onFocus={() => setHover(z.key)}
                  onBlur={() => setHover(null)}
                  aria-pressed={active === z.key}
                  className={`group flex w-full items-baseline transition-colors duration-300 ${
                    compact ? "flex-col gap-1 px-3 py-4 text-left" : "justify-between gap-4 py-4 text-left"
                  } ${on ? "text-mushroom" : "text-walnut hover:text-mushroom"}`}
                  data-testid={`zone-${z.key}-button`}
                >
                  <span className="flex items-baseline gap-3">
                    {!compact && <span className="eyebrow w-12">{e.zone}</span>}
                    <span className={`font-display ${compact ? "text-2xl" : "text-3xl"} font-light`}>{z.label}</span>
                  </span>
                  <span className={`${compact ? "text-[12.5px]" : "text-right text-sm"} text-walnut-muted`}>
                    {z.range}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        {!compact && (
          <div className="mt-6">
            <button type="button" onClick={() => setActive(null)} className="link-line" disabled={!active} data-testid="zone-all-button">
              {e.all}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
