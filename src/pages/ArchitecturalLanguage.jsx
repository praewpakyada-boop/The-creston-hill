import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { useMedia } from "@/context/MediaContext";
import usePageMeta from "@/hooks/usePageMeta";
import Lightbox from "@/components/Lightbox";
import { ImageReveal, Reveal } from "@/components/motion";
import ParallaxFrame from "@/components/ParallaxFrame";
import {
  DescriptorStrip,
  EditorialDividerHeader,
  FullBleedPhotoHero,
} from "@/components/restored/RestoredPrimitives";
import { EditableMediaElement, EmptySlotAdminPlaceholder } from "@/components/media/EditableMedia";

// 6 Material Plates using close-up Creston Hill architectural material detail photography
const MATERIAL_PLATES = [
  {
    src: "/assets/arch-mat-timber-joinery.jpg",
    pos: "50% 45%",
    enLabel: "TIMBER & JOINERY",
    thLabel: "โครงสร้างไม้และงานเข้าไม้",
    enAlt: "Sculpted timber rafters, soffits, brackets and natural stone column base at The Creston Hill, Khao Yai",
    thAlt: "โครงสร้างคานไม้ ชายคา ค้ำยันไม้ และฐานเสาหินธรรมชาติ ณ เดอะ เครสตัน ฮิลล์ เขาใหญ่",
  },
  {
    src: "/assets/arch-mat-stone-craft.webp",
    pos: "50% 48%",
    enLabel: "NATURAL STONE & CRAFTSMANSHIP",
    thLabel: "หินธรรมชาติและรายละเอียดอาคาร",
    enAlt: "Hand-stacked natural stone masonry with timber shutters and wrought iron hardware at The Creston Hill",
    thAlt: "ผนังหินธรรมชาติเรียงมือ บานเกล็ดไม้ และอุปกรณ์เหล็กดัด ณ เดอะ เครสตัน ฮิลล์",
  },
  {
    src: "/assets/arch-mat-stone-woodwork.webp",
    pos: "50% 50%",
    enLabel: "STONE & WOODWORK",
    thLabel: "รอยต่อหินและงานไม้ภายใน",
    enAlt: "Interior dressed stone reveal meeting warm walnut timber panelling and window sill overlooking Khao Yai",
    thAlt: "รอยต่อหินธรรมชาติกับผนังไม้วอลนัทและขอบหน้าต่างเปิดรับวิวเขาใหญ่",
  },
  {
    src: "/assets/arch-mat-stone-surrounds.webp",
    pos: "50% 48%",
    enLabel: "STONE SURROUNDS",
    thLabel: "กรอบช่องเปิดและเสาหิน",
    enAlt: "Classical arched limestone window surround, shutters and stacked stone base at The Creston Hill",
    thAlt: "กรอบหน้าต่างโค้งหินปูน บานเกล็ด และฐานหินธรรมชาติ ณ เดอะ เครสตัน ฮิลล์",
  },
  {
    src: "/assets/arch-mat-masonry-plaster.webp",
    pos: "50% 48%",
    enLabel: "WARM MASONRY & PLASTER",
    thLabel: "งานก่ออิฐและกรอบหินธรรมชาติ",
    enAlt: "Hand-laid warm brick masonry and carved limestone window frame reflecting the estate lake",
    thAlt: "งานก่ออิฐโทนอบอุ่นและกรอบหน้าต่างหินปูนที่สะท้อนผืนน้ำภายในโครงการ",
  },
  {
    src: "/assets/arch-mat-timber-gable.jpg",
    pos: "50% 42%",
    enLabel: "TIMBER GABLES & BRACKETS",
    thLabel: "จั่วไม้และค้ำยันสถาปัตยกรรม",
    enAlt: "Crafted curved timber gable bracket, slate roof tiles and stone-capped brick column beside the lake",
    thAlt: "ค้ำยันจั่วไม้โค้ง หลังคาหินชนวน และเสาอิฐธรรมชาติริมทะเลสาบเขาใหญ่",
  },
];

