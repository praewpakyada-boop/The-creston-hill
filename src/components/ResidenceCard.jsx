import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { m, useReducedMotion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { useMedia } from "@/context/MediaContext";
import { VisualSlotBadge, EmptySlotAdminPlaceholder, buildCropStyle } from "@/components/media/EditableMedia";
import Img from "@/components/Img";
import { ImageReveal } from "@/components/motion";
import { coverOf } from "@/data/estate";

// Billion-baht architectural monograph plate: borderless widescreen media paired
// with alternating asymmetric editorial typography and a clean hairline spec row.
export default function ResidenceCard({
  residence,
  index = 0,
  aspect = "aspect-[16/10]",
  sizes = "(min-width: 1024px) 56vw, 100vw",
}) {
  const { lang, t, to } = useLanguage();
  const { resolveSlot, visualEditMode } = useMedia();
  const reduce = useReducedMotion();
  const isThai = lang === "th";
  const data = t.residencesData[residence.key];
  const cover = coverOf(residence);
  const slotId = `${residence.slug}.card.media`;
  const resolved = resolveSlot(slotId, lang, {
    kind: residence.video ? "video" : "image",
    src: residence.video || cover.src,
    poster: cover.src,
    alt: `${data.type} — ${t.residence.completedCaption}`,
  });
  const mediaStyle = buildCropStyle(resolved);
  const bedrooms = residence.masters + 2;
  const bathrooms = `${residence.masters + 2} + 1`;
  const mediaRight = index % 2 === 1;

  const specs = [
    {
      label: isThai ? "พื้นที่ใช้สอย" : "Reference Area",
      value: `${residence.area} ${t.common.sqm}`,
    },
    {
      label: isThai ? "ห้องนอน" : "Bedrooms",
      value: String(bedrooms),
    },
    {
      label: isThai ? "ห้องน้ำ" : "Bathrooms",
      value: bathrooms,
    },
    {
      label: isThai ? "ที่จอดรถ" : "Parking",
      value: residence.garage,
    },
  ];

  return (
    <article
      className="group grid grid-cols-1 items-center gap-8 text-left lg:grid-cols-12 lg:gap-14"
      data-testid={`residence-card-${residence.key}`}
    >
      <Link
        to={to(`/collections/${residence.slug}`)}
        className={`block lg:col-span-7 ${mediaRight ? "lg:order-2" : "lg:order-1"}`}
        data-cursor="explore"
        data-cursor-label="VIEW"
      >
        <figure>
          <m.div layoutId={reduce ? undefined : `creston-plate-${residence.slug}`}>
            {resolved.empty || !resolved.src ? (
              visualEditMode ? (
                <EmptySlotAdminPlaceholder slotId={slotId} className={aspect} />
              ) : null
            ) : (
              <ImageReveal y={16} scale={1.02} className={`relative overflow-hidden bg-[#EFE7DC] ${aspect}`}>
              {resolved.kind === "video" && !reduce ? (
                <video
                  key={resolved.src}
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  poster={resolved.poster || cover.src}
                  aria-label={resolved.alt || `${data.type} — ${t.residence.completedCaption}`}
                  style={mediaStyle}
                  className="h-full w-full object-cover transition-transform duration-[1800ms] ease-estate group-hover:scale-[1.03]"
                >
                  <source src={resolved.src} type={resolved.mime || "video/mp4"} />
                </video>
              ) : (
                <Img
                  src={resolved.kind === "video" ? resolved.poster || cover.src : resolved.src}
                  alt={resolved.alt || `${data.type} — ${t.residence.completedCaption}`}
                  sizes={sizes}
                  style={mediaStyle}
                  className="h-full w-full object-cover transition-transform duration-[1800ms] ease-estate group-hover:scale-[1.03]"
                />
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-walnut/8 opacity-0 transition-opacity duration-[600ms] ease-estate group-hover:opacity-100"
              />
              <VisualSlotBadge slotId={slotId} position="top-right" />
            </ImageReveal>
          )}
          </m.div>
        </figure>
      </Link>

      <div className={`flex flex-col lg:col-span-5 ${mediaRight ? "lg:order-1 lg:pr-4" : "lg:order-2 lg:pl-4"}`}>
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="block h-px w-7 bg-[#C4AD8A]" />
            <p
              className={`font-editorial-sans text-[12px] font-normal text-[#7B6D60] ${
                isThai ? "tracking-[0.03em]" : "uppercase tracking-[0.2em]"
              }`}
            >
              {data.eyebrow}
            </p>
          </div>
          <span className="font-display text-[22px] font-light tracking-[0.14em] text-[#A89274]">
            {residence.roman}
          </span>
        </div>

        <Link to={to(`/collections/${residence.slug}`)} className="mt-4 inline-block">
          <h3 className="font-display text-[clamp(34px,3.6vw,50px)] font-light leading-[1.12] tracking-[-0.01em] text-[#3E342C] transition-colors duration-300 group-hover:text-[#6B5647]">
            {data.type}
          </h3>
        </Link>

        <p className="mt-4 max-w-[40ch] font-editorial-sans text-[15.5px] leading-[1.82] text-[#5E5248]">
          {data.desc}
        </p>

        {/* Minimalist Hairline Architectural Reference Specs */}
        <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-[#D8D0C5] pt-6 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
          {specs.map((spec) => (
            <div key={spec.label}>
              <dt
                className={`font-editorial-sans text-[11px] text-[#847568] ${
                  isThai ? "tracking-[0.02em]" : "uppercase tracking-[0.12em]"
                }`}
              >
                {spec.label}
              </dt>
              <dd className="mt-1.5 font-display text-[20px] font-light tabular-nums leading-none text-[#3E342C]">
                {spec.value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#D8D0C5]/60 pt-6">
          <Link
            to={to(`/collections/${residence.slug}`)}
            className="link-line inline-flex items-center gap-2.5"
          >
            <span>{data.viewCta}</span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
          </Link>
          {residence.key === "d" && (
            <span className="font-editorial-sans text-[12.5px] tracking-[0.02em] text-[#7B6D60]">
              {t.residence.crestonIvInteriorViewing}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
