import { useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { useMedia } from "@/context/MediaContext";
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

// 100% Verified Creston Hill Architectural Monograph Photography (zero duplicates, calibrated per scene)
const GALLERY_ROWS = [
  // Row 1: Wide (8 cols) + Tall Detail (4 cols)
  {
    src: "/assets/creston-i-lakeside-master.jpg",
    span: "md:col-span-8",
    aspect: "aspect-[16/10] md:aspect-auto md:h-[440px]",
    category: "landscape",
    grade: "master",
    enCap: "Lakeside residence nestled beneath the forested Khao Yai ridge",
    thCap: "บ้านพักอาศัยริมทะเลสาบท่ามกลางแนวทิวเขาและป่าสนเขาใหญ่",
  },
  {
    src: "/assets/creston-water-court-real.jpg",
    span: "md:col-span-4",
    aspect: "aspect-[4/5] md:aspect-auto md:h-[440px]",
    category: "architecture",
    grade: "master",
    enCap: "Arrival water court, dressed stone wall and tall highland pines",
    thCap: "ลานน้ำพุ ผนังหินธรรมชาติ และทิวสนสูงรับแสงยามเช้า",
  },
  // Row 2: Two balanced monograph plates (6 cols + 6 cols)
  {
    src: "/assets/creston-iv-pool-terrace-master.jpg",
    span: "md:col-span-7",
    aspect: "aspect-[16/10] md:aspect-auto md:h-[420px]",
    category: "architecture",
    grade: "master",
    enCap: "Poolside terrace framed by warm brick columns and exposed timber beams",
    thCap: "ระเบียงสระว่ายน้ำภายใต้โครงสร้างคานไม้และเสาอิฐโทนอบอุ่น",
  },
  {
    src: "/assets/creston-twilight-boardwalk-real.jpg",
    span: "md:col-span-5",
    aspect: "aspect-[4/5] md:aspect-auto md:h-[420px]",
    category: "landscape",
    grade: "master",
    enCap: "Timber lakeside pier beneath Khao Yai’s starry twilight sky",
    thCap: "สะพานไม้ริมทะเลสาบใต้แสงสนธยาและท้องฟ้าประดับดาวแห่งเขาใหญ่",
  },
  // Row 3: Wide (8 cols) + Detail (4 cols)
  {
    src: "/assets/lifestyle-waterfall.jpg",
    span: "md:col-span-8",
    aspect: "aspect-[16/10] md:aspect-auto md:h-[420px]",
    category: "landscape",
    grade: "exterior",
    enCap: "Natural limestone garden terrace and dappled afternoon shade",
    thCap: "ลานหินธรรมชาติและเงาไม้ร่มรื่นยามบ่ายภายในโครงการ",
  },
  {
    src: "/assets/lifestyle-private-dining.webp",
    span: "md:col-span-4",
    aspect: "aspect-[4/3] md:aspect-auto md:h-[420px]",
    category: "lifestyle",
    grade: "interior",
    enCap: "Warm family dining table framed by natural light",
    thCap: "โต๊ะอาหารและช่วงเวลาเรียบง่ายอันอบอุ่นของครอบครัว",
  },
  // Row 4: Wide (8 cols) + Detail (4 cols)
  {
    src: "/assets/creston-iv-living-dining.jpg",
    span: "md:col-span-8",
    aspect: "aspect-[16/10] md:aspect-auto md:h-[420px]",
    category: "lifestyle",
    grade: "interior",
    enCap: "Living and dining pavilion opening onto the valley garden",
    thCap: "โถงนั่งเล่นและรับประทานอาหารที่เปิดรับสวนและทิวเขา",
  },
  {
    src: "/assets/type-a-photo-pavilion.webp",
    span: "md:col-span-4",
    aspect: "aspect-[4/3] md:aspect-auto md:h-[420px]",
    category: "architecture",
    grade: "exterior",
    enCap: "Garden pavilion and lawn at golden hour",
    thCap: "ศาลาพักผ่อนในสวนยามแสงเย็น",
  },
];

const FILTER_TABS = [
  { id: "all", en: "ALL", th: "ทั้งหมด" },
  { id: "landscape", en: "LANDSCAPE", th: "ภูมิทัศน์" },
  { id: "architecture", en: "ARCHITECTURE", th: "สถาปัตยกรรม" },
  { id: "lifestyle", en: "LIFESTYLE", th: "วิถีชีวิต" },
];

export default function Lifestyles() {
  const { lang, t } = useLanguage();
  const { resolveSlot, resolveGallery, visualEditMode } = useMedia();
  const reduce = useReducedMotion();
  const isThai = lang === "th";
  const a = t.amenities;
  const lb = t.lightbox;

  const [activeCategory, setActiveCategory] = useState("all");
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const triggerRefs = useRef([]);

  usePageMeta(a.metaTitle, a.metaDesc, { image: "/assets/estate-lakeside.webp" });

  // Verified Creston Hill valley triptych (Morning / Afternoon / Evening) — each slot editable
  const triptychBase = isThai
    ? [
        { slotId: "lifestyles.triptych.morning", title: "ยามเช้า", text: "แสงแรกค่อย ๆ เคลื่อนผ่านม่านหมอกและแนวสันเขาทั่วหุบเขา", fallbackSrc: "/assets/estate-valley-sunset.jpg" },
        { slotId: "lifestyles.triptych.afternoon", title: "ยามบ่าย", text: "พื้นที่กว้างสำหรับเดินเล่น อ่านหนังสือ และมองผืนหญ้าเขียวขจี", fallbackSrc: "/assets/estate-lake.webp" },
        { slotId: "lifestyles.triptych.evening", title: "ยามเย็น", text: "อากาศเย็นลง แนวสันเขาอ่อนแสง และวันเวลาค่อย ๆ ปิดฉากอย่างสงบ", fallbackSrc: "/assets/legacy-lakeside.jpg" },
      ]
    : [
        { slotId: "lifestyles.triptych.morning", title: "MORNING", text: "Light arrives slowly across the valley, through the mist and over the ridges.", fallbackSrc: "/assets/estate-valley-sunset.jpg" },
        { slotId: "lifestyles.triptych.afternoon", title: "AFTERNOON", text: "Space to walk, to read and to look out across open green land.", fallbackSrc: "/assets/estate-lake.webp" },
        { slotId: "lifestyles.triptych.evening", title: "EVENING", text: "The valley cools, the ridges soften and the day closes quietly.", fallbackSrc: "/assets/legacy-lakeside.jpg" },
      ];

  const triptych = useMemo(
    () =>
      triptychBase
        .map((m) => {
          const resolved = resolveSlot(m.slotId, lang, { src: m.fallbackSrc, alt: m.title });
          return { ...m, resolved, src: resolved.src || m.fallbackSrc };
        })
        .filter((m) => !m.resolved.empty || visualEditMode),
    [triptychBase, resolveSlot, lang, visualEditMode],
  );

  const resolvedGallery = resolveGallery("lifestyles.gallery", lang);
  const galleryItems = useMemo(
    () =>
      (resolvedGallery.items || []).map((item, idx) => {
        const defaultRow = GALLERY_ROWS[idx % GALLERY_ROWS.length];
        return {
          ...item,
          origIdx: idx,
          category: item.category || defaultRow?.category || "landscape",
          span: item.span || defaultRow?.span || "md:col-span-6",
          aspect: item.aspect || defaultRow?.aspect || "aspect-[16/10]",
          cap: item.resolvedCaption || item.resolvedAlt || (isThai ? defaultRow?.thCap : defaultRow?.enCap) || "The Creston Hill",
        };
      }),
    [resolvedGallery.items, isThai],
  );

  const filteredGallery = useMemo(
    () => galleryItems.filter((item) => activeCategory === "all" || item.category === activeCategory),
    [galleryItems, activeCategory],
  );

  const allLightboxImages = useMemo(
    () => [
      ...triptych.filter((m) => !m.resolved.empty).map((m) => ({ src: m.src, cap: `${m.title} — ${m.text}` })),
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

  const railChapters = isThai
    ? [
        { id: "lifestyles-top", label: "ไลฟ์สไตล์" },
        { id: "lifestyles-moments", label: "แสงแห่งหุบเขา" },
      ]
    : [
        { id: "lifestyles-top", label: "Lifestyle" },
        { id: "lifestyles-moments", label: "Valley Light" },
      ];

  return (
    <div id="lifestyles-top" className="bg-[#F7F2EA] text-[#4A3B34]" data-testid="lifestyles-page">
      <ChapterRail side="right" chapters={railChapters} />
      {/* Restored Full-Width Photographic Hero matching EN 10 · Lifestyle & Gallery@1x.png */}
      <FullBleedPhotoHero
        slotId="lifestyles.hero"
        video="/media/lifestyle-afternoon.mp4"
        poster="/media/lifestyle-afternoon-poster.jpg"
        image="/media/lifestyle-afternoon-poster.jpg"
        alt={isThai ? "ห้องรับประทานอาหาร เตาผิง และห้องนอนมาสเตอร์สวีท ณ เดอะ เครสตัน ฮิลล์ เขาใหญ่" : "Private dining room, fireplace and master suite interior film at The Creston Hill, Khao Yai"}
        objectPosition="50% 50%"
        eyebrow={isThai ? "ไลฟ์สไตล์และแกลเลอรี" : "LIFESTYLE & GALLERY"}
        lines={isThai ? ["วิถีชีวิต", "ที่ร้อยเรียงอย่างลงตัว"] : ["A LIFE", "WELL COMPOSED."]}
        bottomScrollCue={{
          label: isThai ? "สำรวจเรื่องราว" : "DISCOVER",
          href: "#lifestyles-moments",
          testid: "lifestyles-hero-scroll",
        }}
        headerTone="light"
        testid="lifestyles-hero"
      />

      {/* Restored Horizontal Descriptor Strip */}
      <DescriptorStrip />

      {/* Section 1: Morning / Afternoon / Evening Sculpted Photographic Triptych — Valley Water-Ripple Motif */}
      <SectionReveal
        id="lifestyles-moments"
        className="relative scroll-mt-12 overflow-hidden bg-gradient-to-b from-[#F7F2EA] via-[#F3ECE2] to-[#F7F2EA] py-20 md:py-28"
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
          <EditorialDividerHeader
            label={isThai ? "วันเวลาที่ดำเนินไปตามแสงของหุบเขา" : "DAYS SET BY THE VALLEY'S LIGHT"}
          />

          {triptych.length > 0 && (
            <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-3 lg:gap-8">
              {triptych.map((moment, idx) => (
                <ImageReveal key={moment.slotId} delay={idx * 0.1}>
                  {moment.resolved.empty ? (
                    <EmptySlotAdminPlaceholder slotId={moment.slotId} className="aspect-[3/4]" />
                  ) : (
                    <div className="group border border-[#D8D0C5] bg-gradient-to-br from-[#F3ECE2] via-[#EFE7DC] to-[#EAE0D2] p-2 shadow-[0_32px_72px_-40px_rgba(74,59,52,0.28)] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 hover:border-[#C4AD8A] hover:shadow-[0_36px_80px_-36px_rgba(74,59,52,0.34)]">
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
                          fallbackAlt={moment.title}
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
              <EditorialDividerHeader label={isThai ? "แกลเลอรี" : "GALLERY"} />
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
                aria-label={isThai ? "หมวดหมู่แกลเลอรี" : "Gallery categories"}
                className="mt-8 flex flex-wrap items-center gap-2.5"
                data-testid="lifestyles-gallery-filters"
              >
                {FILTER_TABS.map((tab) => {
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
                        <motion.span
                          layoutId="lifestyles-filter-bg"
                          transition={KINETIC_SPRING}
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 -z-10 bg-[#4A3B34]"
                        />
                      )}
                      <span className="relative z-10">{isThai ? tab.th : tab.en}</span>
                    </button>
                  );
                })}
              </ScrollFade>

              {/* Architectural Photographic Monograph Grid */}
              <div className="mt-10 grid grid-cols-1 gap-y-10 md:grid-cols-12 md:gap-x-7 md:gap-y-12">
                {filteredGallery.map((item, visibleIdx) => {
                  const lbIdx = triptych.filter((m) => !m.resolved.empty).length + item.origIdx;
                  const plateNum = String(visibleIdx + 1).padStart(2, "0");
                  const itemDelay = getStaggerDelay(visibleIdx % 3, 0.08);
                  return (
                    <figure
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
                            {isThai ? "ขยายเต็มภาพ ↗" : "FULL FRAME ↗"}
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
                          {isThai ? `ภาพที่ ${plateNum}` : `PLATE ${plateNum}`}
                        </span>
                      </ScrollFade>
                    </figure>
                  );
                })}
              </div>

              <ScrollFade as="p" delay={0.06} className="mt-6 text-left font-editorial-sans text-[12px] text-[#625D58]">
                {isThai
                  ? "ภาพถ่ายโครงการจริง ณ เดอะ เครสตัน ฮิลล์ เขาใหญ่"
                  : "Verified project photography at The Creston Hill, Khao Yai."}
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
