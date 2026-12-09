import { useRef } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import { useEditorialMotion } from "@/hooks/useEditorialMotion";
import usePageMeta from "@/hooks/usePageMeta";
import HomeHero from "@/components/HomeHero";
import ChapterRail from "@/components/ChapterRail";
import { EditableMediaElement } from "@/components/media/EditableMedia";
import LightStudy from "@/components/monograph/LightStudy";

const chapterIds = ["prologue", "land-before-line", "architectural-discourse", "material-culture", "residential-studies", "invitation"];
const destinations = ["/legacy", "/masterplan", "/collections/architectural-language", "/collections/architectural-language", "/collections", "/enquiry"];
const references = ["creston-i", "creston-ii", "creston-iii", "creston-iv"];

export default function Home({ preview = false }) {
  const root = useRef(null);
  useEditorialMotion(root);
  const { t, to } = useLanguage();
  const copy = t.home.edition;
  usePageMeta(t.home.metaTitle, t.home.metaDesc, { noindex: preview });
  const chapters = copy.chapters.map((chapter, index) => ({ id: chapterIds[index], label: chapter.label }));
  return (
    <div ref={root} id="hero-top" className="monograph" data-testid="home-page" data-motion-exclude="true">
      <HomeHero />
      <ChapterRail chapters={chapters} />
      {copy.chapters.map((chapter, index) => (
        <section key={chapterIds[index]} id={chapterIds[index]} className={`folio-chapter folio-chapter-${index + 1}`} aria-labelledby={`chapter-title-${index}`} data-testid={`edition-chapter-${index + 1}`}>
          <div className="folio-heading">
            <p className="monograph-eyebrow"><span aria-hidden="true">{String(index + 1).padStart(2, "0")} — </span>{chapter.label}</p>
            <h2 id={`chapter-title-${index}`} data-editorial-reveal>{chapter.title}</h2>
          </div>
          <div className="folio-prose" data-editorial-reveal>
            <p>{chapter.body}</p>
            <Link className="folio-link" to={to(destinations[index])}>{chapter.link}<span aria-hidden="true"> ↗</span></Link>
          </div>
          {index < 4 && (
            <figure className={`folio-plate ${index === 1 || index === 3 ? "folio-plate-inset" : ""}`}>
              <div className="folio-image" data-editorial-reveal>
                <EditableMediaElement slotId={`home.edition.chapter-${index + 1}`} sizes={index % 2 ? "(min-width: 900px) 70vw, 100vw" : "100vw"} />
              </div>
              <figcaption>{chapter.caption}</figcaption>
            </figure>
          )}
          {index === 3 && <LightStudy copy={copy.study} />}
          {index === 4 && (
            <div className="folio-references">
              {references.map((slug, refIndex) => (
                <article key={slug}>
                  <Link to={to(`/collections/${slug}`)} className="folio-reference-image">
                    <EditableMediaElement slotId={`home.edition.${slug}`} showBadge={false} sizes="(min-width: 900px) 42vw, 100vw" />
                    <span className="sr-only">{copy.references[["first", "second", "third", "fourth"][refIndex]]}</span>
                  </Link>
                  <h3>{copy.references[["first", "second", "third", "fourth"][refIndex]]}</h3>
                  <p className="folio-caption">{chapter.caption}</p>
                  <Link className="folio-link" to={to(`/collections/${slug}`)}>{copy.references.action} <span aria-hidden="true">↗</span></Link>
                </article>
              ))}
            </div>
          )}
          {index === 5 && <p className="folio-visit-policy">{chapter.caption}</p>}
        </section>
      ))}
    </div>
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Compass, Layers, Trees } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useMedia } from "@/context/MediaContext";
import usePageMeta from "@/hooks/usePageMeta";
import HomeHero from "@/components/HomeHero";
import ChapterRail from "@/components/ChapterRail";
import CrestonChapterAccordion from "@/components/CrestonChapterAccordion";
import Img from "@/components/Img";
import ParallaxFrame from "@/components/ParallaxFrame";
import { ImageReveal, Reveal } from "@/components/motion";
import { DescriptorStrip } from "@/components/restored/RestoredPrimitives";
import { EditableMediaElement, EmptySlotAdminPlaceholder, VisualSlotBadge, buildCropStyle } from "@/components/media/EditableMedia";
import { EDITORIAL_EASE, EDITORIAL_VIEWPORT } from "@/lib/editorialMotion";
import logoMarkMask from "@/assets/brand/logo-mark-espresso.svg";

