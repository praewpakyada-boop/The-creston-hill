import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { useMedia } from "@/context/MediaContext";
import usePageMeta from "@/hooks/usePageMeta";
import Img from "@/components/Img";
import ChapterRail from "@/components/ChapterRail";
import { ImageReveal, Reveal, ScrollFade, SectionReveal } from "@/components/motion";
import { DescriptorStrip, FullBleedPhotoHero } from "@/components/restored/RestoredPrimitives";
import { VisualSlotBadge, buildCropStyle } from "@/components/media/EditableMedia";
import { KINETIC_SPRING } from "@/lib/editorialMotion";
import { JOURNAL_SLOT_MAP } from "@/data/mediaSlots";
import {
  JOURNAL_CATEGORIES,
  getPublishedArticles,
  resolveJournalAuthor,
} from "@/data/journal";

const JOURNAL_INDEX_HERO = "/assets/journal-hero-master.jpg";
const JOURNAL_INDEX_VIDEO = "/media/valley-starry-night.mp4";

export default function Journal() {
  const { lang, t, to } = useLanguage();
  const { resolveSlot } = useMedia();
  const reduce = useReducedMotion();
  const isThai = lang === "th";
  const j = t.journal;
  const [category, setCategory] = useState("all");

  usePageMeta(j.metaTitle, j.metaDesc, { image: JOURNAL_INDEX_HERO });

  const published = useMemo(() => getPublishedArticles(), []);
  const visibleCategories = useMemo(
    () => JOURNAL_CATEGORIES.filter((cat) => cat === "all" || published.some((article) => article.category === cat)),
    [published],
  );
  const filtered = useMemo(
    () => (category === "all" ? published : published.filter((article) => article.category === category)),
    [category, published],
  );

  const [featured, ...rest] = filtered;

  // Publication date omitted per owner editorial preference
  const renderMeta = (article) => {
    const parts = [];
    if (article.read_time_minutes) {
      parts.push(`${article.read_time_minutes} ${j.minRead}`);
    }
    const author = resolveJournalAuthor(article, lang);
    if (author) parts.push(author);
    return parts.join(" · ");
  };

  const railChapters = isThai
    ? [
        { id: "journal-top", label: "บันทึก" },
        { id: "journal-index", label: "เรื่องราวทั้งหมด" },
      ]
    : [
        { id: "journal-top", label: "Journal" },
        { id: "journal-index", label: "Stories" },
      ];

  return (
    <div id="journal-top" className="bg-[#F7F2EA] text-[#4A3B34]" data-testid="journal-page">
      <ChapterRail side="right" chapters={railChapters} />
      {/* Restored Full-Width Architectural Journal Hero — Sunset -> Starry Night -> Sunrise Timelapse */}
      <FullBleedPhotoHero
        slotId="journal.hero"
        video={JOURNAL_INDEX_VIDEO}
        poster={JOURNAL_INDEX_HERO}
        image={JOURNAL_INDEX_HERO}
        alt={j.hero.alt}
        objectPosition="50% 50%"
        eyebrow={j.hero.eyebrow}
        lines={j.hero.lines}
        bottomScrollCue={{
          label: isThai ? "อ่านบันทึก" : "THE JOURNAL",
          href: "#journal-index",
          testid: "journal-hero-cta",
        }}
        headerTone="light"
        testid="journal-hero"
      />

      <DescriptorStrip />

      {/* Article Index — Editorial Monograph Folio Motif */}
      <SectionReveal
        id="journal-index"
        className="relative overflow-hidden bg-gradient-to-b from-[#F7F2EA] via-[#F3ECE2] to-[#F7F2EA] py-20 md:py-28"
        data-testid="journal-index"
      >
        {/* Journal Signature Motif: Editorial Folio Margin Rules & Spine Hairlines */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 760"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.42]"
        >
          <line x1="120" y1="0" x2="120" y2="760" stroke="#D8D0C5" strokeWidth="0.7" />
          <line x1="1320" y1="0" x2="1320" y2="760" stroke="#D8D0C5" strokeWidth="0.7" />
          <line x1="720" y1="60" x2="720" y2="700" stroke="#C4AD8A" strokeWidth="0.65" strokeDasharray="4 8" />
          <path d="M 105 90 L 135 90 M 120 75 L 120 105" stroke="#C4AD8A" strokeWidth="0.8" />
          <path d="M 1305 90 L 1335 90 M 1320 75 L 1320 105" stroke="#C4AD8A" strokeWidth="0.8" />
        </svg>

        <div className="container-x relative">
          {/* Category Filter */}
          <ScrollFade
            role="tablist"
            aria-label={j.filterLabel}
            className="flex flex-wrap items-center gap-x-7 gap-y-3 border-b border-[#D8D0C5] pb-4"
            data-testid="journal-category-filter"
          >
            {visibleCategories.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(cat)}
                  data-testid={`journal-filter-${cat}`}
                  className={`relative min-h-[44px] cursor-pointer pb-2 font-editorial-sans transition-colors duration-200 ${
                    isThai ? "text-[14px] tracking-normal" : "text-[11px] uppercase tracking-[0.2em]"
                  } ${active ? "font-medium text-[#4A3B34]" : "font-normal text-[#625D58] hover:text-[#4A3B34]"}`}
                >
                  <span>{j.categories[cat]}</span>
                  {active &&
                    (reduce ? (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 -bottom-[17px] h-[1.5px] bg-[#4A3B34]"
                      />
                    ) : (
                      <motion.span
                        layoutId="journal-filter-underline"
                        transition={KINETIC_SPRING}
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 -bottom-[17px] h-[1.5px] bg-[#4A3B34]"
                      />
                    ))}
                </button>
              );
            })}
          </ScrollFade>

          {/* Featured Lead Article — Double-Framed Sculpted Monograph Spread */}
          {featured && (
            <Reveal className="mt-12 md:mt-16" data-testid="journal-featured">
              <div className="border border-[#D8D0C5] bg-gradient-to-br from-[#F3ECE2] via-[#EFE7DC] to-[#EAE0D2] p-2.5 shadow-[0_32px_80px_-42px_rgba(74,59,52,0.26)] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-[#C4AD8A]">
                <Link
                  to={to(`/journal/${featured.slug}`)}
                  className="group grid items-center gap-8 border border-[#D8D0C5]/80 bg-[#F7F2EA]/90 p-5 text-left sm:p-8 lg:grid-cols-12 lg:gap-12"
                  data-testid={`journal-card-${featured.slug}`}
                >
                  <div className="lg:col-span-7">
                    {(() => {
                      const slotId = JOURNAL_SLOT_MAP[featured.slug]?.hero;
                      const media = slotId ? resolveSlot(slotId, lang, { src: featured.hero_image }) : { src: featured.hero_image };
                      if (media.empty || !media.src) return null;
                      return (
                        <ImageReveal className="relative aspect-[16/10] bg-[#EFE7DC]">
                          <Img
                            src={media.src}
                            alt={media.alt || (isThai ? featured.title_th : featured.title_en)}
                            sizes="(min-width: 1024px) 58vw, 100vw"
                            style={buildCropStyle(media)}
                            className="h-full w-full object-cover transition-transform duration-700 ease-estate group-hover:scale-[1.03]"
                          />
                          {slotId && <VisualSlotBadge slotId={slotId} position="top-right" />}
                        </ImageReveal>
                      );
                    })()}
                  </div>
                  <div className="lg:col-span-5">
                    <div className="flex items-center gap-2.5">
                      <span aria-hidden="true" className="block h-px w-6 bg-[#C4AD8A] transition-all duration-500 group-hover:w-10" />
                      <p
                        className={`font-editorial-sans text-[#625D58] ${
                          isThai ? "text-[13.5px] tracking-normal" : "text-[11px] uppercase tracking-[0.2em]"
                        }`}
                      >
                        {j.categories[featured.category]}
                      </p>
                    </div>
                    <h2
                      className={`mt-4 font-display text-[28px] font-light text-[#4A3B34] transition-colors duration-200 group-hover:text-[#5D4B43] sm:text-[34px] ${
                        isThai ? "leading-[1.4] tracking-normal" : "leading-[1.18]"
                      }`}
                    >
                      {isThai ? featured.title_th : featured.title_en}
                    </h2>
                    <p className="mt-4 font-editorial-sans text-[15px] leading-[1.75] text-[#625D58]">
                      {isThai ? featured.excerpt_th : featured.excerpt_en}
                    </p>
                    <p className="mt-5 font-editorial-sans text-[13px] text-[#625D58]">
                      {renderMeta(featured)}
                    </p>
                    <span className="link-line mt-7 inline-flex">{j.readCta}</span>
                  </div>
                </Link>
              </div>
            </Reveal>
          )}

          {/* Remaining Articles — Two-Column Sculpted Editorial Cards */}
          {rest.length > 0 && (
            <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:gap-10" data-testid="journal-grid">
              {rest.map((article, idx) => (
                <Reveal key={article.slug} delay={(idx % 2) * 0.06} className="text-left">
                  <Link
                    to={to(`/journal/${article.slug}`)}
                    className="group flex h-full flex-col border border-[#D8D0C5] bg-gradient-to-b from-[#FAF6EF] to-[#F3ECE2] p-5 shadow-[0_22px_56px_-36px_rgba(74,59,52,0.22)] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 hover:border-[#C4AD8A] hover:shadow-[0_30px_70px_-34px_rgba(74,59,52,0.28)] sm:p-6"
                    data-testid={`journal-card-${article.slug}`}
                  >
                    {(() => {
                      const slotId = JOURNAL_SLOT_MAP[article.slug]?.hero;
                      const media = slotId ? resolveSlot(slotId, lang, { src: article.hero_image }) : { src: article.hero_image };
                      if (media.empty || !media.src) return null;
                      return (
                        <ImageReveal delay={(idx % 2) * 0.08} className="relative aspect-[16/10] bg-[#EFE7DC]">
                          <Img
                            src={media.src}
                            alt={media.alt || (isThai ? article.title_th : article.title_en)}
                            sizes="(min-width: 768px) 48vw, 100vw"
                            style={buildCropStyle(media)}
                            className="h-full w-full object-cover transition-transform duration-700 ease-estate group-hover:scale-[1.03]"
                          />
                          {slotId && <VisualSlotBadge slotId={slotId} position="top-right" />}
                        </ImageReveal>
                      );
                    })()}
                    <div className="mt-6 flex items-center gap-2.5">
                      <span aria-hidden="true" className="block h-px w-5 bg-[#C4AD8A] transition-all duration-500 group-hover:w-9" />
                      <p
                        className={`font-editorial-sans text-[#625D58] ${
                          isThai ? "text-[13px] tracking-normal" : "text-[10.5px] uppercase tracking-[0.2em]"
                        }`}
                      >
                        {j.categories[article.category]}
                      </p>
                    </div>
                    <h3
                      className={`mt-3 font-display text-[25px] font-light text-[#4A3B34] transition-colors duration-200 group-hover:text-[#5D4B43] sm:text-[28px] ${
                        isThai ? "leading-[1.4] tracking-normal" : "leading-[1.2]"
                      }`}
                    >
                      {isThai ? article.title_th : article.title_en}
                    </h3>
                    <p className="mt-3 font-editorial-sans text-[14.5px] leading-[1.72] text-[#625D58]">
                      {isThai ? article.excerpt_th : article.excerpt_en}
                    </p>
                    <p className="mt-4 font-editorial-sans text-[13px] text-[#625D58]">
                      {renderMeta(article)}
                    </p>
                    <div className="mt-auto pt-5">
                      <span className="link-line inline-flex">{j.readCta}</span>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </SectionReveal>
    </div>
  );
}
