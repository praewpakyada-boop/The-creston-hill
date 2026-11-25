import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useReducedMotion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { useMedia } from "@/context/MediaContext";
import { VisualSlotBadge, buildCropStyle } from "@/components/media/EditableMedia";

const AUTOPLAY_MS = 7000;

const DIRECTIONAL_SCRIM =
  "linear-gradient(90deg, rgba(22,16,13,0.86) 0%, rgba(22,16,13,0.68) 40%, rgba(22,16,13,0.22) 68%, rgba(22,16,13,0.04) 100%), linear-gradient(180deg, rgba(22,16,13,0.52) 0%, rgba(22,16,13,0) 26%)";

const SLIDE_SPECS = [
  {
    id: "terrain",
    num: "01",
    jpg: "/media/slide-01-terrain.jpg",
    width: 1024,
    height: 576,
    objectPosition: "60% 50%",
    illustrative: true,
    to: "/legacy",
    scrim: DIRECTIONAL_SCRIM,
  },
  {
    id: "craft",
    num: "02",
    jpg: "/media/slide-02-craft.jpg",
    width: 1024,
    height: 576,
    objectPosition: "65% 50%",
    illustrative: true,
    to: "/collections",
    scrim: DIRECTIONAL_SCRIM,
  },
  {
    id: "sanctuary",
    num: "03",
    jpg: "/media/slide-03-sanctuary.jpg",
    width: 1024,
    height: 571,
    objectPosition: "70% 50%",
    illustrative: true,
    to: "/lifestyles",
    scrim: DIRECTIONAL_SCRIM,
  },
];

