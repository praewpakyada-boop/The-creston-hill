import { Link } from "react-router-dom";
import { useReducedMotion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { useMedia } from "@/context/MediaContext";
import { VisualSlotBadge, EmptySlotAdminPlaceholder, buildCropStyle } from "@/components/media/EditableMedia";
import Img from "@/components/Img";
import { ImageReveal } from "@/components/motion";

/**
 * Completed architectural reference monograph card (Creston I–IV).
 * Uses Architectural Grade 01 luminous plates, square-edged 0px framing,
 * Limestone hairlines, champagne diamond ornaments, 4-column specs and mandatory disclaimer.
 */
export default function ResidenceCard({
  residence,
  aspect = "aspect-[16/10]",
  sizes = "(min-width: 1024px) 46vw, 100vw",
}) {
  const { lang, t, to } = useLanguage();
  const { resolveSlot, visualEditMode } = useMedia();
  const reduce = useReducedMotion();
  const isThai = lang === "th";
  const data = t.residencesData[residence.key];
  const slotId = `${residence.slug}.card.media`;
  const resolved = resolveSlot(slotId, lang, {
    alt: `${data.type} — ${t.residence.completedCaption}`,
  });
  const mediaStyle = buildCropStyle(resolved);
  const fallbackPoster = resolved.poster || residence.exterior;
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
      className="group flex flex-col border border-[#D8D0C5] bg-[#F7F2EA] p-5 text-left transition-colors duration-400 hover:border-[#C4AD8A] sm:p-6"
      data-testid={`residence-card-${residence.key}`}
    >
      <Link
        to={to(`/collections/${residence.slug}`)}
        className="group block"
        data-cursor="explore"
        data-cursor-label="VIEW"
      >
        <figure className="heritage-plate">
          {resolved.empty || !resolved.src ? (
            visualEditMode ? (
              <EmptySlotAdminPlaceholder slotId={slotId} className={aspect} />
            ) : null
          ) : (
            <ImageReveal y={10} scale={1.01} className={`relative overflow-hidden border border-[#D8D0C5]/80 bg-[#EFE7DC] ${aspect}`}>
              {resolved.kind === "video" && !reduce ? (
                <video
                  key={resolved.src}
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  poster={fallbackPoster}
                  aria-label={resolved.alt || `${data.type} — ${t.residence.completedCaption}`}
                  style={mediaStyle}
                  className="heritage-arch-plate-img h-full w-full object-cover transition-transform duration-[750ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02]"
                >
                  <source src={resolved.src} type={resolved.mime || "video/mp4"} />
                </video>
              ) : (
                <Img
                  src={resolved.kind === "video" ? fallbackPoster : resolved.src}
                  alt={resolved.alt || `${data.type} — ${t.residence.completedCaption}`}
                  sizes={sizes}
                  style={mediaStyle}
                  className="heritage-arch-plate-img h-full w-full object-cover transition-transform duration-[750ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02]"
                />
              )}
              <VisualSlotBadge slotId={slotId} position="top-right" />
            </ImageReveal>
          )}
          <figcaption
            className={`mt-2.5 flex items-center gap-2 font-editorial-sans text-[#625D58] ${
              isThai ? "text-[11.5px] tracking-normal" : "text-[9.5px] uppercase tracking-[0.18em]"
            }`}
          >
            <span aria-hidden="true" className="block bg-[#C4AD8A] editorial-diamond editorial-diamond--small" />
            <span>{t.residence.completedCaption}</span>
          </figcaption>
        </figure>

        <p
          className={`mt-5 font-editorial-sans text-[12px] font-normal text-[#625D58] ${
            isThai ? "tracking-normal" : "uppercase tracking-[0.18em]"
          }`}
        >
          {data.eyebrow}
        </p>

        <div className="mt-2 flex items-baseline justify-between gap-4">
          <h3 className="font-display text-[clamp(30px,3.2vw,42px)] font-light leading-[1.16] text-[#4A3B34] transition-colors duration-300 group-hover:text-[#5D4B43]">
            {data.type}
          </h3>
          <span className="font-display text-lg font-light tracking-[0.12em] text-[#81736A]">
            {residence.roman}
          </span>
        </div>

        <p className="mt-3 max-w-[40ch] font-editorial-sans text-[15px] leading-[1.78] text-[#625D58]">
          {data.desc}
        </p>
      </Link>

      {/* 4-Column Confirmed Reference Specs */}
      <dl className="mt-6 grid grid-cols-2 border-y border-[#D8D0C5] sm:grid-cols-4">
        {specs.map((spec, idx) => (
          <div
            key={spec.label}
            className={`py-3 ${idx % 2 === 1 ? "border-l border-[#D8D0C5] pl-3" : "pr-3"} ${
              idx >= 2 ? "border-t border-[#D8D0C5] sm:border-l sm:border-t-0 sm:pl-3" : ""
            } ${idx < 3 ? "sm:pr-3" : ""}`}
          >
            <dt className="font-editorial-sans text-[12px] text-[#625D58]">{spec.label}</dt>
            <dd className="mt-0.5 font-editorial-sans text-[15px] font-medium tabular-nums text-[#4A3B34]">
              {spec.value}
            </dd>
          </div>
        ))}
      </dl>

      {/* Champagne-Bordered Non-Sales Reference Disclaimer */}
      <p className="mt-4 border-l border-[#C4AD8A] pl-3.5 font-editorial-sans text-[13px] leading-[1.72] text-[#625D58]">
        {t.residences.imageryNote}
      </p>

      {/* Footer Row: Creston IV Appointment Notice + Live Detail Link */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-1">
        {residence.key === "d" ? (
          <span className="font-editorial-sans text-[13px] font-medium text-[#4A3B34]">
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
