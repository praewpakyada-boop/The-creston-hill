import { CONTENT } from "@/content";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import { useMedia } from "@/context/MediaContext";
import usePageMeta from "@/hooks/usePageMeta";
import Img from "@/components/Img";
import ParcelPlan from "@/components/ParcelPlan";
import Lightbox from "@/components/Lightbox";
import ChapterRail from "@/components/ChapterRail";
import { Reveal } from "@/components/motion";
import { DescriptorStrip, FullBleedPhotoHero } from "@/components/restored/RestoredPrimitives";
import {
  EditableMediaElement,
  EmptySlotAdminPlaceholder,
  VisualSlotBadge,
  buildCropStyle,
} from "@/components/media/EditableMedia";
import { IMG, RESIDENCES, ZONES } from "@/data/estate";
import { PUBLICATION_GATES } from "@/data/publication";

const MASTERPLAN_HERO_VIDEO = "/media/masterplan-hero-owner-selected.mp4";
const MASTERPLAN_HERO_POSTER = "/assets/masterplan-hero-owner-selected-poster.jpg";

const LAND_STRIP_PHOTOS = [
  "/assets/estate-valley-sunset.jpg",
  "/assets/legacy-lakeside.jpg",
  "/assets/lifestyle-waterfall.jpg",
  "/assets/estate-lake.webp",
];

/**
 * Pure decorative architectural topographic contour relief (no unverified elevation numbers).
 * Renders delicate multi-tiered sepia-walnut contour ridges sweeping across the Pearl Ivory canvas.
 */
function TopographicContours() {
  const upperRidge = Array.from({ length: 18 }, (_, i) => {
    const t = i / 17;
    const dx = i * 11;
    const dy = i * 9.5;
    const opacity = (0.14 + Math.sin(t * Math.PI) * 0.34).toFixed(2);
    const width = i % 5 === 0 ? 1.15 : 0.65;
    return {
      key: `u-${i}`,
      opacity,
      width,
      d: `M ${120 + dx * 0.9} ${-40 + dy * 0.35}
          C ${230 + dx * 0.7} ${75 + dy * 0.75}, ${310 + dx * 0.35} ${20 + dy * 0.95}, ${430 + dx * 0.45} ${95 + dy * 1.1}
          S ${560 + dx * 0.6} ${230 + dy * 0.9}, ${680 + dx * 0.75} ${215 + dy * 0.8}
          S ${830 + dx * 0.55} ${325 + dy * 0.65}, ${980 + dx * 0.3} ${295 + dy * 0.5}`,
    };
  });

  const midValley = Array.from({ length: 15 }, (_, i) => {
    const t = i / 14;
    const dx = i * 13;
    const dy = i * 10;
    const opacity = (0.12 + Math.sin(t * Math.PI) * 0.32).toFixed(2);
    const width = i % 4 === 0 ? 1.05 : 0.6;
    return {
      key: `m-${i}`,
      opacity,
      width,
      d: `M ${220 + dx * 0.6} ${540 - dy * 0.55}
          C ${315 + dx * 0.45} ${455 - dy * 0.85}, ${380 + dx * 0.6} ${365 - dy * 0.9}, ${485 + dx * 0.55} ${265 - dy * 0.5}
          S ${640 + dx * 0.5} ${160 + dy * 0.45}, ${745 + dx * 0.4} ${255 + dy * 0.75}
          S ${885 + dx * 0.3} ${380 + dy * 0.55}, ${1020} ${340 + dy * 0.45}`,
    };
  });

  const lowerFoothill = Array.from({ length: 14 }, (_, i) => {
    const t = i / 13;
    const dx = i * 11;
    const dy = i * 10.5;
    const opacity = (0.14 + Math.sin(t * Math.PI) * 0.36).toFixed(2);
    const width = i % 5 === 0 ? 1.15 : 0.62;
    return {
      key: `l-${i}`,
      opacity,
      width,
      d: `M ${410 + dx * 0.85} ${585 - dy * 0.2}
          C ${515 + dx * 0.7} ${510 - dy * 0.6}, ${595 + dx * 0.45} ${405 - dy * 0.85}, ${705 + dx * 0.35} ${365 - dy * 0.7}
          S ${855 + dx * 0.25} ${275 - dy * 0.3}, ${1030} ${240 + dy * 0.45}`,
    };
  });

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 right-0 w-full overflow-hidden lg:w-[82%]"
    >
      <svg
        viewBox="0 0 1000 560"
        preserveAspectRatio="xMaxYMid slice"
        className="h-full w-full"
        fill="none"
      >
        <defs>
          <radialGradient id="creston-ridge-wash" cx="62%" cy="42%" r="48%">
            <stop offset="0%" stopColor="#D8D0C5" stopOpacity="0.42" />
            <stop offset="52%" stopColor="#EFE7DC" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#F7F2EA" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="creston-foothill-wash" cx="84%" cy="76%" r="36%">
            <stop offset="0%" stopColor="#C4AD8A" stopOpacity="0.22" />
            <stop offset="65%" stopColor="#EFE7DC" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#F7F2EA" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="1000" height="560" fill="url(#creston-ridge-wash)" />
        <rect width="1000" height="560" fill="url(#creston-foothill-wash)" />

        {/* Subtle dashed contour trails */}
        <path
          d="M 140 530 C 260 470, 390 480, 520 400 S 760 280, 990 250"
          stroke="#A49386"
          strokeWidth="0.9"
          strokeDasharray="4 6"
          strokeOpacity="0.45"
        />
        <path
          d="M 480 45 C 585 125, 675 110, 785 170 S 910 215, 1000 185"
          stroke="#A49386"
          strokeWidth="0.9"
          strokeDasharray="4 6"
          strokeOpacity="0.42"
        />

        {upperRidge.map((line) => (
          <path
            key={line.key}
            d={line.d}
            stroke="#81736A"
            strokeWidth={line.width}
            strokeOpacity={line.opacity}
            strokeLinecap="round"
          />
        ))}
        {midValley.map((line) => (
          <path
            key={line.key}
            d={line.d}
            stroke="#625D58"
            strokeWidth={line.width}
            strokeOpacity={line.opacity}
            strokeLinecap="round"
          />
        ))}
        {lowerFoothill.map((line) => (
          <path
            key={line.key}
            d={line.d}
            stroke="#4A3B34"
            strokeWidth={line.width}
            strokeOpacity={line.opacity}
            strokeLinecap="round"
          />
        ))}
      </svg>

      {/* Left fade mask so hero typography always stays razor-clear over Pearl Ivory */}
      <div
        className="absolute inset-y-0 left-0 w-1/2 lg:w-[42%]"
        style={{
          background:
            "linear-gradient(90deg, #F7F2EA 0%, rgba(247,242,234,0.92) 45%, rgba(247,242,234,0) 100%)",
        }}
      />
    </div>
  );
}

