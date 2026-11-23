import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import { useHeaderTone } from "@/components/HeaderTone";
import usePageMeta from "@/hooks/usePageMeta";
import Img from "@/components/Img";
import { Reveal } from "@/components/motion";
import {
  JOURNAL_CATEGORIES,
  JOURNAL_HERO,
  formatJournalDate,
  getPublishedArticles,
  resolveJournalAuthor,
} from "@/data/journal";

export default function Journal() {
  const { lang, t, to } = useLanguage();
  const isThai = lang === "th";
  const j = t.journal;
  const [category, setCategory] = useState("all");

  useHeaderTone("dark");
  usePageMeta(j.metaTitle, j.metaDesc, { image: JOURNAL_HERO.jpg });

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

  const scrollToIndex = () => {
    document.getElementById("journal-index")?.scrollIntoView({ behavior: "smooth" });
  };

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
    <div data-testid="journal-page">
      {/* A2: Full-viewport 100svh Journal Hero with left-aligned copy & clean window-table imagery */}
      <section
        className="relative flex h-[100svh] min-h-[620px] w-full flex-col justify-center overflow-hidden bg-[#4A3B34] text-[#F7F2EA]"
        data-testid="journal-hero"
      >
        <picture aria-hidden="true" className="pointer-events-none absolute inset-0 block h-full w-full">
          <source srcSet={JOURNAL_HERO.jpg} type="image/jpeg" />
          <img
            src={JOURNAL_HERO.jpg}
            alt={j.hero.alt}
            width={JOURNAL_HERO.width}
            height={JOURNAL_HERO.height}
            loading="eager"
            fetchPriority="high"
            decoding="async"
            style={{ objectPosition: JOURNAL_HERO.objectPosition }}
            className="h-full w-full object-cover"
          />
        </picture>

        {/* Left radial scrim only — no full-frame darkening */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 60% 75% at 0% 50%, rgba(18, 14, 10, 0.62) 0%, rgba(18, 14, 10, 0.30) 50%, transparent 80%)",
          }}
        />

        {/* Left block vertically centred, aligned to desktop nav HOME edge */}
        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 sm:px-8 lg:px-5 xl:px-12">
          <div className="max-w-[560px] text-left">
            <p
              className={`font-editorial-sans text-[14px] font-normal text-[#F7F2EA]/95 ${
                isThai ? "leading-[1.6] tracking-normal" : "uppercase tracking-[0.22em]"
              }`}
              data-testid="journal-hero-eyebrow"
            >
              {j.hero.eyebrow}
            </p>

            <h1
              className={`mt-5 font-display font-light text-[#F7F2EA] ${
                isThai
                  ? "text-[clamp(40px,5vw,72px)] leading-[1.35] tracking-normal"
                  : "text-[clamp(44px,5vw,80px)] leading-[1.04]"
              }`}
              data-testid="journal-hero-heading"
            >
              {j.hero.lines.map((line, idx) => (
                <span key={idx} className="block">
                  {line}
                </span>
              ))}
            </h1>

            <p
              className={`mt-6 max-w-[460px] text-[#F7F2EA]/90 ${
                isThai
                  ? "font-editorial-sans text-[19px] font-light leading-[1.7] tracking-normal"
                  : "font-display text-[22px] font-light italic leading-[1.45]"
              }`}
              data-testid="journal-hero-sub"
            >
              {j.hero.sub}
            </p>

            <div className="mt-9">
              <a
                href="#journal-index"
                onClick={(event) => { event.preventDefault(); scrollToIndex(); }}
                className={`inline-flex min-h-[48px] cursor-pointer items-center justify-center border border-[#F7F2EA] bg-[#F7F2EA] px-8 py-3.5 font-editorial-sans text-[14px] font-medium text-[#4A3B34] transition-all duration-[400ms] ease-estate hover:-translate-y-[1.5px] hover:bg-[#EFE7DC] focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#F7F2EA] focus-visible:outline-offset-2 ${
                  isThai ? "leading-[1.6] tracking-normal" : "uppercase tracking-[0.16em]"
                }`}
                data-testid="journal-hero-cta"
              >
                <span>{j.hero.cta}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom-right Illustrative Image caption */}
        <p
          className={`pointer-events-none absolute bottom-6 right-6 z-10 font-editorial-sans text-[11px] font-normal text-[#F7F2EA]/75 sm:right-8 xl:right-12 ${
            isThai ? "leading-[1.5] tracking-normal" : "uppercase tracking-[0.18em]"
          }`}
          data-testid="journal-hero-caption"
        >
          {j.illustrativeCaption}
        </p>
      </section>

      {/* A3: Article Index on Paper Ground (#F7F2EA) */}
      <section
        id="journal-index"
        className="bg-[#F7F2EA] py-[var(--space-section)]"
        data-testid="journal-index"
      >
        <div className="container-x">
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
                  className={`relative min-h-[48px] cursor-pointer pb-2 font-editorial-sans text-[14px] transition-colors duration-300 ${
                    isThai ? "leading-[1.6] tracking-normal" : "uppercase tracking-[0.18em]"
                  } ${active ? "font-medium text-[#4A3B34]" : "font-normal text-[#625D58] hover:text-[#4A3B34]"}`}
                >
                  <span>{j.categories[cat]}</span>
                  {active && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 -bottom-[17px] h-px bg-[#C4AD8A]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Featured Lead Article (7 cols 16:9 image left · 5 cols text right) */}
          {featured && (
            <Reveal className="mt-12 border-b border-[#D8D0C5] pb-14 md:mt-16 md:pb-20" data-testid="journal-featured">
              <Link
                to={to(`/journal/${featured.slug}`)}
                className="group grid items-center gap-8 text-left lg:grid-cols-12 lg:gap-12"
                data-testid={`journal-card-${featured.slug}`}
              >
                <div className="lg:col-span-7">
                  <div className="aspect-[16/9] overflow-hidden bg-[#D8D0C5]">
                    <Img
                      src={featured.hero_image}
                      alt={isThai ? featured.title_th : featured.title_en}
                      sizes="(min-width: 1024px) 58vw, 100vw"
                      className="h-full w-full object-cover transition-transform duration-[1400ms] ease-estate group-hover:scale-[1.03]"
                    />
                  </div>
                </div>
                <div className="lg:col-span-5">
                  <p
                    className={`font-editorial-sans text-[14px] font-normal text-[#625D58] ${
                      isThai ? "leading-[1.6] tracking-normal" : "uppercase tracking-[0.18em]"
                    }`}
                  >
                    {j.categories[featured.category]}
                  </p>
                  <h2
                    className={`mt-4 font-display text-[28px] font-light text-[#4A3B34] transition-colors duration-300 group-hover:text-[#625D58] sm:text-[34px] ${
                      isThai ? "leading-[1.45] tracking-normal" : "leading-[1.18]"
                    }`}
                  >
                    {isThai ? featured.title_th : featured.title_en}
                  </h2>
                  <p className="mt-4 line-clamp-2 font-editorial-sans text-[16px] font-light leading-[1.7] text-[#625D58]">
                    {isThai ? featured.excerpt_th : featured.excerpt_en}
                  </p>
                  <p className="mt-5 font-editorial-sans text-[14px] text-[#625D58]">
                    {renderMeta(featured)}
                  </p>
                  <span className="link-line mt-7 inline-flex">{j.readCta}</span>
                </div>
              </Link>
            </Reveal>
          )}

          {/* Remaining Articles — 3-column Grid (4:3 image) */}
          {rest.length > 0 && (
            <div
              className="mt-14 grid grid-cols-1 gap-x-8 gap-y-14 md:grid-cols-2"
              data-testid="journal-grid"
            >
              {rest.map((article, idx) => (
                <Reveal key={article.slug} delay={(idx % 3) * 0.06} className="text-left">
                  <Link
                    to={to(`/journal/${article.slug}`)}
                    className="group block"
                    data-testid={`journal-card-${article.slug}`}
                  >
                    <div className="aspect-[4/3] overflow-hidden bg-[#D8D0C5]">
                      <Img
                        src={article.hero_image}
                        alt={isThai ? article.title_th : article.title_en}
                        sizes="(min-width: 768px) 31vw, 100vw"
                        className="h-full w-full object-cover transition-transform duration-[1400ms] ease-estate group-hover:scale-[1.03]"
                      />
                    </div>
                    <p
                      className={`mt-5 font-editorial-sans text-[14px] font-normal text-[#625D58] ${
                        isThai ? "leading-[1.6] tracking-normal" : "uppercase tracking-[0.18em]"
                      }`}
                    >
                      {j.categories[article.category]}
                    </p>
                    <h3
                      className={`mt-3 font-display text-[28px] font-light text-[#4A3B34] transition-colors duration-300 group-hover:text-[#625D58] ${
                        isThai ? "leading-[1.45] tracking-normal" : "leading-[1.2]"
                      }`}
                    >
                      {isThai ? article.title_th : article.title_en}
                    </h3>
                    <p className="mt-3 line-clamp-2 font-editorial-sans text-[16px] font-light leading-[1.7] text-[#625D58]">
                      {isThai ? article.excerpt_th : article.excerpt_en}
                    </p>
                    <p className="mt-4 font-editorial-sans text-[14px] text-[#625D58]">
                      {renderMeta(article)}
                    </p>
                    <span className="link-line mt-5 inline-flex">{j.readCta}</span>
                  </Link>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
