import { useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { useReducedMotion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import { useOverlayHeader } from "@/components/HeaderTone";
import Img from "@/components/Img";
import Lightbox from "@/components/Lightbox";
import { ImageReveal, Reveal } from "@/components/motion";
import { RESIDENCES, coverOf, resolveResidence } from "@/data/estate";

function GalleryPlate({
  src,
  caption,
  onOpen,
  className = "",
  aspect = "aspect-[4/3]",
  sizes = "(min-width: 1024px) 48vw, 100vw",
  objectPosition,
  testid,
}) {
  return (
    <figure className={`group flex flex-col ${className}`}>
      <button
        type="button"
        onClick={onOpen}
        className="relative block flex-1 overflow-hidden bg-[#EFE7DC]"
        data-testid={testid}
      >
        <Img
          src={src}
          alt={caption}
          sizes={sizes}
          style={objectPosition ? { objectPosition } : undefined}
          className={`${aspect} w-full object-cover transition-transform duration-500 ease-estate group-hover:scale-[1.02]`}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-walnut/8 opacity-0 transition-opacity duration-[500ms] ease-estate group-hover:opacity-100"
        />
      </button>
      <figcaption className="caption mt-3 text-left transition-colors duration-[400ms] ease-estate group-hover:text-walnut">
        {caption}
      </figcaption>
    </figure>
  );
}

export default function ResidenceDetail() {
  useOverlayHeader("light");
  const reduce = useReducedMotion();
  const { key } = useParams();
  const { lang, t, to } = useLanguage();
  const [open, setOpen] = useState(null);
  const residence = resolveResidence(key);
  const data = residence ? t.residencesData[residence.key] : null;
  const r = t.residence;
  const isThai = lang === "th";
  const brand = isThai ? "เดอะ เครสตัน ฮิลล์" : "The Creston Hill";

  usePageMeta(
    data ? `${data.type}${data.subtitle ? ` — ${data.subtitle}` : ""} · ${brand}` : brand,
    data?.desc,
    { image: residence ? coverOf(residence).src : undefined },
  );

  if (!residence || !data) return <Navigate to={to("/collections")} replace />;

  const cover = coverOf(residence);
  const photos = residence.photos || [];
  const galleryPhotos = photos.length > 1 ? photos.slice(1) : photos;
  const highlights = Array.isArray(data.highlights) ? data.highlights : [];
  const narrativeParagraphs = Array.isArray(data.designNarrative)
    ? data.designNarrative
    : data.body
      ? [data.body]
      : [];

  // Reference Information — render ONLY confirmed fields; omit any missing field without placeholders.
  const bedrooms = typeof residence.masters === "number" ? residence.masters + 2 : null;
  const bathrooms = typeof residence.masters === "number" ? `${residence.masters + 2} + 1` : null;
  const referenceFields = [
    residence.area
      ? {
          label: r.facts.area,
          value: `${residence.area} ${t.common.sqm}`,
        }
      : null,
    residence.storeys && t.common.storeys?.[residence.storeys]
      ? {
          label: r.facts.storeys,
          value: t.common.storeys[residence.storeys],
        }
      : null,
    bedrooms
      ? {
          label: r.facts.bedrooms ?? (isThai ? "ห้องนอน" : "Bedrooms"),
          value: String(bedrooms),
        }
      : null,
    bathrooms
      ? {
          label: r.facts.bathrooms ?? (isThai ? "ห้องน้ำ" : "Bathrooms"),
          value: bathrooms,
        }
      : null,
    residence.garage
      ? {
          label: r.facts.parking ?? (isThai ? "ที่จอดรถ" : "Parking"),
          value: residence.garage,
        }
      : null,
  ].filter(Boolean);

  return (
    <div className="bg-[#F7F2EA] text-[#3E342C]" data-testid={`residence-${residence.slug}-page`}>
      {/* 1. HERO — Architectural Editorial Cover (Full-Bleed Looping Video Behind Transparent Header) */}
      <section
        className="relative flex min-h-[92svh] w-full items-end overflow-hidden bg-[#1C1612] text-[#F5F0E3]"
        data-testid={`residence-${residence.key}-hero`}
      >
        {residence.video && !reduce ? (
          <video
            key={residence.video}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster={cover.src}
            aria-label={`${data.type} — ${r.completedCaption}`}
            className="absolute inset-0 h-full w-full object-cover object-center contrast-[0.97] saturate-[0.96]"
          >
            <source src={residence.video} type="video/mp4" />
          </video>
        ) : (
          <Img
            src={cover.src}
            alt={`${data.type} — ${r.completedCaption}`}
            sizes="100vw"
            priority
            className="absolute inset-0 h-full w-full object-cover object-center contrast-[0.97] saturate-[0.96]"
          />
        )}

        {/* Top scrim for transparent header legibility + quiet bottom scrim for editorial cover typography */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(22,16,13,0.48) 0%, rgba(22,16,13,0) 26%), linear-gradient(180deg, rgba(22,16,13,0) 48%, rgba(22,16,13,0.74) 100%)",
          }}
        />

        <div
          className="container-x relative z-10 flex w-full flex-col justify-end pb-14 pt-40 text-left md:flex-row md:items-end md:justify-between md:pb-20"
          style={{ textShadow: "0 2px 18px rgba(16, 11, 8, 0.42)" }}
        >
          <Reveal className="max-w-3xl">
            <p
              className={`font-editorial-sans text-[10.5px] font-medium text-[#EFE7DC]/85 ${
                isThai ? "tracking-[0.04em]" : "uppercase tracking-[0.26em]"
              }`}
            >
              {data.eyebrow}
            </p>
            <h1 className="mt-5 font-display text-[clamp(44px,6vw,84px)] font-light leading-[1.03] tracking-[-0.015em] text-[#FFFFFF]">
              {data.type}
            </h1>
            {data.subtitle && (
              <p className="mt-4 max-w-xl font-display text-[clamp(18px,1.9vw,25px)] font-light leading-[1.4] text-[#F5F0E3]/88">
                {data.subtitle}
              </p>
            )}
          </Reveal>

          {/* Tiny Sans Editorial Cover Metadata */}
          <Reveal delay={0.1} className="mt-8 md:mt-0 md:text-right">
            <p className="font-editorial-sans text-[10.5px] uppercase tracking-[0.26em] text-[#EFE7DC]/75">
              Place · Land · Architecture
            </p>
            <p className="mt-2 font-editorial-sans text-[11px] tracking-[0.14em] text-[#EFE7DC]/65">
              {isThai ? "แบบอ้างอิงทางสถาปัตยกรรม · เขาใหญ่" : "Architectural Reference · Khao Yai"}
            </p>
          </Reveal>
        </div>
      </section>

      {/* 2. NARRATIVE — 40% Editorial Copy with +40% Whitespace (Huge Serif Headline + Tiny Sans Metadata) */}
      <section
        className="border-b border-[#E2D8CC] py-28 md:py-40"
        data-testid={`residence-${residence.key}-introduction`}
      >
        <div className="container-x text-left">
          <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-20">
            <Reveal className="lg:col-span-5">
              <p className="eyebrow">{r.introEyebrow}</p>
              <h2 className="display-lg mt-5 text-[#2B2927]">{r.introHeading}</h2>
              <span aria-hidden="true" className="mt-8 block h-px w-10 bg-[#B08F5E]" />
            </Reveal>

            <Reveal
              delay={0.08}
              className="space-y-6 lg:col-span-6 lg:col-start-7"
              data-testid={`residence-${residence.key}-narrative`}
            >
              <p className="font-editorial-sans text-[16px] leading-[1.95] text-[#4A3B34] md:text-[17px]">
                {data.introduction || data.desc}
              </p>
              {narrativeParagraphs[0] && narrativeParagraphs[0] !== data.introduction && (
                <p className="font-editorial-sans text-[15px] leading-[1.9] text-[#5E5248]/90">
                  {narrativeParagraphs[0]}
                </p>
              )}
            </Reveal>
          </div>

          {/* Quiet Hairline Architectural Qualities (No Heavy Boxes) */}
          {highlights.length > 0 && (
            <div
              className="mt-20 border-t border-[#E2D8CC] pt-14 md:mt-24"
              data-testid={`residence-${residence.key}-highlights`}
            >
              <p className="eyebrow !text-[#625D58]">{r.highlightsEyebrow}</p>
              <div className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-12">
                {highlights.map((item, idx) => (
                  <Reveal
                    key={item.title}
                    delay={idx * 0.06}
                    y={14}
                    className="flex flex-col border-t border-[#B08F5E]/45 pt-6"
                  >
                    <span className="font-editorial-sans text-[10.5px] tracking-[0.24em] text-[#96763B]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <h3 className="mt-4 font-display text-[24px] font-light leading-[1.22] text-[#2B2927]">
                      {item.title}
                    </h3>
                    <p className="mt-3 font-editorial-sans text-[14px] leading-[1.8] text-[#5E5248]/85">
                      {item.detail}
                    </p>
                  </Reveal>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 3. PHOTOGRAPHY — 60% Visual Monograph Plates (Warm Morning Light · Stillness · Editorial Crop) */}
      {galleryPhotos.length > 0 && (
        <section
          className="border-b border-[#E2D8CC] py-28 md:py-40"
          data-testid={`residence-${residence.key}-photos`}
        >
          <div className="container-x text-left">
            <Reveal className="flex flex-wrap items-end justify-between gap-6">
              <div className="max-w-2xl">
                <p className="eyebrow">{r.galleryEyebrow}</p>
                <h2 className="display-lg mt-5 text-[#2B2927]">{r.galleryTitle}</h2>
              </div>
              <p className="font-editorial-sans text-[10.5px] uppercase tracking-[0.24em] text-[#7A6A58]">
                {String(galleryPhotos.length).padStart(2, "0")} {isThai ? "ภาพสถาปัตยกรรม" : "ARCHITECTURAL PLATES"}
              </p>
            </Reveal>

            <div className="mt-16 grid gap-12 md:grid-cols-2 md:gap-16">
              {galleryPhotos.map((p, i) => {
                const roomCap = r.photoCaps[p.cap];
                const caption = roomCap ? `${roomCap} · ${r.completedCaption}` : r.completedCaption;
                const isSingleOrLead = galleryPhotos.length === 1 || i === 0;
                return (
                  <ImageReveal
                    key={p.src}
                    delay={(i % 2) * 0.06}
                    className={isSingleOrLead ? "md:col-span-2" : ""}
                  >
                    <GalleryPlate
                      src={p.src}
                      caption={caption}
                      aspect={isSingleOrLead ? "aspect-[16/9]" : "aspect-[4/3]"}
                      sizes={isSingleOrLead ? "100vw" : "(min-width: 768px) 48vw, 100vw"}
                      objectPosition={p.objectPosition}
                      onOpen={() => setOpen({ src: p.src, caption: `${data.type} · ${caption}` })}
                      testid={`residence-${residence.key}-photo-${i}`}
                    />
                  </ImageReveal>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 4. INFORMATION — Confirmed Reference Data Only + Quiet Architectural Context */}
      <section
        className="border-b border-[#E2D8CC] bg-[#EFE7DC]/40 py-28 md:py-36"
        data-testid={`residence-${residence.key}-facts`}
      >
        <div className="container-x text-left">
          <div className="flex flex-wrap items-end justify-between gap-8">
            <Reveal className="max-w-2xl">
              <p className="eyebrow">{r.infoEyebrow}</p>
              <h2 className="display-lg mt-5 text-[#2B2927]">{r.infoTitle}</h2>
            </Reveal>
            <Reveal delay={0.08} className="flex flex-wrap items-center gap-8">
              <Link to={to("/enquiry?interest=viewing")} className="link-line inline-flex items-center gap-2">
                <span>{isThai ? "นัดหมายเข้าชม →" : "Private Viewing →"}</span>
              </Link>
            </Reveal>
          </div>

          {referenceFields.length > 0 && (
            <dl className="mt-14 grid grid-cols-2 border-y border-[#E2D8CC] sm:grid-cols-3 lg:grid-cols-5">
              {referenceFields.map((field, idx) => (
                <div
                  key={field.label}
                  className={`py-8 ${
                    idx > 0 ? "lg:border-l lg:border-[#E2D8CC] lg:pl-7" : ""
                  } ${idx % 2 === 1 ? "border-l border-[#E2D8CC] pl-6 sm:pl-7 lg:pl-7" : "pr-6"} ${
                    idx >= 2 ? "border-t border-[#E2D8CC] lg:border-t-0" : ""
                  }`}
                >
                  <dt className="font-editorial-sans text-[11px] uppercase tracking-[0.16em] text-[#7A6A58]">
                    {field.label}
                  </dt>
                  <dd className="mt-3 font-display text-[28px] font-light tabular-nums text-[#2B2927] sm:text-[34px]">
                    {field.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}

          <p
            className="mt-10 max-w-3xl border-l border-[#B08F5E] pl-5 font-editorial-sans text-[13.5px] leading-[1.85] text-[#5E5248]"
            data-testid="architectural-disclaimer"
          >
            {r.infoDisclaimer}
          </p>
        </div>
      </section>

      {/* 5. RELATED REFERENCES — All Four Architectural References (Creston I–IV) */}
      <section
        className="border-b border-[#E2D8CC] py-28 md:py-36"
        data-testid={`residence-${residence.key}-related`}
      >
        <div className="container-x text-left">
          <Reveal className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">{r.relatedEyebrow}</p>
              <h2 className="display-lg mt-5 text-[#2B2927]">{r.relatedTitle}</h2>
            </div>
            <Link to={to("/collections")} className="link-line inline-flex items-center gap-2">
              <span>{t.cta?.backCollections ?? r.all}</span>
            </Link>
          </Reveal>

          <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {RESIDENCES.map((item) => {
              const itemData = t.residencesData[item.key];
              const itemCover = coverOf(item);
              const isCurrent = item.key === residence.key;

              if (isCurrent) {
                return (
                  <div
                    key={item.key}
                    aria-current="page"
                    aria-disabled="true"
                    className="flex cursor-default flex-col opacity-60"
                    data-testid={`related-reference-${item.key}-current`}
                  >
                    <div className="aspect-[3/2] w-full overflow-hidden bg-[#EFE7DC]">
                      <Img
                        src={itemCover.src}
                        alt={itemData.type}
                        sizes="(min-width: 1024px) 22vw, 50vw"
                        className="h-full w-full object-cover grayscale-[20%]"
                      />
                    </div>
                    <p className="mt-5 font-editorial-sans text-[10.5px] font-medium uppercase tracking-[0.2em] text-[#96763B]">
                      {r.currentLabel}
                    </p>
                    <p className="mt-1.5 font-display text-[26px] font-light text-[#2B2927]">
                      {itemData.type}
                    </p>
                  </div>
                );
              }

              return (
                <Link
                  key={item.key}
                  to={to(`/collections/${item.slug}`)}
                  className="group flex flex-col"
                  data-testid={`related-reference-${item.key}-link`}
                >
                  <div className="aspect-[3/2] w-full overflow-hidden bg-[#EFE7DC]">
                    <Img
                      src={itemCover.src}
                      alt={itemData.type}
                      sizes="(min-width: 1024px) 22vw, 50vw"
                      className="h-full w-full object-cover transition-transform duration-500 ease-estate group-hover:scale-[1.02]"
                    />
                  </div>
                  <p className="mt-5 font-editorial-sans text-[10.5px] uppercase tracking-[0.18em] text-[#7A6A58]">
                    {itemData.eyebrow}
                  </p>
                  <p className="mt-1.5 font-display text-[26px] font-light text-[#2B2927] transition-colors duration-300 group-hover:text-[#96763B]">
                    {itemData.type}
                  </p>
                  <span className="link-line mt-4 inline-flex w-fit">
                    {isThai ? "ดูรายละเอียด →" : "Explore →"}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. CONDITIONAL BLOCK — Creston IV ONLY (Plot A1 Appointment-Only Interior Viewing) */}
      {residence.key === "d" && r.crestonIvPlotNote && (
        <section
          className="bg-[#EFE7DC] py-14 md:py-16"
          data-testid="creston-iv-plot-a1-notice"
        >
          <div className="container-x flex flex-col items-start justify-between gap-6 border-l-2 border-[#B08F5E] pl-6 text-left md:flex-row md:items-center">
            <div>
              <p className="eyebrow">{r.crestonIvPlotNote.eyebrow}</p>
              <p className="mt-2 font-display text-[26px] font-light leading-snug text-[#3E342C] sm:text-[30px]">
                {r.crestonIvPlotNote.headline}
              </p>
              <p className="mt-1.5 font-editorial-sans text-[15px] leading-[1.75] text-[#5E5248]">
                {r.crestonIvPlotNote.body}
              </p>
            </div>
            <Link
              to={to("/enquiry?interest=viewing")}
              className="inline-flex shrink-0 items-center justify-center bg-[#81736A] px-7 py-3.5 font-editorial-sans text-[13.5px] font-medium tracking-[0.12em] text-[#F7F2EA] transition-colors duration-300 hover:bg-[#6E6058]"
            >
              {r.crestonIvPlotNote.cta}
            </Link>
          </div>
        </section>
      )}

      {/* 9. VISIT & FOOTER — Rendered directly below by global Footer (#private-viewing) */}
      <Lightbox image={open} onClose={() => setOpen(null)} />
    </div>
  );
}
