import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import { useOverlayHeader } from "@/components/HeaderTone";
import usePageMeta from "@/hooks/usePageMeta";
import Img from "@/components/Img";
import { AsymmetricEditorialSplit, EditorialReveal } from "@/components/editorial/EditorialLayouts";
import {
  JOURNAL_CATEGORIES,
  formatJournalDate,
  getPublishedArticles,
  resolveJournalAuthor,
} from "@/data/journal";

const JOURNAL_V4_HERO_IMAGE = "/assets/estate-lake.webp";

export default function Journal() {
  const { lang, t, to } = useLanguage();
  const isThai = lang === "th";
  const j = t.journal;
  const [category, setCategory] = useState("all");

  useOverlayHeader("dark");
  usePageMeta(j.metaTitle, j.metaDesc, { image: JOURNAL_V4_HERO_IMAGE });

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

  const renderMeta = (article) => {
    const parts = [];
    const dateLabel = formatJournalDate(article.published_date, lang);
    if (dateLabel) parts.push(dateLabel);
    if (article.read_time_minutes) {
      parts.push(
        isThai ? `${article.read_time_minutes} ${j.minRead}` : `${article.read_time_minutes} ${j.minRead}`,
      );
    }
    const author = resolveJournalAuthor(article, lang);
    if (author) parts.push(author);
    return parts.join(" · ");
  };

  return (
    <div className="bg-[#F7F2EA] text-[#4A3B34]" data-testid="journal-page">
      {/* V4 Architectural Journal Opening Split (Master 01) — Verified Estate Photography & AAA EN/TH Transparent Header */}
      <AsymmetricEditorialSplit
        eyebrow={j.hero.eyebrow}
        titleLines={j.hero.lines}
        lead={j.hero.sub}
        primaryCta={{ href: "#journal-index", label: j.hero.cta }}
        imageSrc={JOURNAL_V4_HERO_IMAGE}
        imageAlt={j.hero.alt}
        imagePosition="50% 45%"
        caption={isThai ? "บันทึกสถาปัตยกรรม · เดอะ เครสตัน ฮิลล์" : "ARCHITECTURAL JOURNAL · THE CRESTON HILL"}
        isThai={isThai}
        testid="journal-hero"
      />

      {/* A3: Article Index on Paper Ground (#F7F2EA) */}
      <section
        id="journal-index"
        className="v4-section-space scroll-mt-24 border-t border-[#D8D0C5] bg-[#F7F2EA]"
        data-testid="journal-index"
      >
        <div className="container-editorial">
          {/* Category Filter — text tabs only, no boxes */}
          <div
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
                  className={`relative min-h-[48px] cursor-pointer pb-2 font-editorial-sans text-[14px] transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4A3B34] ${
                    isThai ? "leading-[1.6] tracking-normal" : "uppercase tracking-[0.15em]"
                  } ${active ? "font-medium text-[#4A3B34]" : "font-normal text-[#625D58] hover:text-[#4A3B34]"}`}
                >
                  <span>{j.categories[cat]}</span>
                  {active && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 -bottom-[17px] h-px bg-[#4A3B34]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Featured Lead Article (7 cols 16:9 image left · 5 cols text right) */}
          {featured && (
            <EditorialReveal className="mt-12 border-b border-[#D8D0C5] pb-14 md:mt-16 md:pb-20" data-testid="journal-featured">
              <Link
                to={to(`/journal/${featured.slug}`)}
                className="group grid items-center gap-8 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4A3B34] lg:grid-cols-12 lg:gap-14"
                data-testid={`journal-card-${featured.slug}`}
              >
                <div className="lg:col-span-7">
                  <div className="aspect-[16/9] overflow-hidden bg-[#D8D0C5]">
                    <Img
                      src={featured.hero_image}
                      alt={isThai ? featured.title_th : featured.title_en}
                      sizes="(min-width: 1024px) 58vw, 100vw"
                      className="h-full w-full object-cover contrast-[0.98] saturate-[0.94]"
                    />
                  </div>
                </div>
                <div className="lg:col-span-5">
                  <p className={isThai ? "v4-meta-th" : "v4-meta-en"}>
                    {j.categories[featured.category]}
                  </p>
                  <h2
                    className={`mt-4 text-[#4A3B34] transition-colors duration-300 group-hover:text-[#5D4B43] ${
                      isThai ? "v4-subhead-th" : "v4-subhead-en"
                    }`}
                  >
                    {isThai ? featured.title_th : featured.title_en}
                  </h2>
                  <p className="v4-body mt-4 line-clamp-3 text-[#625D58]">
                    {isThai ? featured.excerpt_th : featured.excerpt_en}
                  </p>
                  <p className={`mt-5 ${isThai ? "v4-meta-th" : "v4-meta-en"}`}>
                    {renderMeta(featured)}
                  </p>
                  <span className={`v4-cta-link mt-7 ${isThai ? "tracking-normal" : "uppercase tracking-[0.15em]"}`}>{j.readCta}</span>
                </div>
              </Link>
            </EditorialReveal>
          )}

          {/* Remaining Articles — 2-column Architectural Monograph Grid */}
          {rest.length > 0 && (
            <div
              className="mt-14 grid grid-cols-1 gap-x-12 gap-y-16 md:grid-cols-2 lg:gap-x-16"
              data-testid="journal-grid"
            >
              {rest.map((article, idx) => (
                <EditorialReveal key={article.slug} delay={(idx % 2) * 0.08} className="text-left">
                  <Link
                    to={to(`/journal/${article.slug}`)}
                    className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4A3B34]"
                    data-testid={`journal-card-${article.slug}`}
                  >
                    <div className="aspect-[16/10] overflow-hidden bg-[#D8D0C5]">
                      <Img
                        src={article.hero_image}
                        alt={isThai ? article.title_th : article.title_en}
                        sizes="(min-width: 768px) 46vw, 100vw"
                        className="h-full w-full object-cover contrast-[0.98] saturate-[0.94]"
                      />
                    </div>
                    <p className={`mt-5 ${isThai ? "v4-meta-th" : "v4-meta-en"}`}>
                      {j.categories[article.category]}
                    </p>
                    <h3
                      className={`mt-3 text-[#4A3B34] transition-colors duration-300 group-hover:text-[#5D4B43] ${
                        isThai ? "v4-subhead-th" : "v4-subhead-en"
                      }`}
                    >
                      {isThai ? article.title_th : article.title_en}
                    </h3>
                    <p className="v4-body mt-3 line-clamp-2 text-[#625D58]">
                      {isThai ? article.excerpt_th : article.excerpt_en}
                    </p>
                    <p className={`mt-4 ${isThai ? "v4-meta-th" : "v4-meta-en"}`}>
                      {renderMeta(article)}
                    </p>
                    <span className={`v4-cta-link mt-5 ${isThai ? "tracking-normal" : "uppercase tracking-[0.15em]"}`}>{j.readCta}</span>
                  </Link>
                </EditorialReveal>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
