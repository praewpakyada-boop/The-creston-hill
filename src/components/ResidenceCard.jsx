import { Link } from "react-router-dom";
import { useReducedMotion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { useMedia } from "@/context/MediaContext";
import { VisualSlotBadge, EmptySlotAdminPlaceholder, buildCropStyle } from "@/components/media/EditableMedia";
import Img from "@/components/Img";
import { ImageReveal } from "@/components/motion";
import { coverOf } from "@/data/estate";

// Completed architectural reference card matching the clean editorial .rcard layout
// with real completed photography, 4-column spec strip, non-sales disclaimer, and detail link.
export default function ResidenceCard({
  residence,
  aspect = "aspect-[3/2]",
  sizes = "(min-width: 1024px) 46vw, 100vw",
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
      className="group flex flex-col border border-[#D8D0C5] bg-gradient-to-b from-[#FAF6EF] to-[#F3ECE2] p-4 text-left shadow-[0_24px_60px_-38px_rgba(74,59,52,0.22)] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 hover:border-[#C4AD8A] hover:shadow-[0_32px_72px_-36px_rgba(74,59,52,0.3)] sm:p-5"
      data-testid={`residence-card-${residence.key}`}
    >
      <Link
        to={to(`/collections/${residence.slug}`)}
        className="group block"
        data-cursor="explore"
        data-cursor-label="VIEW"
      >
        <figure>
          {resolved.empty || !resolved.src ? (
            visualEditMode ? (
              <EmptySlotAdminPlaceholder slotId={slotId} className={aspect} />
            ) : null
          ) : (
            <ImageReveal y={14} scale={1.02} className={`relative overflow-hidden bg-[#EFE7DC] ${aspect}`}>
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
        </figure>

        <p
          className={`mt-5 font-editorial-sans text-[13px] font-normal text-[#6E6258] ${
            isThai ? "tracking-[0.02em]" : "uppercase tracking-[0.16em]"
          }`}
        >
          {data.eyebrow}
        </p>

        <div className="mt-2 flex items-baseline justify-between gap-4">
          <h3 className="font-display text-[clamp(30px,3.2vw,42px)] font-light leading-[1.2] text-[#3E342C] transition-colors duration-300 group-hover:text-[#5D4B43]">
            {data.type}
          </h3>
          <span className="font-display text-lg font-light tracking-[0.12em] text-[#625D58]">
            {residence.roman}
          </span>
        </div>

        <p className="mt-3 max-w-[38ch] font-editorial-sans text-[15.5px] leading-[1.75] text-[#5E5248]">
          {data.desc}
        </p>
      </Link>

      {/* 4-Column Confirmed Reference Specs */}
      <dl className="mt-5 grid grid-cols-2 border-y border-[#E2D8CC] sm:grid-cols-4">
        {specs.map((spec, idx) => (
          <div
            key={spec.label}
            className={`py-3 ${idx % 2 === 1 ? "border-l border-[#E2D8CC] pl-3" : "pr-3"} ${
              idx >= 2 ? "border-t border-[#E2D8CC] sm:border-l sm:border-t-0 sm:pl-3" : ""
            } ${idx < 3 ? "sm:pr-3" : ""}`}
          >
            <dt className="font-editorial-sans text-[12.5px] text-[#6E6258]">{spec.label}</dt>
            <dd className="mt-0.5 font-editorial-sans text-[15px] font-medium tabular-nums text-[#3E342C]">
              {spec.value}
            </dd>
          </div>
        ))}
      </dl>

      {/* Gold-Bordered Non-Sales Reference Disclaimer */}
      <p className="mt-4 border-l border-[#C4AD8A] pl-3.5 font-editorial-sans text-[13.5px] leading-[1.7] text-[#6E6258]">
        {t.residences.imageryNote}
      </p>

      {/* Footer Row: Creston IV Appointment Notice + Live Detail Link */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-1">
        {residence.key === "d" ? (
          <span className="font-editorial-sans text-[13.5px] font-medium text-[#3E342C]">
            {t.residence.crestonIvInteriorViewing}
          </span>
        ) : (
          <span />
        )}
        <Link
          to={to(`/collections/${residence.slug}`)}
          className="link-line inline-flex items-center gap-2"
        >
          <span>{data.viewCta}</span>
        </Link>
      </div>
    </article>
  );
}