const MATERIAL_TRIO = [
  {
    src: "/assets/home-mat-01-timber.jpg",
    grade: "master",
    enTitle: "Timber",
    thTitle: "งานไม้และฝ้าคานไม้",
    enCopy: "Warm walnut ceilings, exposed timber beams and tailored joinery crafted to endure.",
    thCopy: "ฝ้าและคานไม้วอลนัทโทนอบอุ่น พร้อมงานเข้าไม้ประณีตที่ออกแบบเพื่อความงามอันยืนยาว",
    enAlt: "Warm walnut timber ceiling beams, wooden blinds and bronze chandelier in a double-height residence at The Creston Hill, Khao Yai",
    thAlt: "ฝ้าและคานไม้วอลนัทโทนอบอุ่น โคมไฟแชนเดอเลียร์สีบรอนซ์ และมู่ลี่ไม้ภายในบ้าน ณ เดอะ เครสตัน ฮิลล์ เขาใหญ่",
  },
  {
    src: "/assets/home-mat-02-stone.jpg",
    grade: "master",
    enTitle: "Stone &\nMasonry",
    thTitle: "หินธรรมชาติ\nและงานก่อ",
    enCopy: "Hand-laid natural stone, carved limestone surrounds and warm bronze lantern light.",
    thCopy: "แนวหินธรรมชาติเรียงด้วยมือ กรอบหน้าต่างหินปูน และโคมไฟสีบรอนซ์ที่หยั่งรากในเขาใหญ่",
    enAlt: "Natural stone masonry facade, carved limestone window frame, bronze lantern and golden hour garden at The Creston Hill, Khao Yai",
    thAlt: "ผนังหินธรรมชาติ กรอบหน้าต่างหินปูน และโคมไฟสีบรอนซ์ยามแสงเย็น ณ เดอะ เครสตัน ฮิลล์ เขาใหญ่",
  },
  {
    src: "/assets/home-mat-03-joinery.jpg",
    grade: "master",
    enTitle: "Joinery &\nDetail",
    thTitle: "งานเข้าไม้\nและรายละเอียด",
    enCopy: "Precision walnut panelling meeting dressed sandstone and sunlit Khao Yai views.",
    thCopy: "รอยต่ออันประณีตระหว่างผนังไม้วอลนัท หินธรรมชาติ และกรอบหน้าต่างไม้ที่เปิดรับวิวเขาใหญ่",
    enAlt: "Close-up of precision walnut timber panelling, dressed sandstone reveal and sunlit wooden window overlooking green Khao Yai hills",
    thAlt: "รายละเอียดรอยต่อผนังไม้วอลนัท หินธรรมชาติ และกรอบหน้าต่างไม้เปิดรับวิวทิวเขาเขาใหญ่",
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
        { id: "legacy", label: "The Wider Valley" },
        { id: "materiality", label: "Materiality" },
        { id: "architectural-references", label: "Architecture" },
      ];

  return (
    <div id="hero-top" className="bg-[#F7F2EA] text-[#4A3B34]" data-testid="home-page">
      <ChapterRail chapters={homeChapters} />
      <HomeHero />

      {/* Horizontal Descriptor Strip */}
      <DescriptorStrip />

      {/* Section 2 — Editorial Quote Statement directly below Hero with Blended Mountain Crest Backdrop */}
      <section
        id="statement"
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
            <motion.span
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
              {isThai ? EDITORIAL_QUOTE.th : EDITORIAL_QUOTE.en}
            </blockquote>
            <p className={`eyebrow mt-8 !text-[#564D47] ${isThai ? "!tracking-normal" : ""}`}>
              {isThai ? "เดอะ เครสตัน ฮิลล์ · เขาใหญ่" : "THE CRESTON HILL · KHAO YAI"}
            </p>
            <span
              aria-hidden="true"
              className="mt-10 block h-14 w-px bg-gradient-to-b from-[#C4AD8A] to-transparent"
            />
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

      {/* 01 / THE LAND — Sculpted Valley Horizon Backdrop & Double-Framed Estate Directory */}
      <section
        id="vision"
        className="relative scroll-mt-24 snap-start overflow-hidden border-b border-[#D8D0C5]/80 bg-gradient-to-b from-[#F7F2EA] via-[#F4EDE3] to-[#F7F2EA] py-24 md:py-36"
        data-testid="home-intro"
      >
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
                  {isThai ? "01 · ที่ดินและการออกแบบ" : "01 · THE LAND"}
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

            {/* Right Double-Framed Sculpted Estate Directory — Interactive Hover-Preview Index */}
            <Reveal delay={0.08} className="relative lg:col-span-5 lg:col-start-8">
              <div className="border border-[#D8D0C5] bg-gradient-to-br from-[#F3ECE2] via-[#EFE7DC] to-[#EAE0D2] p-2 shadow-[0_32px_80px_-42px_rgba(74,59,52,0.26)]">
                <div className="border border-[#D8D0C5]/80 bg-[#F7F2EA]/90 p-7 backdrop-blur-xs sm:p-9">
                  <div className="flex items-center gap-2.5">
                    <span aria-hidden="true" className="block h-px w-5 bg-[#C4AD8A]" />
                    <p
                      className={`font-editorial-sans font-medium text-[#625D58] ${
                        isThai ? "text-[13px] tracking-normal" : "text-[10.5px] uppercase tracking-[0.26em]"
                      }`}
                    >
                      {isThai ? "เดอะ เครสตัน ฮิลล์ · สารบัญโครงการ" : "THE CRESTON HILL · INDEX"}
                    </p>
                  </div>
                  <ul
                    className="mt-6 divide-y divide-[#D8D0C5] border-y border-[#D8D0C5]"
                    onMouseLeave={() => setHoveredIndexItem(null)}
                  >
                    {[
                      { label: isThai ? "แนวคิดและปรัชญา" : "PHILOSOPHY", path: "/legacy", img: "/assets/estate-lakeside.webp" },
                      { label: isThai ? "ผังแม่บทโครงการ" : "MASTERPLAN", path: "/masterplan", img: "/assets/project-aerial.webp" },
                      { label: isThai ? "ที่ดินในหุบเขา" : "LAND COLLECTION", path: "/collections/land", img: "/assets/estate-valley-sunset.jpg" },
                      { label: isThai ? "แบบอ้างอิง Creston I–IV" : "CRESTON I–IV", path: "/collections", img: "/assets/creston-i-exterior.jpg" },
                      { label: isThai ? "ภาษาสถาปัตยกรรม" : "ARCHITECTURAL LANGUAGE", path: "/legacy#architectural-language", img: "/assets/creston-iv-pergola.webp" },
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
                </div>
              </div>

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

      {/* 02 / THE WIDER VALLEY — FULL-BLEED 100SVH ON DESKTOP, UNCROPPED 16:9 CINEMA STAGE ON MOBILE */}
      <section
        ref={legacyRef}
        id="legacy"
        className="relative flex w-full snap-start flex-col justify-between overflow-hidden bg-[#2E2520] text-[#F7F2EA] md:min-h-[100svh]"
        data-cursor-theme="dark"
        data-testid="home-legacy"
      >
        {/* Top Eyebrow */}
        <div className="container-x relative z-10 flex w-full justify-center pt-10 pb-6 text-center md:pt-20 md:pb-0">
          <Reveal className="max-w-3xl">
            <div className="flex items-center justify-center gap-3.5">
              <span aria-hidden="true" className="block h-px w-7 bg-[#C4AD8A]/85" />
              <p className={`eyebrow !text-[#F7F2EA] drop-shadow-[0_1px_8px_rgba(24,18,14,0.45)] ${isThai ? "!tracking-normal" : ""}`}>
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
              src="/assets/valley-waterfall-poster.jpg?v=5"
              alt={
                isThai
                  ? "แสงแดดยามเช้าและหุบเขาเขาใหญ่ ณ เดอะ เครสตัน ฮิลล์"
                  : "Golden morning light over the valley lake and ridges at The Creston Hill, Khao Yai"
              }
              className="h-full w-full object-cover object-center !filter-none"
            />
          ) : (
            <video
              src="/media/valley-waterfall-loop.mp4?v=5"
              poster="/assets/valley-waterfall-poster.jpg?v=5"
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              aria-label={
                isThai
                  ? "แสงแดดยามเช้าและหุบเขาเขาใหญ่ ณ เดอะ เครสตัน ฮิลล์"
                  : "Golden morning light over the valley lake and ridges at The Creston Hill, Khao Yai"
              }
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
              className="link-line !text-[#F7F2EA] drop-shadow-[0_1px_8px_rgba(24,18,14,0.45)] after:!bg-[#C4AD8A]"
              data-testid="home-legacy-link"
            >
              <span>{h.legacy.cta}</span>
            </Link>
          </Reveal>
        </div>
      </section>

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
                {isThai ? "03 · วัสดุและรายละเอียด" : "03 · MATERIALITY"}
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
              {isThai ? (
                <>
                  <span className="block">วัสดุ รูปทรง</span>
                  <span className="block">และรายละเอียด</span>
                </>
              ) : (
                <>
                  <span className="block">Material, Form</span>
                  <span className="block">and Detail</span>
                </>
              )}
            </h2>
            <div className="mt-6 flex justify-center">
              <Link
                to={to("/legacy#architectural-language")}
                className={`link-line inline-flex items-center gap-2 font-editorial-sans text-[#3A2E28] transition-colors hover:text-[#5D4B43] ${
                  isThai ? "text-[13px] tracking-normal" : "text-[11px] uppercase tracking-[0.22em]"
                }`}
              >
                <span>{isThai ? "ภาษาสถาปัตยกรรม →" : "ARCHITECTURAL LANGUAGE →"}</span>
              </Link>
            </div>
          </Reveal>

          {/* Staggered 3-Column Interlocking Architectural Drafting Grid */}
          <div className="mx-auto mt-16 grid max-w-[1160px] grid-cols-1 items-start gap-12 md:mt-20 md:grid-cols-3 md:gap-0">
            {MATERIAL_TRIO.map((item, idx) => {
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
                <motion.div
                  key={item.enTitle}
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
                          {isThai ? item.thTitle : item.enTitle}
                        </h3>
                      </div>

                      {/* Crisp Hairline Framed Portrait Photograph */}
                      <div className="border-y border-[#C4AD8A]/75 bg-[#F7F2EA] p-2.5 md:p-3">
                        <div className="overflow-hidden bg-[#EFE7DC]">
                          <ImageReveal delay={idx * 0.1} className="aspect-[3/4] w-full">
                            <Img
                              src={item.src}
                              alt={isThai ? item.thAlt : item.enAlt}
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
                          {isThai ? item.thCopy : item.enCopy}
                        </p>
                      </figcaption>
                    </figure>
                  </Reveal>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 04 / ARCHITECTURE — FOUR PERSPECTIVES ON HOME (CRESTON I–IV) */}
      <section
        id="architectural-references"
        className="bg-gradient-to-b from-[#F7F2EA] via-[#F4EDE3] to-[#F7F2EA] pt-14 pb-20 md:pt-20 md:pb-24"
        data-testid="home-architectural-references"
      >
        <div className="container-x">
          <Reveal className="max-w-3xl text-left">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="block h-px w-7 bg-[#C4AD8A]" />
              <p className={`eyebrow !text-[#564D47] ${isThai ? "!tracking-normal" : ""}`}>
                {isThai ? "04 · แนวทางสถาปัตยกรรม" : "04 · ARCHITECTURE"}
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
                "บ้านสี่หลัง สี่แนวทางการออกแบบ"
              ) : (
                <>
                  Four Perspectives <em className="italic">on Home.</em>
                </>
              )}
            </h2>
            <p className="lead mt-6 text-[#564D47]">{h.architecturalReferences.body}</p>
          </Reveal>
        </div>

        {/* Full-Bleed Edge-to-Edge Interactive 4-Residence Chapter Accordion */}
        <div className="mt-14 w-full">
          <CrestonChapterAccordion />
        </div>
      </section>
    </div>
  );
}
