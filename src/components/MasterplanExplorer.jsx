import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, X } from "lucide-react";
import { Link } from "react-router-dom";
import { motion, useMotionValue, useReducedMotion, animate } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import Img from "@/components/Img";
import { EASE } from "@/components/motion";
import { IMG, ZONES } from "@/data/estate";
import { PUBLICATION_GATES } from "@/data/publication";
import { shouldMountZoneOverlay } from "@/lib/mediaLoading";
import {
  VISIBLE_MASTERPLAN_PINS,
  computePopoverPlacement,
  resolveActiveHotspot,
} from "@/utils/masterplanHotspots";

const MIN = 1;
const MAX = 3;

/**
 * The archive masterplan with one highlight overlay per zone and refined interactive
 * architectural markers directly on the graphic. Hovering or clicking any section marker
 * (or zone in the directory) illuminates the area and opens an unobtrusive editorial pop-up.
 */
export default function MasterplanExplorer({ compact = false, onOpenFull }) {
  const { t, to } = useLanguage();
  const e = t.masterplan.explorer;
  const reduceMotion = useReducedMotion();
  const [pinnedId, setPinnedId] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);
  const [loadedZones, setLoadedZones] = useState(() => new Set());
  const [scale, setScale] = useState(1);
  const frame = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const activeHotspot = resolveActiveHotspot(hoveredId, pinnedId);
  const shownZone = activeHotspot?.zoneKey ?? null;
  const activeCopy = activeHotspot ? e.areas?.[activeHotspot.id] : null;
  const isPinned = Boolean(activeHotspot && pinnedId === activeHotspot.id);

  useEffect(() => {
    if (!shownZone) return;
    setLoadedZones((prev) => {
      if (prev.has(shownZone)) return prev;
      const next = new Set(prev);
      next.add(shownZone);
      return next;
    });
  }, [shownZone]);

  useEffect(() => {
    if (!pinnedId) return undefined;
    const onKeyDown = (ev) => {
      if (ev.key === "Escape") {
        setPinnedId(null);
        setHoveredId(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [pinnedId]);

  // Keep the plan inside the frame for the current zoom.
  const bounds = useCallback((s) => {
    const el = frame.current;
    if (!el) return { x: 0, y: 0 };
    return { x: (el.offsetWidth * (s - 1)) / 2, y: (el.offsetHeight * (s - 1)) / 2 };
  }, []);

  const zoomTo = useCallback(
    (next) => {
      const s = Math.min(MAX, Math.max(MIN, next));
      const b = bounds(s);
      setScale(s);
      const duration = reduceMotion ? 0 : 0.5;
      animate(x, Math.max(-b.x, Math.min(b.x, x.get())), { duration, ease: EASE });
      animate(y, Math.max(-b.y, Math.min(b.y, y.get())), { duration, ease: EASE });
    },
    [bounds, reduceMotion, x, y],
  );

  useEffect(() => {
    if (compact) return undefined;
    const el = frame.current;
    if (!el) return undefined;
    const onWheel = (ev) => {
      if (!ev.ctrlKey && !ev.metaKey) return;
      ev.preventDefault();
      zoomTo(scale * (ev.deltaY < 0 ? 1.15 : 0.87));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [compact, scale, zoomTo]);

  const b = bounds(scale);
  const togglePin = (id) => setPinnedId((cur) => (cur === id ? null : id));
  const clearSelection = () => {
    setPinnedId(null);
    setHoveredId(null);
  };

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
          onMouseLeave={() => setHoveredId(null)}
          onClick={(ev) => {
            if (ev.target === ev.currentTarget) setPinnedId(null);
          }}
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
              alt={e.caption}
              sizes="(min-width: 1024px) 60vw, 100vw"
              className={`h-full w-full object-contain transition-[filter] duration-700 ${shownZone ? "saturate-[.35]" : ""}`}
            />
            {ZONES.map((z) =>
              shouldMountZoneOverlay(shownZone, loadedZones, z.key) ? (
                <img
                  key={z.key}
                  src={`/assets/masterplan/zone-${z.key}.png`}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  decoding="async"
                  fetchPriority="low"
                  draggable={false}
                  className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-500 ${shownZone === z.key ? "opacity-100" : "opacity-0"}`}
                />
              ) : null,
            )}

            {/* Refined architectural survey markers directly on the masterplan graphic */}
            {!compact && (
              <div className="pointer-events-none absolute inset-0" aria-label={e.interactiveHint}>
                {VISIBLE_MASTERPLAN_PINS.map((pin) => {
                  const area = e.areas?.[pin.id];
                  if (!area) return null;
                  const isActive = activeHotspot?.id === pin.id;
                  const isPinSelected = pinnedId === pin.id;
                  const labelPlacement = computePopoverPlacement(pin.x, pin.y);
                  return (
                    <button
                      key={pin.id}
                      type="button"
                      onClick={(ev) => {
                        ev.stopPropagation();
                        togglePin(pin.id);
                      }}
                      onMouseEnter={() => setHoveredId(pin.id)}
                      onFocus={() => setHoveredId(pin.id)}
                      onBlur={() => setHoveredId((cur) => (cur === pin.id ? null : cur))}
                      aria-label={`${area.title} — ${area.tag}`}
                      aria-pressed={isPinSelected}
                      aria-expanded={isActive}
                      aria-controls={isActive ? "masterplan-area-tooltip" : undefined}
                      style={{
                        left: `${pin.x}%`,
                        top: `${pin.y}%`,
                        transform: `translate(-50%, -50%) scale(${1 / scale})`,
                      }}
                      className="group pointer-events-auto absolute flex h-10 w-10 items-center justify-center rounded-full focus-visible:outline-none"
                      data-testid={`masterplan-hotspot-${pin.id}`}
                    >
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute h-6 w-6 rounded-full border transition-all duration-300 ease-estate ${
                          isActive
                            ? "scale-100 border-espresso/75 bg-porcelain/55 opacity-100"
                            : "scale-75 border-walnut/35 bg-porcelain/25 opacity-70 group-hover:scale-100 group-hover:border-bronze group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:border-bronze group-focus-visible:opacity-100"
                        }`}
                      />
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none relative h-2.5 w-2.5 rounded-full border border-porcelain shadow-[0_1px_4px_rgba(36,22,17,0.45)] transition-all duration-300 ease-estate ${
                          isActive
                            ? "scale-125 bg-bronze"
                            : "bg-espresso group-hover:scale-110 group-hover:bg-bronze group-focus-visible:scale-110 group-focus-visible:bg-bronze"
                        }`}
                      />
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className={`pointer-events-none absolute left-1/2 hidden whitespace-nowrap border border-champagne/30 bg-[#241611]/92 px-2.5 py-1 font-editorial-sans text-[10px] font-medium uppercase tracking-[0.18em] text-porcelain shadow-md backdrop-blur-sm md:block ${
                            labelPlacement.vertical === "above"
                              ? "-top-1 -translate-x-1/2 -translate-y-full"
                              : "-bottom-1 -translate-x-1/2 translate-y-full"
                          }`}
                        >
                          {area.title}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </motion.div>

          {/* Desktop architectural pop-up card nestled cleanly in the open top-left parchment margin — zero pin or artwork occlusion */}
          {!compact && activeHotspot && activeCopy && (
            <div
              id="masterplan-area-tooltip"
              role="region"
              aria-live="polite"
              aria-label={activeCopy.title}
              onMouseEnter={() => setHoveredId(activeHotspot.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={(ev) => ev.stopPropagation()}
              className="absolute left-3.5 top-3.5 z-20 hidden w-[min(15.75rem,30%)] min-w-[13.5rem] border border-champagne/25 bg-[#241611]/95 p-4 text-left text-porcelain shadow-[0_22px_48px_-14px_rgba(18,12,9,0.58)] backdrop-blur-md transition-[opacity,transform] duration-200 ease-estate md:block"
              data-testid="masterplan-hotspot-popover"
              data-hotspot-id={activeHotspot.id}
            >
              <div className="flex items-start justify-between gap-2.5">
                <div className="min-w-0">
                  <p className="font-editorial-sans text-[10px] font-medium uppercase tracking-[0.2em] text-champagne">
                    {activeCopy.tag}
                  </p>
                  <h3 className="mt-1 font-display text-[20px] font-light leading-snug text-porcelain">
                    {activeCopy.title}
                  </h3>
                </div>
                {isPinned && (
                  <button
                    type="button"
                    onClick={clearSelection}
                    aria-label={e.closeTooltip}
                    className="-mr-1 -mt-1 flex h-8 w-8 shrink-0 items-center justify-center text-porcelain/65 transition-colors hover:text-porcelain"
                    data-testid="masterplan-popover-close"
                  >
                    <X className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                  </button>
                )}
              </div>
              <p className="mt-2 text-[12.5px] leading-relaxed text-porcelain/82">
                {activeCopy.description}
              </p>
              {activeHotspot.to && (
                <Link
                  to={to(activeHotspot.to)}
                  className="mt-3 inline-flex items-center gap-2 border-b border-champagne/40 pb-0.5 text-[10px] font-medium uppercase tracking-[0.2em] text-champagne transition-colors hover:border-porcelain hover:text-porcelain"
                  data-testid="masterplan-popover-link"
                >
                  <span>{activeCopy.cta || e.exploreArea}</span>
                  <ArrowRight className="h-3 w-3 shrink-0" strokeWidth={1.4} aria-hidden="true" />
                </Link>
              )}
            </div>
          )}

          {!compact && (
            <div className="absolute bottom-3 right-3 z-10 flex flex-col border border-walnut/15 bg-porcelain/95 backdrop-blur">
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

        {/* Mobile docked area card: guarantees zero clipping or map occlusion on small screens */}
        {!compact && activeHotspot && activeCopy && (
          <div
            role="region"
            aria-live="polite"
            aria-label={activeCopy.title}
            className="mt-3 border border-walnut/15 bg-[#241611] p-4 text-left text-porcelain md:hidden"
            data-testid="masterplan-hotspot-mobile-card"
            data-hotspot-id={activeHotspot.id}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-editorial-sans text-[10.5px] font-medium uppercase tracking-[0.2em] text-champagne">
                  {activeCopy.tag}
                </p>
                <h3 className="mt-1 font-display text-2xl font-light leading-snug text-porcelain">
                  {activeCopy.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={clearSelection}
                aria-label={e.closeTooltip}
                className="-mr-2 -mt-2 flex h-11 w-11 shrink-0 items-center justify-center text-porcelain/75 transition-colors hover:text-porcelain"
                data-testid="masterplan-mobile-card-close"
              >
                <X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-porcelain/85">
              {activeCopy.description}
            </p>
            {activeHotspot.to && (
              <Link
                to={to(activeHotspot.to)}
                className="mt-3 inline-flex min-h-[44px] items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-champagne transition-colors hover:text-porcelain"
                data-testid="masterplan-mobile-card-link"
              >
                <span>{activeCopy.cta || e.exploreArea}</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" strokeWidth={1.4} aria-hidden="true" />
              </Link>
            )}
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-xl space-y-1.5">
            {!compact && e.interactiveHint && (
              <p className="text-[12.5px] tracking-[0.02em] text-bronze" data-testid="masterplan-interactive-hint">
                {e.interactiveHint}
              </p>
            )}
            <p className="caption normal-case tracking-[0.04em]">{e.caption}</p>
          </div>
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
          onMouseLeave={() => setHoveredId(null)}
        >
          {ZONES.map((z) => {
            const on = shownZone === z.key;
            return (
              <li key={z.key} className={compact ? "bg-ivory" : "border-b border-walnut/10"}>
                <button
                  type="button"
                  onClick={() => togglePin(z.key)}
                  onMouseEnter={() => setHoveredId(z.key)}
                  onFocus={() => setHoveredId(z.key)}
                  onBlur={() => setHoveredId((cur) => (cur === z.key ? null : cur))}
                  aria-pressed={pinnedId === z.key}
                  className={`group flex w-full items-baseline transition-colors duration-300 ${
                    compact ? "flex-col gap-1 px-3 py-4 text-left" : "justify-between gap-4 py-4 text-left"
                  } ${on ? "text-bronze" : "text-walnut hover:text-bronze"}`}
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
            <button
              type="button"
              onClick={clearSelection}
              className="link-line"
              disabled={!pinnedId}
              data-testid="zone-all-button"
            >
              {e.all}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