export default function MonographCarousel() {
  const { lang, t, to } = useLanguage();
  const { resolveSlot } = useMedia();
  const m = t.home.monograph;
  const isThai = lang === "th";
  const reduceMotion = useReducedMotion();

  const [activeIndex, setActiveIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const touchStartRef = useRef(null);

  const total = SLIDE_SPECS.length;
  const activeSpec = SLIDE_SPECS[activeIndex] || SLIDE_SPECS[0];
  const activeCopy = m.slides[activeSpec.id];

  const stepSlide = useCallback(
    (delta) => {
      setActiveIndex((prev) => (prev + delta + total) % total);
    },
    [total],
  );

  // Autoplay 7s, pauses on hover, focus inside, or prefers-reduced-motion.
  useEffect(() => {
    if (hovered || focused || reduceMotion) return undefined;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [hovered, focused, reduceMotion, total]);

  const handleKeyDown = useCallback(
    (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        stepSlide(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        stepSlide(1);
      }
    },
    [stepSlide],
  );

  const handleTouchStart = useCallback((event) => {
    const touch = event.changedTouches?.[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  }, []);

  const handleTouchEnd = useCallback(
    (event) => {
      const start = touchStartRef.current;
      touchStartRef.current = null;
      const touch = event.changedTouches?.[0];
      if (!start || !touch) return;
      const dx = touch.clientX - start.x;
      const dy = touch.clientY - start.y;
      if (Math.abs(dx) < 48 || Math.abs(dx) <= Math.abs(dy)) return;
      stepSlide(dx < 0 ? 1 : -1);
    },
    [stepSlide],
  );

  return (
    <section
      aria-roledescription="carousel"
      aria-label={m.label}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setFocused(false);
        }
      }}
      className="relative flex min-h-[max(640px,88svh)] w-full touch-pan-y flex-col overflow-hidden bg-[#4A3B34] text-[#F7F2EA] focus:outline-none"
      id="curated-folio"
      data-testid="monograph-carousel"
    >
      {/* Full-bleed crossfading background imagery (900ms crossfade, <picture> with object-fit cover) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {SLIDE_SPECS.map((slide, idx) => {
          const isCurrent = idx === activeIndex;
          const slideCopy = m.slides[slide.id];
          const slotId = `home.monograph.slide-${idx + 1}`;
          const resolved = resolveSlot(slotId, lang, {
            src: slide.jpg,
            alt: slideCopy.alt,
            objectPosition: slide.objectPosition,
          });
          const hasSlideMedia = !resolved.empty && Boolean(resolved.src);
          return (
            <div
              key={slide.id}
              className="absolute inset-0 bg-[#4A3B34] transition-opacity ease-in-out"
              style={{
                opacity: isCurrent ? 1 : 0,
                transitionDuration: reduceMotion ? "0ms" : "900ms",
                zIndex: isCurrent ? 1 : 0,
              }}
            >
              {hasSlideMedia &&
                (resolved.kind === "video" && !reduceMotion ? (
                  <video
                    key={resolved.src}
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    poster={resolved.poster || undefined}
                    style={buildCropStyle(resolved)}
                    className="h-full w-full object-cover"
                  >
                    <source src={resolved.src} type={resolved.mime || "video/mp4"} />
                  </video>
                ) : (
                  <img
                    src={resolved.kind === "video" ? resolved.poster || slide.jpg : resolved.src}
                    alt={resolved.alt || slideCopy.alt}
                    width={slide.width}
                    height={slide.height}
                    loading={idx === 0 ? "eager" : "lazy"}
                    decoding="async"
                    draggable={false}
                    style={buildCropStyle(resolved)}
                    className="h-full w-full object-cover"
                  />
                ))}
              <div className="absolute inset-0" style={{ backgroundImage: slide.scrim }} />
            </div>
          );
        })}
      </div>
      <VisualSlotBadge slotId={`home.monograph.slide-${activeIndex + 1}`} position="top-right" />

      {/* Foreground Content Layout: clean directional-scrim editorial stage with zero horizontal rule lines */}
      <div
        className="relative z-10 mx-auto flex min-h-[max(640px,88svh)] w-full max-w-[1440px] flex-1 flex-col justify-between px-6 pb-8 sm:px-8 sm:pb-10 lg:px-12 lg:pb-10"
        style={{ paddingTop: "calc(var(--header-h, 85px) + 32px)" }}
      >
        {/* Main Slide Editorial Content */}
        <div
          className="my-auto py-8 lg:py-12"
          aria-live="polite"
          aria-atomic="true"
          data-testid={`monograph-slide-${activeSpec.id}`}
        >
          <div
            className="max-w-[680px] text-left"
            style={{ textShadow: "0 2px 14px rgba(14, 10, 7, 0.65)" }}
          >
            <div className="inline-flex items-center gap-3 bg-[#1E1612]/45 px-3 py-1 backdrop-blur-[4px]">
              <span aria-hidden="true" className="block h-px w-6 shrink-0 bg-[#D6BF99]" />
              <p
                className={`font-editorial-sans text-[12.5px] font-semibold text-[#FFFFFF] ${
                  isThai ? "leading-[1.6] tracking-[0.04em]" : "uppercase tracking-[0.2em]"
                }`}
                data-testid="monograph-eyebrow"
              >
                {t.home.hero.eyebrow}
              </p>
            </div>

            <h2
              className={`mt-5 font-display font-medium text-[#F5F0E3] ${
                isThai
                  ? "max-w-[16ch] text-[clamp(36px,4.8vw,68px)] leading-[1.35] tracking-normal"
                  : "max-w-[12ch] text-[clamp(48px,5.5vw,88px)] leading-[1.05]"
              }`}
              style={{
                fontVariantLigatures: "no-common-ligatures",
                fontFeatureSettings: '"swsh" 0, "dlig" 0',
              }}
              data-testid="monograph-heading"
            >
              {activeCopy.lines.map((line, idx) => (
                <span key={idx} className="block">
                  {line}
                </span>
              ))}
            </h2>

            <p
              className={`mt-6 max-w-[44ch] font-editorial-sans text-[18px] font-normal leading-[1.6] text-[#F5F0E3] ${
                isThai ? "tracking-normal" : ""
              }`}
              data-testid="monograph-body"
            >
              {activeCopy.body}
            </p>

            {/* Primary ENQUIRE + Secondary EXPLORE OUR PHILOSOPHY + 48px square arrow buttons */}
            <div className="mt-9 flex flex-wrap items-center gap-3.5">
              <Link
                to={to("/enquiry")}
                className={`inline-flex h-12 items-center justify-center border border-[#3B2A22] bg-[#3B2A22] px-7 font-editorial-sans text-[12px] font-medium text-[#F5F0E3] transition-all duration-300 ease-estate hover:-translate-y-[1.5px] hover:border-[#4A3B34] hover:bg-[#4A3B34] ${
                  isThai ? "leading-[1.6] tracking-normal" : "uppercase tracking-[0.18em]"
                }`}
                data-testid="monograph-enquire-cta"
              >
                <span>{isThai ? "สอบถามข้อมูล" : "ENQUIRE"}</span>
              </Link>

              <Link
                to={to(activeSpec.to)}
                className={`inline-flex h-12 items-center justify-center border border-[#F5F0E3] bg-transparent px-7 font-editorial-sans text-[12px] font-medium text-[#F5F0E3] transition-all duration-300 ease-estate hover:-translate-y-[1.5px] hover:bg-[#F5F0E3] hover:text-[#3B2A22] ${
                  isThai ? "leading-[1.6] tracking-normal" : "uppercase tracking-[0.18em]"
                }`}
                data-testid="monograph-cta"
              >
                <span>{activeCopy.cta}</span>
              </Link>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => stepSlide(-1)}
                  aria-label={m.prevLabel}
                  data-testid="monograph-prev"
                  className="inline-flex h-12 w-12 shrink-0 items-center justify-center border border-[#F5F0E3]/60 bg-transparent text-[#F5F0E3] transition-all duration-300 hover:border-[#F5F0E3] hover:bg-[#3B2A22]/75 focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#F5F0E3]"
                >
                  <ArrowLeft className="h-4 w-4" strokeWidth={1.35} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => stepSlide(1)}
                  aria-label={m.nextLabel}
                  data-testid="monograph-next"
                  className="inline-flex h-12 w-12 shrink-0 items-center justify-center border border-[#F5F0E3]/60 bg-transparent text-[#F5F0E3] transition-all duration-300 hover:border-[#F5F0E3] hover:bg-[#3B2A22]/75 focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#F5F0E3]"
                >
                  <ArrowRight className="h-4 w-4" strokeWidth={1.35} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar: Location bottom-left · Slide indicator tabs */}
        <div
          className="flex flex-col gap-4 pt-4 lg:flex-row lg:items-end lg:justify-between"
          data-testid="monograph-footer"
        >
          <p
            className={`font-editorial-sans text-[12px] font-medium text-[#F5F0E3]/85 ${
              isThai ? "leading-[1.6] tracking-normal" : "tracking-[0.06em]"
            }`}
            data-testid="monograph-location"
          >
            {isThai ? "ปากช่อง เขาใหญ่" : "Pak Chong, Khao Yai"}
          </p>

          <div
            role="tablist"
            aria-label={m.tabsLabel}
            className="flex flex-wrap items-center gap-x-6 gap-y-2 sm:gap-x-8"
          >
            {SLIDE_SPECS.map((slide, idx) => {
              const isSelected = idx === activeIndex;
              const tabText = m.slides[slide.id].tab;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveIndex(idx)}
                  data-testid={`monograph-tab-${slide.id}`}
                  className={`relative inline-flex min-h-[36px] items-center pb-1.5 font-editorial-sans text-[12px] font-medium transition-colors duration-300 whitespace-nowrap ${
                    isThai ? "leading-[1.6] tracking-normal" : "tracking-[0.06em]"
                  } ${isSelected ? "text-[#F5F0E3]" : "text-[#F5F0E3]/85 hover:text-[#F5F0E3]"}`}
                >
                  <span>{tabText}</span>
                  {isSelected && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-[#F5F0E3]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
