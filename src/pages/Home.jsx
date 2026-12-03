import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Compass, Layers, Trees } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useMedia } from "@/context/MediaContext";
import usePageMeta from "@/hooks/usePageMeta";
import HomeHero from "@/components/HomeHero";
import ChapterRail from "@/components/ChapterRail";
import MonographCarousel from "@/components/MonographCarousel";
import Img from "@/components/Img";
import ParallaxFrame from "@/components/ParallaxFrame";
import { ImageReveal, Reveal } from "@/components/motion";
import { DescriptorStrip } from "@/components/restored/RestoredPrimitives";
import { EditableMediaElement, EmptySlotAdminPlaceholder, VisualSlotBadge, buildCropStyle } from "@/components/media/EditableMedia";
import { EDITORIAL_EASE, EDITORIAL_VIEWPORT } from "@/lib/editorialMotion";
import { RESIDENCES, coverOf } from "@/data/estate";
import logoMarkMask from "@/assets/brand/logo-mark-espresso.svg";

const MATERIAL_TRIO = [
  {
    src: "/assets/creston-iv-pergola.webp",
    enTitle: "Timber",
    thTitle: "งานไม้และโครงสร้าง",
    enCopy: "Natural warmth across structure, eaves and soffits.",
    thCopy: "โทนไม้ธรรมชาติที่ให้ความอบอุ่นและกลมกลืนกับภูมิทัศน์",
    enAlt: "Real photograph of timber pergola beams, columns and masonry veranda at Creston IV, The Creston Hill Khao Yai",
    thAlt: "ภาพถ่ายจริงโครงสร้างคานไม้ เสา และเฉลียงของบ้าน Creston IV ณ เดอะ เครสตัน ฮิลล์ เขาใหญ่",
  },
  {
    src: "/assets/creston-iv-turret.webp",
    enTitle: "Stone & Masonry",
    thTitle: "พื้นผิวหินและอิฐ",
    enCopy: "Textured stone and masonry walls that ground the house in Khao Yai.",
    thCopy: "แนวหินและอิฐธรรมชาติที่สร้างมิติและความมั่นคงให้ตัวบ้าน",
    enAlt: "Real photograph of masonry turret, timber gables and shutters at Creston IV against Khao Yai hills",
    thAlt: "ภาพถ่ายจริงผนังอิฐ-หินธรรมชาติ หน้าจั่วไม้ และบานเกล็ดของบ้าน Creston IV ท่ามกลางทิวเขาใหญ่",
  },
  {
    src: "/assets/creston-iii-staircase-gallery.jpg",
    enTitle: "Woodwork",
    thTitle: "รายละเอียดงานไม้",
    enCopy: "Measured joinery and tactile surfaces crafted to endure.",
    thCopy: "งานเข้าไม้และผิวสัมผัสที่ประณีต รองรับการใช้งานจริง",
    enAlt: "Real photograph of curved walnut timber staircase, wood-panelled turret and arched window at Creston III, Khao Yai",
    thAlt: "ภาพถ่ายจริงผนังไม้วอลนัท บันไดไม้โค้ง และหน้าต่างทรงโค้งเปิดรับวิวเขาใหญ่ภายในบ้าน Creston III",
  },
];

const EDITORIAL_QUOTE = {
  en: "“Where the quiet horizon of Khao Yai meets architecture shaped to belong for generations.”",
  th: "“พื้นที่แห่งความสงบกลางหุบเขาเขาใหญ่ ที่สถาปัตยกรรมและธรรมชาติเติบโตเคียงข้างกันข้ามรุ่น”",
};

