import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useReducedMotion } from "framer-motion";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useMedia } from "@/context/MediaContext";
import usePageMeta from "@/hooks/usePageMeta";
import Img from "@/components/Img";
import Lightbox from "@/components/Lightbox";
import NextLinks from "@/components/NextLinks";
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

const MASTERPLAN_HERO_VIDEO = "/media/masterplan-hero.mp4";
const MASTERPLAN_HERO_POSTER = IMG.lakeside;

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

// LAND Collection: topographic editorial spread + aerial overview, 57 plots across Zones A–G, and parcel consultation.
export default function LandPlots() {
  const { lang, t, to } = useLanguage();
  const { resolveSlot, resolveGallery, visualEditMode } = useMedia();
  const reduce = useReducedMotion();
  const l = t.land;
  const m = t.masterplan;
  const ed = l.editorial;
  const isThai = lang === "th";
  const [lightboxImage, setLightboxImage] = useState(null);
  const videoRef = useRef(null);
  const [filmPlaying, setFilmPlaying] = useState(!reduce);
  const [filmMuted, setFilmMuted] = useState(true);
  const stripGallery = resolveGallery("land.strip.gallery", lang);
  const aerialOverview = resolveSlot("land.aerial.overview", lang, { src: IMG.estateAerial, alt: l.alt });
  const valleyFilm = resolveSlot("land.aerial.film", lang, {
    kind: "video",
    src: "/media/land-valley-reel.mp4",
    poster: "/media/land-valley-reel-poster.jpg",
    alt: isThai
      ? "ภาพเคลื่อนไหวมุมสูงเหนือผืนน้ำ ที่ดินหุบเขาส่วนตัว และแนวสันเขาใหญ่ ณ เดอะ เครสตัน ฮิลล์"
      : "Aerial film sweeping over The Creston Hill lakeside valley, open meadowland and Khao Yai ridges",
  });

  const toggleFilmPlayback = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().then(() => setFilmPlaying(true)).catch(() => {});
    } else {
      el.pause();
      setFilmPlaying(false);
    }
  };

  const toggleFilmMute = () => {
    const el = videoRef.current;
    if (!el) return;
    const nextMuted = !filmMuted;
    el.muted = nextMuted;
    setFilmMuted(nextMuted);
    if (!nextMuted && el.paused) {
      el.play().then(() => setFilmPlaying(true)).catch(() => {});
    }
  };

  usePageMeta(l.metaTitle, l.metaDesc, { image: IMG.estateAerial });

  return (
    <div data-testid="land-page" className="bg-[#F7F2EA]">
      {/* Full-Screen Masterplan Valley Video Hero */}
      <FullBleedPhotoHero
        slotId="masterplan.hero"
        video={MASTERPLAN_HERO_VIDEO}
        poster={MASTERPLAN_HERO_POSTER}
        image={MASTERPLAN_HERO_POSTER}
        alt={m.aerial.alt}
        objectPosition="50% 50%"
        eyebrow={m.hero.eyebrow}
        lines={m.hero.lines}
        lead={m.hero.lead}
        primaryCta={{
          label: m.hero.exploreCta,
          href: "#land-collection",
          variant: "outline",
          testid: "masterplan-hero-explore",
        }}
        secondaryCta={{
          label: isThai ? "สอบถามข้อมูล →" : "ENQUIRE →",
          to: "/enquiry?interest=land",
          variant: "solid",
          testid: "masterplan-hero-enquire",
        }}
        headerTone="light"
        testid="masterplan-hero"
      />

      <DescriptorStrip />

      {/* Topographic Editorial Spread (shifted below Video Hero) */}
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
              <span aria-hidden="true" className="mt-3 block h-px w-8 bg-[#C4AD8A]" />

              <ul className="mt-5 space-y-3">
                <li>
                  <span
                    aria-current="page"
                    className={`flex items-center gap-2 font-editorial-sans text-[11px] font-medium text-[#4A3B34] ${
                      isThai ? "leading-[1.6] tracking-normal" : "uppercase tracking-[0.16em]"
                    }`}
                  >
                    <span aria-hidden="true" className="inline-block h-px w-2.5 bg-[#4A3B34]" />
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
                  <span aria-hidden="true" className="mb-5 block h-px w-7 bg-[#4A3B34]" />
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

                <Reveal delay={0.26}>
                  <a
                    href="#land-details"
                    className={`v4-cta-primary mt-8 ${isThai ? "tracking-normal" : "uppercase tracking-[0.15em]"}`}
                    data-testid="land-explore-cta"
                  >
                    <span>{ed.cta}</span>
                  </a>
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

      {/* Aerial Spatial Overview */}
      {(!aerialOverview.empty || visualEditMode) && (
        <Reveal as="figure" id="land-details" className="container-x pt-16 md:pt-24" data-testid="land-aerial">
          <div className="relative aspect-[16/9] overflow-hidden bg-limestone md:aspect-[2.2/1]">
            <EditableMediaElement
              slotId="land.aerial.overview"
              fallbackSrc={IMG.estateAerial}
              fallbackAlt={l.alt}
              className="h-full w-full object-cover object-center"
            />
          </div>
          {!aerialOverview.empty && (
            <figcaption className="caption mt-3">{aerialOverview.caption || l.caption}</figcaption>
          )}
        </Reveal>
      )}

      {/* Aerial Valley Film — 9:16 Portrait Editorial Spread */}
      {(!valleyFilm.empty || visualEditMode) && (
        <section
          className="container-x border-b border-walnut/12 py-16 md:py-24"
          data-testid="land-film-section"
        >
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <Reveal className="text-left lg:col-span-5">
              <p className="eyebrow">
                {isThai ? "ภาพเคลื่อนไหวมุมสูง" : "AERIAL PERSPECTIVE"}
              </p>
              <h2 className="display-md mt-5">
                {isThai ? "ผืนดินและหุบเขาจากมุมสูง" : "The Valley in Motion."}
              </h2>
              <p className="lead mt-6">
                {isThai
                  ? "มุมมองต่อเนื่องเหนือผืนน้ำ แปลงที่ดินริมทะเลสาบ บ้านอ้างอิงสถาปัตยกรรม American Contemporary และแนวสันเขาใหญ่ที่โอบล้อมรอบด้าน"
                  : "A continuous aerial sweep over the estate’s lakeside parcels, open meadowland, existing American Contemporary residences and the wooded ridges of Khao Yai."}
              </p>

              {!valleyFilm.empty && valleyFilm.kind === "video" && (
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={toggleFilmPlayback}
                    className={`inline-flex items-center gap-2.5 border border-[#4A3B34]/30 px-4 py-2.5 font-editorial-sans text-[#4A3B34] transition-colors hover:border-[#4A3B34] hover:bg-[#EFE7DC] ${
                      isThai ? "text-[13px] tracking-normal" : "text-[11px] uppercase tracking-[0.18em]"
                    }`}
                    aria-label={
                      filmPlaying
                        ? isThai
                          ? "หยุดวิดีโอชั่วคราว"
                          : "Pause aerial film"
                        : isThai
                          ? "เล่นวิดีโอ"
                          : "Play aerial film"
                    }
                    data-testid="land-film-play-toggle"
                  >
                    {filmPlaying ? (
                      <Pause className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                    ) : (
                      <Play className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                    )}
                    <span>
                      {filmPlaying
                        ? isThai
                          ? "หยุดชั่วคราว"
                          : "Pause"
                        : isThai
                          ? "เล่นภาพเคลื่อนไหว"
                          : "Play Film"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={toggleFilmMute}
                    className={`inline-flex items-center gap-2.5 border border-[#4A3B34]/30 px-4 py-2.5 font-editorial-sans text-[#4A3B34] transition-colors hover:border-[#4A3B34] hover:bg-[#EFE7DC] ${
                      isThai ? "text-[13px] tracking-normal" : "text-[11px] uppercase tracking-[0.18em]"
                    }`}
                    aria-label={
                      filmMuted
                        ? isThai
                          ? "เปิดเสียงวิดีโอ"
                          : "Unmute aerial film"
                        : isThai
                          ? "ปิดเสียงวิดีโอ"
                          : "Mute aerial film"
                    }
                    data-testid="land-film-mute-toggle"
                  >
                    {filmMuted ? (
                      <VolumeX className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                    ) : (
                      <Volume2 className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                    )}
                    <span>
                      {filmMuted
                        ? isThai
                          ? "เปิดเสียง"
                          : "Sound Off"
                        : isThai
                          ? "ปิดเสียง"
                          : "Sound On"}
                    </span>
                  </button>
                </div>
              )}
            </Reveal>

            <Reveal delay={0.12} className="flex justify-center lg:col-span-6 lg:col-start-7 lg:justify-end">
              <figure className="w-full max-w-[380px] sm:max-w-[400px]">
                <div className="relative aspect-[9/16] w-full overflow-hidden border border-[#D8D0C5] bg-[#1B1816]">
                  {valleyFilm.empty ? (
                    <EmptySlotAdminPlaceholder slotId="land.aerial.film" className="h-full w-full" />
                  ) : valleyFilm.kind === "video" ? (
                    <video
                      ref={videoRef}
                      key={valleyFilm.src}
                      src={valleyFilm.src}
                      poster={valleyFilm.poster}
                      autoPlay={!reduce}
                      muted={filmMuted}
                      loop
                      playsInline
                      preload="metadata"
                      onPlay={() => setFilmPlaying(true)}
                      onPause={() => setFilmPlaying(false)}
                      style={buildCropStyle(valleyFilm)}
                      className="h-full w-full object-cover"
                      aria-label={valleyFilm.alt}
                      data-testid="land-film-video"
                      data-media-slot="land.aerial.film"
                    />
                  ) : (
                    <Img
                      src={valleyFilm.src}
                      alt={valleyFilm.alt}
                      style={buildCropStyle(valleyFilm)}
                      className="h-full w-full object-cover"
                      data-media-slot="land.aerial.film"
                    />
                  )}
                  <VisualSlotBadge slotId="land.aerial.film" empty={valleyFilm.empty} />
                </div>
                {!valleyFilm.empty && (
                  <figcaption className="caption mt-3 text-left">
                    {valleyFilm.caption ||
                      (isThai
                        ? "ภาพถ่ายมุมสูงจริงเหนือผืนน้ำและแปลงที่ดิน เดอะ เครสตัน ฮิลล์ เขาใหญ่"
                        : "Aerial perspective of the lakeside valley and land parcels at The Creston Hill, Khao Yai.")}
                  </figcaption>
                )}
              </figure>
            </Reveal>
          </div>
        </section>
      )}

      {PUBLICATION_GATES.cadastralGeometryApproved ? (
        <section className="container-x grid gap-12 py-20 md:py-28 lg:grid-cols-12 lg:gap-16" data-testid="land-facts">
          <Reveal className="lg:col-span-5">
            <p className="eyebrow">{l.facts.eyebrow}</p>
            <h2 className="display-lg mt-6">{l.facts.title}</h2>
            <p className="lead mt-6">{l.facts.text}</p>
          </Reveal>
          <div className="lg:col-span-6 lg:col-start-7">
            <dl className="border-t border-walnut/12">
              {l.facts.items.map((f, i) => (
                <Reveal key={f.label} delay={i * 0.04} className="grid gap-1 border-b border-walnut/12 py-5 sm:grid-cols-5 sm:gap-6">
                  <dt className="eyebrow pt-1 sm:col-span-2">{f.label}</dt>
                  <dd className="text-[15px] leading-relaxed text-walnut sm:col-span-3">{f.value}</dd>
                </Reveal>
              ))}
            </dl>
            <p className="mt-6 border-t border-walnut/12 pt-4 text-[14.5px] leading-relaxed text-walnut-soft" data-testid="land-count-note">
              {l.facts.countNote}
            </p>
            <p className="mt-4 text-[13.5px] leading-relaxed text-walnut-muted">{t.common.sourceNote}</p>
            <Link to={to("/masterplan")} className="link-line mt-8 inline-flex items-center gap-2" data-testid="land-masterplan-link">
              <span>{l.facts.cta}</span>
            </Link>
          </div>
        </section>
      ) : (
        <section className="container-x py-16 text-left md:py-24" data-testid="land-verification-pending">
          <h2 className="display-md">{l.facts.title}</h2>
          <p className="lead mt-6 max-w-2xl">{l.facts.countNote}</p>
        </section>
      )}

      {/* LAND & BUILDING GUIDELINES — Fact-checked owner parameters with clear measurement baselines */}
      <section
        id="building-guidelines"
        className="border-t border-walnut/12 py-20 md:py-28"
        data-testid="land-guidelines"
      >
        <div className="container-x">
          <Reveal className="max-w-3xl text-left">
            <p className="eyebrow">{l.guidelines.eyebrow}</p>
            <h2 className="display-lg mt-5">{l.guidelines.title}</h2>
            <p className="lead mt-5">{l.guidelines.lead}</p>
          </Reveal>

          <dl className="mt-14 grid grid-cols-1 border-t border-[#D8D0C5] md:grid-cols-2 lg:grid-cols-4">
            {l.guidelines.metrics.map((metric, idx) => (
              <div
                key={metric.label}
                className={`border-b border-[#D8D0C5] py-8 text-left lg:border-b-0 lg:px-7 lg:py-10 ${
                  idx === 0 ? "lg:pl-0" : "lg:border-l"
                } ${idx % 2 === 1 ? "md:border-l md:pl-8" : "md:pr-8 lg:pr-7"} ${
                  idx === l.guidelines.metrics.length - 1 ? "lg:pr-0" : ""
                }`}
              >
                <dt className={isThai ? "v4-meta-th" : "v4-meta-en"}>{metric.label}</dt>
                <dd className="mt-4">
                  <span className="block font-display text-[36px] font-light leading-none tracking-[-0.01em] text-[#4A3B34] tabular-nums sm:text-[42px]">
                    {metric.value}
                  </span>
                  <span className="mt-4 block text-[14.5px] leading-[1.65] text-[#4A3B34]">{metric.summary}</span>
                  <span className="mt-2.5 block text-[13px] leading-[1.65] text-[#625D58]">{metric.note}</span>
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-16 grid items-start gap-10 border-t border-walnut/12 pt-14 text-left lg:grid-cols-12 lg:gap-16">
            <Reveal className="lg:col-span-5">
              <p className="eyebrow">{l.guidelines.review.eyebrow}</p>
              <h3 className="display-md mt-5">{l.guidelines.review.title}</h3>
              <p className="lead mt-5">{l.guidelines.review.lead}</p>
            </Reveal>

            <div className="lg:col-span-6 lg:col-start-7">
              <ol className="border-t border-walnut/12">
                {l.guidelines.review.items.map((item, idx) => (
                  <Reveal
                    as="li"
                    key={item.title}
                    delay={idx * 0.05}
                    className="grid gap-2 border-b border-walnut/12 py-5 sm:grid-cols-12 sm:gap-6"
                  >
                    <span className="font-display text-sm text-walnut-muted sm:col-span-1">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <div className="sm:col-span-11">
                      <h4 className="font-display text-[22px] font-light leading-snug text-walnut">
                        {item.title}
                      </h4>
                      <p className="mt-1.5 text-[14.5px] leading-[1.7] text-walnut-soft">
                        {item.text}
                      </p>
                    </div>
                  </Reveal>
                ))}
              </ol>
              <p className="mt-6 border-l-2 border-[#C4AD8A] pl-5 text-[13.5px] leading-relaxed text-[#625D58]">
                {l.guidelines.footnote}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="v4-section-space bg-[#EFE7DC]" data-testid="land-verify">
        <div className="container-editorial grid items-start gap-10 text-left lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <p className={isThai ? "v4-meta-th" : "v4-meta-en"}>{l.verify.eyebrow}</p>
            <h2 className={`mt-6 text-[#4A3B34] ${isThai ? "v4-display-th" : "v4-display-en"}`}>{l.verify.title}</h2>
            <p className="v4-body mt-6 text-[#5D4B43]">{l.verify.body}</p>
          </Reveal>
          <Reveal delay={0.12} className="lg:col-span-6 lg:col-start-7">
            <ul className="border-t border-[#D8D0C5]">
              {l.verify.items.map((item) => (
                <li key={item} className="border-b border-[#D8D0C5] py-4 text-[15px] leading-relaxed text-[#4A3B34]">
                  {item}
                </li>
              ))}
            </ul>
            <Link
              to={to("/enquiry?interest=info")}
              className={`v4-cta-primary mt-10 ${isThai ? "tracking-normal" : "uppercase tracking-[0.15em]"}`}
              data-testid="land-enquire-link"
            >
              <span>{t.cta.enquire}</span>
            </Link>
          </Reveal>
        </div>
      </section>

      <NextLinks keys={["collections", "location"]} />
      <Lightbox image={lightboxImage} onClose={() => setLightboxImage(null)} />
    </div>
  );
}