// LAND Collection & Masterplan Spatial Atlas: supports distinct direct routes (/masterplan and /collections/land).
export default function LandPlots({ variant = "masterplan" }) {
  const { lang, t, to } = useLanguage();
  const { resolveSlot, resolveGallery, visualEditMode } = useMedia();
  const l = t.land;
  const m = t.masterplan;
  const ed = l.editorial;
  const infrastructure = l.infrastructure;
  const isThai = lang === "th";
  const isLandCatalogue = variant === "land";
  const [lightboxImage, setLightboxImage] = useState(null);
  const stripGallery = resolveGallery("land.strip.gallery", lang);
  const aerialOverview = resolveSlot("land.aerial.overview", lang, { src: IMG.estateAerial, alt: l.alt });

  usePageMeta(
    isLandCatalogue ? l.metaTitle : m.metaTitle || l.metaTitle,
    isLandCatalogue ? l.metaDesc : m.metaDesc || l.metaDesc,
    { image: MASTERPLAN_HERO_POSTER },
  );

  const railChapters = isThai
    ? [
        { id: "masterplan-top", label: isLandCatalogue ? "คอลเลกชันที่ดิน" : "ผังแม่บท" },
        { id: "parcel-plan", label: "ผังแปลงที่ดิน" },
        { id: "land-collection", label: "แปลงที่ดิน" },
        { id: "land-facts", label: "ข้อมูลโครงการ" },
        { id: "underground-infrastructure", label: "ระบบใต้ดิน" },
      ]
    : [
        { id: "masterplan-top", label: isLandCatalogue ? "Land Collection" : "Masterplan" },
        { id: "parcel-plan", label: "Spatial Atlas" },
        { id: "land-collection", label: "Land Catalogue" },
        { id: "land-facts", label: "Estate Overview" },
        { id: "underground-infrastructure", label: "Underground Infrastructure" },
      ];

  return (
    <div
      id="masterplan-top"
      data-testid={isLandCatalogue ? "land-collection-page" : "land-page"}
      data-route-variant={variant}
      className="bg-[#F7F2EA]"
    >
      <ChapterRail side="right" chapters={railChapters} />
      {/* Full-Screen Masterplan / Land Valley Video Hero */}
      <FullBleedPhotoHero
        slotId={isLandCatalogue ? "land.aerial.film" : "masterplan.hero"}
        video={isLandCatalogue ? "/media/land-valley-reel.mp4?v=2" : MASTERPLAN_HERO_VIDEO}
        poster={isLandCatalogue ? "/media/land-valley-reel-poster.jpg" : MASTERPLAN_HERO_POSTER}
        image={isLandCatalogue ? "/media/land-valley-reel-poster.jpg" : MASTERPLAN_HERO_POSTER}
        alt={isLandCatalogue ? l.alt : m.aerial.alt}
        objectPosition="50% 50%"
        eyebrow={isLandCatalogue ? l.hero.eyebrow : m.hero.eyebrow}
        lines={isLandCatalogue ? l.hero.lines : m.hero.lines}
        bottomScrollCue={{
          label: isLandCatalogue
            ? isThai
              ? "สำรวจแปลงที่ดิน"
              : "LAND CATALOGUE"
            : isThai
              ? "ผังแปลงที่ดิน"
              : "SPATIAL ATLAS",
          href: isLandCatalogue ? "#land-collection" : "#parcel-plan",
          testid: "masterplan-hero-explore",
        }}
        headerTone="light"
        testid={isLandCatalogue ? "land-collection-hero" : "masterplan-hero"}
      />

      <DescriptorStrip />

      {/* Spatial Atlas First on /masterplan */}
      {!isLandCatalogue && PUBLICATION_GATES.cadastralGeometryApproved && <ParcelPlan />}

      {/* Topographic Editorial Spread */}
      <section
        id="land-collection"
        className="relative scroll-mt-12 overflow-hidden border-b border-[#D8D0C5] py-16 md:py-24"
        data-testid="land-hero"
      >
        <TopographicContours />

        <div className="container-x relative z-10">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Desktop Left Collections Index Rail (not a duplicate site header) */}
            <aside
              aria-label={ed.indexLabel}
              className="hidden border-r border-[#D8D0C5] pr-6 pt-1 text-left lg:col-span-2 lg:block"
              data-testid="land-collections-rail"
            >
              <p
                className={`whitespace-nowrap font-editorial-sans text-[11px] font-medium text-[#4A3B34] ${
                  isThai ? "leading-[1.6] tracking-normal" : "uppercase tracking-[0.2em]"
                }`}
              >
                {ed.indexLabel}
              </p>
              <span aria-hidden="true" className="mt-3 block bg-[#C4AD8A] editorial-diamond editorial-diamond--small" />

              <ul className="mt-5 space-y-3">
                <li>
                  <span
                    aria-current="page"
                    className={`flex items-center gap-2 font-editorial-sans text-[11px] font-medium text-[#4A3B34] ${
                      isThai ? "leading-[1.6] tracking-normal" : "uppercase tracking-[0.16em]"
                    }`}
                  >
                    <span aria-hidden="true" className="inline-block bg-[#4A3B34] editorial-diamond editorial-diamond--small" />
                    <span>{ed.landNavLabel}</span>
                  </span>
                </li>
                {RESIDENCES.map((res) => (
                  <li key={res.key} className="pl-4">
                    <Link
                      to={to(`/collections/${res.slug}`)}
                      className={`inline-block font-editorial-sans text-[11px] font-normal text-[#625D58] transition-colors duration-300 hover:text-[#4A3B34] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4A3B34] ${
                        isThai ? "leading-[1.6] tracking-normal" : "uppercase tracking-[0.16em]"
                      }`}
                    >
                      {t.residencesData[res.key].type}
                    </Link>
                  </li>
                ))}
              </ul>
            </aside>

            {/* Right Main Editorial Canvas + 4-Photo Strip */}
            <div className="lg:col-span-10">
              <div className="max-w-[460px] pb-12 pt-1 text-left md:pb-16 lg:pb-20">
                <Reveal>
                  <span aria-hidden="true" className="mb-5 block bg-[#4A3B34] editorial-diamond editorial-diamond--small" />
                  <p
                    className={`font-editorial-sans text-[11.5px] font-medium text-[#4A3B34] ${
                      isThai ? "leading-[1.6] tracking-normal" : "uppercase tracking-[0.22em]"
                    }`}
                    data-testid="land-editorial-eyebrow"
                  >
                    {ed.eyebrow}
                  </p>
                </Reveal>

                <Reveal delay={0.08}>
                  <h2
                    className={`mt-5 font-display font-light text-[#2B2927] ${
                      isThai
                        ? "text-[clamp(28px,3.8vw,50px)] leading-[1.38] tracking-normal"
                        : "text-[clamp(34px,4.4vw,60px)] leading-[1.08] tracking-[-0.015em]"
                    }`}
                    data-testid="land-editorial-heading"
                  >
                    {ed.lines.map((line, idx) => (
                      <span key={idx} className="block">
                        {line}
                      </span>
                    ))}
                  </h2>
                </Reveal>

                <Reveal delay={0.14}>
                  <p
                    className={`mt-5 font-display text-[22px] font-light italic text-[#4A3B34] sm:text-[26px] ${
                      isThai ? "not-italic leading-[1.55] tracking-normal" : "leading-[1.3]"
                    }`}
                    data-testid="land-editorial-subtitle"
                  >
                    {ed.subtitle}
                  </p>
                </Reveal>

                <Reveal delay={0.2}>
                  <p className="mt-5 font-editorial-sans text-[15.5px] font-normal leading-[1.8] text-[#625D58]">
                    {ed.body}
                  </p>
                </Reveal>
              </div>

              {/* Bottom 4-Tile Photographic Strip */}
              {(!stripGallery.empty || visualEditMode) && (
                <div className="relative" data-testid="land-photo-strip">
                  {visualEditMode && (
                    <VisualSlotBadge slotId="land.strip.gallery" isGallery empty={stripGallery.empty} position="top-right" />
                  )}
                  {stripGallery.empty ? (
                    <EmptySlotAdminPlaceholder slotId="land.strip.gallery" isGallery className="aspect-[16/4]" />
                  ) : (
                    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                      {stripGallery.items.map((item, idx) => {
                        const alt = item.resolvedAlt || ed.stripAlts[idx] || l.alt;
                        return (
                          <button
                            key={item.id || `${item.src}-${idx}`}
                            type="button"
                            onClick={() => setLightboxImage({ src: item.src, caption: alt })}
                            className="group relative aspect-[16/10] w-full overflow-hidden bg-[#D8D0C5] text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4A3B34]"
                            aria-label={alt}
                            data-testid={`land-strip-photo-${idx}`}
                          >
                            <Img
                              src={item.src}
                              alt={alt}
                              priority={idx < 2}
                              sizes="(min-width: 1024px) 22vw, 48vw"
                              style={item.objectPosition ? { objectPosition: item.objectPosition } : undefined}
                              className="h-full w-full object-cover contrast-[0.98] saturate-[0.94]"
                            />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {isLandCatalogue && PUBLICATION_GATES.cadastralGeometryApproved && <ParcelPlan />}

      {/* Aerial Spatial Overview */}
      {(!aerialOverview.empty || visualEditMode) && (
        <Reveal as="figure" id="land-details" className="container-x border-b border-walnut/12 py-16 md:py-24" data-testid="land-aerial">
          <div className="border border-[#D8D0C5] bg-gradient-to-br from-[#F3ECE2] via-[#EFE7DC] to-[#EAE0D2] p-2 shadow-[0_32px_80px_-42px_rgba(74,59,52,0.26)]">
            <div className="relative aspect-[16/9] overflow-hidden bg-limestone md:aspect-[2.2/1]">
              <EditableMediaElement
                slotId="land.aerial.overview"
                fallbackSrc={IMG.estateAerial}
                fallbackAlt={l.alt}
                className="h-full w-full object-cover object-center"
              />
            </div>
          </div>
          {!aerialOverview.empty && (
            <figcaption className="caption mt-4">{aerialOverview.caption || l.caption}</figcaption>
          )}
        </Reveal>
      )}

      {PUBLICATION_GATES.cadastralGeometryApproved ? (
        <section
          id="land-facts"
          className="relative overflow-hidden border-t border-[#D8D0C5] bg-gradient-to-b from-[#F7F2EA] via-[#F3ECE2] to-[#F7F2EA] py-20 md:py-28"
          data-testid="land-facts"
        >
          <TopographicContours />
          <div className="container-x relative z-10 grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <Reveal className="text-left lg:col-span-5">
              <div className="flex items-center gap-3.5">
                <span aria-hidden="true" className="block shrink-0 bg-[#C4AD8A] editorial-diamond editorial-diamond--small" />
                <p className="eyebrow">{l.facts.eyebrow}</p>
              </div>
              <h2 className="display-lg mt-6">{l.facts.title}</h2>
              <p className="lead mt-6 text-[#5D4B43]">{l.facts.text}</p>

              {/* Sculpted Key Metrics Strip */}
              <div className="mt-10 grid grid-cols-3 gap-4 border-t border-[#D8D0C5] pt-7">
                {[
                  { num: "57", lbl: isThai ? "แปลงที่ดิน" : "PLOTS" },
                  { num: "08", lbl: isThai ? "โซนหุบเขา" : "ZONES" },
                  { num: "~1", lbl: isThai ? "ไร่โดยประมาณ" : "RAI TYPICAL" },
                ].map((stat) => (
                  <div key={stat.lbl} className="text-left">
                    <span className="block font-display text-[36px] font-light leading-none text-[#4A3B34] tabular-nums sm:text-[42px]">
                      {stat.num}
                    </span>
                    <span className="mt-2 block font-editorial-sans text-[10px] uppercase tracking-[0.2em] text-[#81736A]">
                      {stat.lbl}
                    </span>
                  </div>
                ))}
              </div>
            </Reveal>

            {/* Double-Framed Sculpted Architectural Ledger Panel */}
            <Reveal delay={0.1} className="lg:col-span-6 lg:col-start-7">
              <div className="border border-[#D8D0C5] bg-gradient-to-br from-[#F3ECE2] via-[#EFE7DC] to-[#EAE0D2] p-2 text-left shadow-[0_32px_80px_-42px_rgba(74,59,52,0.26)]">
                <div className="border border-[#D8D0C5]/80 bg-[#F7F2EA] px-6 py-8 sm:px-10 sm:py-10">
                  <dl className="divide-y divide-[#D8D0C5]">
                    {l.facts.items.map((f, i) => (
                      <Reveal
                        key={f.label}
                        delay={i * 0.05}
                        className="group grid gap-1.5 py-5 first:pt-0 sm:grid-cols-5 sm:gap-6"
                      >
                        <dt className="eyebrow flex items-center gap-2.5 pt-1 sm:col-span-2">
                          <span
                            aria-hidden="true"
                            className="inline-block bg-[#C4AD8A] editorial-diamond editorial-diamond--small"
                          />
                          <span>{f.label}</span>
                        </dt>
                        <dd className="text-[15px] leading-relaxed text-[#4A3B34] sm:col-span-3">{f.value}</dd>
                      </Reveal>
                    ))}
                  </dl>
                  <p className="mt-6 border-t border-[#D8D0C5] pt-5 text-[14px] leading-relaxed text-[#625D58]" data-testid="land-count-note">
                    {l.facts.countNote}
                  </p>
                  <p className="mt-3 text-[13px] leading-relaxed text-[#81736A]">{t.common.sourceNote}</p>
                  <Link
                    to={to("/enquiry?interest=land")}
                    className="link-line mt-7 inline-flex items-center gap-2"
                    data-testid="land-masterplan-link"
                  >
                    <span>{l.facts.cta}</span>
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      ) : (
        <section id="land-facts" className="container-x py-16 text-left md:py-24" data-testid="land-verification-pending">
          <h2 className="display-md">{l.facts.title}</h2>
          <p className="lead mt-6 max-w-2xl">{l.facts.countNote}</p>
        </section>
      )}

      <section
        id="underground-infrastructure"
        aria-labelledby="infrastructure-title"
        className="scroll-mt-20 border-t border-[#D8D0C5] bg-[#F7F2EA] py-20 md:py-28"
      >
        <div className="container-x">
          <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-14">
            <Reveal className="text-left lg:col-span-7">
              <h2 id="infrastructure-title" lang="en" className="display-lg">
                {isThai ? CONTENT.en.land.infrastructure.title : infrastructure.title}
              </h2>
              {isThai && <p className="mt-5 text-lg leading-relaxed text-[#4A3B34]">{infrastructure.title}</p>}
              <p className="lead mt-6 max-w-3xl text-[#5D4B43]">{infrastructure.lead}</p>
            </Reveal>
            <Reveal className="border border-[#D8D0C5] bg-[#FAF7F2] p-7 text-left sm:p-9 lg:col-span-5 lg:mt-2">
              <span aria-hidden="true" className="block bg-[#C4AD8A] editorial-diamond" />
              <h3 className="display-md mt-5">{infrastructure.featureTitle}</h3>
              <p className="mt-4 leading-relaxed text-[#5D4B43]">{infrastructure.featureText}</p>
            </Reveal>
          </div>
          <Reveal className="mt-12 max-w-3xl border-t border-[#D8D0C5] pt-7 text-left md:mt-16">
            <p className="lead text-[#5D4B43]">{infrastructure.invitation}</p>
            <a href="#land-collection" className="link-line mt-4 inline-flex min-h-11 items-center gap-2">
              <span>{infrastructure.cta}</span>
              <span aria-hidden="true">→</span>
            </a>
          </Reveal>
        </div>
      </section>

      <Lightbox image={lightboxImage} onClose={() => setLightboxImage(null)} />
    </div>
  );
}