export default function Home({ preview = false }) {
  const { lang, t, to } = useLanguage();
  const { resolveSlot, visualEditMode } = useMedia();
  const reduce = useReducedMotion();
  const isThai = lang === "th";
  const h = t.home;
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
  const { scrollYProgress: legacyProgress } = useScroll({
    target: legacyRef,
    offset: ["start end", "end start"],
  });
  const legacyScale = useTransform(legacyProgress, [0, 1], [1.03, 1]);
  const legacyY = useTransform(legacyProgress, [0, 1], ["-1%", "1%"]);

  const estatePhoto = resolveSlot("home.estate.photograph", lang, {
    kind: "video",
    src: "/media/home-estate-plate.mp4",
    poster: "/assets/estate-valley-sunset.jpg",
    alt: h.photograph.alt,
    objectPosition: "50% 54%",
  });

  usePageMeta(h.metaTitle, h.metaDesc, { noindex: preview });

  const homeChapters = isThai
    ? [
        { id: "hero-top", label: "หน้าแรก" },
        { id: "statement", label: "แนวคิด" },
        { id: "vision", label: "ที่ดิน" },
        { id: "legacy", label: "หุบเขาเขาใหญ่" },
        { id: "materiality", label: "วัสดุ" },
        { id: "architectural-references", label: "สถาปัตยกรรม" },
      ]
    : [
        { id: "hero-top", label: "Estate" },
        { id: "statement", label: "Statement" },
        { id: "vision", label: "The Land" },
        { id: "legacy", label: "The Valley" },
        { id: "materiality", label: "Materiality" },
        { id: "architectural-references", label: "Architecture" },
      ];

  return (
    <div id="hero-top" className="bg-[#F7F2EA] text-[#4A3B34]" data-testid="home-page">
      <ChapterRail chapters={homeChapters} />
      <HomeHero />

      {/* Horizontal Descriptor Strip */}
      <DescriptorStrip />

      {/* Section 2 — Editorial Quote Statement directly below Hero */}
      <section id="statement" className="flex min-h-[75svh] snap-start items-center justify-center border-b border-[#D8D0C5] bg-gradient-to-b from-[#EFE7DC] to-[#F3ECE2]" data-testid="home-quote-section">
        <Reveal
          className="w-full px-6 py-24 text-center md:py-32"
          data-testid="home-photograph-quote"
        >
          <div className="mx-auto flex max-w-4xl flex-col items-center">
            <motion.span
              aria-hidden="true"
              initial={reduce ? false : { scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={EDITORIAL_VIEWPORT}
              transition={reduce ? { duration: 0 } : { duration: 0.9, ease: EDITORIAL_EASE }}
              className="mb-10 block h-px w-16 bg-[#C4AD8A]"
            />
            <blockquote
              className={`font-display text-[clamp(26px,3.4vw,44px)] font-light text-[#4A3B34] ${
                isThai ? "not-italic leading-[1.52] tracking-normal" : "italic leading-[1.24]"
              }`}
            >
              {isThai ? EDITORIAL_QUOTE.th : EDITORIAL_QUOTE.en}
            </blockquote>
            <p className={`eyebrow mt-8 !text-[#625D58] ${isThai ? "!tracking-normal" : ""}`}>
              {isThai ? "เดอะ เครสตัน ฮิลล์ · เขาใหญ่" : "THE CRESTON HILL · KHAO YAI"}
            </p>
          </div>
        </Reveal>
      </section>

      {/* Section 3 — Panoramic Estate Video Plate */}
      <section className="snap-start bg-[#F7F2EA]" data-testid="home-photograph">
        {!estatePhoto.empty && estatePhoto.src ? (
          <ImageReveal as="figure" className="relative">
            <ParallaxFrame className="aspect-[4/3] bg-[#D8D0C5] sm:aspect-[16/9] lg:aspect-[2.2/1]" range={5}>
              <EditableMediaElement
                slotId="home.estate.photograph"
                fallbackSrc="/media/home-estate-plate.mp4"
                fallbackPoster="/assets/estate-valley-sunset.jpg"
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
      </section>

      {/* 01 / THE LAND — STILL / FORM × Velaa Asymmetric Editorial Split */}
      <section id="vision" className="container-x scroll-mt-24 snap-start py-24 md:py-36" data-testid="home-intro">
        <div className="grid items-start gap-14 text-left lg:grid-cols-12 lg:gap-20">
          <Reveal className="lg:col-span-7">
            <p className={`eyebrow ${isThai ? "!tracking-normal" : ""}`}>
              {isThai ? "01 · ที่ดินและการออกแบบ" : "01 · THE LAND"}
            </p>
            <h2
              className={`mt-6 font-display font-light text-[#4A3B34] ${
                isThai
                  ? "text-[clamp(32px,3.8vw,50px)] leading-[1.35] tracking-normal"
                  : "text-[clamp(40px,4.8vw,68px)] leading-[1.04] tracking-[-0.012em]"
              }`}
            >
              {isThai ? (
                <>ที่ดินสำหรับ<br />บ้านที่อยากสร้าง</>
              ) : (
                <>
                  The Land. <em className="italic">Your Home.</em>
                </>
              )}
            </h2>
            <motion.span
              aria-hidden="true"
              initial={reduce ? false : { scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={EDITORIAL_VIEWPORT}
              transition={reduce ? { duration: 0 } : { duration: 0.95, ease: EDITORIAL_EASE, delay: 0.12 }}
              className="mt-8 block h-px w-16 origin-left bg-[#C4AD8A]"
            />
            <p className="lead mt-8 max-w-xl !leading-[1.88] text-[#625D58]">
              {isThai
                ? "ทำความรู้จักพื้นที่ มุมมอง และบรรยากาศรอบโครงการ ก่อนวางแผนสร้างบ้านในเขาใหญ่ ที่ดินแต่ละแปลงวางผังตามแนวเนินเขาภายใต้กรอบสถาปัตยกรรมอเมริกัน คอนเทมโพรารีที่กลมกลืนกัน"
                : "Explore the setting, elevation and valley views before planning your own home in Khao Yai. Private land plots guided by one cohesive American Contemporary language."}
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-8">
              <Link
                to={to("/collections/land")}
                className="link-line inline-flex items-center gap-2"
                data-testid="home-vision-legacy-link"
              >
                <span>{isThai ? "ดูรายละเอียดที่ดิน →" : "DISCOVER THE LAND →"}</span>
              </Link>
              <Link
                to={to("/masterplan")}
                className="link-line inline-flex items-center gap-2"
              >
                <span>{isThai ? "ดูผังแม่บทโครงการ →" : "VIEW THE MASTERPLAN →"}</span>
              </Link>
            </div>
          </Reveal>

          {/* Right Vertical-Hairline Estate Directory — Awwwards Interactive Hover-Preview Index */}
          <Reveal delay={0.08} className="relative lg:col-span-4 lg:col-start-9 lg:border-l lg:border-[#D8D0C5] lg:pl-10">
            <p
              className={`font-editorial-sans font-medium text-[#625D58] ${
                isThai ? "text-[13px] tracking-normal" : "text-[10.5px] uppercase tracking-[0.26em]"
              }`}
            >
              {isThai ? "เดอะ เครสตัน ฮิลล์ · สารบัญโครงการ" : "THE CRESTON HILL · INDEX"}
            </p>
            <ul
              className="mt-6 divide-y divide-[#D8D0C5] border-y border-[#D8D0C5]"
              onMouseLeave={() => setHoveredIndexItem(null)}
            >
              {[
                { label: isThai ? "แนวคิดและปรัชญา" : "PHILOSOPHY", path: "/legacy", img: "/assets/estate-lakeside.webp" },
                { label: isThai ? "ผังแม่บทโครงการ" : "MASTERPLAN", path: "/masterplan", img: "/assets/project-aerial.webp" },
                { label: isThai ? "ที่ดินในหุบเขา" : "LAND COLLECTION", path: "/collections/land", img: "/assets/estate-valley-sunset.jpg" },
                { label: isThai ? "แบบอ้างอิง Creston I–IV" : "CRESTON I–IV", path: "/collections", img: "/assets/creston-i-exterior.jpg" },
                { label: isThai ? "ภาษาสถาปัตยกรรม" : "ARCHITECTURAL LANGUAGE", path: "/collections/architectural-language", img: "/assets/creston-iv-pergola.webp" },
                { label: isThai ? "ทำเลและการเดินทาง" : "LOCATION", path: "/location", img: "/assets/estate-lake.webp" },
                { label: isThai ? "สอบถามข้อมูล" : "ENQUIRE", path: "/enquiry?interest=viewing", img: "/assets/enquiry-gate-hero.jpg" },
              ].map((item, idx) => (
                <li
                  key={item.path}
                  onMouseEnter={() => setHoveredIndexItem({ ...item, num: String(idx + 1).padStart(2, "0") })}
                >
                  <Link
                    to={to(item.path)}
                    onFocus={() => setHoveredIndexItem({ ...item, num: String(idx + 1).padStart(2, "0") })}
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

            {/* Awwwards Floating Preview Plate — appears calmly to the left of the Index on hover */}
            <AnimatePresence>
              {hoveredIndexItem && !reduce && (
                <motion.div
                  key={hoveredIndexItem.path}
                  aria-hidden="true"
                  initial={{ opacity: 0, y: 8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.98 }}
                  transition={{ duration: 0.36, ease: EDITORIAL_EASE }}
                  className="pointer-events-none absolute -left-[248px] top-10 z-20 hidden w-[224px] border border-[#D8D0C5] bg-[#F7F2EA] p-1.5 shadow-[0_24px_48px_-18px_rgba(74,59,52,0.22)] lg:block"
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
                </motion.div>
              )}
            </AnimatePresence>
          </Reveal>
        </div>
      </section>

      {/* THE WIDER VALLEY — SCULPTURAL MOUNTAIN LOGO MASK WITH TWILIGHT VALLEY FILM */}
      <section
        ref={legacyRef}
        id="legacy"
        className="relative flex min-h-[88svh] snap-start flex-col items-center justify-center overflow-hidden border-y border-[#4A3B34]/15 bg-[#A49386] px-6 py-24 text-center text-[#4A3B34] md:py-36"
        data-cursor-theme="light"
        data-testid="home-legacy"
      >
        <div className="container-x flex w-full flex-col items-center">
          <Reveal className="max-w-3xl">
            <p className={`eyebrow !text-[#4A3B34]/80 ${isThai ? "!tracking-normal" : ""}`}>
              {h.legacy.eyebrow}
            </p>
            <h2
              className={`mt-5 font-display font-light text-[#4A3B34] ${
                isThai
                  ? "text-[clamp(32px,3.8vw,50px)] leading-[1.35] tracking-normal"
                  : "text-[clamp(38px,4.8vw,64px)] leading-[1.08] tracking-[-0.01em]"
              }`}
            >
              {isThai ? (
                "วันธรรมดาในเขาใหญ่"
              ) : (
                <>
                  Life in the <em className="italic">Valley.</em>
                </>
              )}
            </h2>
          </Reveal>

          {/* Sculptural Creston Hill Mountain & Lake Vector Silhouette filled with Twilight Valley */}
          <Reveal delay={0.12} className="mt-12 w-full max-w-[1140px] md:mt-16">
            <div
              className="relative mx-auto aspect-[119/28] w-full overflow-hidden"
              style={{
                WebkitMaskImage: `url(${logoMarkMask})`,
                maskImage: `url(${logoMarkMask})`,
                WebkitMaskSize: "contain",
                maskSize: "contain",
                WebkitMaskRepeat: "no-repeat",
                maskRepeat: "no-repeat",
                WebkitMaskPosition: "center",
                maskPosition: "center",
              }}
              data-testid="home-legacy-mountain-mask"
            >
              <motion.div
                style={reduce ? undefined : { scale: legacyScale, y: legacyY }}
                className="h-full w-full will-change-transform"
              >
                {reduce ? (
                  <img
                    src="/assets/valley-starry-night.jpg?v=3"
                    alt={
                      isThai
                        ? "ท้องฟ้ายามค่ำคืนและทะเลสาบเขาใหญ่ ณ เดอะ เครสตัน ฮิลล์"
                        : "Starry twilight sky and valley lake at The Creston Hill, Khao Yai"
                    }
                    className="h-full w-full object-cover object-[50%_38%]"
                  />
                ) : (
                  <video
                    src="/media/valley-starry-night.mp4?v=3"
                    poster="/assets/valley-starry-night.jpg?v=3"
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    aria-label={
                      isThai
                        ? "ท้องฟ้ายามค่ำคืนและทะเลสาบเขาใหญ่ ณ เดอะ เครสตัน ฮิลล์"
                        : "Starry twilight sky and valley lake at The Creston Hill, Khao Yai"
                    }
                    className="h-full w-full object-cover object-[50%_38%]"
                  />
                )}
              </motion.div>
            </div>
          </Reveal>

          <Reveal delay={0.18} className="mt-12 flex max-w-xl flex-col items-center md:mt-14">
            <p className="font-editorial-sans text-[15px] leading-[1.8] text-[#4A3B34]/90">
              {h.legacy.text}
            </p>
            <Link
              to={to("/legacy")}
              className="link-line mt-8 !text-[#4A3B34]"
              data-testid="home-legacy-link"
            >
              <span>{h.legacy.cta}</span>
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Double-Framed Sculpted Warm Ivory Brand Introduction Panel */}
      <section className="container-x snap-start py-20 md:py-28" data-testid="home-intro-pillars">
        <Reveal
          delay={0.1}
          className="relative border border-[#D8D0C5] bg-gradient-to-br from-[#F3ECE2] via-[#EFE7DC] to-[#EAE0D2] p-2 text-left shadow-[0_32px_80px_-42px_rgba(74,59,52,0.22)]"
        >
          <div className="border border-[#D8D0C5]/75 bg-[#EFE7DC]/85 px-6 py-11 sm:px-11 sm:py-15">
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
                    className={`group relative transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 ${
                      i > 0 ? "border-t border-[#D8D0C5] pt-8 md:border-l md:border-t-0 md:pl-8 md:pt-0" : ""
                    } ${i < h.intro.pillars.length - 1 ? "md:pr-8" : ""}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display text-[30px] font-light leading-none text-[#81736A] transition-colors duration-300 group-hover:text-[#4A3B34]">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#D8D0C5] bg-[#F7F2EA]/70 text-[#81736A] transition-all duration-300 group-hover:border-[#C4AD8A] group-hover:bg-[#F7F2EA] group-hover:text-[#4A3B34]">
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
      </section>

      {/* 02 / MATERIALITY · CRAFTSMANSHIP (STAGGERED 3:4 PORTRAIT EDITORIAL TRIO WITH DEPTH PARALLAX) */}
      <section
        ref={materialRef}
        id="materiality"
        className="border-t border-[#D8D0C5] bg-gradient-to-b from-[#EFE7DC] to-[#F3ECE2] py-24 md:py-36"
        data-testid="home-materiality"
      >
        <div className="container-x">
          <div className="grid items-end gap-8 lg:grid-cols-12">
            <Reveal className="text-left lg:col-span-7">
              <p className={`eyebrow !text-[#625D58] ${isThai ? "!tracking-normal" : ""}`}>
                {isThai ? "02 · วัสดุและงานช่าง" : "02 · MATERIALITY"}
              </p>
              <h2
                className={`mt-5 font-display font-light text-[#4A3B34] ${
                  isThai
                    ? "text-[clamp(32px,3.8vw,50px)] leading-[1.35] tracking-normal"
                    : "text-[clamp(38px,4.6vw,64px)] leading-[1.06] tracking-[-0.01em]"
                }`}
              >
                {isThai ? (
                  "วัสดุและรายละเอียดของบ้าน"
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
              <motion.div
                key={item.enTitle}
                style={reduce ? undefined : { y: matColMotion[idx] }}
                className={`will-change-transform ${idx === 1 ? "md:mt-10" : idx === 2 ? "md:mt-20" : ""}`}
              >
                <Reveal delay={idx * 0.1}>
                  <figure className="group text-left">
                    <div className="relative overflow-hidden transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1.5">
                      <ImageReveal delay={idx * 0.1} className="aspect-[3/4] bg-[#D8D0C5]">
                        <Img
                          src={item.src}
                          alt={isThai ? item.thAlt : item.enAlt}
                          sizes="(min-width: 768px) 30vw, 100vw"
                          className="h-full w-full object-cover transition-transform duration-[750ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.045]"
                        />
                      </ImageReveal>
                    </div>
                    <figcaption className="mt-5">
                      <div className="flex items-center gap-3">
                        <span className="font-display text-[13px] tracking-[0.14em] text-[#A49386]">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span
                          aria-hidden="true"
                          className="block h-px w-6 bg-[#C4AD8A] transition-all duration-300 group-hover:w-12"
                        />
                      </div>
                      <h3 className="mt-2 font-display text-[28px] font-light text-[#4A3B34]">
                        {isThai ? item.thTitle : item.enTitle}
                      </h3>
                      <p className="mt-2 font-editorial-sans text-[14px] leading-[1.7] text-[#625D58]">
                        {isThai ? item.thCopy : item.enCopy}
                      </p>
                    </figcaption>
                  </figure>
                </Reveal>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CURATED MONOGRAPH FOLIO */}
      <MonographCarousel />

      {/* 03 / ARCHITECTURE — FOUR PERSPECTIVES ON HOME (CRESTON I–IV) */}
      <section id="architectural-references" className="py-24 md:py-36" data-testid="home-architectural-references">
        <div className="container-x">
          <Reveal className="max-w-3xl text-left">
            <p className={`eyebrow ${isThai ? "!tracking-normal" : ""}`}>
              {isThai ? "03 · แนวทางสถาปัตยกรรม" : "03 · ARCHITECTURE"}
            </p>
            <h2
              className={`mt-6 font-display font-light text-[#4A3B34] ${
                isThai
                  ? "text-[clamp(32px,3.8vw,50px)] leading-[1.35] tracking-normal"
                  : "text-[clamp(38px,4.6vw,64px)] leading-[1.06] tracking-[-0.01em]"
              }`}
            >
              {isThai ? (
                "บ้านสี่หลัง สี่แนวทางการออกแบบ"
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
                <Reveal key={res.key} delay={i * 0.1}>
                  <Link
                    to={to(`/collections/${res.slug}`)}
                    className="group block text-left transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5"
                    data-testid={`home-reference-${res.slug}`}
                  >
                    <figure>
                      {cardImgSrc ? (
                        <ImageReveal delay={i * 0.1} className="relative aspect-[4/5] border border-[#D8D0C5]/70 bg-[#D8D0C5] transition-colors duration-500 group-hover:border-[#C4AD8A]">
                          <Img
                            src={cardImgSrc}
                            alt={cardMedia.alt || `${info.type} — ${t.residence.completedCaption}`}
                            sizes="(min-width: 1024px) 23vw, (min-width: 640px) 46vw, 100vw"
                            style={buildCropStyle(cardMedia)}
                            className="h-full w-full object-cover transition-transform duration-[850ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.045]"
                          />
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute left-3.5 top-3.5 border border-[#F7F2EA]/35 bg-[#4A3B34]/65 px-2.5 py-1 font-editorial-sans text-[10px] tracking-[0.2em] text-[#F7F2EA] backdrop-blur-[2px]"
                          >
                            {String(i + 1).padStart(2, "0")}
                          </span>
                          <VisualSlotBadge slotId={`${res.slug}.card.media`} position="top-right" />
                        </ImageReveal>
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
                    <div className="mt-3 flex items-baseline justify-between gap-4 border-b border-[#D8D0C5] pb-3.5">
                      <h3 className="font-display text-[24px] font-light text-[#4A3B34] transition-colors duration-300 group-hover:text-[#625D58]">
                        {info.type}
                      </h3>
                      <span className="font-display text-sm tracking-[0.14em] text-[#625D58]">{res.area} m²</span>
                    </div>
                    <span className="link-line mt-3.5 inline-flex">{info.viewCta}</span>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
