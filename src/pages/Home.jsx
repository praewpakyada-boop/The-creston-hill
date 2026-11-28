import { useState } from "react";
import { Link } from "react-router-dom";
import { Compass, Layers, Trees } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useMedia } from "@/context/MediaContext";
import usePageMeta from "@/hooks/usePageMeta";
import HomeHero from "@/components/HomeHero";
import MonographCarousel from "@/components/MonographCarousel";
import VirtualReality360Viewer from "@/components/VirtualReality360Viewer";
import Img from "@/components/Img";
import ParallaxFrame from "@/components/ParallaxFrame";
import { ImageReveal, Reveal } from "@/components/motion";
import { DescriptorStrip } from "@/components/restored/RestoredPrimitives";
import { EditableMediaElement, EmptySlotAdminPlaceholder, VisualSlotBadge, buildCropStyle } from "@/components/media/EditableMedia";
import { RESIDENCES, coverOf } from "@/data/estate";

const MATERIAL_TRIO = [
  {
    src: "/assets/tch-material-02-timber-joinery.webp",
    enTitle: "Timber.",
    thTitle: "ไม้ธรรมชาติ",
    enCopy: "Warmth in its most natural form — exposed eaves, beams and joinery.",
    thCopy: "โครงสร้างชายคา คาน และงานเข้าไม้ที่ให้ความอบอุ่นและอยู่ได้นาน",
    enAlt: "Exposed American Contemporary timber roof eaves, beams and rafters framed against Khao Yai trees",
    thAlt: "โครงสร้างชายคาไม้ คาน และจันทันสถาปัตยกรรม American Contemporary ท่ามกลางทิวไม้เขาใหญ่",
  },
  {
    src: "/assets/tch-material-01-craftsmanship.webp",
    enTitle: "Stone.",
    thTitle: "หินธรรมชาติ",
    enCopy: "Texture, depth and quiet character connecting architecture to the valley.",
    thCopy: "ผนังหินธรรมชาติ เสาไม้ และบานเกล็ดที่เชื่อมตัวบ้านเข้ากับภูมิทัศน์โดยรอบ",
    enAlt: "Dressed natural stone facade, warm timber column and shuttered window reflecting valley foliage at The Creston Hill, Khao Yai",
    thAlt: "ผนังหินธรรมชาติ เสาไม้ บานเฟี้ยมไม้ และหน้าต่างสะท้อนแมกไม้ ณ เดอะ เครสตัน ฮิลล์ เขาใหญ่",
  },
  {
    src: "/assets/tch-material-03-stone-woodwork.webp",
    enTitle: "Woodwork.",
    thTitle: "งานไม้ภายใน",
    enCopy: "Beauty in the finer details — walnut panelling, stone reveals and daylight.",
    thCopy: "รอยต่อระหว่างผนังไม้วอลนัท หินธรรมชาติ และกรอบหน้าต่างที่เปิดรับวิวหุบเขา",
    enAlt: "Walnut interior panelling meeting rough-hewn natural stone and a timber window framing Khao Yai greenery",
    thAlt: "ผนังไม้วอลนัทเชื่อมต่อกับแนวหินธรรมชาติและกรอบหน้าต่างไม้ที่เปิดรับทิวทัศน์หุบเขาเขาใหญ่",
  },
];

const STILLNESS_QUOTES = [
  {
    en: "“The land comes first. Architecture follows the contour of the valley, not the other way around.”",
    th: "“เริ่มจากผืนดินและแนวลาดของหุบเขาก่อน แล้วค่อยให้สถาปัตยกรรมวางตัวตามอย่างพอดี”",
  },
  {
    en: "“One unified American Contemporary guideline keeps every ridge view and neighbouring boundary calm for decades.”",
    th: "“แนวทางสถาปัตยกรรม American Contemporary เดียวกันทั้งโครงการ ช่วยรักษาวิวทิวเขาและระยะห่างที่สงบไว้ในระยะยาว”",
  },
  {
    en: "“Natural stone, pitched timber eaves and deep verandas built to weather Khao Yai’s sun, rain and highland mist.”",
    th: "“หินธรรมชาติ ชายคาไม้ทรงจั่ว และเฉลียงลึกที่ออกแบบมาให้อยู่กับแดด ฝน และลมเย็นของเขาใหญ่ได้จริง”",
  },
];

