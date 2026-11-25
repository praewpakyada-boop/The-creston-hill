import { useMemo, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import Img from "@/components/Img";
import LightboxGallery from "@/components/LightboxGallery";
import NextLinks from "@/components/NextLinks";
import { Reveal } from "@/components/motion";

const MOMENT_VIDEOS = [
  {
    src: "/media/lifestyle-morning.mp4",
    poster: "/media/lifestyle-morning-poster.jpg",
    pos: "50% 50%",
  },
  {
    src: "/media/lifestyle-afternoon.mp4",
    poster: "/media/lifestyle-afternoon-poster.jpg",
    pos: "62% 50%",
  },
  {
    src: "/media/lifestyle-evening.mp4",
    poster: "/media/lifestyle-evening-poster.jpg",
    pos: "46% 50%",
  },
];

const BENTO_GALLERY_ITEMS = [
  { src: "/assets/creston-i-exterior.jpg", span: "sm:col-span-2 sm:row-span-2", pos: "50% 45%", category: "architecture" },
  { src: "/assets/lifestyle-private-dining.webp", span: "", pos: "50% 50%", category: "interiors" },
  { src: "/assets/creston-iii-exterior.jpg", span: "sm:row-span-2", pos: "50% 50%", category: "architecture" },
  { src: "/assets/estate-lake.webp", span: "", pos: "50% 50%", category: "valley" },
  { src: "/assets/legacy-lakeside-pano.jpg", span: "sm:col-span-2", pos: "50% 50%", category: "valley" },
  { src: "/assets/creston-iv-exterior.jpg", span: "", pos: "50% 50%", category: "architecture" },
  { src: "/assets/creston-iv-living-dining.jpg", span: "", pos: "50% 50%", category: "interiors" },
  { src: "/assets/lifestyle-waterfall.jpg", span: "", pos: "50% 50%", category: "valley" },
  { src: "/assets/creston-i-dusk.jpg", span: "sm:col-span-2", pos: "50% 50%", category: "architecture" },
];

const GALLERY_CATEGORIES = [
  { id: "all", en: "All", th: "ทั้งหมด" },
  { id: "valley", en: "Valley & Water", th: "หุบเขาและผืนน้ำ" },
  { id: "architecture", en: "Architecture", th: "สถาปัตยกรรม" },
  { id: "interiors", en: "Interiors & Gathering", th: "พื้นที่อยู่อาศัย" },
];

export default function Lifestyles() {
  const { lang, t } = useLanguage();
  const isThai = lang === "th";
  const reducedMotion = useReducedMotion();
  const a = t.amenities;
  const c = a.composed;
  const lb = t.lightbox;

  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [activeCategory, setActiveCategory] = useState("all");
  const triggerRefs = useRef([]);

  const filteredGallery = useMemo(
    () =>
      BENTO_GALLERY_ITEMS.map((item, idx) => ({ ...item, origIdx: idx })).filter(
        (item) => activeCategory === "all" || item.category === activeCategory,
      ),
    [activeCategory],
  );

  usePageMeta(a.metaTitle, a.metaDesc, { image: "/assets/lifestyle-private-dining.webp" });

  const allLightboxImages = useMemo(() => {
    const momentSlides = c.moments.map((m, idx) => ({
      src: MOMENT_VIDEOS[idx]?.poster || m.src,
      cap: `${m.title} — ${m.text}`,
    }));
    const bentoSlides = BENTO_GALLERY_ITEMS.map((item, idx) => ({
      src: item.src,
      cap: a.gallery[idx]?.cap || c.galleryTitle,
    }));
    return [...momentSlides, ...bentoSlides];
  }, [a.gallery, c.galleryTitle, c.moments]);

  const openLightbox = (idx) => setLightboxIndex(idx);
  const closeLightbox = () => {
    const ret = lightboxIndex;
    setLightboxIndex(null);
    if (ret !== null) {
      window.requestAnimationFrame(() => {
        triggerRefs.current[ret]?.focus();
      });
    }
  };

  return (
    <div className="bg-[#F7F2EA] text-[#3B2A22]" data-testid="lifestyles-page">
      {/* Asymmetric Editorial Split Hero — Right photograph bleeds cleanly to y = 0 behind 100% transparent header */}
      <section className="relative min-h-[92svh]" data-testid="amenities-hero">
        <div className="grid min-h-[92svh] items-stretch lg:grid-cols-12">
          {/* Left Copy Column */}
          <div className="flex items-center px-6 pb-16 pt-[124px] text-left sm:px-10 lg:col-span-5 lg:px-14 lg:pb-24 lg:pt-[152px] xl:px-16">
            <div className="max-w-[460px]">
              <div className="flex items-center gap-3.5">
                <p
                  className={`font-editorial-sans text-[11px] font-medium text-[#4A3B34] ${
                    isThai ? "tracking-normal" : "uppercase tracking-[0.22em]"
                  }`}
                >
                  {c.eyebrow}
                </p>
                <span aria-hidden="true" className="block h-px w-10 bg-[#C4AD8A]" />
              </div>

              <h1
                className={`mt-6 font-display font-light text-[#3B2A22] ${
                  isThai
                    ? "text-[clamp(28px,3.6vw,44px)] leading-[1.35] tracking-normal"
                    : "text-[clamp(34px,4vw,52px)] leading-[1.08] tracking-[-0.01em]"
                }`}
              >
                {c.title}
              </h1>

              <p
                className={`mt-6 max-w-[38ch] text-[#4A3B34]/85 ${
                  isThai
                    ? "font-editorial-sans text-[16px] leading-[1.8]"
                    : "font-display text-[21px] leading-[1.5]"
                }`}
              >
                {c.lead}
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-5">
                <a
                  href="#gallery"
                  className={`inline-flex min-h-[44px] items-center font-editorial-sans text-[11.5px] font-medium text-[#3B2A22] underline decoration-[#4A3B34]/40 underline-offset-8 transition-opacity duration-200 hover:opacity-75 ${
                    isThai ? "tracking-normal" : "uppercase tracking-[0.2em]"
                  }`}
                >
                  {c.cta}
                </a>
              </div>
            </div>
          </div>

          {/* Right Tall Editorial Photograph — Full-Bleed Behind 100% Transparent Header (Zero Top Scrim) */}
          <div className="relative min-h-[440px] overflow-hidden bg-[#EFE7DC] sm:min-h-[540px] lg:col-span-7 lg:min-h-[92svh]">
            <Img
              src="/assets/legacy-lakeside.jpg"
              alt={c.title}
              priority
              sizes="(min-width: 1024px) 58vw, 100vw"
              className="absolute inset-0 h-full w-full object-cover object-[50%_40%]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(28,22,18,0) 55%, rgba(28,22,18,0.42) 100%)",
              }}
            />

            {/* Right vertical moment labels */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute right-5 top-1/2 hidden -translate-y-1/2 items-center gap-6 font-editorial-sans text-[10px] font-medium text-[#F5F0E3]/85 sm:flex ${
                isThai ? "tracking-normal" : "uppercase tracking-[0.24em]"
              }`}
              style={{ writingMode: "vertical-rl", textShadow: "0 1px 10px rgba(0,0,0,0.35)" }}
            >
              {c.moments.map((m) => (
                <span key={m.no}>{m.title}</span>
              ))}
            </div>

            {/* Bottom-left location caption */}
            <p
              className={`pointer-events-none absolute bottom-5 left-6 font-editorial-sans text-[10.5px] font-medium text-[#F5F0E3]/90 ${
                isThai ? "tracking-normal" : "uppercase tracking-[0.22em]"
              }`}
              style={{ textShadow: "0 1px 10px rgba(0,0,0,0.35)" }}
            >
              {c.locationLabel}
            </p>
          </div>
        </div>
      </section>

      <div className="container-editorial">
        {/* Editorial Intro: Days Set by the Valley's Light */}
        <section className="grid items-end gap-8 border-b border-[#4A3B34]/12 py-20 text-left md:grid-cols-12 md:py-28">
          <Reveal className="md:col-span-6">
            <span aria-hidden="true" className="mb-7 block h-px w-10 bg-[#C4AD8A]" />
            <h2
              className={`font-display font-light text-[#3B2A22] ${
                isThai
                  ? "text-[clamp(30px,3.6vw,44px)] leading-[1.35] tracking-normal"
                  : "text-[clamp(36px,4vw,52px)] leading-[1.08]"
              }`}
            >
              {c.introLines.map((line, idx) => (
                <span key={idx} className="block">
                  {line}
                </span>
              ))}
            </h2>
          </Reveal>
          <Reveal delay={0.08} className="md:col-span-5 md:col-start-8">
            <p className="font-editorial-sans text-[16px] leading-[1.8] text-[#4A3B34]/85">
              {c.introBody}
            </p>
          </Reveal>
        </section>

        {/* Three Moments Cards: 01 Morning · 02 Afternoon · 03 Evening */}
        <section className="py-16 md:py-24" aria-label="Moments" data-testid="lifestyles-moments">
          <div className="grid gap-10 md:grid-cols-3 lg:gap-12">
            {c.moments.map((moment, idx) => (
              <Reveal key={moment.no} delay={idx * 0.08} className="text-left">
                <button
                  ref={(el) => {
                    triggerRefs.current[idx] = el;
                  }}
                  type="button"
                  onClick={() => openLightbox(idx)}
                  className="group block w-full cursor-zoom-in text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4A3B34]"
                >
                  <div className="relative aspect-[4/5] overflow-hidden bg-[#D8D0C5]">
                    {MOMENT_VIDEOS[idx] && !reducedMotion ? (
                      <video
                        autoPlay
                        muted
                        loop
                        playsInline
                        preload="metadata"
                        poster={MOMENT_VIDEOS[idx].poster}
                        aria-label={moment.alt}
                        style={{ objectPosition: MOMENT_VIDEOS[idx].pos }}
                        className="h-full w-full object-cover contrast-[0.98] saturate-[0.94]"
                      >
                        <source src={MOMENT_VIDEOS[idx].src} type="video/mp4" />
                      </video>
                    ) : (
                      <Img
                        src={MOMENT_VIDEOS[idx]?.poster || moment.src}
                        alt={moment.alt}
                        sizes="(min-width: 768px) 30vw, 100vw"
                        style={MOMENT_VIDEOS[idx] ? { objectPosition: MOMENT_VIDEOS[idx].pos } : undefined}
                        className="h-full w-full object-cover contrast-[0.98] saturate-[0.94]"
                      />
                    )}
                    <span aria-hidden="true" className="pointer-events-none absolute bottom-4 left-4 bg-[#4A3B34]/75 px-2.5 py-1 font-display text-[13px] tracking-[0.14em] text-[#F7F2EA]">
                      {moment.no}
                    </span>
                  </div>
                  <h3 className="mt-6 font-display text-[28px] font-normal leading-tight text-[#4A3B34] transition-opacity duration-200 group-hover:opacity-75">
                    {moment.title}
                  </h3>
                  <span aria-hidden="true" className="my-3.5 block h-px w-8 bg-[#4A3B34]/25" />
                  <p className="max-w-[34ch] font-editorial-sans text-[14.5px] leading-[1.7] text-[#4A3B34]/80">
                    {moment.text}
                  </p>
                </button>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Curated Editorial Bento Gallery */}
        <section id="gallery" className="pb-24 pt-6 md:pb-28" data-testid="lifestyles-gallery">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
            <div className="text-left">
              <div className="flex items-center gap-3.5">
                <p
                  className={`font-editorial-sans text-[11px] font-medium text-[#4A3B34] ${
                    isThai ? "tracking-normal" : "uppercase tracking-[0.22em]"
                  }`}
                >
                  {c.galleryEyebrow}
                </p>
                <span aria-hidden="true" className="block h-px w-10 bg-[#C4AD8A]" />
              </div>
              <h2
                className={`mt-4 font-display font-light text-[#3B2A22] ${
                  isThai ? "text-[34px] leading-[1.3] tracking-normal" : "text-[44px] leading-[1.1]"
                }`}
              >
                {c.galleryTitle}
              </h2>
            </div>
            <p className="font-editorial-sans text-[13px] text-[#625D58]">{c.galleryNote}</p>
          </div>

          {/* Category Filter Tabs */}
          <div className="mb-8 flex flex-wrap items-center gap-2 border-b border-[#4A3B34]/12 pb-5" role="tablist" aria-label={c.galleryTitle}>
            {GALLERY_CATEGORIES.map((cat) => {
              const selected = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-4 py-2 font-editorial-sans text-[12.5px] transition-colors duration-200 ${
                    selected
                      ? "bg-[#4A3B34] font-medium text-[#F7F2EA] hover:bg-[#5D4B43]"
                      : "border border-[#4A3B34]/15 bg-transparent text-[#4A3B34] hover:border-[#4A3B34]/40"
                  }`}
                >
                  {isThai ? cat.th : cat.en}
                </button>
              );
            })}
          </div>

          <div className="grid auto-rows-[220px] grid-cols-1 gap-4 sm:grid-cols-2 md:auto-rows-[250px] lg:grid-cols-4">
            {filteredGallery.map((item) => {
              const globalIdx = c.moments.length + item.origIdx;
              const cap = a.gallery[item.origIdx]?.cap || c.galleryTitle;
              return (
                <figure
                  key={item.src}
                  className={`group relative overflow-hidden bg-[#D8D0C5] ${activeCategory === "all" ? item.span : ""}`}
                >
                  <button
                    ref={(el) => {
                      triggerRefs.current[globalIdx] = el;
                    }}
                    type="button"
                    onClick={() => openLightbox(globalIdx)}
                    aria-label={`${lb.openImage}: ${cap}`}
                    className="block h-full w-full cursor-zoom-in focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4A3B34] focus-visible:outline-offset-[-2px]"
                  >
                    <Img
                      src={item.src}
                      alt={cap}
                      sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                      style={{ objectPosition: item.pos }}
                      className="h-full w-full object-cover transition-transform duration-[1100ms] ease-estate group-hover:scale-[1.03]"
                    />
                  </button>
                </figure>
              );
            })}
          </div>
        </section>
      </div>

      <NextLinks keys={["collections", "location"]} />

      {lightboxIndex !== null && (
        <LightboxGallery
          images={allLightboxImages}
          index={lightboxIndex}
          onChange={setLightboxIndex}
          onClose={closeLightbox}
        />
      )}
    </div>
  );
}
