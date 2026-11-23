import { useMemo } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta, { SITE_URL } from "@/hooks/usePageMeta";
import Img from "@/components/Img";
import { Reveal } from "@/components/motion";
import {
  buildArticleJsonLd,
  formatJournalDate,
  getAdjacentArticles,
  getJournalArticleBySlug,
  isJournalLive,
  resolveJournalAuthor,
} from "@/data/journal";

export default function JournalArticle() {
  const { slug } = useParams();
  const { lang, t, to } = useLanguage();
  const isThai = lang === "th";
  const j = t.journal;

  const live = isJournalLive();
  const article = useMemo(() => (live ? getJournalArticleBySlug(slug) : undefined), [live, slug]);
  const { prev, next } = useMemo(
    () => (article ? getAdjacentArticles(article.slug) : { prev: null, next: null }),
    [article],
  );

  const title = article ? (isThai ? article.title_th : article.title_en) : j.metaTitle;
  const excerpt = article ? (isThai ? article.excerpt_th : article.excerpt_en) : j.metaDesc;
  const jsonLd = useMemo(
    () => (article ? buildArticleJsonLd(article, lang, SITE_URL) : null),
    [article, lang],
  );

  usePageMeta(
    article ? `${title} — ${isThai ? "เดอะ เครสตัน ฮิลล์" : "The Creston Hill"}` : j.metaTitle,
    excerpt,
    {
      image: article?.hero_image,
      type: "article",
      jsonLd,
    },
  );

  if (!live || !article) {
    return <Navigate to={to("/")} replace />;
  }

  const bodyParagraphs = isThai ? article.body_th : article.body_en;
  const pullQuote = isThai ? article.pull_quote_th : article.pull_quote_en;
  const dateLabel = formatJournalDate(article.published_date, lang);
  const author = resolveJournalAuthor(article, lang);
  const metaParts = [
    j.categories[article.category],
    dateLabel,
    article.read_time_minutes ? `${article.read_time_minutes} ${j.minRead}` : "",
    author,
  ].filter(Boolean);

  return (
    <article
      className="bg-[#F7F2EA] pb-20 pt-[calc(var(--header-h,85px)+3.5rem)] md:pb-28 md:pt-[calc(var(--header-h,85px)+4.5rem)]"
      data-testid="journal-article-page"
    >
      {/* Header & Content-Width 16:9 Hero (not full-bleed) */}
      <div className="container-x">
        <Reveal className="mx-auto max-w-[680px] text-left">
          <Link to={to("/journal")} className="link-line inline-flex" data-testid="journal-back-link">
            <span>{j.backToJournal}</span>
          </Link>

          <p
            className={`mt-8 font-editorial-sans text-[11px] font-normal text-[#625D58] ${
              isThai ? "leading-[1.6] tracking-normal" : "uppercase tracking-[0.18em]"
            }`}
          >
            {metaParts.join(" · ")}
          </p>

          <h1
            className={`mt-4 font-display text-[36px] font-light text-[#4A3B34] sm:text-[44px] ${
              isThai ? "leading-[1.4] tracking-normal" : "leading-[1.14]"
            }`}
            data-testid="journal-article-title"
          >
            {title}
          </h1>

          {excerpt && (
            <p className="mt-5 font-editorial-sans text-[18px] font-light leading-[1.7] text-[#625D58]">
              {excerpt}
            </p>
          )}
        </Reveal>

        <Reveal delay={0.08} as="figure" className="mt-12 md:mt-16">
          <div className="aspect-[16/9] overflow-hidden bg-[#D8D0C5]">
            <Img
              src={article.hero_image}
              alt={title}
              priority
              sizes="(min-width: 1280px) 1280px, 100vw"
              className="h-full w-full object-cover"
            />
          </div>
          {article.image_is_illustrative && (
            <figcaption className="caption mt-3 text-[#625D58]" data-testid="journal-article-caption">
              {j.illustrativeCaption}
            </figcaption>
          )}
        </Reveal>

        {/* Reading Column (max 680px) */}
        <div
          className={`mx-auto mt-14 max-w-[680px] space-y-7 text-left text-[18px] font-light text-[#4A3B34] ${
            isThai ? "leading-[1.85] tracking-normal" : "font-editorial-sans leading-[1.75]"
          }`}
          data-testid="journal-article-body"
        >
          {bodyParagraphs.map((paragraph, idx) => (
            <div key={idx}>
              <p>{paragraph}</p>
              {pullQuote && idx === 1 && (
                <blockquote className="my-12 py-2" data-testid="journal-pull-quote">
                  <span aria-hidden="true" className="mb-6 block h-px w-8 bg-[#C4AD8A]" />
                  <p
                    className={`font-display text-[26px] font-light text-[#4A3B34] sm:text-[30px] ${
                      isThai ? "not-italic leading-[1.6] tracking-normal" : "italic leading-[1.35]"
                    }`}
                  >
                    {pullQuote}
                  </p>
                </blockquote>
              )}
            </div>
          ))}
        </div>

        {/* Previous / Next Article Navigation */}
        {(prev || next) && (
          <nav
            aria-label={j.articleNavLabel}
            className="mx-auto mt-16 flex max-w-[680px] items-center justify-between gap-6 border-t border-[#D8D0C5] pt-8"
            data-testid="journal-article-nav"
          >
            <div>
              {prev && (
                <Link
                  to={to(`/journal/${prev.slug}`)}
                  className="link-line inline-flex"
                  data-testid="journal-prev-link"
                >
                  <span>{j.prevArticle}</span>
                </Link>
              )}
            </div>
            <div>
              {next && (
                <Link
                  to={to(`/journal/${next.slug}`)}
                  className="link-line inline-flex"
                  data-testid="journal-next-link"
                >
                  <span>{j.nextArticle}</span>
                </Link>
              )}
            </div>
          </nav>
        )}
      </div>
    </article>
  );
}