function PrincipleIcon({ type }) {
  const common = {
    width: 44,
    height: 36,
    viewBox: "0 0 44 36",
    fill: "none",
    stroke: "#4A3B34",
    strokeWidth: "1.1",
    "aria-hidden": true,
    className: "mx-auto",
  };
  if (type === "material") {
    return (
      <svg {...common}>
        <rect x="4" y="6" width="36" height="24" />
        <line x1="4" y1="14" x2="40" y2="14" />
        <line x1="4" y1="22" x2="40" y2="22" />
        <line x1="16" y1="6" x2="16" y2="14" />
        <line x1="28" y1="6" x2="28" y2="14" />
        <line x1="10" y1="14" x2="10" y2="22" />
        <line x1="22" y1="14" x2="22" y2="22" />
        <line x1="34" y1="14" x2="34" y2="22" />
        <line x1="16" y1="22" x2="16" y2="30" />
        <line x1="28" y1="22" x2="28" y2="30" />
      </svg>
    );
  }
  if (type === "detail") {
    return (
      <svg {...common}>
        <rect x="8" y="6" width="28" height="4" />
        <path d="M11 10 C11 14, 15 15, 16 15 L28 15 C29 15, 33 14, 33 10" />
        <line x1="16" y1="15" x2="16" y2="30" />
        <line x1="28" y1="15" x2="28" y2="30" />
        <line x1="20" y1="15" x2="20" y2="30" />
        <line x1="24" y1="15" x2="24" y2="30" />
        <line x1="12" y1="30" x2="32" y2="30" />
      </svg>
    );
  }
  if (type === "harmony") {
    return (
      <svg {...common}>
        <path d="M4 29 L16 12 L23 21 L29 14 L40 29 Z" />
        <path d="M12 18 L16 15 L20 18" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M12 31 L12 16 A10 10 0 0 1 32 16 L32 31" />
      <path d="M16 31 L16 16 A6 6 0 0 1 28 16 L28 31" />
    </svg>
  );
}

export function ArchitecturalLanguageSection({ embedded = false }) {
  const { lang, to } = useLanguage();
  const { resolveSlot, visualEditMode } = useMedia();
  const reduce = useReducedMotion();
  const isThai = lang === "th";
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [openPlateIdx, setOpenPlateIdx] = useState(null);

  const handle3DMove = (e) => {
    if (reduce) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 4.5, ry: nx * 4.5 });
  };

  const reset3D = () => setTilt({ rx: 0, ry: 0 });

  const principles = isThai
    ? [
        {
          icon: "material",
          title: "สัจจะของวัสดุ",
          body: "หิน ไม้ อิฐ และผนังฉาบที่เลือกมาเพื่อให้งามขึ้นตามกาลเวลา",
        },
        {
          icon: "detail",
          title: "รายละเอียดที่พิถีพิถัน",
          body: "ค้ำยัน กรอบหน้าต่าง และบานเกล็ดที่ชวนให้มองใกล้ขึ้น",
        },
        {
          icon: "harmony",
          title: "กลมกลืนกับภูมิประเทศ",
          body: "บ้านที่วางตัวตามแนวลาดของหุบเขา ทิวทัศน์ และแสงธรรมชาติ",
        },
        {
          icon: "proportion",
          title: "สัดส่วนที่สมดุล",
          body: "สัดส่วนคลาสสิกที่วางตัวอย่างสงบนิ่งท่ามกลางผืนป่าเขาใหญ่",
        },
      ]
    : [
        {
          icon: "material",
          title: "Material\nAuthenticity",
          body: "Stone, timber, brick and render, chosen to weather gracefully.",
        },
        {
          icon: "detail",
          title: "Thoughtful\nDetail",
          body: "Brackets, surrounds and shutters that reward a closer look.",
        },
        {
          icon: "harmony",
          title: "Site\nHarmony",
          body: "Homes set to the valley’s slopes, views and light.",
        },
        {
          icon: "proportion",
          title: "Balanced\nProportion",
          body: "Classic proportions that sit quietly within the landscape.",
        },
      ];

  return (
    <div
      id={embedded ? "architectural-language" : undefined}
      className={`bg-[#F7F2EA] text-[#4A3B34] ${embedded ? "scroll-mt-24 border-t border-[#D8D0C5]/60" : ""}`}
      data-testid="architectural-language-page"
    >
      {/* Architectural Arch Portal with Centered Copy Below when embedded inside Philosophy; Full-Bleed when standalone */}
      {embedded ? (
        <section
          className="w-full border-b border-[#D8D0C5] bg-gradient-to-b from-[#EFE7DC] via-[#EFE7DC] to-[#F7F2EA] px-4 py-16 sm:px-8 md:py-24"
          data-testid="architectural-language-hero"
        >
          <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center">
            {/* Expansive Wide Semi-Circular Architectural Arch Portal */}
            <div
              className="w-full"
              style={{ perspective: "1400px" }}
              onMouseMove={handle3DMove}
              onMouseLeave={reset3D}
            >
              <motion.div
                animate={reduce ? undefined : { rotateX: tilt.rx * 0.55, rotateY: tilt.ry * 0.55 }}
                transition={{ type: "spring", stiffness: 120, damping: 18, mass: 0.6 }}
                className="relative mx-auto h-[58svh] w-full overflow-hidden rounded-t-[999px] bg-[#2E2520] shadow-[0_42px_100px_-34px_rgba(42,32,26,0.48)] will-change-transform sm:h-[68svh] lg:h-[78svh]"
                style={{ transformStyle: "preserve-3d" }}
              >
                <ParallaxFrame className="h-full w-full" range={6}>
                  <EditableMediaElement
                    slotId="archlang.hero"
                    fallbackSrc="/assets/arch-language-detail-master.jpg"
                    fallbackAlt={
                      isThai
                        ? "รายละเอียดงานหินธรรมชาติ ไม้ชายคา และโคมไฟสีบรอนซ์ ณ เดอะ เครสตัน ฮิลล์"
                        : "Architectural stone masonry, warm timber eaves and bronze lantern at The Creston Hill, Khao Yai"
                    }
                    fallbackPosition="50% 35%"
                    sizes="(min-width: 1440px) 1440px, 100vw"
                    className="h-full w-full object-cover [image-rendering:high-quality]"
                  />
                </ParallaxFrame>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(255,248,236,0.05) 0%, rgba(255,248,236,0) 55%, rgba(24,18,14,0.18) 100%)",
                  }}
                />
              </motion.div>
            </div>

            {/* Centered Editorial Statement Directly Beneath the Arch */}
            <Reveal className="mt-12 flex max-w-[680px] flex-col items-center text-center md:mt-16">
              <div className="flex items-center justify-center gap-3.5">
                <span aria-hidden="true" className="block h-px w-8 shrink-0 bg-[#C4AD8A]" />
                <p
                  className={`font-editorial-sans text-[#625D58] ${
                    isThai ? "text-[13px] tracking-normal" : "text-[10.5px] uppercase tracking-[0.24em]"
                  }`}
                >
                  {isThai ? "ภาษาสถาปัตยกรรม" : "ARCHITECTURAL LANGUAGE"}
                </p>
                <span aria-hidden="true" className="block h-px w-8 shrink-0 bg-[#C4AD8A]" />
              </div>

              <h2
                className={`mt-6 text-balance font-display font-light text-[#4A3B34] ${
                  isThai
                    ? "text-[clamp(30px,3.2vw,44px)] leading-[1.32] tracking-normal"
                    : "text-[clamp(34px,3.8vw,54px)] leading-[1.1] tracking-[-0.012em]"
                }`}
              >
                {isThai ? (
                  <>
                    พื้นที่ที่เต็มไปด้วยความอบอุ่น
                    <span className="mt-2 block text-[clamp(22px,2.2vw,30px)] italic text-[#625D58]">
                      A Place Filled with Warm and Precious Moments
                    </span>
                  </>
                ) : (
                  <>
                    A Place Filled with{" "}
                    <em className="italic">Warm and Precious Moments</em>
                  </>
                )}
              </h2>

              <p className="mt-5 max-w-[48ch] text-balance font-editorial-sans text-[15px] leading-[1.82] text-[#625D58]">
                {isThai
                  ? "วัสดุอันทรงคุณค่า รูปทรงที่มั่นคง และรายละเอียดอันประณีต ในภาษาที่สถาปนิกของเจ้าของบ้านทุกคนสามารถสื่อสารร่วมกันได้"
                  : "Rich materials, strong forms and thoughtful details, in a language every owner’s architect can speak."}
              </p>

              <div className="mt-9">
                <Link
                  to={to("/enquiry?interest=land")}
                  data-testid="arch-lang-request-guidelines"
                  className={`inline-flex min-h-[46px] items-center justify-center border border-[#4A3B34]/65 px-7 py-3 font-editorial-sans text-[#4A3B34] transition-colors duration-200 hover:bg-[#4A3B34] hover:text-[#F7F2EA] ${
                    isThai ? "text-[13.5px] tracking-normal" : "text-[11px] uppercase tracking-[0.2em]"
                  }`}
                >
                  {isThai ? "ขอรับข้อกำหนดการออกแบบ →" : "REQUEST THE GUIDELINES →"}
                </Link>
              </div>
            </Reveal>
          </div>
        </section>
      ) : (
        <FullBleedPhotoHero
          slotId="archlang.hero"
          image="/assets/arch-language-detail-master.jpg"
          alt={
            isThai
              ? "สถาปัตยกรรม American Contemporary หินธรรมชาติและไม้ ณ เดอะ เครสตัน ฮิลล์"
              : "Completed American Contemporary stone and timber residence at The Creston Hill, Khao Yai"
          }
          objectPosition="50% 45%"
          eyebrow={isThai ? "IV · ภาษาสถาปัตยกรรม" : "IV · ARCHITECTURAL LANGUAGE"}
          lines={
            isThai
              ? ["พื้นที่ที่เต็มไปด้วยความอบอุ่น", "และช่วงเวลาอันล้ำค่า"]
              : ["A PLACE FILLED WITH", "WARM AND PRECIOUS MOMENTS"]
          }
          lead={
            isThai
              ? "วัสดุอันทรงคุณค่า รูปทรงที่มั่นคง และรายละเอียดอันประณีต ในภาษาที่สถาปนิกของเจ้าของบ้านทุกคนสามารถสื่อสารร่วมกันได้"
              : "Rich materials, strong forms and thoughtful details, in a language every owner’s architect can speak."
          }
          primaryCta={{
            label: isThai ? "ขอรับข้อกำหนดการออกแบบ" : "REQUEST THE GUIDELINES",
            to: "/enquiry?interest=land",
            variant: "outline",
            testid: "arch-lang-request-guidelines",
          }}
          headerTone="light"
          testid="architectural-language-hero"
        />
      )}

      {!embedded && <DescriptorStrip />}

      {/* Section 1: Materials — Soft Asymmetric Awwwards Architectural Monograph Gallery */}
      <section className="container-x py-24 md:py-32" data-testid="arch-lang-materials">
        <EditorialDividerHeader label={isThai ? "วัสดุสถาปัตยกรรม" : "MATERIALS"} />

        <div className="mt-10 grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
          <Reveal className="text-left lg:col-span-7">
            <p
              className={`text-[#4A3B34] ${
                isThai
                  ? "font-editorial-sans text-[17px] leading-[1.86]"
                  : "font-display text-[22px] italic leading-[1.56] sm:text-[26px]"
              }`}
            >
              {isThai
                ? "บ้านแต่ละหลังได้รับการออกแบบภายใต้กรอบภาษาสถาปัตยกรรม American Contemporary เดียวกัน — หินธรรมชาติ ไม้โทนอบอุ่น งานก่ออิฐ และรายละเอียดสีบรอนซ์ — ขณะที่เจ้าของที่ดินแต่งตั้งสถาปนิกของตนเองเพื่อรังสรรค์พื้นที่ภายในให้สอดคล้องกับวิถีชีวิตของครอบครัว"
                : "Each home is shaped within one quiet American Contemporary language — natural stone, warm timber, hand-laid masonry, and bronze detailing — whilst landowners commission their own architects to tailor every interior to their family’s rhythm."}
            </p>
          </Reveal>
          <Reveal delay={0.08} className="text-left lg:col-span-4 lg:col-start-9 lg:text-right">
            <p className="font-editorial-sans text-[12px] leading-[1.7] text-[#625D58]">
              {isThai
                ? "คลิกที่ภาพวัสดุแต่ละภาพเพื่อขยายดูรายละเอียดพื้นผิวเต็มเฟรม"
                : "Select any architectural study below to inspect the full-frame detail."}
            </p>
          </Reveal>
        </div>

        {/* Soft Staggered 12-Column Architectural Monograph Spreads (Zero text stamped over photos) */}
        {(() => {
          const spreadLayouts = [
            { col: "lg:col-span-7", aspect: "aspect-[4/3]", offset: "" },
            { col: "lg:col-span-4 lg:col-start-9", aspect: "aspect-[4/5]", offset: "lg:mt-20" },
            { col: "lg:col-span-4 lg:col-start-1", aspect: "aspect-[4/5]", offset: "lg:mt-4" },
            { col: "lg:col-span-7 lg:col-start-6", aspect: "aspect-[4/3]", offset: "lg:mt-16" },
            { col: "lg:col-span-7", aspect: "aspect-[16/10]", offset: "lg:mt-6" },
            { col: "lg:col-span-4 lg:col-start-9", aspect: "aspect-[4/5]", offset: "lg:-mt-10" },
          ];
          const resolvedPlates = MATERIAL_PLATES.map((plate, idx) => {
            const slotId = `archlang.material-${idx + 1}`;
            const mMedia = resolveSlot(slotId, lang, {
              src: plate.src,
              alt: isThai ? plate.thAlt : plate.enAlt,
              objectPosition: plate.pos,
            });
            return {
              plate,
              idx,
              slotId,
              mMedia,
              caption: mMedia.caption || (isThai ? plate.thLabel : plate.enLabel),
            };
          });
          const lightboxItems = resolvedPlates.map((p) => ({
            src: p.mMedia.src || p.plate.src,
            cap: p.caption,
          }));

          return (
            <>
              <div className="mt-16 grid grid-cols-1 items-start gap-y-16 md:mt-20 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-24">
                {resolvedPlates.map(({ plate, idx, slotId, mMedia, caption }) => {
                  if (mMedia.empty && !visualEditMode) return null;
                  const layout = spreadLayouts[idx % spreadLayouts.length];
                  return (
                    <ImageReveal
                      key={plate.enLabel}
                      delay={(idx % 2) * 0.12}
                      className={`${layout.col} ${layout.offset}`}
                    >
                      <figure className="group text-left">
                        <button
                          type="button"
                          onClick={() => !mMedia.empty && setOpenPlateIdx(idx)}
                          aria-label={`${caption} — ${isThai ? "เปิดดูเต็มภาพ" : "View full frame"}`}
                          className="relative block w-full cursor-zoom-in overflow-hidden border border-[#D8D0C5]/75 bg-[#EFE7DC]/70 p-2.5 text-left transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-[#C4AD8A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4A3B34] focus-visible:outline-offset-4 sm:p-3"
                        >
                          <div className={`relative ${layout.aspect} w-full overflow-hidden bg-[#4A3B34]/10`}>
                            {mMedia.empty ? (
                              <EmptySlotAdminPlaceholder slotId={slotId} className="h-full w-full" />
                            ) : (
                              <>
                                <EditableMediaElement
                                  slotId={slotId}
                                  fallbackSrc={plate.src}
                                  fallbackAlt={isThai ? plate.thAlt : plate.enAlt}
                                  fallbackPosition={plate.pos}
                                  sizes="(min-width: 1024px) 52vw, 100vw"
                                  className="h-full w-full object-cover transition-transform duration-[950ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.035]"
                                />
                                <span
                                  aria-hidden="true"
                                  className="pointer-events-none absolute bottom-3 right-3 border border-[#F7F2EA]/70 bg-[#4A3B34]/65 px-3 py-1 font-editorial-sans text-[9.5px] uppercase tracking-[0.2em] text-[#F7F2EA] opacity-0 backdrop-blur-xs transition-opacity duration-400 group-hover:opacity-100"
                                >
                                  {isThai ? "ขยายเต็มภาพ ↗" : "DETAIL ↗"}
                                </span>
                              </>
                            )}
                          </div>
                        </button>

                        <figcaption className="mt-4 flex items-center gap-3.5 px-1">
                          <span className="font-display text-[13px] font-light tracking-[0.16em] text-[#A49386] tabular-nums">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <span
                            aria-hidden="true"
                            className="block h-px w-6 bg-[#C4AD8A] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:w-11"
                          />
                          <span
                            className={`font-editorial-sans text-[#4A3B34] ${
                              isThai
                                ? "text-[13.5px] tracking-normal"
                                : "text-[11px] font-medium uppercase tracking-[0.2em]"
                            }`}
                          >
                            {caption}
                          </span>
                        </figcaption>
                      </figure>
                    </ImageReveal>
                  );
                })}
              </div>

              {openPlateIdx !== null && (
                <Lightbox
                  items={lightboxItems}
                  index={openPlateIdx}
                  onClose={() => setOpenPlateIdx(null)}
                  onNav={setOpenPlateIdx}
                />
              )}
            </>
          );
        })()}

        <p className="mt-5 text-left font-editorial-sans text-[12px] text-[#625D58]">
          {isThai
            ? "ภาพถ่ายจากแบบอ้างอิงทางสถาปัตยกรรมที่สร้างจริง (Creston I–IV) ณ เดอะ เครสตัน ฮิลล์ · รายละเอียดวัสดุยืนยันตามข้อกำหนดการออกแบบของโครงการ"
            : "Verified photographs of completed architectural references (Creston I–IV) at The Creston Hill · Specific material guidelines are confirmed in the Estate Design Guidelines."}
        </p>
      </section>

      {/* Section 2: Four Principles Iconographic Composition */}
      <section className="container-x pb-24 pt-6 md:pb-32" data-testid="arch-lang-principles">
        <EditorialDividerHeader label={isThai ? "สี่หลักการสำคัญ" : "FOUR PRINCIPLES"} />

        <div className="mt-14 grid grid-cols-1 divide-y divide-[#D8D0C5] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {principles.map((p, idx) => (
            <Reveal
              key={p.icon}
              delay={idx * 0.05}
              className="flex flex-col items-center px-6 py-8 text-center lg:py-4"
            >
              <PrincipleIcon type={p.icon} />
              <h2
                className={`mt-6 whitespace-pre-line font-display font-light text-[#4A3B34] ${
                  isThai
                    ? "text-[24px] leading-[1.35] tracking-normal"
                    : "text-[26px] italic leading-[1.22]"
                }`}
              >
                {p.title}
              </h2>
              <p className="mt-3.5 max-w-[26ch] font-editorial-sans text-[13.5px] leading-[1.7] text-[#625D58]">
                {p.body}
              </p>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}

export default function ArchitecturalLanguage() {
  const { lang } = useLanguage();
  const isThai = lang === "th";

  usePageMeta(
    isThai
      ? "ภาษาสถาปัตยกรรม — เดอะ เครสตัน ฮิลล์ เขาใหญ่"
      : "Architectural Language — The Creston Hill, Khao Yai",
    isThai
      ? "สถาปัตยกรรม American Contemporary ที่อบอุ่นและหยั่งรากในภูมิประเทศเขาใหญ่ ผ่านหินธรรมชาติ ไม้ และสัดส่วนที่กลมกลืน"
      : "Warm, grounded American Contemporary architecture — natural stone, warm timber and balanced proportion in Khao Yai.",
    { image: "/assets/creston-i-exterior.jpg" },
  );

  return <ArchitecturalLanguageSection />;
}
