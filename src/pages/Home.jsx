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

export default function Home({ preview = false }) {
  const { lang, t, to } = useLanguage();
  const { resolveSlot, visualEditMode } = useMedia();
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

      {/* Restored Horizontal Descriptor Strip */}
      <DescriptorStrip />

      {/* 01 / 06 · THE VISION — Original Asymmetric Editorial Split + Framed Warm Ivory Panel */}
      <section id="vision" className="container-x scroll-mt-24 py-24 md:py-36" data-testid="home-intro">
        <div className="grid items-start gap-14 text-left lg:grid-cols-12 lg:gap-20">
          <Reveal className="lg:col-span-7">
            <p className="eyebrow">{h.intro.kicker}</p>
            <h2 className="display-lg mt-6 text-[#4A3B34]">{h.intro.statement}</h2>
            <span aria-hidden="true" className="mt-8 block h-px w-10 bg-[#C4AD8A]" />
            <p className="lead mt-8 max-w-xl !leading-[1.9] text-[#625D58]">{h.intro.body1}</p>
            <div className="mt-10 flex flex-wrap items-center gap-8">
              <Link
                to={to("/legacy")}
                className="link-line inline-flex items-center gap-2"
                data-testid="home-vision-legacy-link"
              >
                <span>{h.intro.cta}</span>
              </Link>
              <Link
                to={to("/enquiry?interest=viewing")}
                className="link-line inline-flex items-center gap-2"
              >
                <span>{isThai ? "นัดหมายเข้าชม →" : "PRIVATE VIEWING →"}</span>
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
              {isThai ? "เดอะ เครสตัน ฮิลล์ · สำรวจโครงการ" : "THE CRESTON HILL · INDEX"}
            </p>
            <ul className="mt-6 divide-y divide-[#D8D0C5] border-y border-[#D8D0C5]">
              {[
                { label: isThai ? "วิสัยทัศน์และปรัชญา" : "THE VISION", path: "/legacy" },
                { label: isThai ? "ผืนดินและผังแม่บท" : "THE LAND", path: "/masterplan" },
                { label: isThai ? "ภาษาสถาปัตยกรรม" : "ARCHITECTURAL LANGUAGE", path: "/collections/architectural-language" },
                { label: isThai ? "แบบอ้างอิงทางสถาปัตยกรรม (I–IV)" : "ARCHITECTURAL REFERENCES", path: "/collections" },
                { label: isThai ? "ทำเลเขาใหญ่" : "LOCATION", path: "/location" },
                { label: isThai ? "นัดหมายเข้าชมส่วนตัว" : "PRIVATE VIEWING", path: "/enquiry?interest=viewing" },
              ].map((item) => (
                <li key={item.path}>
                  <Link
                    to={to(item.path)}
                    className={`group flex items-center justify-between gap-4 py-4 font-editorial-sans font-medium text-[#4A3B34] transition-colors duration-200 hover:text-[#625D58] ${
                      isThai ? "text-[14px] tracking-normal" : "text-[11.5px] uppercase tracking-[0.18em]"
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

        {/* Framed Warm Ivory Panel */}
        <Reveal delay={0.1} className="mt-16 bg-[#EFE7DC] px-7 py-12 text-left sm:px-12 sm:py-16 md:mt-20">
          <div className="grid items-start gap-8 border-b border-[#D8D0C5] pb-10 lg:grid-cols-12 lg:gap-12">
            <blockquote
              className={`font-display text-[clamp(24px,2.5vw,34px)] font-light text-[#4A3B34] lg:col-span-6 ${
                isThai ? "not-italic leading-[1.45]" : "italic leading-[1.25]"
              }`}
            >
              {h.intro.body2}
            </blockquote>
            <p className="font-editorial-sans text-[15px] leading-[1.8] text-[#625D58] lg:col-span-5 lg:col-start-8">
              {isThai
                ? "บ้านทุกหลังออกแบบภายใต้ธีมและแนวทางสถาปัตยกรรม American Contemporary เดียวกัน เพื่อรักษาทัศนียภาพและมูลค่าที่ยั่งยืนของทั้งหุบเขาเขาใหญ่"
                : "Every residence is crafted within one unified American Contemporary architectural theme, protecting the stillness, horizon, and enduring value of the entire valley."}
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

      {/* ESTATE PHOTOGRAPH & EDITORIAL QUOTE */}
      <section className="bg-[#F7F2EA]" data-testid="home-photograph">
        {!estatePhoto.empty && estatePhoto.src ? (
          <ImageReveal as="figure" className="relative">
            <ParallaxFrame className="aspect-[4/3] bg-[#D8D0C5] sm:aspect-[16/9] lg:aspect-[2.15/1]" range={6}>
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

        {h.photograph.quote && (
          <Reveal className="container-x py-16 text-center md:py-24" data-testid="home-photograph-quote">
            <span aria-hidden="true" className="mx-auto block h-px w-12 bg-[#C4AD8A]" />
            <blockquote
              className={`mx-auto mt-8 max-w-3xl font-display text-[23px] font-light text-[#4A3B34] sm:text-[28px] md:text-[32px] ${
                isThai ? "not-italic leading-[1.6] tracking-normal" : "italic leading-[1.35]"
              }`}
            >
              {h.photograph.quote}
            </blockquote>
            {h.photograph.attribution && (
              <p className={`eyebrow mt-6 !text-[#625D58] ${isThai ? "!tracking-normal" : ""}`}>
                {h.photograph.attribution}
              </p>
            )}
          </Reveal>
        )}
      </section>

      {/* 02 / 06 · THE CURATED FOLIO */}
      <MonographCarousel />

      {/* 03 / 06 · ARCHITECTURAL REFERENCES */}
      <section id="architectural-references" className="py-24 md:py-36" data-testid="home-architectural-references">
        <div className="container-x">
          <Reveal className="max-w-3xl text-left">
            <p className="eyebrow">{h.architecturalReferences.eyebrow}</p>
            <h2 className="display-lg mt-6 text-[#4A3B34]">{h.architecturalReferences.title}</h2>
            <p className="lead mt-6">{h.architecturalReferences.body}</p>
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
                        <div className="relative aspect-[16/10] overflow-hidden bg-[#D8D0C5]">
                          <Img
                            src={cardImgSrc}
                            alt={cardMedia.alt || `${info.type} — ${t.residence.completedCaption}`}
                            sizes="(min-width: 1024px) 23vw, (min-width: 640px) 46vw, 100vw"
                            style={buildCropStyle(cardMedia)}
                            className="h-full w-full object-cover transition-transform duration-500 ease-estate group-hover:scale-[1.02]"
                          />
                          <VisualSlotBadge slotId={`${res.slug}.card.media`} position="top-right" />
                        </div>
                      ) : visualEditMode ? (
                        <EmptySlotAdminPlaceholder slotId={`${res.slug}.card.media`} className="aspect-[16/10]" />
                      ) : null}
                      <figcaption
                      className={`mt-3.5 text-[#625D58] ${
                        isThai ? "text-[12px] tracking-normal" : "text-[10.5px] uppercase tracking-[0.18em]"
                      }`}
                    >
                        {t.residence.completedCaption}
                      </figcaption>
                    </figure>
                    <div className="mt-4 flex items-baseline justify-between gap-5 border-b border-[#D8D0C5] pb-3.5">
                      <h3 className="font-display text-[23px] font-light text-[#4A3B34] transition-colors duration-300 group-hover:text-[#625D58]">
                        {info.type}
                      </h3>
                      <span className="font-display text-sm tracking-[0.14em] text-[#625D58]">{res.roman}</span>
                    </div>
                    <span className="link-line mt-4 inline-flex">{info.viewCta}</span>
                  </Link>
                </Reveal>
              );
            })}
          </div>

          <Reveal delay={0.1} className="mt-20 text-center">
            <p
              className={`font-display text-[24px] font-light text-[#4A3B34] sm:text-[30px] ${
                isThai ? "not-italic" : "italic"
              }`}
              data-testid="home-references-note"
            >
              {isThai ? "ภูมิประเทศมาก่อน สถาปัตยกรรมตาม" : "Terrain first. Architecture follows."}
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-10">
              <Link to={to("/collections")} className="link-line inline-flex items-center gap-2" data-testid="home-references-cta">
                <span>{h.architecturalReferences.cta}</span>
              </Link>
              <Link to={to("/collections/architectural-language")} className="link-line inline-flex items-center gap-2">
                <span>{isThai ? "ภาษาสถาปัตยกรรม →" : "ARCHITECTURAL LANGUAGE →"}</span>
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 04 / 06 · THE WIDER VALLEY / LEGACY */}
      <section id="legacy" className="relative overflow-hidden border-y border-[#D8D0C5] bg-[#EFE7DC] text-[#4A3B34]" data-testid="home-legacy">
        <div className="grid lg:grid-cols-2">
          <VirtualReality360Viewer isThai={isThai} className="min-h-[56svh] lg:min-h-[76svh]" />
          <div className="flex items-center px-6 py-20 text-left sm:px-10 lg:px-14 xl:px-20">
            <Reveal className="max-w-lg">
              <p className="eyebrow !text-[#625D58]">{h.legacy.eyebrow}</p>
              <h2 className="display-lg mt-6 text-[#4A3B34]">{h.legacy.title}</h2>
              <p className="lead mt-6 !text-[#625D58]">{h.legacy.text}</p>
              <Link to={to("/legacy")} className="link-line mt-10 !text-[#4A3B34]" data-testid="home-legacy-link">
                <span>{h.legacy.cta}</span>
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 05 / 06 · LOCATION SUMMARY */}
      <section id="location" className="border-b border-[#D8D0C5] bg-[#F7F2EA] py-24 md:py-36" data-testid="home-location">
        <div className="container-x">
          <div className="grid items-end gap-8 lg:grid-cols-12 lg:gap-16">
            <Reveal className="text-left lg:col-span-7">
              <p className="eyebrow !text-[#625D58]">{h.location.eyebrow}</p>
              <h2 className="display-lg mt-5 text-[#4A3B34]">{h.location.title}</h2>
              <p className="mt-5 max-w-[46ch] font-editorial-sans text-[16px] leading-[1.8] text-[#5D4B43]">
                {isThai
                  ? "ภูเขา ผืนดิน และวิถีชีวิต ที่ยังดำเนินไปในจังหวะเดียวกัน"
                  : "Mountains, land, and daily rhythm moving at one measured pace."}
              </p>
            </Reveal>
            <Reveal delay={0.08} className="lg:col-span-5 lg:flex lg:justify-end">
              <Link to={to("/location")} className="link-line" data-testid="home-location-link">
                <span>{h.location.cta}</span>
              </Link>
            </Reveal>
          </div>

          <Reveal delay={0.12} className="mt-12 grid border-t border-[#D8D0C5] pt-8 text-left sm:grid-cols-3 sm:gap-8">
            <div className="py-3 sm:py-0">
              <p
                className={`font-editorial-sans text-[#625D58] ${
                  isThai ? "text-[12.5px] tracking-normal" : "text-[11px] uppercase tracking-[0.18em]"
                }`}
              >
                {isThai ? "จากกรุงเทพมหานคร" : "FROM BANGKOK"}
              </p>
              <p className="mt-2 font-display text-[26px] font-light text-[#4A3B34]">
                {isThai ? "~160 กม. · ~2 ชม." : "~160 km · ~120 min"}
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
