import EditorialSequence from "@/components/editorial/EditorialSequence";
import { SLOTS_BY_ID } from "@/data/mediaSlots";
import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import { useMedia } from "@/context/MediaContext";
import usePageMeta from "@/hooks/usePageMeta";
import ChapterRail from "@/components/ChapterRail";
import Img from "@/components/Img";
import { ImageReveal, Reveal } from "@/components/motion";
import ParallaxFrame from "@/components/ParallaxFrame";
import {
  FullBleedPhotoHero,
} from "@/components/restored/RestoredPrimitives";
import { EditableMediaElement } from "@/components/media/EditableMedia";

const philosophyHero = SLOTS_BY_ID["philosophy.hero"];
const landMedia = SLOTS_BY_ID["philosophy.pillar-1"];
const guidelinesMedia = SLOTS_BY_ID["philosophy.pillar-2"];
const individualityMedia = SLOTS_BY_ID["philosophy.pillar-3"];
const envVerandaMedia = SLOTS_BY_ID["philosophy.chapter-04"];
const envLakeMedia = SLOTS_BY_ID["philosophy.chapter-05"];

export default function Legacy() {
  const { lang, t, to } = useLanguage();
  const { resolveSlot, visualEditMode } = useMedia();
  const { hash } = useLocation();
  const isThai = lang === "th";
  const l = t.legacy;
  const dims = l.dimensions;

  usePageMeta(l.metaTitle, l.metaDesc, { image: "/assets/creston-iv-veranda.jpg" });

  useEffect(() => {
    if (!hash) return;
    const id = hash.replace(/^#/, "");
    const el = document.getElementById(id);
    if (el) {
      requestAnimationFrame(() => el.scrollIntoView({ behavior: "smooth", block: "start" }));
    }
  }, [hash]);

  const chapters = isThai
    ? [
        { id: "dimension-land", label: "I · ผืนดิน" },
        { id: "dimension-architecture", label: "II · สถาปัตยกรรม" },
        { id: "dimension-individuality", label: "III · เอกลักษณ์เฉพาะตัว" },
        { id: "dimension-environment", label: "IV · ธรรมชาติและสิ่งแวดล้อม" },
        { id: "dimension-permanence", label: "V · ความยั่งยืนเหนือกาลเวลา" },
      ]
    : [
        { id: "dimension-land", label: "I · THE LAND" },
        { id: "dimension-architecture", label: "II · THE ARCHITECTURE" },
        { id: "dimension-individuality", label: "III · THE INDIVIDUALITY" },
        { id: "dimension-environment", label: "IV · THE ENVIRONMENT" },
        { id: "dimension-permanence", label: "V · THE PERMANENCE" },
      ];

  const railChapters = isThai
    ? [
        { id: "legacy-top", label: "ปรัชญา" },
        { id: "opening-statement", label: "ความสงบ" },
        { id: "dimension-land", label: "I · ผืนดิน" },
        { id: "dimension-architecture", label: "II · สถาปัตยกรรม" },
        { id: "dimension-individuality", label: "III · เอกลักษณ์" },
        { id: "dimension-environment", label: "IV · สิ่งแวดล้อม" },
        { id: "dimension-permanence", label: "V · ความยั่งยืน" },
      ]
    : [
        { id: "legacy-top", label: "Philosophy" },
        { id: "opening-statement", label: "Opening" },
        { id: "dimension-land", label: "I · Land" },
        { id: "dimension-architecture", label: "II · Architecture" },
        { id: "dimension-individuality", label: "III · Individuality" },
        { id: "dimension-environment", label: "IV · Environment" },
        { id: "dimension-permanence", label: "V · Permanence" },
      ];

  const landPlate = resolveSlot("philosophy.pillar-1", lang, {
    src: landMedia.defaultSrc,
    poster: landMedia.defaultPoster,
    alt: landMedia.defaultAlt[lang],
  });
  const archPlate = resolveSlot("philosophy.pillar-2", lang, {
    src: guidelinesMedia.defaultSrc,
    poster: guidelinesMedia.defaultPoster,
    alt: guidelinesMedia.defaultAlt[lang],
  });
  const indPlate = resolveSlot("philosophy.pillar-3", lang, {
    src: individualityMedia.defaultSrc,
    poster: individualityMedia.defaultPoster,
    alt: individualityMedia.defaultAlt[lang],
  });
  const envPlate1 = resolveSlot("philosophy.chapter-04", lang, {
    src: envVerandaMedia.defaultSrc,
    alt: envVerandaMedia.defaultAlt[lang],
  });
  const envPlate2 = resolveSlot("philosophy.chapter-05", lang, {
    src: envLakeMedia.defaultSrc,
    alt: envLakeMedia.defaultAlt[lang],
  });

  return (
    <div id="legacy-top" className="bg-[#F7F2EA] text-[#4A3B34]" data-testid="legacy-page">
      <ChapterRail side="left" chapters={railChapters} />

      {/* Full-Width Valley Twilight Hero */}
      <FullBleedPhotoHero
        slotId="philosophy.hero"
        video={philosophyHero.defaultSrc}
        poster={philosophyHero.defaultPoster}
        image={philosophyHero.defaultPoster}
        alt={philosophyHero.defaultAlt[lang]}
        objectPosition="50% 50%"
        eyebrow={l.hero.eyebrow}
        lines={l.hero.lines}
        lead={l.hero.lead}
        align="center"
        compactHeadline
        italicSecondLine
        bottomScrollCue={{
          label: isThai ? "ห้ามิติแห่งแบรนด์" : "FIVE DIMENSIONS",
          href: "#opening-statement",
          testid: "legacy-hero-role-cta",
        }}
        headerTone="light"
        testid="legacy-hero"
      />

      {/* Single Continuous Marquee Strip — Five Brand Dimension Chapters */}
      <nav
        aria-label={isThai ? "บทความปรัชญาทั้งห้ามิติ" : "Five brand dimension chapters"}
        className="w-full overflow-hidden border-b border-[#D8D0C5] bg-[#F7F2EA]"
        data-testid="legacy-chapter-nav"
      >
        <div
          className="relative w-full py-5"
          style={{
            WebkitMaskImage:
              "linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%)",
            maskImage:
              "linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%)",
          }}
        >
          <div className="estate-marquee-track flex w-max items-center">
            {[0, 1, 2, 3].map((copyIdx) => (
              <div
                key={`ch-group-${copyIdx}`}
                aria-hidden={copyIdx > 0 || undefined}
                className="flex shrink-0 items-center gap-8 pr-8 sm:gap-10 sm:pr-10"
              >
                {chapters.map((ch) => (
                  <div key={`${copyIdx}-${ch.id}`} className="inline-flex shrink-0 items-center gap-8 sm:gap-10">
                    <a
                      href={`#${ch.id}`}
                      tabIndex={copyIdx > 0 ? -1 : undefined}
                      className={`whitespace-nowrap font-editorial-sans text-[#625D58] transition-colors hover:text-[#4A3B34] ${
                        isThai ? "text-[13.5px] tracking-normal" : "text-[11px] uppercase tracking-[0.2em]"
                      }`}
                    >
                      {ch.label}
                    </a>
                    <span aria-hidden="true" className="block bg-[#C4AD8A] editorial-diamond editorial-diamond--small" />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </nav>

      <EditorialSequence page="philosophy">
        {/* Monograph Opening Statement */}
        <section
          id="opening-statement"
          className="scroll-mt-24 border-b border-[#D8D0C5] bg-[#F7F2EA] py-24 md:py-36"
          data-testid="legacy-intro-title"
        >
          <Reveal className="container-x text-center">
            <div className="mx-auto mb-7 bg-[#C4AD8A] editorial-diamond" aria-hidden="true" />
            <p
              className={`font-editorial-sans text-[#625D58] ${
                isThai ? "text-[13px] tracking-normal" : "text-[10.5px] uppercase tracking-[0.26em]"
              }`}
            >
              {l.openingEyebrow}
            </p>
            <h2
              className={`mx-auto mt-6 max-w-4xl text-balance font-display font-light text-[#4A3B34] ${
                isThai
                  ? "text-[clamp(30px,4vw,54px)] leading-[1.35] tracking-normal"
                  : "text-[clamp(36px,4.8vw,68px)] italic leading-[1.1] tracking-[-0.012em]"
              }`}
              data-testid="legacy-opening-statement"
            >
              “{l.openingStatement}”
            </h2>
            <p className="mx-auto mt-7 max-w-[58ch] font-editorial-sans text-[16px] leading-[1.86] text-[#625D58]">
              {l.openingNote}
            </p>
            <div className="mx-auto mt-9 bg-[#C4AD8A] editorial-diamond" aria-hidden="true" />
          </Reveal>
        </section>

        {/* CHAPTER I — THE LAND: Full-Width Panoramic Plate + Asymmetric 12-Column Monograph Essay */}
        <section
          id="dimension-land"
          aria-labelledby="chapter-i-heading"
          className="scroll-mt-24 border-b border-[#D8D0C5] bg-[#F7F2EA] py-20 md:py-32"
          data-testid="legacy-dimension-land"
          data-brand-dimension="the-land"
        >
          <div className="container-x">
            {(!landPlate.empty || visualEditMode) && (
              <ImageReveal as="figure" className="heritage-plate overflow-hidden border border-[#D8D0C5] bg-[#2E2520]">
                <ParallaxFrame className="aspect-[16/10] w-full sm:aspect-[16/9] lg:aspect-[21/9]" range={5}>
                  <EditableMediaElement
                    slotId="philosophy.pillar-1"
                    fallbackSrc={landMedia.defaultSrc}
                    fallbackPoster={landMedia.defaultPoster}
                    fallbackAlt={landMedia.defaultAlt[lang]}
                    sizes="100vw"
                    className="h-full w-full object-cover"
                  />
                </ParallaxFrame>
              </ImageReveal>
            )}

            <div className="mt-14 grid grid-cols-1 gap-10 lg:mt-20 lg:grid-cols-12 lg:gap-16">
              <Reveal className="text-left lg:col-span-4">
                <span className="block font-display text-[64px] font-light leading-none text-[#A49386] md:text-[78px]">
                  I
                </span>
                <div className="mt-5 flex items-center gap-3">
                  <span aria-hidden="true" className="block bg-[#C4AD8A] editorial-diamond editorial-diamond--small" />
                  <p
                    className={`font-editorial-sans text-[#625D58] ${
                      isThai ? "text-[13px] tracking-normal" : "text-[10.5px] uppercase tracking-[0.22em]"
                    }`}
                  >
                    {dims.land.eyebrow}
                  </p>
                </div>
                <h2
                  id="chapter-i-heading"
                  className={`mt-4 font-display font-light text-[#4A3B34] ${
                    isThai
                      ? "text-[clamp(30px,3.4vw,46px)] leading-[1.32] tracking-normal"
                      : "text-[clamp(36px,4vw,56px)] leading-[1.06]"
                  }`}
                >
                  {dims.land.title}
                </h2>
              </Reveal>

              <Reveal delay={0.08} className="text-left lg:col-span-7 lg:col-start-6">
                <p
                  className={`text-[#4A3B34] ${
                    isThai
                      ? "font-display text-[22px] leading-[1.58] sm:text-[26px]"
                      : "font-display text-[24px] italic leading-[1.36] sm:text-[30px]"
                  }`}
                >
                  {dims.land.thesis}
                </p>
                <p className="mt-6 max-w-[60ch] font-editorial-sans text-[16px] leading-[1.86] text-[#625D58]">
                  {dims.land.body}
                </p>
                <p className="mt-4 max-w-[60ch] font-editorial-sans text-[15.5px] leading-[1.84] text-[#625D58]">
                  {dims.land.secondary}
                </p>
                <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-[#D8D0C5] pt-6">
                  <Link to={to("/masterplan")} className="link-line inline-flex items-center gap-2">
                    <span>{dims.land.primaryCta}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                  <Link to={to("/collections/land")} className="link-line inline-flex items-center gap-2">
                    <span>{dims.land.secondaryCta}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* CHAPTER II — THE ARCHITECTURE: Asymmetric 7/5 Spread on Warm Ivory with Material Detail Inset */}
        <section
          id="dimension-architecture"
          aria-labelledby="chapter-ii-heading"
          className="scroll-mt-24 border-b border-[#D8D0C5] bg-[#EFE7DC] py-20 md:py-32"
          data-testid="legacy-dimension-architecture"
          data-brand-dimension="the-architecture"
        >
          <div className="container-x">
            <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
              {/* Left 7 Columns: Primary Architectural Plate + Secondary Timber/Stone Detail */}
              <div className="space-y-6 lg:col-span-7">
                {(!archPlate.empty || visualEditMode) && (
                  <ImageReveal as="figure" className="heritage-plate overflow-hidden border border-[#D8D0C5] bg-[#2E2520]">
                    <ParallaxFrame className="aspect-[16/10] w-full" range={5}>
                      <EditableMediaElement
                        slotId="philosophy.pillar-2"
                        fallbackSrc={guidelinesMedia.defaultSrc}
                        fallbackPoster={guidelinesMedia.defaultPoster}
                        fallbackAlt={guidelinesMedia.defaultAlt[lang]}
                        sizes="(min-width: 1024px) 58vw, 100vw"
                        className="h-full w-full object-cover"
                      />
                    </ParallaxFrame>
                  </ImageReveal>
                )}

                <div className="grid grid-cols-1 items-end gap-6 sm:grid-cols-12">
                  <figure className="heritage-plate overflow-hidden border border-[#D8D0C5] bg-[#F7F2EA] sm:col-span-7">
                    <Img
                      src="/assets/arch-mat-timber-joinery.jpg"
                      alt={
                        isThai
                          ? "งานโครงสร้างไม้และฐานหินธรรมชาติภายใต้ภาษาสถาปัตยกรรม American Contemporary"
                          : "Sculpted timber eaves and natural stone joinery within The Creston Hill's American Contemporary language"
                      }
                      sizes="(min-width: 1024px) 32vw, 100vw"
                      className="aspect-[16/10] h-full w-full object-cover"
                    />
                  </figure>
                  <p className="text-left font-editorial-sans text-[12.5px] leading-[1.7] text-[#625D58] sm:col-span-5">
                    {isThai
                      ? "แนวหลังคาทรงจั่ว คานไม้โทนอบอุ่น และหินธรรมชาติเรียงมือ คือไวยากรณ์ร่วมที่ทำให้บ้านทุกหลังในหุบเขากลมกลืนกัน"
                      : "Pitched rooflines, warm timber eaves and hand-laid natural stone form the shared architectural grammar across the valley."}
                  </p>
                </div>
              </div>

              {/* Right 5 Columns: Editorial Essay */}
              <Reveal delay={0.08} className="text-left lg:col-span-5 lg:pt-4">
                <span className="block font-display text-[64px] font-light leading-none text-[#81736A] md:text-[78px]">
                  II
                </span>
                <div className="mt-5 flex items-center gap-3">
                  <span aria-hidden="true" className="block bg-[#C4AD8A] editorial-diamond editorial-diamond--small" />
                  <p
                    className={`font-editorial-sans text-[#625D58] ${
                      isThai ? "text-[13px] tracking-normal" : "text-[10.5px] uppercase tracking-[0.22em]"
                    }`}
                  >
                    {dims.architecture.eyebrow}
                  </p>
                </div>
                <h2
                  id="chapter-ii-heading"
                  className={`mt-4 font-display font-light text-[#4A3B34] ${
                    isThai
                      ? "text-[clamp(30px,3.2vw,44px)] leading-[1.32] tracking-normal"
                      : "text-[clamp(34px,3.8vw,52px)] leading-[1.08]"
                  }`}
                >
                  {dims.architecture.title}
                </h2>
                <p
                  className={`mt-6 text-[#4A3B34] ${
                    isThai
                      ? "font-display text-[20px] leading-[1.6]"
                      : "font-display text-[22px] italic leading-[1.4]"
                  }`}
                >
                  {dims.architecture.thesis}
                </p>
                <p className="mt-6 font-editorial-sans text-[16px] leading-[1.86] text-[#625D58]">
                  {dims.architecture.body}
                </p>
                <p className="mt-4 font-editorial-sans text-[15.5px] leading-[1.84] text-[#625D58]">
                  {dims.architecture.secondary}
                </p>
                <div className="mt-9 flex flex-col items-start gap-4 border-t border-[#D8D0C5] pt-6">
                  <Link to={to("/collections/architectural-language")} className="link-line inline-flex items-center gap-2">
                    <span>{dims.architecture.primaryCta}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                  <Link to={to("/collections")} className="link-line inline-flex items-center gap-2">
                    <span>{dims.architecture.secondaryCta}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* CHAPTER III — THE INDIVIDUALITY: Typographic Editorial Composition & Generous Negative Space */}
        <section
          id="dimension-individuality"
          aria-labelledby="chapter-iii-heading"
          className="scroll-mt-24 border-b border-[#D8D0C5] bg-[#F7F2EA] py-24 md:py-36"
          data-testid="legacy-dimension-individuality"
          data-brand-dimension="the-individuality"
        >
          <div className="container-x">
            <Reveal className="max-w-4xl text-left">
              <div className="flex items-center gap-4">
                <span className="font-display text-[56px] font-light leading-none text-[#A49386] md:text-[72px]">
                  III
                </span>
                <span aria-hidden="true" className="block bg-[#C4AD8A] editorial-diamond" />
                <p
                  className={`font-editorial-sans text-[#625D58] ${
                    isThai ? "text-[13px] tracking-normal" : "text-[10.5px] uppercase tracking-[0.22em]"
                  }`}
                >
                  {dims.individuality.eyebrow}
                </p>
              </div>
              <h2
                id="chapter-iii-heading"
                className={`mt-6 font-display font-light text-[#4A3B34] ${
                  isThai
                    ? "text-[clamp(30px,3.6vw,48px)] leading-[1.32] tracking-normal"
                    : "text-[clamp(38px,4.4vw,62px)] leading-[1.06]"
                }`}
              >
                {dims.individuality.title}
              </h2>
              <blockquote
                className={`mt-8 border-l-2 border-[#C4AD8A] pl-6 text-[#4A3B34] ${
                  isThai
                    ? "font-display text-[22px] leading-[1.6] sm:text-[26px]"
                    : "font-display text-[25px] italic leading-[1.34] sm:text-[32px]"
                }`}
              >
                “{dims.individuality.quote}”
              </blockquote>
            </Reveal>

            <div className="mt-14 grid grid-cols-1 items-start gap-12 lg:mt-20 lg:grid-cols-12 lg:gap-16">
              <Reveal className="space-y-8 text-left lg:col-span-6">
                <p className="font-editorial-sans text-[16.5px] leading-[1.86] text-[#4A3B34]">
                  {dims.individuality.thesis}
                </p>
                <p className="font-editorial-sans text-[16px] leading-[1.86] text-[#625D58]">
                  {dims.individuality.body}
                </p>

                {/* Distinction Ledger: Estate Guidelines vs Personal Family Architecture */}
                <dl className="divide-y divide-[#D8D0C5] border-y border-[#D8D0C5]">
                  <div className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-12 sm:gap-4">
                    <dt
                      className={`font-editorial-sans font-medium text-[#4A3B34] sm:col-span-4 ${
                        isThai ? "text-[13.5px] tracking-normal" : "text-[10.5px] uppercase tracking-[0.18em]"
                      }`}
                    >
                      {isThai ? "แนวทางของโครงการ" : "Estate Framework"}
                    </dt>
                    <dd className="font-editorial-sans text-[14.5px] leading-[1.78] text-[#625D58] sm:col-span-8">
                      {isThai
                        ? "สัดส่วนอาคาร ความสูง วัสดุธรรมชาติ และภาษา American Contemporary ที่รักษาทัศนียภาพร่วมของหุบเขา"
                        : "Proportion, height, natural materiality and American Contemporary continuity safeguarding every neighbour’s view."}
                    </dd>
                  </div>
                  <div className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-12 sm:gap-4">
                    <dt
                      className={`font-editorial-sans font-medium text-[#4A3B34] sm:col-span-4 ${
                        isThai ? "text-[13.5px] tracking-normal" : "text-[10.5px] uppercase tracking-[0.18em]"
                      }`}
                    >
                      {isThai ? "วิถีชีวิตของครอบครัวคุณ" : "Family Authorship"}
                    </dt>
                    <dd className="font-editorial-sans text-[14.5px] leading-[1.78] text-[#625D58] sm:col-span-8">
                      {dims.individuality.secondary}
                    </dd>
                  </div>
                </dl>

                <div className="flex flex-wrap items-center gap-x-8 gap-y-4 pt-2">
                  <Link to={to("/collections")} className="link-line inline-flex items-center gap-2">
                    <span>{dims.individuality.primaryCta}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                  <Link to={to("/collections/land")} className="link-line inline-flex items-center gap-2">
                    <span>{dims.individuality.secondaryCta}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </Reveal>

              {(!indPlate.empty || visualEditMode) && (
                <ImageReveal delay={0.1} className="lg:col-span-5 lg:col-start-8">
                  <figure className="heritage-plate overflow-hidden border border-[#D8D0C5] bg-[#2E2520]">
                    <ParallaxFrame className="aspect-[4/5] w-full" range={5}>
                      <EditableMediaElement
                        slotId="philosophy.pillar-3"
                        fallbackSrc={individualityMedia.defaultSrc}
                        fallbackPoster={individualityMedia.defaultPoster}
                        fallbackAlt={individualityMedia.defaultAlt[lang]}
                        sizes="(min-width: 1024px) 40vw, 100vw"
                        className="h-full w-full object-cover brightness-[0.98] contrast-[1.03] saturate-[0.92]"
                      />
                    </ParallaxFrame>
                  </figure>
                  <p className="mt-3.5 text-left font-editorial-sans text-[12px] text-[#625D58]">
                    {isThai
                      ? "สี่แบบอ้างอิงที่สร้างจริง แสดงการตีความที่หลากหลายภายใต้กรอบสถาปัตยกรรมเดียวกัน"
                      : "Four completed architectural references illustrate distinct family interpretations within one estate framework."}
                  </p>
                </ImageReveal>
              )}
            </div>
          </div>
        </section>

        {/* Full-Bleed Calm Valley Mist Interlude — Bridge between Chapter III & Chapter IV */}
        <section
          className="relative w-full overflow-hidden border-b border-[#D8D0C5] bg-[#2E2520]"
          data-cursor-theme="dark"
          data-testid="legacy-valley-interlude"
        >
          <div className="relative aspect-[16/9] w-full md:max-h-[78svh]">
            <video
              src="/media/philosophy-hero.mp4?v=4"
              poster="/media/philosophy-hero-poster.jpg?v=4"
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              ref={(el) => {
                if (el) el.playbackRate = 0.45;
              }}
              aria-label={
                isThai
                  ? "ทิวทัศน์หุบเขาและสายหมอกยามเช้าแห่งเขาใหญ่ ณ เดอะ เครสตัน ฮิลล์"
                  : "Misty morning light drifting over the Khao Yai forest ridges at The Creston Hill"
              }
              className="h-full w-full object-cover object-center !filter-none"
            />
          </div>
        </section>

        {/* CHAPTER IV — THE ENVIRONMENT: Staggered Asymmetric Diptych on Warm Ivory */}
        <section
          id="dimension-environment"
          aria-labelledby="chapter-iv-heading"
          className="scroll-mt-24 border-b border-[#D8D0C5] bg-[#EFE7DC] py-20 md:py-32"
          data-testid="legacy-dimension-environment"
          data-brand-dimension="the-environment"
        >
          <div className="container-x">
            <div className="grid grid-cols-1 items-end gap-10 lg:grid-cols-12 lg:gap-16">
              <Reveal className="text-left lg:col-span-5">
                <span className="block font-display text-[64px] font-light leading-none text-[#81736A] md:text-[78px]">
                  IV
                </span>
                <div className="mt-5 flex items-center gap-3">
                  <span aria-hidden="true" className="block bg-[#C4AD8A] editorial-diamond editorial-diamond--small" />
                  <p
                    className={`font-editorial-sans text-[#625D58] ${
                      isThai ? "text-[13px] tracking-normal" : "text-[10.5px] uppercase tracking-[0.22em]"
                    }`}
                  >
                    {dims.environment.eyebrow}
                  </p>
                </div>
                <h2
                  id="chapter-iv-heading"
                  className={`mt-4 font-display font-light text-[#4A3B34] ${
                    isThai
                      ? "text-[clamp(30px,3.4vw,46px)] leading-[1.32] tracking-normal"
                      : "text-[clamp(36px,4vw,56px)] leading-[1.06]"
                  }`}
                >
                  {dims.environment.title}
                </h2>
              </Reveal>

              <Reveal delay={0.08} className="text-left lg:col-span-6 lg:col-start-7">
                <p
                  className={`text-[#4A3B34] ${
                    isThai
                      ? "font-display text-[21px] leading-[1.58]"
                      : "font-display text-[23px] italic leading-[1.38]"
                  }`}
                >
                  {dims.environment.thesis}
                </p>
              </Reveal>
            </div>

            {/* Asymmetric 7 / 5 Photographic Diptych */}
            <div className="mt-14 grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
              {(!envPlate1.empty || visualEditMode) && (
                <ImageReveal as="figure" className="text-left lg:col-span-7">
                  <div className="heritage-plate overflow-hidden border border-[#D8D0C5] bg-[#D8D0C5]">
                    <EditableMediaElement
                      slotId="philosophy.chapter-04"
                      fallbackSrc={envVerandaMedia.defaultSrc}
                      fallbackAlt={envVerandaMedia.defaultAlt[lang]}
                      sizes="(min-width: 1024px) 58vw, 100vw"
                      className="aspect-[16/10] h-full w-full object-cover"
                    />
                  </div>
                  <figcaption className="mt-3 font-editorial-sans text-[12px] text-[#625D58]">
                    {isThai
                      ? "เฉลียงเปิดโล่งที่เชื่อมพื้นที่อยู่อาศัยเข้ากับสายลมและแสงธรรมชาติของเขาใหญ่"
                      : "Sheltered veranda opening residential living directly to highland breeze and shifting valley light."}
                  </figcaption>
                </ImageReveal>
              )}

              {(!envPlate2.empty || visualEditMode) && (
                <ImageReveal as="figure" delay={0.1} className="text-left lg:col-span-5 lg:mt-16">
                  <div className="heritage-plate overflow-hidden border border-[#D8D0C5] bg-[#D8D0C5]">
                    <EditableMediaElement
                      slotId="philosophy.chapter-05"
                      fallbackSrc={envLakeMedia.defaultSrc}
                      fallbackAlt={envLakeMedia.defaultAlt[lang]}
                      sizes="(min-width: 1024px) 40vw, 100vw"
                      className="aspect-[4/3] h-full w-full object-cover"
                    />
                  </div>
                  <figcaption className="mt-3 font-editorial-sans text-[12px] text-[#625D58]">
                    {isThai
                      ? "ความหนาแน่นต่ำ พื้นที่สีเขียว และผืนน้ำสงบในแนวหุบเขาเขาใหญ่"
                      : "Low-density open ground, mature trees and still water across the Khao Yai valley."}
                  </figcaption>
                </ImageReveal>
              )}
            </div>

            <div className="mt-12 grid grid-cols-1 gap-8 border-t border-[#D8D0C5] pt-10 lg:grid-cols-12 lg:gap-14">
              <Reveal className="text-left lg:col-span-6">
                <p className="font-editorial-sans text-[16px] leading-[1.86] text-[#625D58]">
                  {dims.environment.body}
                </p>
              </Reveal>
              <Reveal delay={0.08} className="text-left lg:col-span-6">
                <p className="font-editorial-sans text-[16px] leading-[1.86] text-[#625D58]">
                  {dims.environment.secondary}
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-4">
                  <Link to={to("/lifestyles")} className="link-line inline-flex items-center gap-2">
                    <span>{dims.environment.primaryCta}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                  <Link to={to("/location")} className="link-line inline-flex items-center gap-2">
                    <span>{dims.environment.secondaryCta}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* CHAPTER V — THE PERMANENCE: Quiet Centered Monograph Finale */}
        <section
          id="dimension-permanence"
          aria-labelledby="chapter-v-heading"
          className="scroll-mt-24 bg-[#F7F2EA] py-24 md:py-36"
          data-testid="legacy-dimension-permanence"
          data-brand-dimension="the-permanence"
        >
          <div className="container-x">
            <Reveal className="mx-auto max-w-3xl text-center">
              <div
                className="relative mx-auto inline-flex items-center justify-center py-1"
                data-testid="legacy-chapter-v-monogram"
              >
                <span
                  aria-hidden="true"
                  className="block select-none font-display text-[88px] font-light leading-none text-[#A49386]/40 md:text-[108px]"
                >
                  V
                </span>
                <p
                  className={` absolute inset-0 flex items-center justify-center font-editorial-sans font-medium text-[#4A3B34] ${
                    isThai
                      ? "pl-[0.08em] text-[13.5px] tracking-[0.08em]"
                      : "pl-[0.34em] text-[11px] uppercase tracking-[0.34em]"
                  }`}
                  style={{ textShadow: "0 0 14px #F7F2EA, 0 0 6px #F7F2EA" }}
                >
                  {isThai ? "บทที่" : "CHAPTER"}
                </p>
              </div>
              <h2
                id="chapter-v-heading"
                className={`mt-3 font-display font-light text-[#4A3B34] ${
                  isThai
                    ? "text-[clamp(30px,3.6vw,48px)] leading-[1.32] tracking-normal"
                    : "text-[clamp(38px,4.4vw,62px)] leading-[1.06]"
                }`}
              >
                {dims.permanence.title}
              </h2>
              <p
                className={`mx-auto mt-7 max-w-[44ch] text-[#4A3B34] ${
                  isThai
                    ? "font-display text-[21px] leading-[1.6]"
                    : "font-display text-[24px] italic leading-[1.38]"
                }`}
              >
                {dims.permanence.thesis}
              </p>
              <div className="mx-auto my-8 bg-[#C4AD8A] editorial-diamond" aria-hidden="true" />
              <p className="mx-auto max-w-[58ch] font-editorial-sans text-[16px] leading-[1.88] text-[#625D58]">
                {dims.permanence.body}
              </p>
              <p className="mx-auto mt-4 max-w-[58ch] font-editorial-sans text-[15.5px] leading-[1.86] text-[#625D58]">
                {dims.permanence.secondary}
              </p>
              <p
                className={`mx-auto mt-9 max-w-[44ch] font-display text-[#4A3B34] ${
                  isThai ? "text-[19px] leading-[1.6]" : "text-[22px] italic leading-[1.4]"
                }`}
              >
                {l.body2}
              </p>
              <div className="mt-10 flex flex-wrap items-center justify-center gap-x-9 gap-y-4">
                <Link to={to("/journal")} className="link-line inline-flex items-center gap-2">
                  <span>{dims.permanence.primaryCta}</span>
                  <span aria-hidden="true">→</span>
                </Link>
                <Link to={to("/enquiry?interest=land")} className="link-line inline-flex items-center gap-2">
                  <span>{dims.permanence.secondaryCta}</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </Reveal>
          </div>
        </section>
      </EditorialSequence>
    </div>
  );
}
