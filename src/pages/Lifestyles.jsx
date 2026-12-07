import { useMemo, useRef, useState } from "react";
import { m, useReducedMotion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { useMedia } from "@/context/MediaContext";
import { useLifestylesContent } from "@/hooks/useContent";
import usePageMeta from "@/hooks/usePageMeta";
import Img from "@/components/Img";
import ChapterRail from "@/components/ChapterRail";
import LightboxGallery from "@/components/LightboxGallery";
import { ImageReveal, ScrollFade, SectionReveal } from "@/components/motion";
import { KINETIC_SPRING, getStaggerDelay } from "@/lib/editorialMotion";
import {
  DescriptorStrip,
  EditorialDividerHeader,
  FullBleedPhotoHero,
} from "@/components/restored/RestoredPrimitives";
import { EditableMediaElement, EmptySlotAdminPlaceholder, VisualSlotBadge } from "@/components/media/EditableMedia";

export default function Lifestyles() {
  const { lang, t } = useLanguage();
  const { resolveSlot, resolveGallery, visualEditMode } = useMedia();
  const reduce = useReducedMotion();
  const isThai = lang === "th";
  const a = t.amenities;
  const lb = t.lightbox;
  const content = useLifestylesContent();

  const [activeCategory, setActiveCategory] = useState("all");
  const [hoveredMomentIdx, setHoveredMomentIdx] = useState(null);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const triggerRefs = useRef([]);

  usePageMeta(a.metaTitle, a.metaDesc, { image: content.metaImage });

  const triptych = useMemo(
    () =>
      content.triptych
        .map((moment) => {
          const resolved = resolveSlot(moment.slotId, lang, { src: moment.fallbackSrc, alt: moment.alt });
          return { ...moment, resolved, src: resolved.src || moment.fallbackSrc };
        })
        .filter((moment) => !moment.resolved.empty || visualEditMode),
    [content.triptych, resolveSlot, lang, visualEditMode],
  );

  const resolvedGallery = resolveGallery("lifestyles.gallery", lang);
  const galleryItems = useMemo(
    () =>
      (resolvedGallery.items || []).map((item, idx) => {
        const defaultPlate = content.gallery.plates[idx % content.gallery.plates.length];
        return {
          ...item,
          origIdx: idx,
          category: item.category || defaultPlate?.category || "landscape",
          span: item.span || defaultPlate?.span || "md:col-span-6",
          aspect: item.aspect || defaultPlate?.aspect || "aspect-[16/10]",
          grade: item.grade || defaultPlate?.grade,
          cap: item.resolvedCaption || item.resolvedAlt || defaultPlate?.caption || "The Creston Hill",
        };
      }),
    [resolvedGallery.items, content.gallery.plates],
  );

  const filteredGallery = useMemo(
    () => galleryItems.filter((item) => activeCategory === "all" || item.category === activeCategory),
    [galleryItems, activeCategory],
  );

  const allLightboxImages = useMemo(
    () => [
      ...triptych.filter((moment) => !moment.resolved.empty).map((moment) => ({ src: moment.src, cap: `${moment.title} — ${moment.text}` })),
      ...galleryItems.map((g) => ({ src: g.src, cap: g.cap })),
    ],
    [triptych, galleryItems],
  );

  const openLightbox = (idx) => setLightboxIndex(idx);
  const closeLightbox = () => {
    const ret = lightboxIndex;
    setLightboxIndex(null);
    if (ret !== null) {
      window.requestAnimationFrame(() => triggerRefs.current[ret]?.focus());
    }
  };

  return (
    <div id="lifestyles-top" className="bg-[#F7F2EA] text-[#4A3B34]" data-testid="lifestyles-page">
      <ChapterRail side="right" chapters={content.railChapters} />
      {/* Restored Full-Width Photographic Hero matching EN 10 · Lifestyle & Gallery@1x.png */}
      <FullBleedPhotoHero
        slotId={content.hero.slotId}
        video={content.hero.video}
        poster={content.hero.poster}
        image={content.hero.image}
        alt={content.hero.alt}
        objectPosition={content.hero.objectPosition}
        eyebrow={content.hero.eyebrow}
        lines={content.hero.lines}
        bottomScrollCue={content.hero.scrollCue}
        headerTone="light"
        testid="lifestyles-hero"
      />

      {/* Restored Horizontal Descriptor Strip */}
      <DescriptorStrip />

      {/* Section 1: Morning / Afternoon / Evening Sculpted Photographic Triptych — Valley Water-Ripple Motif */}
      <SectionReveal
        id="lifestyles-moments"
        className={`relative scroll-mt-12 overflow-hidden py-20 transition-colors duration-700 md:py-28 ${
          hoveredMomentIdx === 0
            ? "bg-[#F7F2EA]"
            : hoveredMomentIdx === 1
              ? "bg-[#F4EEE4]"
              : hoveredMomentIdx === 2
                ? "bg-[#EFE7DC]"
                : "bg-[#F7F2EA]"
        }`}
        data-testid="lifestyles-moments"
      >
        {/* Lifestyle Signature Motif: Serene Valley Horizon & Lakeside Ripple Curves */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 620"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.42]"
        >
          <path d="M -80 180 C 260 120, 520 240, 860 170 C 1120 115, 1300 200, 1520 155" stroke="#C4AD8A" strokeWidth="0.85" />
          <path d="M -80 220 C 280 165, 540 275, 880 210 C 1140 160, 1320 235, 1520 195" stroke="#D8D0C5" strokeWidth="0.75" />
          <path d="M -80 480 C 300 440, 620 520, 960 470 C 1200 435, 1360 495, 1520 465" stroke="#C4AD8A" strokeWidth="0.8" strokeDasharray="5 8" />
        </svg>

        <div className="container-x relative">
          <EditorialDividerHeader label={content.momentsDivider} />

          {triptych.length > 0 && (
            <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-3 lg:gap-8">
              {triptych.map((moment, idx) => (
                <ImageReveal key={moment.slotId} delay={idx * 0.1}>
                  {moment.resolved.empty ? (
                    <EmptySlotAdminPlaceholder slotId={moment.slotId} className="aspect-[3/4]" />
                  ) : (
                    <div
                      onMouseEnter={() => setHoveredMomentIdx(idx)}
                      onMouseLeave={() => setHoveredMomentIdx(null)}
                      className="group border border-[#D8D0C5] bg-[#EFE7DC] p-2 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 hover:border-[#C4AD8A]"
                    >
                      <button
                        ref={(el) => {
                          triggerRefs.current[idx] = el;
                        }}
                        type="button"
                        onClick={() => openLightbox(idx)}
                        className="relative block aspect-[3/4] w-full overflow-hidden bg-[#4A3B34] text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4A3B34] focus-visible:outline-offset-4"
                        data-testid={`lifestyles-moment-${idx}`}
                      >
                        <EditableMediaElement
                          slotId={moment.slotId}
                          fallbackSrc={moment.fallbackSrc}
                          fallbackAlt={moment.alt}
                          sizes="(min-width: 768px) 31vw, 100vw"
                          className="h-full w-full object-cover transition-transform duration-700 ease-estate group-hover:scale-[1.035]"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2"
                          style={{
                            background:
                              "linear-gradient(180deg, rgba(42,32,26,0) 0%, rgba(42,32,26,0.74) 100%)",
                          }}
                        />
                        <div className="absolute inset-x-0 bottom-0 p-7 text-[#F7F2EA]">
                          <span className="mb-2 block font-display text-[13px] font-light tracking-[0.2em] text-[#C4AD8A]">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <h2
                            className={`font-display font-light text-[#F7F2EA] ${
                              isThai
                                ? "text-[26px] leading-[1.3] tracking-normal"
                                : "text-[26px] uppercase tracking-[0.06em]"
                            }`}
                          >
                            {moment.title}
                          </h2>
                          <span
                            aria-hidden="true"
                            className="mt-2.5 block h-px w-8 bg-[#C4AD8A] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:w-14"
                          />
                          <p className="mt-3 max-w-[30ch] font-editorial-sans text-[13.5px] leading-[1.6] text-[#F7F2EA]/88">
                            {moment.text}
                          </p>
                        </div>
                      </button>
                    </div>
                  )}
                </ImageReveal>
              ))}
            </div>
          )}
        </div>
      </SectionReveal>

      {/* Section 2: Gallery Category Filters + Asymmetric Photography Grid + Lightbox */}
      {(!resolvedGallery.empty || visualEditMode) && (
        <SectionReveal id="gallery" className="container-x relative pb-24 pt-6 md:pb-32" data-testid="lifestyles-gallery">
          <div className="relative flex items-center justify-between gap-4">
            <div className="flex-1">
              <EditorialDividerHeader label={content.gallery.dividerLabel} />
            </div>
            {visualEditMode && (
              <VisualSlotBadge slotId="lifestyles.gallery" isGallery empty={resolvedGallery.empty} position="top-right" />
            )}
          </div>

          {resolvedGallery.empty ? (
            <div className="mt-8">
              <EmptySlotAdminPlaceholder slotId="lifestyles.gallery" isGallery className="aspect-[16/5]" />
            </div>
          ) : (
            <>
              {/* Category Filters */}
              <ScrollFade
                role="tablist"
                aria-label={content.gallery.filterAriaLabel}
                className="mt-8 flex flex-wrap items-center gap-2.5"
                data-testid="lifestyles-gallery-filters"
              >
                {content.gallery.filterTabs.map((tab) => {
                  const active = activeCategory === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveCategory(tab.id)}
                      className={`relative isolate min-h-[40px] cursor-pointer overflow-hidden border px-5 py-2 font-editorial-sans transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4A3B34] focus-visible:outline-offset-2 ${
                        isThai ? "text-[13.5px] tracking-normal" : "text-[10.5px] uppercase tracking-[0.2em]"
                      } ${
                        active
                          ? `border-[#4A3B34] text-[#F7F2EA] ${reduce ? "bg-[#4A3B34]" : "bg-transparent"}`
                          : "border-[#D8D0C5] bg-transparent text-[#625D58] hover:border-[#4A3B34] hover:text-[#4A3B34]"
                      }`}
                      data-testid={`gallery-filter-${tab.id}`}
                    >
                      {active && !reduce && (
                        <m.span
                          layoutId="lifestyles-filter-bg"
                          transition={KINETIC_SPRING}
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 -z-10 bg-[#4A3B34]"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </ScrollFade>

              {/* Architectural Photographic Monograph Grid */}
              <div className="mt-10 grid grid-cols-1 gap-y-10 md:grid-cols-12 md:gap-x-7 md:gap-y-12">
                {filteredGallery.map((item, visibleIdx) => {
                  const lbIdx = triptych.filter((moment) => !moment.resolved.empty).length + item.origIdx;
                  const plateNum = String(visibleIdx + 1).padStart(2, "0");
                  const itemDelay = getStaggerDelay(visibleIdx % 3, 0.08);
                  return (
                    <m.figure
                      layout={!reduce}
                      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                      key={item.id || `${item.src}-${item.origIdx}`}
                      className={`group text-left ${activeCategory === "all" ? item.span : "md:col-span-6"}`}
                    >
                      <ImageReveal delay={itemDelay} y={12} scale={1.025}>
                        <button
                          ref={(el) => {
                            triggerRefs.current[lbIdx] = el;
                          }}
                          type="button"
                          onClick={() => openLightbox(lbIdx)}
                          aria-label={`${item.cap} — ${lb.openImage}`}
                          className="relative block w-full overflow-hidden border border-[#D8D0C5]/75 bg-[#EFE7DC] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4A3B34] focus-visible:outline-offset-4"
                          data-testid={`gallery-plate-${item.origIdx}`}
                        >
                          <Img
                            src={item.src}
                            alt={item.cap}
                            sizes="(min-width: 768px) 60vw, 100vw"
                            data-photo-grade={item.grade || undefined}
                            style={item.objectPosition ? { objectPosition: item.objectPosition } : undefined}
                            className={`${activeCategory === "all" ? item.aspect : "aspect-[16/10]"} w-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.025]`}
                          />
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute bottom-3.5 right-3.5 border border-[#F7F2EA]/40 bg-[#4A3B34]/65 px-3 py-1 font-editorial-sans text-[10px] uppercase tracking-[0.2em] text-[#F7F2EA] opacity-0 backdrop-blur-[2px] transition-opacity duration-300 group-hover:opacity-100"
                          >
                            {content.gallery.fullFrameLabel}
                          </span>
                        </button>
                      </ImageReveal>
                      <ScrollFade
                        as="figcaption"
                        delay={itemDelay + 0.06}
                        y={8}
                        className="mt-3 flex items-baseline justify-between gap-4 border-t border-[#D8D0C5]/70 pt-2.5"
                      >
                        <span className="font-editorial-sans text-[12.5px] leading-relaxed text-[#5D4B43]">
                          {item.cap}
                        </span>
                        <span className="shrink-0 font-display text-[12px] tracking-[0.16em] text-[#81736A]">
                          {`${content.gallery.platePrefix} ${plateNum}`}
                        </span>
                      </ScrollFade>
                    </m.figure>
                  );
                })}
              </div>

              <ScrollFade as="p" delay={0.06} className="mt-6 text-left font-editorial-sans text-[12px] text-[#625D58]">
                {content.gallery.footnote}
              </ScrollFade>
            </>
          )}
        </SectionReveal>
      )}

      <LightboxGallery
        images={allLightboxImages}
        index={lightboxIndex}
        onClose={closeLightbox}
        onChange={setLightboxIndex}
      />
    </div>
  );
}
