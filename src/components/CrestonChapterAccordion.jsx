import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { useMedia } from "@/context/MediaContext";
import Img from "@/components/Img";
import { RollingText } from "@/components/motion";
import { VisualSlotBadge, buildCropStyle } from "@/components/media/EditableMedia";
import { EDITORIAL_EASE, KINETIC_EASE } from "@/lib/editorialMotion";
import { RESIDENCES, coverOf } from "@/data/estate";

const ROMAN_NUMERALS = ["I", "II", "III", "IV"];

/**
 * Awwwards-inspired "Click to open chapters" architectural accordion for Creston I–IV.
 * Desktop: 4 vertical chapter columns with monumental Roman numerals that smoothly expand on click.
 * Mobile/Tablet: clean tap-to-expand stacked editorial plates.
 */
export default function CrestonChapterAccordion() {
  const { lang, t, to } = useLanguage();
  const { resolveSlot } = useMedia();
  const reduce = useReducedMotion();
  const isThai = lang === "th";
  const [activeIdx, setActiveIdx] = useState(0);

  return (
    <div data-testid="creston-chapter-accordion">
      {/* Desktop Horizontal Click-to-Open Chapters — Full-Bleed Edge-to-Edge */}
      <div className="hidden h-[640px] w-full overflow-hidden border-y border-[#D8D0C5] bg-[#EFE7DC] lg:flex">
        {RESIDENCES.map((res, i) => {
          const isOpen = activeIdx === i;
          const info = t.residencesData[res.key];
          const cover = coverOf(res);
          const cardMedia = resolveSlot(`${res.slug}.card.media`, lang, {
            src: cover.src,
            poster: cover.src,
          });
          const cardImgSrc = cardMedia.empty
            ? null
            : cardMedia.kind === "video"
              ? cardMedia.poster || cover.src
              : cardMedia.src || cover.src;
          const roman = ROMAN_NUMERALS[i] || String(i + 1);
          const chapterNum = String(i + 1).padStart(2, "0");

          return (
            <div
              key={res.key}
              role="button"
              tabIndex={0}
              aria-expanded={isOpen}
              onClick={() => setActiveIdx(i)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setActiveIdx(i);
                }
              }}
              style={{
                flexGrow: isOpen ? 3.8 : 0.85,
                flexBasis: 0,
              }}
              className={`group relative flex h-full cursor-pointer overflow-hidden outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[#4A3B34] ${
                i > 0 ? "border-l border-[#D8D0C5]" : ""
              } ${
                reduce
                  ? ""
                  : "transition-[flex-grow,background-color] duration-[780ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
              } ${isOpen ? "bg-[#4A3B34]" : "bg-[#EFE7DC] hover:bg-[#EAE0D2]"}`}
              data-testid={`chapter-panel-${res.slug}`}
            >
              {/* Expanded Photographic View */}
              <div
                className={`absolute inset-0 transition-opacity duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  isOpen ? "opacity-100" : "pointer-events-none opacity-0"
                }`}
              >
                {cardImgSrc && (
                  <Img
                    src={cardImgSrc}
                    alt={cardMedia.alt || `${info.type} — ${t.residence.completedCaption}`}
                    sizes="60vw"
                    style={buildCropStyle(cardMedia)}
                    className={`h-full w-full object-cover transition-transform duration-[1100ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      isOpen ? "scale-100" : "scale-[1.06]"
                    }`}
                  />
                )}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(42,32,27,0.36) 0%, rgba(42,32,27,0.06) 38%, rgba(42,32,27,0.72) 100%)",
                  }}
                />
                <VisualSlotBadge slotId={`${res.slug}.card.media`} position="top-right" />

                {/* Expanded Top Metadata */}
                <div className="absolute inset-x-0 top-0 flex items-center justify-end px-8 py-6 text-[#F7F2EA]">
                  <span className="font-display text-[17px] font-light tracking-[0.14em] text-[#F7F2EA]">
                    {res.area} m²
                  </span>
                </div>

                {/* Expanded Bottom Editorial Copy + CTA */}
                <motion.div
                  initial={false}
                  animate={isOpen ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                  transition={reduce ? { duration: 0 } : { duration: 0.55, ease: EDITORIAL_EASE, delay: isOpen ? 0.14 : 0 }}
                  className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-8 px-8 pb-8 text-left text-[#F7F2EA]"
                >
                  <div className="max-w-lg">
                    <p className="font-display text-[clamp(36px,3.6vw,52px)] font-light leading-[1.05] text-[#F7F2EA]">
                      {info.type}
                    </p>
                    {(info.tagline || info.summary) && (
                      <p className="mt-3 line-clamp-2 font-editorial-sans text-[14px] leading-[1.72] text-[#F7F2EA]/85">
                        {info.tagline || info.summary}
                      </p>
                    )}
                  </div>
                  <Link
                    to={to(`/collections/${res.slug}`)}
                    onClick={(e) => e.stopPropagation()}
                    className={`group/cta shrink-0 border border-[#F7F2EA]/65 bg-[#4A3B34]/45 px-6 py-3 font-editorial-sans text-[11px] font-medium text-[#F7F2EA] backdrop-blur-xs transition-colors duration-300 hover:border-[#F7F2EA] hover:bg-[#F7F2EA] hover:text-[#4A3B34] ${
                      isThai ? "text-[13px] tracking-normal" : "uppercase tracking-[0.2em]"
                    }`}
                    data-testid={`home-reference-${res.slug}`}
                  >
                    <RollingText scope="cta">{info.viewCta}</RollingText>
                  </Link>
                </motion.div>
              </div>

              {/* Collapsed Architectural Chapter Spine */}
              <div
                className={`relative z-10 flex h-full w-full flex-col items-center justify-between px-4 py-7 transition-opacity duration-300 ${
                  isOpen ? "pointer-events-none opacity-0" : "opacity-100"
                }`}
              >
                <span className="font-editorial-sans text-[10.5px] tracking-[0.22em] text-[#81736A] transition-colors duration-300 group-hover:text-[#4A3B34]">
                  {chapterNum}
                </span>

                <span
                  aria-hidden="true"
                  className="font-display text-[clamp(64px,5.6vw,96px)] font-light leading-none text-[#4A3B34]/75 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 group-hover:text-[#4A3B34]"
                >
                  {roman}
                </span>

                <div className="flex flex-col items-center gap-1.5 text-center">
                  <span
                    className={`font-editorial-sans text-[#4A3B34] ${
                      isThai
                        ? "text-[12.5px] tracking-normal"
                        : "text-[10px] uppercase tracking-[0.2em]"
                    }`}
                  >
                    {info.type}
                  </span>
                  <span className="font-display text-[12px] tracking-[0.12em] text-[#81736A]">
                    {res.area} m²
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Mobile & Tablet Stacked Interactive Chapters */}
      <div className="divide-y divide-[#D8D0C5] border border-[#D8D0C5] bg-[#EFE7DC] lg:hidden">
        {RESIDENCES.map((res, i) => {
          const isOpen = activeIdx === i;
          const info = t.residencesData[res.key];
          const cover = coverOf(res);
          const cardMedia = resolveSlot(`${res.slug}.card.media`, lang, {
            src: cover.src,
            poster: cover.src,
          });
          const cardImgSrc = cardMedia.empty
            ? null
            : cardMedia.kind === "video"
              ? cardMedia.poster || cover.src
              : cardMedia.src || cover.src;
          const roman = ROMAN_NUMERALS[i] || String(i + 1);

          return (
            <div key={res.key} className="bg-[#F7F2EA]">
              <button
                type="button"
                onClick={() => setActiveIdx(i)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between px-5 py-5 text-left"
              >
                <span className="flex items-baseline gap-4">
                  <span className="font-display text-[28px] font-light leading-none text-[#81736A]">
                    {roman}
                  </span>
                  <span className="font-display text-[24px] font-light text-[#4A3B34]">
                    {info.type}
                  </span>
                </span>
                <span className="font-display text-sm tracking-[0.14em] text-[#625D58]">
                  {res.area} m²
                </span>
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    key={`mobile-panel-${res.key}`}
                    initial={reduce ? false : { height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                    transition={{ duration: reduce ? 0 : 0.42, ease: KINETIC_EASE }}
                    className="overflow-hidden"
                  >
                    <div className="px-5 pb-6">
                      {cardImgSrc && (
                        <div className="aspect-[4/3] w-full overflow-hidden bg-[#D8D0C5]">
                          <Img
                            src={cardImgSrc}
                            alt={cardMedia.alt || `${info.type} — ${t.residence.completedCaption}`}
                            sizes="100vw"
                            style={buildCropStyle(cardMedia)}
                            className="h-full w-full object-cover"
                          />
                        </div>
                      )}
                      {(info.tagline || info.summary) && (
                        <p className="mt-4 font-editorial-sans text-[14px] leading-[1.72] text-[#625D58]">
                          {info.tagline || info.summary}
                        </p>
                      )}
                      <Link
                        to={to(`/collections/${res.slug}`)}
                        className="link-line mt-4 inline-flex"
                      >
                        {info.viewCta}
                      </Link>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}
