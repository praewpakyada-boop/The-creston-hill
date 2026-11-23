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
          className={`${aspect} w-full object-cover transition-transform duration-[1400ms] ease-estate group-hover:scale-[1.03]`}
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
      {/* 1. HERO — Full-Bleed Looping Video Behind Transparent Header */}
      <section
        className="relative flex min-h-[88svh] w-full items-end overflow-hidden bg-[#1C1612] text-[#F5F0E3]"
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
            className="absolute inset-0 h-full w-full object-cover object-center"
          >
            <source src={residence.video} type="video/mp4" />
          </video>
        ) : (
          <Img
            src={cover.src}
            alt={`${data.type} — ${r.completedCaption}`}
            sizes="100vw"
            priority
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        )}

        {/* Top scrim for transparent header legibility + bottom-left scrim for residence title */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(22,16,13,0.52) 0%, rgba(22,16,13,0) 28%), linear-gradient(180deg, rgba(22,16,13,0) 46%, rgba(22,16,13,0.78) 100%)",
          }}
        />

        <div
          className="container-x relative z-10 w-full pb-12 pt-36 text-left md:pb-16"
          style={{ textShadow: "0 2px 16px rgba(16, 11, 8, 0.45)" }}
        >
          <Reveal>
            <p
              className={`font-editorial-sans text-[12px] font-medium text-[#EFE7DC]/95 ${
                isThai ? "tracking-[0.04em]" : "uppercase tracking-[0.22em]"
              }`}
            >
              {data.eyebrow}
            </p>
            <h1 className="mt-4 font-display text-[clamp(36px,4.6vw,62px)] font-light leading-[1.08] tracking-[0.01em] text-[#FFFFFF]">
              {data.type}
            </h1>
            {data.subtitle && (
              <p className="mt-3 max-w-2xl font-display text-[clamp(19px,2vw,26px)] font-light leading-[1.38] text-[#F5F0E3]/92">
                {data.subtitle}
              </p>
            )}
          </Reveal>
        </div>
      </section>

      {/* 2. INTRODUCTION — Reference Overview (Concept, Context & Ground — Zero Specs or Numbers) */}
      <section
        className="border-b border-[#E2D8CC] py-20 md:py-28"
        data-testid={`residence-${residence.key}-introduction`}
      >
        <div className="container-x grid items-start gap-8 text-left lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <p className="eyebrow">{r.introEyebrow}</p>
            <h2 className="display-md mt-4 text-[#3E342C]">{r.introHeading}</h2>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-6 lg:col-start-7">
            <p className="font-editorial-sans text-[16px] leading-[1.9] text-[#5E5248] md:text-[17px]">
              {data.introduction || data.desc}
            </p>
          </Reveal>
        </div>
      </section>

      {/* 3. ARCHITECTURAL HIGHLIGHTS — 4 Residence-Specific Qualities */}
      {highlights.length > 0 && (
        <section
          className="border-b border-[#E2D8CC] bg-[#EFE7DC]/55 py-20 md:py-28"
          data-testid={`residence-${residence.key}-highlights`}
        >
          <div className="container-x text-left">
            <Reveal className="max-w-2xl">
              <p className="eyebrow">{r.highlightsEyebrow}</p>
              <h2 className="display-md mt-4 text-[#3E342C]">{r.highlightsTitle}</h2>
            </Reveal>

            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {highlights.map((item, idx) => (
                <Reveal
                  key={item.title}
                  delay={idx * 0.06}
                  y={16}
                  className="flex flex-col border-t border-[#B08F5E]/60 bg-[#F7F2EA] p-6 sm:p-7"
                >
                  <span className="font-editorial-sans text-[11px] tracking-[0.2em] text-[#96763B]">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-4 font-display text-[26px] font-light leading-[1.2] text-[#3E342C]">
                    {item.title}
                  </h3>
                  <p className="mt-3 font-editorial-sans text-[14.5px] leading-[1.75] text-[#5E5248]">
                    {item.detail}
                  </p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. GALLERY — Completed Architectural Plates (Placed Before Design Narrative) */}
      {galleryPhotos.length > 0 && (
        <section
          className="border-b border-[#E2D8CC] py-20 md:py-28"
          data-testid={`residence-${residence.key}-photos`}
        >
          <div className="container-x text-left">
            <Reveal className="max-w-2xl">
              <p className="eyebrow">{r.galleryEyebrow}</p>
              <h2 className="display-md mt-4 text-[#3E342C]">{r.galleryTitle}</h2>
            </Reveal>

            <div className="mt-12 grid gap-10 md:grid-cols-2 md:gap-12">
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

      {/* 5. DESIGN NARRATIVE — Relationship Between Architecture and Place */}
      {narrativeParagraphs.length > 0 && (
        <section
          className="border-b border-[#E2D8CC] py-20 md:py-28"
          data-testid={`residence-${residence.key}-narrative`}
        >
          <div className="container-x grid items-start gap-8 text-left lg:grid-cols-12 lg:gap-16">
            <Reveal className="lg:col-span-5">
              <p className="eyebrow">{r.narrativeEyebrow}</p>
              <h2 className="display-md mt-4 text-[#3E342C]">{r.narrativeTitle}</h2>
            </Reveal>
            <Reveal delay={0.08} className="space-y-6 lg:col-span-6 lg:col-start-7">
              {narrativeParagraphs.map((paragraph, idx) => (
                <p
                  key={idx}
                  className="font-editorial-sans text-[15.5px] leading-[1.9] text-[#5E5248] md:text-[16.5px]"
                >
                  {paragraph}
                </p>
              ))}
            </Reveal>
          </div>
        </section>
      )}

      {/* 6. REFERENCE INFORMATION — Confirmed Data Only + Standard Non-Sales Disclaimer */}
      <section
        className="border-b border-[#E2D8CC] bg-[#EFE7DC]/40 py-20 md:py-24"
        data-testid={`residence-${residence.key}-facts`}
      >
        <div className="container-x text-left">
          <Reveal className="max-w-2xl">
            <p className="eyebrow">{r.infoEyebrow}</p>
            <h2 className="display-md mt-4 text-[#3E342C]">{r.infoTitle}</h2>
          </Reveal>

          {referenceFields.length > 0 && (
            <dl className="mt-10 grid grid-cols-2 border-y border-[#E2D8CC] sm:grid-cols-3 lg:grid-cols-5">
              {referenceFields.map((field, idx) => (
                <div
                  key={field.label}
                  className={`py-6 ${
                    idx > 0 ? "lg:border-l lg:border-[#E2D8CC] lg:pl-6" : ""
                  } ${idx % 2 === 1 ? "border-l border-[#E2D8CC] pl-5 sm:pl-6 lg:pl-6" : "pr-5"} ${
                    idx >= 2 ? "border-t border-[#E2D8CC] lg:border-t-0" : ""
                  }`}
                >
                  <dt className="font-editorial-sans text-[12.5px] text-[#6E6258]">{field.label}</dt>
                  <dd className="mt-2 font-display text-[26px] font-light tabular-nums text-[#3E342C] sm:text-[30px]">
                    {field.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}

          <p
            className="mt-8 max-w-3xl border-l-2 border-[#B08F5E] pl-5 font-editorial-sans text-[14px] leading-[1.8] text-[#5E5248]"
            data-testid="architectural-disclaimer"
          >
            {r.infoDisclaimer}
          </p>
        </div>
      </section>

      {/* 7. RELATED REFERENCES — All Four References (Current Page Disabled, Other 3 Clickable) */}
      <section
        className="border-b border-[#E2D8CC] py-20 md:py-28"
        data-testid={`residence-${residence.key}-related`}
      >
        <div className="container-x text-left">
          <Reveal className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">{r.relatedEyebrow}</p>
              <h2 className="display-md mt-4 text-[#3E342C]">{r.relatedTitle}</h2>
            </div>
            <Link to={to("/collections")} className="link-line inline-flex items-center gap-2">
              <span>{t.cta?.backCollections ?? r.all}</span>
            </Link>
          </Reveal>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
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
                    className="flex cursor-default flex-col border border-[#B08F5E]/55 bg-[#EFE7DC]/60 p-4 opacity-70"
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
                    <p className="mt-4 font-editorial-sans text-[11px] font-medium tracking-[0.16em] text-[#96763B]">
                      {r.currentLabel}
                    </p>
                    <p className="mt-1 font-display text-[26px] font-light text-[#3E342C]">
                      {itemData.type}
                    </p>
                    {itemData.subtitle && (
                      <p className="mt-1.5 font-editorial-sans text-[13px] leading-[1.6] text-[#6E6258]">
                        {itemData.subtitle}
                      </p>
                    )}
                  </div>
                );
              }

              return (
                <Link
                  key={item.key}
                  to={to(`/collections/${item.slug}`)}
                  className="group flex flex-col border border-[#E2D8CC] bg-[#F7F2EA] p-4 transition-colors duration-300 hover:border-[#B08F5E]"
                  data-testid={`related-reference-${item.key}-link`}
                >
                  <div className="aspect-[3/2] w-full overflow-hidden bg-[#EFE7DC]">
                    <Img
                      src={itemCover.src}
                      alt={itemData.type}
                      sizes="(min-width: 1024px) 22vw, 50vw"
                      className="h-full w-full object-cover transition-transform duration-[1200ms] ease-estate group-hover:scale-[1.04]"
                    />
                  </div>
                  <p className="mt-4 font-editorial-sans text-[11px] tracking-[0.14em] text-[#6E6258]">
                    {itemData.eyebrow}
                  </p>
                  <p className="mt-1 font-display text-[26px] font-light text-[#3E342C] transition-colors duration-300 group-hover:text-[#96763B]">
                    {itemData.type}
                  </p>
                  {itemData.subtitle && (
                    <p className="mt-1.5 font-editorial-sans text-[13px] leading-[1.6] text-[#5E5248]">
                      {itemData.subtitle}
                    </p>
                  )}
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
