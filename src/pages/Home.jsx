import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, m, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Compass, Layers, Trees } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useMedia } from "@/context/MediaContext";
import { useHomeContent } from "@/hooks/useContent";
import usePageMeta from "@/hooks/usePageMeta";
import HomeHero from "@/components/HomeHero";
import TopographicContourCanvas from "@/components/TopographicContourCanvas";
import ChapterRail from "@/components/ChapterRail";
import CrestonChapterAccordion from "@/components/CrestonChapterAccordion";
import Img from "@/components/Img";
import ParallaxFrame from "@/components/ParallaxFrame";
import { ImageReveal, MaskedWordReveal, Reveal, ScrollFade, SectionReveal } from "@/components/motion";
import { DescriptorStrip } from "@/components/restored/RestoredPrimitives";
import { EditableMediaElement, EmptySlotAdminPlaceholder } from "@/components/media/EditableMedia";
import { EDITORIAL_EASE, EDITORIAL_VIEWPORT } from "@/lib/editorialMotion";
import logoMarkMask from "@/assets/brand/logo-mark-espresso.svg";

export default function Home({ preview = false }) {
  const { lang, t, to } = useLanguage();
  const { resolveSlot, visualEditMode } = useMedia();
  const reduce = useReducedMotion();
  const isThai = lang === "th";
  const h = t.home;
  const content = useHomeContent();
  const [hoveredIndexItem, setHoveredIndexItem] = useState(null);

  // Differential vertical scroll-parallax for 02 · Materiality trio + 04 · Legacy lake plate
  const materialRef = useRef(null);
  const { scrollYProgress: matProgress } = useScroll({
    target: materialRef,
    offset: ["start end", "end start"],
  });
  const matCol0Y = useTransform(matProgress, [0, 1], [16, -16]);
  const matCol1Y = useTransform(matProgress, [0, 1], [0, 0]);
  const matCol2Y = useTransform(matProgress, [0, 1], [-12, 20]);
  const matColMotion = [matCol0Y, matCol1Y, matCol2Y];

  const legacyRef = useRef(null);

  const estatePhoto = resolveSlot(content.estatePlate.slotId, lang, {
    kind: content.estatePlate.kind,
    src: content.estatePlate.src,
    poster: content.estatePlate.poster,
    alt: h.photograph.alt || content.estatePlate.alt,
    objectPosition: content.estatePlate.objectPosition,
  });

  usePageMeta(h.metaTitle, h.metaDesc, { noindex: preview });

  return (
    <div id="hero-top" className="bg-[#F7F2EA] text-[#4A3B34]" data-testid="home-page">
      <ChapterRail chapters={content.chapters} />
      <HomeHero />

      {/* Horizontal Descriptor Strip */}
      <DescriptorStrip />

      {/* Section 2 — Editorial Quote Statement directly below Hero with Blended Mountain Crest Backdrop */}
      <SectionReveal
        id="statement"
        y={12}
        className="relative flex min-h-[75svh] snap-start items-center justify-center overflow-hidden border-b border-[#D8D0C5] bg-gradient-to-b from-[#EFE7DC] to-[#F3ECE2]"
        data-testid="home-quote-section"
      >
        {/* Sculpted Creston Hill Mountain Crest Architectural Watermark — centered behind the quote */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center select-none px-4"
        >
          <div className="relative flex w-full max-w-[1320px] items-center justify-center">
            <div
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse 68% 58% at 50% 50%, rgba(196,173,138,0.16) 0%, rgba(239,231,220,0.05) 54%, rgba(243,236,226,0) 78%)",
              }}
            />
            <img
              src={logoMarkMask}
              alt=""
              className="relative w-[min(1180px,92vw)] object-contain opacity-[0.065] mix-blend-multiply"
              style={{
                WebkitMaskImage:
                  "linear-gradient(180deg, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.95) 64%, rgba(0,0,0,0.22) 100%)",
                maskImage:
                  "linear-gradient(180deg, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.95) 64%, rgba(0,0,0,0.22) 100%)",
              }}
            />
          </div>
        </div>

        <Reveal
          className="relative z-10 w-full px-6 py-24 text-center md:py-32"
          data-testid="home-photograph-quote"
        >
          <div className="mx-auto flex max-w-4xl flex-col items-center">
            <m.span
              aria-hidden="true"
              initial={reduce ? false : { scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={EDITORIAL_VIEWPORT}
              transition={reduce ? { duration: 0 } : { duration: 0.9, ease: EDITORIAL_EASE }}
              className="mb-10 block h-px w-16 bg-[#C4AD8A]"
            />
            <blockquote
              className={`text-balance font-display text-[clamp(26px,3.4vw,44px)] font-light text-[#3A2E28] ${
                isThai ? "not-italic leading-[1.52] tracking-normal" : "italic leading-[1.24]"
              }`}
            >
              <MaskedWordReveal text={content.editorialQuote} delay={0.08} />
            </blockquote>
            <p className={`eyebrow mt-8 !text-[#564D47] ${isThai ? "!tracking-normal" : ""}`}>
              {content.quoteAttribution}
            </p>
            <span
              aria-hidden="true"
              className="mt-10 block h-14 w-px bg-gradient-to-b from-[#C4AD8A] to-transparent"
            />
          </div>
        </Reveal>
      </SectionReveal>

      {/* Section 3 — Panoramic Estate Video Plate */}
      <SectionReveal y={0} className="snap-start bg-[#F7F2EA]" data-testid="home-photograph">
        {!estatePhoto.empty && estatePhoto.src ? (
          <ImageReveal as="figure" className="relative">
            <ParallaxFrame className="aspect-[4/3] bg-[#D8D0C5] sm:aspect-[16/9] lg:aspect-[2.2/1]" range={5}>
              <EditableMediaElement
                slotId={content.estatePlate.slotId}
                fallbackSrc={content.estatePlate.src}
                fallbackPoster={content.estatePlate.poster}
                fallbackAlt={h.photograph.alt || content.estatePlate.alt}
                fallbackPosition={content.estatePlate.objectPosition}
                className="h-full w-full object-cover"
              />
            </ParallaxFrame>
          </ImageReveal>
        ) : visualEditMode ? (
          <div className="container-x py-6">
            <EmptySlotAdminPlaceholder slotId={content.estatePlate.slotId} className="aspect-[2.15/1]" />
          </div>
        ) : null}
      </SectionReveal>

      {/* 01 / THE LAND — Sculpted Valley Horizon Backdrop & Double-Framed Estate Directory */}
      <SectionReveal
        id="vision"
        className="relative scroll-mt-24 snap-start overflow-hidden border-b border-[#D8D0C5]/80 bg-gradient-to-b from-[#F7F2EA] via-[#F4EDE3] to-[#F7F2EA] py-24 md:py-36"
        data-testid="home-intro"
      >
        {/* Interactive Bas-Relief Topographic Contour Canvas (0.75–1pt Limestone & Champagne Stone) */}
        <TopographicContourCanvas className="opacity-70" />

        {/* Home Signature Motif: Layered Khao Yai Ridgeline & Horizon Drafting Hairlines */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 620"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.42]"
        >
          <path
            d="M-60 470 Q 220 340, 480 410 T 1020 330 T 1500 390"
            stroke="#C4AD8A"
            strokeWidth="0.9"
          />
          <path
            d="M-60 515 Q 260 390, 540 455 T 1060 375 T 1500 435"
            stroke="#D8D0C5"
            strokeWidth="0.8"
          />
          <path
            d="M-60 560 Q 300 440, 600 495 T 1100 420 T 1500 480"
            stroke="#D8D0C5"
            strokeWidth="0.7"
            strokeDasharray="4 7"
          />
          <line x1="940" y1="40" x2="940" y2="580" stroke="#D8D0C5" strokeWidth="0.6" strokeDasharray="3 8" />
        </svg>

        <div className="container-x relative">
          <div className="grid items-center gap-14 text-left lg:grid-cols-12 lg:gap-16">
            <Reveal className="lg:col-span-6">
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="block h-px w-7 bg-[#C4AD8A]" />
                <p className={`eyebrow ${isThai ? "!tracking-normal" : ""}`}>
                  {content.landSection.eyebrow}
                </p>
              </div>
              <h2
                className={`mt-6 font-display font-light text-[#4A3B34] ${
                  isThai
                    ? "text-[clamp(32px,3.8vw,50px)] leading-[1.35] tracking-normal"
                    : "text-[clamp(40px,4.8vw,68px)] leading-[1.04] tracking-[-0.012em]"
                }`}
              >
                {isThai ? (
                  <>
                    {content.landSection.titleThLines[0]}
                    <br />
                    {content.landSection.titleThLines[1]}
                  </>
                ) : (
                  <>
                    {content.landSection.titleEnLead}{" "}
                    <em className="italic">{content.landSection.titleEnEmphasis}</em>
                  </>
                )}
              </h2>
              <m.span
                aria-hidden="true"
                initial={reduce ? false : { scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={EDITORIAL_VIEWPORT}
                transition={reduce ? { duration: 0 } : { duration: 0.95, ease: EDITORIAL_EASE, delay: 0.12 }}
                className="mt-8 block h-px w-16 origin-left bg-[#C4AD8A]"
              />
              <p className="lead mt-8 max-w-xl !leading-[1.88] text-[#625D58]">
                {content.landSection.body}
              </p>
              <div className="mt-10 flex flex-wrap items-center gap-8">
                <Link
                  to={to(content.landSection.primaryPath)}
                  className="link-line inline-flex items-center gap-2"
                  data-testid="home-vision-legacy-link"
                >
                  <span>{content.landSection.primaryCta}</span>
                </Link>
                <Link
                  to={to(content.landSection.secondaryPath)}
                  className="link-line inline-flex items-center gap-2"
                >
                  <span>{content.landSection.secondaryCta}</span>
                </Link>
              </div>
            </Reveal>

            {/* Right Double-Framed Sculpted Estate Directory — Interactive Hover-Preview Index */}
            <Reveal delay={0.08} className="relative lg:col-span-5 lg:col-start-8">
              <div className="border border-[#D8D0C5] bg-gradient-to-br from-[#F3ECE2] via-[#EFE7DC] to-[#EAE0D2] p-2">
                <div className="border border-[#D8D0C5]/80 bg-[#F7F2EA]/90 p-7 backdrop-blur-xs sm:p-9">
                  <div className="flex items-center gap-2.5">
                    <span aria-hidden="true" className="block h-px w-5 bg-[#C4AD8A]" />
                    <p
                      className={`font-editorial-sans font-medium text-[#625D58] ${
                        isThai ? "text-[13px] tracking-normal" : "text-[10.5px] uppercase tracking-[0.26em]"
                      }`}
                    >
                      {content.directory.heading}
                    </p>
                  </div>
                  <ul
                    className="mt-6 divide-y divide-[#D8D0C5] border-y border-[#D8D0C5]"
                    onMouseLeave={() => setHoveredIndexItem(null)}
                  >
                    {content.directory.items.map((item, idx) => (
                      <li
                        key={item.path}
                        onMouseEnter={() =>
                          setHoveredIndexItem({ ...item, img: item.previewImage, num: String(idx + 1).padStart(2, "0") })
                        }
                      >
                        <Link
                          to={to(item.path)}
                          onFocus={() =>
                            setHoveredIndexItem({ ...item, img: item.previewImage, num: String(idx + 1).padStart(2, "0") })
                          }
                          className={`group relative flex items-center justify-between gap-4 py-3.5 font-editorial-sans font-medium text-[#4A3B34] transition-colors duration-200 hover:text-[#5D4B43] ${
                            isThai ? "text-[14px] tracking-normal" : "text-[11px] uppercase tracking-[0.18em]"
                          }`}
                        >
                          <span className="inline-flex items-baseline gap-3.5">
                            <span className="font-display text-[13px] font-light tracking-[0.1em] text-[#A49386] transition-colors duration-200 group-hover:text-[#4A3B34]">
                              {String(idx + 1).padStart(2, "0")}
                            </span>
                            <span className="transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1">
                              {item.label}
                            </span>
                          </span>
                          <span
                            aria-hidden="true"
                            className="text-[#81736A] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1.5 group-hover:text-[#4A3B34]"
                          >
                            →
                          </span>
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 bg-[#C4AD8A] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100"
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Awwwards Floating Preview Plate — appears calmly to the left of the Index on hover */}
              <AnimatePresence>
                {hoveredIndexItem && !reduce && (
                  <m.div
                    key={hoveredIndexItem.path}
                    aria-hidden="true"
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.36, ease: EDITORIAL_EASE }}
                    className="pointer-events-none absolute -left-[248px] top-10 z-20 hidden w-[224px] border border-[#D8D0C5] bg-[#F7F2EA] p-1.5 lg:block"
                  >
                    <div className="relative aspect-[3/2] w-full overflow-hidden bg-[#EFE7DC]">
                      <img
                        src={hoveredIndexItem.img}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute left-2 top-2 border border-[#F7F2EA]/35 bg-[#4A3B34]/70 px-1.5 py-0.5 font-editorial-sans text-[9px] tracking-[0.18em] text-[#F7F2EA]">
                        {hoveredIndexItem.num}
                      </span>
                    </div>
                    <p className="mt-1.5 truncate px-1 font-editorial-sans text-[9.5px] uppercase tracking-[0.16em] text-[#625D58]">
                      {hoveredIndexItem.label}
                    </p>
                  </m.div>
                )}
              </AnimatePresence>
            </Reveal>
          </div>
        </div>
      </SectionReveal>

      {/* Double-Framed Sculpted Warm Ivory Brand Introduction Panel */}
      <SectionReveal className="container-x snap-start py-20 md:py-28" data-testid="home-intro-pillars">
        <Reveal
          delay={0.1}
          className="relative border border-[#D8D0C5] bg-gradient-to-br from-[#F3ECE2] via-[#EFE7DC] to-[#EAE0D2] p-2 text-left"
        >
          <div className="border border-[#D8D0C5]/75 bg-[#EFE7DC]/85 px-6 py-11 sm:px-11 sm:py-15">
            <div className="grid items-start gap-8 border-b border-[#D8D0C5] pb-10 lg:grid-cols-12 lg:gap-12">
              <blockquote
                className={`font-display text-[clamp(24px,2.5vw,34px)] font-light text-[#4A3B34] lg:col-span-6 ${
                  isThai ? "not-italic leading-[1.45] tracking-normal" : "italic leading-[1.25]"
                }`}
              >
                {content.brandIntro.quote}
              </blockquote>
              <p className="font-editorial-sans text-[15px] leading-[1.82] text-[#625D58] lg:col-span-5 lg:col-start-8">
                {content.brandIntro.body}
              </p>
            </div>

            <ol className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-0">
              {h.intro.pillars.map((pillar, i) => {
                const PillarIcon = [Compass, Layers, Trees][i] || Compass;
                return (
                  <li
                    key={pillar.title}
                    className={`group relative transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 ${
                      i > 0 ? "border-t border-[#D8D0C5] pt-8 md:border-l md:border-t-0 md:pl-8 md:pt-0" : ""
                    } ${i < h.intro.pillars.length - 1 ? "md:pr-8" : ""}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display text-[30px] font-light leading-none text-[#81736A] transition-colors duration-300 group-hover:text-[#4A3B34]">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="inline-flex h-9 w-9 items-center justify-center border border-[#D8D0C5] bg-[#F7F2EA]/70 text-[#81736A] transition-all duration-300 group-hover:border-[#C4AD8A] group-hover:bg-[#F7F2EA] group-hover:text-[#4A3B34]">
                        <PillarIcon className="h-4 w-4" strokeWidth={1.35} aria-hidden="true" />
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-[23px] font-light leading-snug text-[#4A3B34]">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 font-editorial-sans text-[13.5px] leading-[1.7] text-[#625D58]">
                      {pillar.subtitle}
                    </p>
                  </li>
                );
              })}
            </ol>
          </div>
        </Reveal>
      </SectionReveal>

      {/* 02 / THE WIDER VALLEY — FULL-BLEED 100SVH ON DESKTOP, UNCROPPED 16:9 CINEMA STAGE ON MOBILE */}
      <SectionReveal
        ref={legacyRef}
        id="legacy"
        y={0}
        className="relative flex w-full snap-start flex-col justify-between overflow-hidden bg-[#2E2520] text-[#F7F2EA] md:min-h-[100svh]"
        data-cursor-theme="dark"
        data-testid="home-legacy"
      >
        {/* Top Eyebrow */}
        <div className="container-x relative z-10 flex w-full justify-center pt-10 pb-6 text-center md:pt-20 md:pb-0">
          <Reveal className="max-w-3xl">
            <div className="flex items-center justify-center gap-3.5">
              <span aria-hidden="true" className="block h-px w-7 bg-[#C4AD8A]/85" />
              <p className={`eyebrow !text-[#F7F2EA] ${isThai ? "!tracking-normal" : ""}`}>
                {`02 · ${h.legacy.eyebrow}`}
              </p>
              <span aria-hidden="true" className="block h-px w-7 bg-[#C4AD8A]/85" />
            </div>
          </Reveal>
        </div>

        {/* 16:9 Uncropped Cinema Stage on Mobile -> Full-Bleed Edge-to-Edge 4K UHD Background on Desktop */}
        <div
          className="relative aspect-[16/9] w-full overflow-hidden md:absolute md:inset-0 md:aspect-auto md:h-full"
          data-testid="home-legacy-mountain-mask"
        >
          {reduce ? (
            <img
              src={content.widerValley.poster}
              alt={content.widerValley.alt}
              className="h-full w-full object-cover object-center !filter-none"
            />
          ) : (
            <video
              src={content.widerValley.src}
              poster={content.widerValley.poster}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              onCanPlay={(e) => {
                const v = e.currentTarget;
                if (v.paused) {
                  v.muted = true;
                  v.play().catch(() => {});
                }
              }}
              aria-label={content.widerValley.alt}
              className="h-full w-full object-cover object-center !filter-none"
            />
          )}
        </div>

        {/* Subtle Top & Bottom Atmospheric Scrims on Desktop (Center stays crystal-clear) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden md:block"
          style={{
            background:
              "linear-gradient(180deg, rgba(42,32,26,0.34) 0%, rgba(42,32,26,0.04) 28%, rgba(42,32,26,0.04) 68%, rgba(42,32,26,0.58) 100%)",
          }}
        />

        {/* Bottom CTA (Leaves center video completely unobstructed) */}
        <div className="container-x relative z-10 flex w-full justify-center pt-6 pb-12 text-center md:pt-0 md:pb-20">
          <Reveal delay={0.12} className="flex max-w-xl flex-col items-center">
            <Link
              to={to("/legacy")}
              className="link-line !text-[#F7F2EA] after:!bg-[#C4AD8A]"
              data-testid="home-legacy-link"
            >
              <span>{h.legacy.cta}</span>
            </Link>
          </Reveal>
        </div>
      </SectionReveal>

      {/* 03 / MATERIALITY · CRAFTSMANSHIP (ARCHITECTURAL DRAFTING STAGGERED TRIO) */}
      <section
        ref={materialRef}
        id="materiality"
        className="border-t border-[#D8D0C5] bg-[#F7F2EA] pt-20 pb-12 md:pt-28 md:pb-16"
        data-testid="home-materiality"
      >
        <div className="container-x">
          {/* Centered Editorial Monograph Heading */}
          <Reveal className="mx-auto max-w-2xl text-center">
            <div className="mb-5 flex items-center justify-center gap-3.5">
              <span aria-hidden="true" className="block h-px w-7 bg-[#C4AD8A]" />
              <p className={`eyebrow !text-[#564D47] ${isThai ? "!tracking-normal" : ""}`}>
                {content.materiality.eyebrow}
              </p>
              <span aria-hidden="true" className="block h-px w-7 bg-[#C4AD8A]" />
            </div>
            <h2
              className={`font-display font-light text-[#3A2E28] ${
                isThai
                  ? "text-[clamp(34px,4.2vw,56px)] leading-[1.28] tracking-normal"
                  : "text-[clamp(42px,5.2vw,72px)] leading-[1.02] tracking-[-0.015em]"
              }`}
            >
              {content.materiality.headingLines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </h2>
            <div className="mt-6 flex justify-center">
              <Link
                to={to(content.materiality.ctaPath)}
                className={`link-line inline-flex items-center gap-2 font-editorial-sans text-[#3A2E28] transition-colors hover:text-[#5D4B43] ${
                  isThai ? "text-[13px] tracking-normal" : "text-[11px] uppercase tracking-[0.22em]"
                }`}
              >
                <span>{content.materiality.ctaLabel}</span>
              </Link>
            </div>
          </Reveal>

          {/* Staggered 3-Column Interlocking Architectural Drafting Grid */}
          <div className="mx-auto mt-16 grid max-w-[1160px] grid-cols-1 items-start gap-12 md:mt-20 md:grid-cols-3 md:gap-0">
            {content.materiality.plates.map((item, idx) => {
              const stepOffset =
                idx === 0
                  ? "md:mt-0"
                  : idx === 1
                    ? "md:mt-48 lg:mt-56"
                    : "md:mt-16 lg:mt-20";
              const draftingBorders =
                idx === 1
                  ? "border-t border-x border-[#C4AD8A]/75"
                  : "border-t border-l border-[#C4AD8A]/75";

              return (
                <m.div
                  key={item.id}
                  style={reduce ? undefined : { y: matColMotion[idx] }}
                  className={`will-change-transform ${stepOffset}`}
                >
                  <Reveal delay={idx * 0.12}>
                    <figure className={`group text-left ${draftingBorders}`}>
                      {/* Top Architectural Index & Material Title */}
                      <div className="px-4 pb-4 pt-3 md:px-5 md:pb-5 md:pt-4">
                        <span className="block font-display text-[48px] font-light leading-[0.95] tracking-[-0.02em] text-[#4A3B34] md:text-[58px]">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <h3
                          className={`mt-2 whitespace-pre-line font-display font-light text-[#4A3B34] ${
                            isThai
                              ? "text-[26px] leading-[1.25] tracking-normal md:text-[30px]"
                              : "text-[30px] leading-[1.05] tracking-[-0.01em] md:text-[36px]"
                          }`}
                        >
                          {item.title}
                        </h3>
                      </div>

                      {/* Crisp Hairline Framed Portrait Photograph */}
                      <div className="border-y border-[#C4AD8A]/75 bg-[#F7F2EA] p-2.5 md:p-3">
                        <div className="overflow-hidden bg-[#EFE7DC]">
                          <ImageReveal delay={idx * 0.1} className="aspect-[3/4] w-full">
                            <Img
                              src={item.src}
                              alt={item.alt}
                              data-photo-grade={item.grade}
                              sizes="(min-width: 768px) 31vw, 100vw"
                              className="h-full w-full object-cover transition-transform duration-[850ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                            />
                          </ImageReveal>
                        </div>
                      </div>

                      {/* Italic Editorial Caption */}
                      <figcaption className="px-4 pb-8 pt-4 md:px-5 md:pb-12">
                        <p
                          className={`font-editorial-sans text-[13.5px] leading-[1.68] text-[#4A3B34]/85 md:text-[14px] ${
                            isThai ? "not-italic" : "italic"
                          }`}
                        >
                          {item.copy}
                        </p>
                      </figcaption>
                    </figure>
                  </Reveal>
                </m.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 04 / ARCHITECTURE — FOUR PERSPECTIVES ON HOME (CRESTON I–IV) */}
      <SectionReveal
        id="architectural-references"
        className="bg-gradient-to-b from-[#F7F2EA] via-[#F4EDE3] to-[#F7F2EA] pt-14 pb-20 md:pt-20 md:pb-24"
        data-testid="home-architectural-references"
      >
        <div className="container-x">
          <Reveal className="max-w-3xl text-left">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="block h-px w-7 bg-[#C4AD8A]" />
              <p className={`eyebrow !text-[#564D47] ${isThai ? "!tracking-normal" : ""}`}>
                {content.architecture.eyebrow}
              </p>
            </div>
            <h2
              className={`mt-6 font-display font-light text-[#3A2E28] ${
                isThai
                  ? "text-[clamp(32px,3.8vw,50px)] leading-[1.35] tracking-normal"
                  : "text-[clamp(38px,4.6vw,64px)] leading-[1.06] tracking-[-0.01em]"
              }`}
            >
              {isThai ? (
                content.architecture.titleTh
              ) : (
                <>
                  {content.architecture.titleEnLead}{" "}
                  <em className="italic">{content.architecture.titleEnEmphasis}</em>
                </>
              )}
            </h2>
            <p className="lead mt-6 text-[#564D47]">{h.architecturalReferences.body}</p>
          </Reveal>
        </div>

        {/* Full-Bleed Edge-to-Edge Interactive 4-Residence Chapter Accordion */}
        <ScrollFade delay={0.08} className="mt-14 w-full">
          <CrestonChapterAccordion />
        </ScrollFade>
      </SectionReveal>
    </div>
  );
}
