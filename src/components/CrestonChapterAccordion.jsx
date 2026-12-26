import { useCallback, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { useMedia } from "@/context/MediaContext";
import Img from "@/components/Img";
import { VisualSlotBadge, buildCropStyle } from "@/components/media/EditableMedia";
import { EDITORIAL_EASE } from "@/lib/editorialMotion";
import { RESIDENCES, coverOf } from "@/data/estate";

const ROMAN_NUMERALS = ["I", "II", "III", "IV"];

/**
 * Per-asset non-destructive editorial focal & framing defaults.
 * Preserves full rooflines, straight vertical proportions and surrounding Khao Yai landscape
 * while gently reducing excessive foreground driveway/road coverage.
 */
const ARCH_EDITORIAL_FRAMING = {
  "creston-i": { desktopPos: "50% 34%", mobilePos: "50% 32%" },
  "creston-ii": { desktopPos: "50% 32%", mobilePos: "50% 30%" },
  "creston-iii": { desktopPos: "50% 30%", mobilePos: "50% 28%" },
  "creston-iv": { desktopPos: "52% 42%", mobilePos: "52% 40%" },
};

/**
 * Heritage Editorial four-panel architectural accordion for Creston I–IV.
 * - Desktop: wide monograph expanded panel (preserves entire roofline & side wings without harsh crop)
 *   paired with three restrained Roman-numeral architectural book spines.
 * - Tablet & Mobile: square-edged 16:10 editorial plates with accessible touch/keyboard expansion.
 * - Non-destructive luminous architectural colour grading + mandatory architectural-reference caption.
 */
export default function CrestonChapterAccordion() {
  const { lang, t, to } = useLanguage();
  const { resolveSlot } = useMedia();
  const reduce = useReducedMotion();
  const isThai = lang === "th";
  const [activeIdx, setActiveIdx] = useState(0);
  const desktopRefs = useRef([]);

  const handleDesktopKeyDown = useCallback(
    (e, index) => {
      const count = RESIDENCES.length;
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setActiveIdx(index);
        return;
      }
      let next = null;
      if (e.key === "ArrowRight") next = (index + 1) % count;
      else if (e.key === "ArrowLeft") next = (index - 1 + count) % count;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = count - 1;
      if (next !== null) {
        e.preventDefault();
        setActiveIdx(next);
        desktopRefs.current[next]?.focus();
      }
    },
    [],
  );

  const buildArchitecturalImageStyle = (cardMedia, slug, mobile = false) => {
    const base = buildCropStyle(cardMedia) || {};
    const hasCustomFocal =
      cardMedia?.focal &&
      (cardMedia.focal.x !== 50 || cardMedia.focal.y !== 50);
    const framing = ARCH_EDITORIAL_FRAMING[slug] || { desktopPos: "50% 34%", mobilePos: "50% 32%" };
    return {
      ...base,
      objectPosition: hasCustomFocal
        ? base.objectPosition
        : mobile
          ? framing.mobilePos
          : framing.desktopPos,
    };
  };

  return (
    <div data-testid="creston-chapter-accordion">
      {/* Desktop Horizontal Architectural Monograph Accordion */}
      <div
        role="region"
        aria-label={isThai ? "แบบอ้างอิงทางสถาปัตยกรรม Creston I ถึง IV" : "Creston I to IV architectural references"}
        className="hidden h-[520px] w-full overflow-hidden border-y border-[#D8D0C5] bg-[#EFE7DC] lg:flex xl:h-[580px]"
      >
        {RESIDENCES.map((res, i) => {
          const isOpen = activeIdx === i;
          const info = t.residencesData[res.key];
          const cover = coverOf(res);
          const cardSlotId = `home.architecture.${res.slug}`;
          const cardMedia = resolveSlot(cardSlotId, lang);
          const cardImgSrc = cardMedia.empty
            ? null
            : cardMedia.kind === "video"
              ? cardMedia.poster || cover.src
              : cardMedia.src || cover.src;
          const roman = ROMAN_NUMERALS[i] || String(i + 1);
          const chapterNum = String(i + 1).padStart(2, "0");
          const panelId = `creston-desktop-panel-${res.slug}`;

          return (
            <div
              key={res.key}
              ref={(el) => {
                desktopRefs.current[i] = el;
              }}
              id={panelId}
              role="button"
              tabIndex={0}
              aria-expanded={isOpen}
              aria-label={`${info.type} — ${t.residence.completedCaption}`}
              onClick={() => setActiveIdx(i)}
              onKeyDown={(e) => handleDesktopKeyDown(e, i)}
              style={{
                flexGrow: isOpen ? 6.4 : 0.68,
                flexBasis: 0,
              }}
              className={`group relative flex h-full cursor-pointer overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#4A3B34] ${
                i > 0 ? "border-l border-[#D8D0C5]" : ""
              } ${
                reduce
                  ? ""
                  : "transition-[flex-grow,background-color] duration-[700ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
              } ${isOpen ? "bg-[#EFE7DC]" : "bg-[#EFE7DC] hover:bg-[#E7DDD0]"}`}
              data-testid={`chapter-panel-${res.slug}`}
            >
              {/* Expanded Luminous Architectural Editorial Plate */}
              <div
                className={`absolute inset-0 transition-opacity duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isOpen ? "opacity-100" : "pointer-events-none opacity-0"
                }`}
              >
                {cardImgSrc && (
                  <Img
                    src={cardImgSrc}
                    alt={cardMedia.alt || `${info.type} — ${t.residence.completedCaption}`}
                    sizes="(min-width: 1280px) 76vw, 72vw"
                    data-arch-grade={res.slug}
                    style={buildArchitecturalImageStyle(cardMedia, res.slug, false)}
                    className={`heritage-arch-plate-img h-full w-full object-cover transition-transform duration-[760ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isOpen || reduce ? "scale-100" : "scale-[1.015]"
                    }`}
                  />
                )}

                {/* Soft Natural Daylight Upper Mist Veil + Warm Walnut Architectural Caption Scrim (Zero Crushed Blacks) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(247,242,234,0.14) 0%, rgba(247,242,234,0.03) 30%, rgba(58,46,40,0.03) 62%, rgba(58,46,40,0.62) 100%)",
                  }}
                />
                <VisualSlotBadge slotId={cardSlotId} position="top-right" />

                {/* Expanded Top Monograph Metadata Bar */}
                <div className="absolute inset-x-0 top-0 flex items-center justify-between px-8 py-5 text-[#F7F2EA]">
                  <span
                    className={`inline-flex items-center gap-2.5 border border-[#F7F2EA]/35 bg-[#4A3B34]/45 px-3 py-1 font-editorial-sans text-[#F7F2EA] backdrop-blur-[3px] ${
                      isThai ? "text-[11.5px] tracking-normal" : "text-[9.5px] uppercase tracking-[0.2em]"
                    }`}
                  >
                    <span aria-hidden="true" className="block bg-[#C4AD8A] editorial-diamond editorial-diamond--small" />
                    <span>{t.residence.completedCaption}</span>
                  </span>
                  <span className="border border-[#F7F2EA]/30 bg-[#4A3B34]/40 px-3 py-1 font-display text-[15px] font-light tracking-[0.14em] text-[#F7F2EA] backdrop-blur-[3px] tabular-nums">
                    {res.area} m²
                  </span>
                </div>

                {/* Expanded Bottom Architectural Copy + CTA */}
                <motion.div
                  initial={false}
                  animate={isOpen ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
                  transition={reduce ? { duration: 0 } : { duration: 0.5, ease: EDITORIAL_EASE, delay: isOpen ? 0.1 : 0 }}
                  className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-8 px-8 pb-7 pt-10 text-left text-[#F7F2EA]"
                >
                  <div className="max-w-xl">
                    <div className="flex items-baseline gap-3.5">
                      <span className="font-display text-[20px] font-light tracking-[0.12em] text-[#DFCFAF]">
                        {roman}
                      </span>
                      <p className="font-display text-[clamp(32px,3.2vw,46px)] font-light leading-[1.06] text-[#F7F2EA]">
                        {info.type}
                      </p>
                    </div>
                    {(info.subtitle || info.tagline || info.summary) && (
                      <p className="mt-2 line-clamp-2 font-editorial-sans text-[13.5px] leading-[1.68] text-[#F7F2EA]/90">
                        {info.subtitle || info.tagline || info.summary}
                      </p>
                    )}
                  </div>
                  <Link
                    to={to(`/collections/${res.slug}`)}
                    onClick={(e) => e.stopPropagation()}
                    className={`shrink-0 border border-[#F7F2EA]/75 bg-[#4A3B34]/50 px-6 py-3 font-editorial-sans text-[11px] font-medium text-[#F7F2EA] backdrop-blur-[3px] transition-colors duration-300 hover:border-[#F7F2EA] hover:bg-[#F7F2EA] hover:text-[#4A3B34] ${
                      isThai ? "text-[13px] tracking-normal" : "uppercase tracking-[0.2em]"
                    }`}
                    data-testid={`home-reference-${res.slug}`}
                  >
                    {info.viewCta}
                  </Link>
                </motion.div>
              </div>

              {/* Collapsed Architectural Chapter Spine */}
              <div
                className={`relative z-10 flex h-full w-full flex-col items-center justify-between px-3 py-7 transition-opacity duration-300 ${
                  isOpen ? "pointer-events-none opacity-0" : "opacity-100"
                }`}
              >
                <span className="font-editorial-sans text-[10px] tracking-[0.22em] text-[#81736A] transition-colors duration-300 group-hover:text-[#4A3B34]">
                  {chapterNum}
                </span>

                <div className="flex flex-col items-center gap-3">
                  <span aria-hidden="true" className="block bg-[#C4AD8A] editorial-diamond editorial-diamond--small" />
                  <span
                    aria-hidden="true"
                    className="font-display text-[clamp(48px,4.2vw,72px)] font-light leading-none text-[#4A3B34]/78 transition-colors duration-400 group-hover:text-[#4A3B34]"
                  >
                    {roman}
                  </span>
                </div>

                <div className="flex flex-col items-center gap-1 text-center">
                  <span
                    className={`font-editorial-sans text-[#4A3B34] ${
                      isThai
                        ? "text-[12px] tracking-normal"
                        : "text-[9.5px] uppercase tracking-[0.18em]"
                    }`}
                  >
                    {info.type}
                  </span>
                  <span className="font-display text-[11.5px] tracking-[0.12em] text-[#81736A] tabular-nums">
                    {res.area} m²
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tablet & Mobile Refined Editorial Stacked Accordion */}
      <div
        className="divide-y divide-[#D8D0C5] border-y border-[#D8D0C5] bg-[#EFE7DC] lg:hidden"
        data-testid="creston-mobile-accordion"
      >
        {RESIDENCES.map((res, i) => {
          const isOpen = activeIdx === i;
          const info = t.residencesData[res.key];
          const cover = coverOf(res);
          const cardSlotId = `home.architecture.${res.slug}`;
          const cardMedia = resolveSlot(cardSlotId, lang);
          const cardImgSrc = cardMedia.empty
            ? null
            : cardMedia.kind === "video"
              ? cardMedia.poster || cover.src
              : cardMedia.src || cover.src;
          const roman = ROMAN_NUMERALS[i] || String(i + 1);
          const contentId = `creston-mobile-panel-${res.slug}`;

          return (
            <div key={res.key} className={isOpen ? "bg-[#F7F2EA]" : "bg-[#EFE7DC]/75"}>
              <button
                type="button"
                onClick={() => setActiveIdx(i)}
                aria-expanded={isOpen}
                aria-controls={contentId}
                className="flex min-h-[64px] w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-[#F7F2EA] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#4A3B34]"
                data-testid={`mobile-chapter-trigger-${res.slug}`}
              >
                <span className="flex items-center gap-4">
                  <span className="w-7 font-display text-[26px] font-light leading-none text-[#81736A]">
                    {roman}
                  </span>
                  <span aria-hidden="true" className="block bg-[#C4AD8A] editorial-diamond editorial-diamond--small" />
                  <span className="font-display text-[24px] font-light text-[#4A3B34]">
                    {info.type}
                  </span>
                </span>
                <span className="font-display text-[14px] tracking-[0.14em] text-[#625D58] tabular-nums">
                  {res.area} m²
                </span>
              </button>

              {isOpen && (
                <div id={contentId} className="relative px-6 pb-8 pt-1">
                  <VisualSlotBadge slotId={cardSlotId} empty={cardMedia.empty} />
                  {cardImgSrc && (
                    <figure className="heritage-plate relative overflow-hidden border border-[#D8D0C5] bg-[#EFE7DC]">
                      <div className="relative aspect-[16/10] w-full overflow-hidden">
                        <Img
                          src={cardImgSrc}
                          alt={cardMedia.alt || `${info.type} — ${t.residence.completedCaption}`}
                          sizes="(min-width: 768px) 92vw, 100vw"
                          data-arch-grade={res.slug}
                          style={buildArchitecturalImageStyle(cardMedia, res.slug, true)}
                          className="heritage-arch-plate-img h-full w-full object-cover"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0"
                          style={{
                            background:
                              "linear-gradient(180deg, rgba(247,242,234,0.12) 0%, rgba(247,242,234,0) 35%, rgba(58,46,40,0.14) 100%)",
                          }}
                        />
                      </div>
                      <figcaption
                        className={`border-t border-[#D8D0C5] bg-[#F7F2EA] px-4 py-2.5 text-left font-editorial-sans text-[#625D58] ${
                          isThai ? "text-[11.5px] tracking-normal" : "text-[9.5px] uppercase tracking-[0.18em]"
                        }`}
                      >
                        {t.residence.completedCaption}
                      </figcaption>
                    </figure>
                  )}

                  {(info.subtitle || info.tagline || info.summary) && (
                    <p className="mt-4 text-left font-editorial-sans text-[15px] leading-[1.76] text-[#625D58]">
                      {info.subtitle || info.tagline || info.summary}
                    </p>
                  )}

                  <div className="mt-5 text-left">
                    <Link
                      to={to(`/collections/${res.slug}`)}
                      className="link-line inline-flex min-h-11 items-center gap-2"
                      data-testid={`mobile-home-reference-${res.slug}`}
                    >
                      <span>{info.viewCta}</span>
                    </Link>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