export default function Home({ preview = false }) {
  const { lang, t, to } = useLanguage();
  const { resolveSlot, visualEditMode } = useMedia();
  const [quoteIdx, setQuoteIdx] = useState(0);
  const isThai = lang === "th";
  const h = t.home;
  const estatePhoto = resolveSlot("home.estate.photograph", lang, {
    src: "/assets/estate-valley-sunset.jpg",
    alt: h.photograph.alt,
    objectPosition: "50% 54%",
  });

  usePageMeta(h.metaTitle, h.metaDesc, { noindex: preview });

  return (
    <div className="bg-[#F7F2EA] text-[#4A3B34]" data-testid="home-page">
      <HomeHero />

      {/* Horizontal Descriptor Strip */}
      <DescriptorStrip />

      {/* 01 / THE LAND — STILL / FORM × Velaa Asymmetric Editorial Split */}
      <section id="vision" className="container-x scroll-mt-24 py-24 md:py-36" data-testid="home-intro">
        <div className="grid items-start gap-14 text-left lg:grid-cols-12 lg:gap-20">
          <Reveal className="lg:col-span-7">
            <p className={`eyebrow ${isThai ? "!tracking-normal" : ""}`}>
              {isThai ? "01 · ผืนดินและจุดเริ่มต้น" : "01 · THE LAND"}
            </p>
            <h2
              className={`mt-6 font-display font-light text-[#4A3B34] ${
                isThai
                  ? "text-[clamp(32px,3.8vw,50px)] leading-[1.35] tracking-normal"
                  : "text-[clamp(40px,4.8vw,68px)] leading-[1.04] tracking-[-0.012em]"
              }`}
            >
              {isThai ? (
                <>ผืนดินมาก่อน<br />บ้านค่อยตามมา</>
              ) : (
                <>
                  The Land. <em className="italic">Your Home.</em>
                </>
              )}
            </h2>
            <span aria-hidden="true" className="mt-8 block h-px w-12 bg-[#C4AD8A]" />
            <p className="lead mt-8 max-w-xl !leading-[1.88] text-[#625D58]">
              {isThai
                ? "สำรวจผืนดิน ทิศแดด ทิศลม และบรรยากาศจริงของหุบเขาเขาใหญ่ ก่อนเริ่มวางแบบบ้านที่คุณต้องการ — ภายใต้แนวทางสถาปัตยกรรม American Contemporary ที่ช่วยรักษาภาพรวมและวิวของทั้งโครงการไว้ในระยะยาว"
                : "Explore the setting before imagining the home you want to build. At The Creston Hill, low-density valley land is shaped by one cohesive American Contemporary architectural language — protecting the horizon, the trees and the stillness of the entire valley."}
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-8">
              <Link
                to={to("/collections/land")}
                className="link-line inline-flex items-center gap-2"
                data-testid="home-vision-legacy-link"
              >
                <span>{isThai ? "สำรวจที่ดินในโครงการ →" : "DISCOVER THE LAND →"}</span>
              </Link>
              <Link
                to={to("/masterplan")}
                className="link-line inline-flex items-center gap-2"
              >
                <span>{isThai ? "ดูผังแม่บทโครงการ →" : "VIEW THE MASTERPLAN →"}</span>
              </Link>
            </div>
          </Reveal>

          {/* Right Vertical-Hairline Estate Directory */}
          <Reveal delay={0.08} className="lg:col-span-4 lg:col-start-9 lg:border-l lg:border-[#D8D0C5] lg:pl-10">
            <p
              className={`font-editorial-sans font-medium text-[#625D58] ${
                isThai ? "text-[13px] tracking-normal" : "text-[10.5px] uppercase tracking-[0.26em]"
              }`}
            >
              {isThai ? "เดอะ เครสตัน ฮิลล์ · สารบัญโครงการ" : "THE CRESTON HILL · INDEX"}
            </p>
            <ul className="mt-6 divide-y divide-[#D8D0C5] border-y border-[#D8D0C5]">
              {[
                { label: isThai ? "แนวคิดและปรัชญา" : "PHILOSOPHY", path: "/legacy" },
                { label: isThai ? "ผังแม่บทโครงการ" : "MASTERPLAN", path: "/masterplan" },
                { label: isThai ? "ที่ดินในหุบเขา" : "LAND COLLECTION", path: "/collections/land" },
                { label: isThai ? "แบบอ้างอิง Creston I–IV" : "CRESTON I–IV", path: "/collections" },
                { label: isThai ? "ภาษาสถาปัตยกรรม" : "ARCHITECTURAL LANGUAGE", path: "/collections/architectural-language" },
                { label: isThai ? "ทำเลและการเดินทาง" : "LOCATION", path: "/location" },
                { label: isThai ? "นัดหมายเข้าชมส่วนตัว" : "PRIVATE VIEWING", path: "/enquiry?interest=viewing" },
              ].map((item) => (
                <li key={item.path}>
                  <Link
                    to={to(item.path)}
                    className={`group flex items-center justify-between gap-4 py-3.5 font-editorial-sans font-medium text-[#4A3B34] transition-colors duration-200 hover:text-[#625D58] ${
                      isThai ? "text-[14px] tracking-normal" : "text-[11px] uppercase tracking-[0.18em]"
                    }`}
                  >
                    <span>{item.label}</span>
                    <span aria-hidden="true" className="text-[#81736A] transition-transform duration-200 group-hover:translate-x-1">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        {/* Framed Warm Ivory Brand Introduction Panel */}
        <Reveal delay={0.1} className="mt-16 bg-[#EFE7DC] px-7 py-12 text-left sm:px-12 sm:py-16 md:mt-24">
          <div className="grid items-start gap-8 border-b border-[#D8D0C5] pb-10 lg:grid-cols-12 lg:gap-12">
            <blockquote
              className={`font-display text-[clamp(24px,2.5vw,34px)] font-light text-[#4A3B34] lg:col-span-6 ${
                isThai ? "not-italic leading-[1.45] tracking-normal" : "italic leading-[1.25]"
              }`}
            >
              {isThai
                ? "บ้านหนึ่งหลังเริ่มต้นขึ้นก่อนลงเสาเข็ม — จากความเข้าใจในผืนดิน แสงธรรมชาติ และวิถีชีวิตที่อยากใช้ในแต่ละวัน"
                : "A home begins long before its foundations are laid — with an understanding of the land and the life that will unfold there."}
            </blockquote>
            <p className="font-editorial-sans text-[15px] leading-[1.82] text-[#625D58] lg:col-span-5 lg:col-start-8">
              {isThai
                ? "บ้านทุกหลังออกแบบภายใต้ธีมและแนวทางสถาปัตยกรรม American Contemporary เดียวกัน เพื่อรักษาทัศนียภาพและบรรยากาศสงบของทั้งหุบเขาเขาใหญ่"
                : "Every residence is shaped within one unified American Contemporary architectural theme, protecting the stillness, horizon, and enduring value of the entire valley."}
            </p>
          </div>

          <ol className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-0">
            {h.intro.pillars.map((pillar, i) => {
              const PillarIcon = [Compass, Layers, Trees][i] || Compass;
              return (
                <li
                  key={pillar.title}
                  className={`${
                    i > 0 ? "border-t border-[#D8D0C5] pt-8 md:border-l md:border-t-0 md:pl-8 md:pt-0" : ""
                  } ${i < h.intro.pillars.length - 1 ? "md:pr-8" : ""}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-[28px] font-light leading-none text-[#625D58]">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <PillarIcon className="h-4 w-4 text-[#81736A]" strokeWidth={1.35} aria-hidden="true" />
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
        </Reveal>
      </section>

      {/* PANORAMIC ESTATE PLATE + VELAA STILLNESS QUOTE PAUSE */}
      <section className="bg-[#F7F2EA]" data-testid="home-photograph">
        {!estatePhoto.empty && estatePhoto.src ? (
          <ImageReveal as="figure" className="relative">
            <ParallaxFrame className="aspect-[4/3] bg-[#D8D0C5] sm:aspect-[16/9] lg:aspect-[2.2/1]" range={5}>
              <EditableMediaElement
                slotId="home.estate.photograph"
                fallbackSrc="/assets/estate-valley-sunset.jpg"
                fallbackAlt={h.photograph.alt}
                fallbackPosition="50% 54%"
                className="h-full w-full object-cover"
              />
            </ParallaxFrame>
          </ImageReveal>
        ) : visualEditMode ? (
          <div className="container-x py-6">
            <EmptySlotAdminPlaceholder slotId="home.estate.photograph" className="aspect-[2.15/1]" />
          </div>
        ) : null}

        {/* Velaa-Inspired Interactive Quote Pause */}
        <Reveal
          className="border-b border-[#D8D0C5] bg-[#EFE7DC] px-6 py-24 text-center md:py-32"
          data-testid="home-photograph-quote"
        >
          <div className="mx-auto flex max-w-4xl flex-col items-center">
            <div className="mb-10 flex items-center gap-2.5" role="tablist" aria-label={isThai ? "เลือกข้อความ" : "Select editorial quote"}>
              {STILLNESS_QUOTES.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={quoteIdx === idx}
                  aria-label={isThai ? `ข้อความที่ ${idx + 1}` : `Quote ${idx + 1}`}
                  onClick={() => setQuoteIdx(idx)}
                  className={`h-2 w-2 rounded-full transition-all duration-300 ${
                    quoteIdx === idx ? "scale-125 bg-[#4A3B34]" : "bg-[#4A3B34]/25 hover:bg-[#4A3B34]/50"
                  }`}
                />
              ))}
            </div>
            <blockquote
              className={`font-display text-[clamp(26px,3.4vw,46px)] font-light text-[#4A3B34] transition-opacity duration-300 ${
                isThai ? "not-italic leading-[1.52] tracking-normal" : "italic leading-[1.22]"
              }`}
            >
              {isThai ? STILLNESS_QUOTES[quoteIdx].th : STILLNESS_QUOTES[quoteIdx].en}
            </blockquote>
            <p className={`eyebrow mt-8 !text-[#625D58] ${isThai ? "!tracking-normal" : ""}`}>
              {isThai ? "เดอะ เครสตัน ฮิลล์ · เขาใหญ่" : "THE CRESTON HILL · KHAO YAI"}
            </p>
          </div>
        </Reveal>
      </section>

      {/* CURATED MONOGRAPH FOLIO */}
      <MonographCarousel />

      {/* 02 / ARCHITECTURE — FOUR PERSPECTIVES ON HOME (CRESTON I–IV) */}
      <section id="architectural-references" className="py-24 md:py-36" data-testid="home-architectural-references">
        <div className="container-x">
          <Reveal className="max-w-3xl text-left">
            <p className={`eyebrow ${isThai ? "!tracking-normal" : ""}`}>
              {isThai ? "02 · สถาปัตยกรรม" : "02 · ARCHITECTURE"}
            </p>
            <h2
              className={`mt-6 font-display font-light text-[#4A3B34] ${
                isThai
                  ? "text-[clamp(32px,3.8vw,50px)] leading-[1.35] tracking-normal"
                  : "text-[clamp(38px,4.6vw,64px)] leading-[1.06] tracking-[-0.01em]"
              }`}
            >
              {isThai ? (
                <>สี่มุมมองของบ้าน<br />ในหุบเขาเดียวกัน</>
              ) : (
                <>
                  Four Perspectives <em className="italic">on Home.</em>
                </>
              )}
            </h2>
            <p className="lead mt-6 text-[#625D58]">{h.architecturalReferences.body}</p>
          </Reveal>

          <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {RESIDENCES.map((res, i) => {
              const info = t.residencesData[res.key];
              const cover = coverOf(res);
              const cardMedia = resolveSlot(`${res.slug}.card.media`, lang, { src: cover.src, poster: cover.src });
              const cardImgSrc = cardMedia.empty ? null : (cardMedia.kind === "video" ? cardMedia.poster || cover.src : cardMedia.src || cover.src);
              return (
                <Reveal key={res.key} delay={i * 0.06}>
                  <Link
                    to={to(`/collections/${res.slug}`)}
                    className="group block text-left transition-transform duration-300 ease-estate hover:-translate-y-1"
                    data-testid={`home-reference-${res.slug}`}
                  >
                    <figure>
                      {cardImgSrc ? (
                        <div className="relative aspect-[4/5] overflow-hidden bg-[#D8D0C5]">
                          <Img
                            src={cardImgSrc}
                            alt={cardMedia.alt || `${info.type} — ${t.residence.completedCaption}`}
                            sizes="(min-width: 1024px) 23vw, (min-width: 640px) 46vw, 100vw"
                            style={buildCropStyle(cardMedia)}
                            className="h-full w-full object-cover transition-transform duration-700 ease-estate group-hover:scale-[1.03]"
                          />
                          <VisualSlotBadge slotId={`${res.slug}.card.media`} position="top-right" />
                        </div>
                      ) : visualEditMode ? (
                        <EmptySlotAdminPlaceholder slotId={`${res.slug}.card.media`} className="aspect-[4/5]" />
                      ) : null}
                      <figcaption
                        className={`mt-3.5 text-[#625D58] ${
                          isThai ? "text-[12px] tracking-normal" : "text-[10.5px] uppercase tracking-[0.18em]"
                        }`}
                      >
                        {t.residence.completedCaption}
                      </figcaption>
                    </figure>
                    <div className="mt-3.5 flex items-baseline justify-between gap-5 border-b border-[#D8D0C5] pb-3.5">
                      <h3 className="font-display text-[24px] font-light text-[#4A3B34] transition-colors duration-300 group-hover:text-[#625D58]">
                        {info.type}
                      </h3>
                      <span className="font-display text-sm tracking-[0.14em] text-[#625D58]">{res.area} m²</span>
                    </div>
                    <span className="link-line mt-4 inline-flex">{info.viewCta}</span>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 03 / MATERIALITY · CRAFTSMANSHIP (STAGGERED 3:4 PORTRAIT EDITORIAL TRIO) */}
      <section className="border-t border-[#D8D0C5] bg-[#EFE7DC] py-24 md:py-36" data-testid="home-materiality">
        <div className="container-x">
          <div className="grid items-end gap-8 lg:grid-cols-12">
            <Reveal className="text-left lg:col-span-7">
              <p className={`eyebrow !text-[#625D58] ${isThai ? "!tracking-normal" : ""}`}>
                {isThai ? "03 · วัสดุและงานฝีมือ" : "03 · MATERIALITY · CRAFTSMANSHIP"}
              </p>
              <h2
                className={`mt-5 font-display font-light text-[#4A3B34] ${
                  isThai
                    ? "text-[clamp(32px,3.8vw,50px)] leading-[1.35] tracking-normal"
                    : "text-[clamp(38px,4.6vw,64px)] leading-[1.06] tracking-[-0.01em]"
                }`}
              >
                {isThai ? (
                  <>วัสดุ รูปทรง<br />และรายละเอียดที่จริงใจ</>
                ) : (
                  <>
                    Material, Form <em className="italic">and Detail.</em>
                  </>
                )}
              </h2>
            </Reveal>
            <Reveal delay={0.08} className="text-left lg:col-span-5 lg:flex lg:justify-end">
              <Link to={to("/collections/architectural-language")} className="link-line">
                <span>{isThai ? "ชมภาษาสถาปัตยกรรม →" : "ARCHITECTURAL LANGUAGE →"}</span>
              </Link>
            </Reveal>
          </div>

          <div className="mt-16 grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8 lg:gap-12">
            {MATERIAL_TRIO.map((item, idx) => (
              <Reveal
                key={item.enTitle}
                delay={idx * 0.08}
                className={idx === 1 ? "md:mt-10" : idx === 2 ? "md:mt-20" : ""}
              >
                <figure className="text-left">
                  <div className="aspect-[3/4] overflow-hidden bg-[#D8D0C5]">
                    <Img
                      src={item.src}
                      alt={isThai ? item.thAlt : item.enAlt}
                      sizes="(min-width: 768px) 30vw, 100vw"
                      className="h-full w-full object-cover transition-transform duration-700 ease-estate hover:scale-[1.02]"
                    />
                  </div>
                  <figcaption className="mt-5">
                    <h3 className="font-display text-[28px] font-light text-[#4A3B34]">
                      {isThai ? item.thTitle : item.enTitle}
                    </h3>
                    <p className="mt-2 font-editorial-sans text-[14px] leading-[1.7] text-[#625D58]">
                      {isThai ? item.thCopy : item.enCopy}
                    </p>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 04 / THE PLEASURES OF BEING HOME — 360° VALLEY + LEGACY */}
      <section id="legacy" className="relative overflow-hidden border-y border-[#D8D0C5] bg-[#F7F2EA] text-[#4A3B34]" data-testid="home-legacy">
        <div className="grid lg:grid-cols-2">
          <VirtualReality360Viewer isThai={isThai} className="min-h-[56svh] lg:min-h-[76svh]" />
          <div className="flex items-center px-6 py-20 text-left sm:px-10 lg:px-14 xl:px-20">
            <Reveal className="max-w-lg">
              <p className={`eyebrow !text-[#625D58] ${isThai ? "!tracking-normal" : ""}`}>{h.legacy.eyebrow}</p>
              <h2
                className={`mt-6 font-display font-light text-[#4A3B34] ${
                  isThai
                    ? "text-[clamp(30px,3.4vw,44px)] leading-[1.35] tracking-normal"
                    : "text-[clamp(36px,4vw,54px)] leading-[1.08]"
                }`}
              >
                {isThai ? "ความสุขเรียบง่ายของการอยู่บ้าน" : <>The Pleasures of <em className="italic">Being Home.</em></>}
              </h2>
              <p className="lead mt-6 !text-[#625D58]">{h.legacy.text}</p>
              <Link to={to("/legacy")} className="link-line mt-10 !text-[#4A3B34]" data-testid="home-legacy-link">
                <span>{h.legacy.cta}</span>
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 05 / VISIT THE CRESTON HILL + LOCATION SUMMARY */}
      <section id="location" className="border-b border-[#D8D0C5] bg-[#EFE7DC] py-24 md:py-36" data-testid="home-location">
        <div className="container-x">
          <div className="grid items-end gap-8 lg:grid-cols-12 lg:gap-16">
            <Reveal className="text-left lg:col-span-7">
              <p className={`eyebrow !text-[#625D58] ${isThai ? "!tracking-normal" : ""}`}>
                {isThai ? "นัดหมายเข้าชมโครงการ" : "PRIVATE VIEWING · KHAO YAI"}
              </p>
              <h2
                className={`mt-5 font-display font-light text-[#4A3B34] ${
                  isThai
                    ? "text-[clamp(32px,3.8vw,48px)] leading-[1.35] tracking-normal"
                    : "text-[clamp(38px,4.5vw,60px)] leading-[1.06]"
                }`}
              >
                {isThai ? "นัดหมายเดินชมพื้นที่จริง" : <>Visit <em className="italic">The Creston Hill.</em></>}
              </h2>
              <p className="mt-5 max-w-[46ch] font-editorial-sans text-[16px] leading-[1.8] text-[#5D4B43]">
                {isThai
                  ? "เดินชมแปลงที่ดินและบรรยากาศจริงในหุบเขาเขาใหญ่ พร้อมพูดคุยเรื่องแบบบ้านและแนวทางที่เหมาะกับครอบครัวของคุณ"
                  : "Explore the land in person and talk with our advisory team about your plans for a home in Khao Yai."}
              </p>
            </Reveal>
            <Reveal delay={0.08} className="flex flex-wrap gap-8 lg:col-span-5 lg:justify-end">
              <Link to={to("/enquiry?interest=viewing")} className="link-line">
                <span>{isThai ? "นัดหมายเข้าชมส่วนตัว →" : "ARRANGE A PRIVATE VIEWING →"}</span>
              </Link>
              <Link to={to("/location")} className="link-line" data-testid="home-location-link">
                <span>{h.location.cta}</span>
              </Link>
            </Reveal>
          </div>

          <Reveal delay={0.12} className="mt-14 grid border-t border-[#D8D0C5] pt-8 text-left sm:grid-cols-3 sm:gap-8">
            <div className="py-3 sm:py-0">
              <p
                className={`font-editorial-sans text-[#625D58] ${
                  isThai ? "text-[12.5px] tracking-normal" : "text-[11px] uppercase tracking-[0.18em]"
                }`}
              >
                {isThai ? "จากกรุงเทพมหานคร" : "FROM BANGKOK"}
              </p>
              <p className="mt-2 font-display text-[26px] font-light text-[#4A3B34]">
                {isThai ? "ดอนเมือง 155 กม. · สุวรรณภูมิ 179 กม." : "Don Mueang 155 km · Suvarnabhumi 179 km"}
              </p>
            </div>
            <div className="border-t border-[#D8D0C5] py-3 sm:border-l sm:border-t-0 sm:pl-8 sm:py-0">
              <p
                className={`font-editorial-sans text-[#625D58] ${
                  isThai ? "text-[12.5px] tracking-normal" : "text-[11px] uppercase tracking-[0.18em]"
                }`}
              >
                {isThai ? "จากตัวเมืองปากช่อง" : "FROM PAK CHONG"}
              </p>
              <p className="mt-2 font-display text-[26px] font-light text-[#4A3B34]">
                {isThai ? "~20 นาที" : "~20 min"}
              </p>
            </div>
            <div className="border-t border-[#D8D0C5] py-3 sm:border-l sm:border-t-0 sm:pl-8 sm:py-0">
              <p
                className={`font-editorial-sans text-[#625D58] ${
                  isThai ? "text-[12.5px] tracking-normal" : "text-[11px] uppercase tracking-[0.18em]"
                }`}
              >
                {isThai ? "ที่ตั้งโครงการ" : "SETTING"}
              </p>
              <p className="mt-2 font-display text-[26px] font-light text-[#4A3B34]">
                {isThai ? "เขาใหญ่ ปากช่อง" : "Khao Yai, Pak Chong"}
              </p>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
