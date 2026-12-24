import { useMemo } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import { useMedia } from "@/context/MediaContext";
import usePageMeta, { SITE_URL } from "@/hooks/usePageMeta";
import { useOverlayHeader } from "@/components/HeaderTone";
import Img from "@/components/Img";
import { ImageReveal, Reveal } from "@/components/motion";
import ParallaxFrame from "@/components/ParallaxFrame";
import { EditableMediaElement, EmptySlotAdminPlaceholder, buildCropStyle } from "@/components/media/EditableMedia";
import { JOURNAL_SLOT_MAP } from "@/data/mediaSlots";
import {
  buildArticleJsonLd,
  getJournalArticleBySlug,
  getPublishedArticles,
  isJournalLive,
} from "@/data/journal";

// Verified Creston Hill secondary editorial plates & captions per article (zero unverified/third-party imagery)
const ARTICLE_PLATES = {
  "the-quiet-dialogue-american-contemporary-khao-yai": {
    heroCaptionEn: "Creston I · completed architectural reference",
    heroCaptionTh: "Creston I · แบบอ้างอิงทางสถาปัตยกรรมที่สร้างจริง",
    insetImage: "/assets/type-c-photo-dusk.webp",
    insetCaptionEn: "Creston III at dusk",
    insetCaptionTh: "Creston III ยามพลบค่ำ",
  },
  "land-first-choosing-a-legacy-plot": {
    heroCaptionEn: "The Creston Hill valley in late afternoon light",
    heroCaptionTh: "หุบเขาเดอะ เครสตัน ฮิลล์ ในแสงยามบ่าย",
    insetImage: "/assets/estate-lakeside.webp",
    insetCaptionEn: "Valley ridges and neighbouring lagoon outlook",
    insetCaptionTh: "แนวสันเขาและทิวทัศน์ผืนน้ำโดยรอบหุบเขา",
  },
  "days-set-by-the-valleys-light": {
    heroCaptionEn: "Morning stillness along the valley at The Creston Hill",
    heroCaptionTh: "ความสงบยามเช้าในหุบเขาเดอะ เครสตัน ฮิลล์",
    insetImage: "/assets/creston-iv-veranda.jpg",
    insetCaptionEn: "Sheltered veranda opening to the Khao Yai hills",
    insetCaptionTh: "เฉลียงกว้างเปิดรับสายลมและทิวเขาใหญ่",
  },
};

export default function JournalArticle() {
  useOverlayHeader("dark");
  const { slug } = useParams();
  const { lang, t, to } = useLanguage();
  const { resolveSlot, visualEditMode } = useMedia();
  const isThai = lang === "th";
  const j = t.journal;

  const live = isJournalLive();
  const article = useMemo(() => (live ? getJournalArticleBySlug(slug) : undefined), [live, slug]);
  const continueReading = useMemo(
    () => getPublishedArticles().filter((a) => a.slug !== slug).slice(0, 2),
    [slug],
  );

  const title = article ? (isThai ? article.title_th : article.title_en) : j.metaTitle;
  const excerpt = article ? (isThai ? article.excerpt_th : article.excerpt_en) : j.metaDesc;
  const jsonLd = useMemo(
    () => (article ? buildArticleJsonLd(article, lang, SITE_URL) : null),
    [article, lang],
  );

  usePageMeta(`${title} — ${j.metaTitle}`, excerpt, {
    image: article?.hero_image,
    type: "article",
    jsonLd,
  });

  if (!live || !article) {
    return <Navigate to={to(live ? "/journal" : "/")} replace />;
  }

  const categoryLabel = j.categories[article.category] || article.category;
  const paragraphs = isThai ? article.body_th : article.body_en;
  const pullQuote = isThai ? article.pull_quote_th : article.pull_quote_en;
  const plate = ARTICLE_PLATES[article.slug] || ARTICLE_PLATES["the-quiet-dialogue-american-contemporary-khao-yai"];
  const artSlots = JOURNAL_SLOT_MAP[article.slug] || JOURNAL_SLOT_MAP["the-quiet-dialogue-american-contemporary-khao-yai"];
  const heroMedia = resolveSlot(artSlots.hero, lang, { src: article.hero_image, alt: title });
  const insetMedia = resolveSlot(artSlots.inset, lang, { src: plate.insetImage, alt: isThai ? plate.insetCaptionTh : plate.insetCaptionEn });

  const articleLayout =
    article.slug === "land-first-choosing-a-legacy-plot"
      ? "asymmetric-split"
      : article.slug === "days-set-by-the-valleys-light"
        ? "cinematic-essay"
        : "monograph-centered";

  return (
    <article
      className="bg-[#F7F2EA] text-[#4A3B34]"
      data-testid="journal-article-page"
      data-article-layout={articleLayout}
    >
      {articleLayout === "asymmetric-split" ? (
        <header className="container-x border-b border-[#D8D0C5] pb-16 pt-[132px] md:pb-20 md:pt-[156px]">
          <div className="grid items-end gap-12 lg:grid-cols-12 lg:gap-14">
            <Reveal className="text-left lg:col-span-5">
              <div className="inline-flex items-center gap-3.5">
                <span aria-hidden="true" className="bg-[#C4AD8A] editorial-diamond editorial-diamond--small" />
                <p
                  className={`font-editorial-sans text-[#625D58] ${
                    isThai ? "text-[13.5px] tracking-normal" : "text-[11px] uppercase tracking-[0.22em]"
                  }`}
                  data-testid="journal-article-category"
                >
                  {isThai ? `บันทึก · ${categoryLabel}` : `JOURNAL · ${categoryLabel}`}
                </p>
              </div>
              <h1
                className={`mt-6 font-display font-light text-[#4A3B34] ${
                  isThai
                    ? "text-[clamp(30px,3.8vw,48px)] leading-[1.34] tracking-normal"
                    : "text-[clamp(34px,3.8vw,52px)] leading-[1.1] tracking-[-0.01em]"
                }`}
                data-testid="journal-article-title"
              >
                {title}
              </h1>
              <p
                className={`mt-6 text-[#5D4B43] ${
                  isThai
                    ? "font-editorial-sans text-[16.5px] leading-[1.78]"
                    : "font-display text-[20px] italic leading-[1.52]"
                }`}
              >
                {excerpt}
              </p>
              {article.read_time_minutes && (
                <p
                  className={`mt-7 border-t border-[#D8D0C5] pt-4 font-editorial-sans text-[#625D58] ${
                    isThai ? "text-[13px] tracking-normal" : "text-[10.5px] uppercase tracking-[0.22em]"
                  }`}
                  data-testid="journal-article-meta"
                >
                  {`${article.read_time_minutes} ${j.minRead}`}
                </p>
              )}
            </Reveal>

            {(!heroMedia.empty || visualEditMode) && (
              <figure className="lg:col-span-7" data-testid="journal-article-hero-image">
                <div className="relative overflow-hidden border border-[#D8D0C5] bg-[#EFE7DC]">
                  {heroMedia.empty ? (
                    <EmptySlotAdminPlaceholder slotId={artSlots.hero} className="aspect-[16/10]" />
                  ) : (
                    <EditableMediaElement
                      slotId={artSlots.hero}
                      fallbackSrc={article.hero_image}
                      fallbackAlt={title}
                      priority
                      sizes="(min-width: 1024px) 58vw, 100vw"
                      className="aspect-[16/10] w-full object-cover"
                    />
                  )}
                </div>
                {!heroMedia.empty && (
                  <figcaption className="mt-3 text-left font-editorial-sans text-[12px] text-[#625D58]">
                    {heroMedia.caption || (isThai ? plate.heroCaptionTh : plate.heroCaptionEn)}
                  </figcaption>
                )}
              </figure>
            )}
          </div>
        </header>
      ) : (
        <>
          {/* Centered Editorial Monograph or Cinematic Essay Header */}
          <header
            className={`container-x pb-14 pt-[132px] md:pb-16 md:pt-[156px] ${
              articleLayout === "cinematic-essay" ? "bg-[#EFE7DC] text-center" : "text-center"
            }`}
          >
            <Reveal className="mx-auto max-w-[820px]">
              <div className="inline-flex items-center justify-center gap-4">
                <span aria-hidden="true" className="bg-[#C4AD8A] editorial-diamond" />
                <p
                  className={`font-editorial-sans text-[#625D58] ${
                    isThai ? "text-[13.5px] tracking-normal" : "text-[11px] uppercase tracking-[0.22em]"
                  }`}
                  data-testid="journal-article-category"
                >
                  {isThai ? `บันทึก · ${categoryLabel}` : `JOURNAL · ${categoryLabel}`}
                </p>
                <span aria-hidden="true" className="bg-[#C4AD8A] editorial-diamond" />
              </div>

              <h1
                className={`mx-auto mt-7 max-w-[780px] font-display font-light text-[#4A3B34] ${
                  isThai
                    ? "text-[clamp(32px,4.2vw,52px)] leading-[1.32] tracking-normal"
                    : "text-[clamp(36px,4.2vw,56px)] leading-[1.12] tracking-[-0.01em]"
                }`}
                data-testid="journal-article-title"
              >
                {title}
              </h1>

              <p
                className={`mx-auto mt-6 max-w-[600px] text-[#5D4B43] ${
                  isThai
                    ? "font-editorial-sans text-[17px] leading-[1.78]"
                    : "font-display text-[20px] italic leading-[1.52] sm:text-[21px]"
                }`}
              >
                {excerpt}
              </p>

              {article.read_time_minutes && (
                <p
                  className={`mt-7 font-editorial-sans text-[#625D58] ${
                    isThai ? "text-[13px] tracking-normal" : "text-[10.5px] uppercase tracking-[0.22em]"
                  }`}
                  data-testid="journal-article-meta"
                >
                  {`${article.read_time_minutes} ${j.minRead}`}
                </p>
              )}
            </Reveal>
          </header>

          {/* Full-Width Architectural Lead Photograph */}
          {(!heroMedia.empty || visualEditMode) && (
            <figure className="w-full" data-testid="journal-article-hero-image">
              <div
                className={`relative mx-auto w-full overflow-hidden bg-[#EFE7DC] ${
                  articleLayout === "cinematic-essay" ? "max-w-none" : "max-w-[1440px]"
                }`}
              >
                {heroMedia.empty ? (
                  <EmptySlotAdminPlaceholder slotId={artSlots.hero} className="aspect-[16/9] max-h-[560px]" />
                ) : (
                  <EditableMediaElement
                    slotId={artSlots.hero}
                    fallbackSrc={article.hero_image}
                    fallbackAlt={title}
                    priority
                    sizes="100vw"
                    className={
                      articleLayout === "cinematic-essay"
                        ? "aspect-[21/9] max-h-[780px] w-full object-cover"
                        : "aspect-[16/9] max-h-[760px] w-full object-cover"
                    }
                  />
                )}
              </div>
              {!heroMedia.empty && (
                <figcaption className="container-x mt-3 text-left font-editorial-sans text-[12px] text-[#625D58]">
                  {heroMedia.caption || (isThai ? plate.heroCaptionTh : plate.heroCaptionEn)}
                </figcaption>
              )}
            </figure>
          )}
        </>
      )}

      {/* Narrow Editorial Reading Column with Drop Cap, Pull Quote & Large Inset Plate */}
      <div className="px-6 py-16 md:py-24" data-testid="journal-article-body">
        {/* Paragraphs 1 & 2 with Editorial Drop Cap / First-line Indent & Justified Alignment */}
        <div className="mx-auto max-w-[660px] space-y-7">
          {paragraphs.slice(0, 2).map((para, idx) => (
            <p
              key={`p-top-${idx}`}
              className={`font-editorial-sans text-[16px] leading-[1.9] text-[#4A3B34]/90 text-justify ${
                idx === 0 && !isThai
                  ? "first-letter:float-left first-letter:mr-3.5 first-letter:mt-1 first-letter:font-display first-letter:text-[68px] first-letter:font-light first-letter:leading-[0.8] first-letter:text-[#5D4B43]"
                  : isThai
                    ? "indent-[2.5em]"
                    : "indent-[2em]"
              }`}
            >
              {para}
            </p>
          ))}
        </div>

        {/* Centered Italic Pull Quote with Architectural Top & Bottom Hairlines */}
        {pullQuote && (
          <Reveal
            as="blockquote"
            className="mx-auto my-14 max-w-[820px] border-y border-[#D8D0C5] py-11 text-center md:my-16"
            data-testid="journal-article-quote"
          >
            <p
              className={`mx-auto max-w-[680px] font-display font-light text-[#4A3B34] ${
                isThai
                  ? "text-[24px] leading-[1.55] not-italic md:text-[28px]"
                  : "text-[26px] italic leading-[1.38] md:text-[32px]"
              }`}
            >
              “{pullQuote}”
            </p>
          </Reveal>
        )}

        {/* Paragraph 3 */}
        {paragraphs[2] && (
          <div className="mx-auto max-w-[660px]">
            <p
              className={`font-editorial-sans text-[16px] leading-[1.9] text-[#4A3B34]/90 text-justify ${
                isThai ? "indent-[2.5em]" : "indent-[2em]"
              }`}
            >
              {paragraphs[2]}
            </p>
          </div>
        )}

        {/* Large Inset Architectural Photography Plate */}
        {(!insetMedia.empty || visualEditMode) && (
          <figure className="mx-auto my-14 max-w-[1040px] md:my-16" data-testid="journal-article-inset-plate">
            {insetMedia.empty ? (
              <EmptySlotAdminPlaceholder slotId={artSlots.inset} className="aspect-[16/10]" />
            ) : (
              <ImageReveal className="relative bg-[#EFE7DC]">
                <ParallaxFrame className="aspect-[16/10] w-full bg-[#EFE7DC]" range={7}>
                  <EditableMediaElement
                    slotId={artSlots.inset}
                    fallbackSrc={plate.insetImage}
                    fallbackAlt={isThai ? plate.insetCaptionTh : plate.insetCaptionEn}
                    sizes="(min-width: 1024px) 1040px, 100vw"
                    className="h-full w-full object-cover"
                  />
                </ParallaxFrame>
              </ImageReveal>
            )}
            {!insetMedia.empty && (
              <figcaption className="mt-3 text-left font-editorial-sans text-[12px] text-[#625D58]">
                {insetMedia.caption || (isThai ? plate.insetCaptionTh : plate.insetCaptionEn)}
              </figcaption>
            )}
          </figure>
        )}

        {/* Remaining Paragraphs */}
        {paragraphs.slice(3).length > 0 && (
          <div className="mx-auto max-w-[660px] space-y-7">
            {paragraphs.slice(3).map((para, idx) => (
              <p
                key={`p-bot-${idx}`}
                className={`font-editorial-sans text-[16px] leading-[1.9] text-[#4A3B34]/90 text-justify ${
                  isThai ? "indent-[2.5em]" : "indent-[2em]"
                }`}
              >
                {para}
              </p>
            ))}
          </div>
        )}

        {/* Article Colophon & Back Link */}
        <div className="mx-auto mt-16 flex max-w-[660px] flex-wrap items-center justify-between gap-4 border-t border-[#D8D0C5] pt-6">
          <p
            className={`font-editorial-sans text-[#625D58] ${
              isThai ? "text-[13px] tracking-normal" : "text-[10.5px] uppercase tracking-[0.2em]"
            }`}
          >
            {isThai ? "เดอะ เครสตัน ฮิลล์ · บันทึก" : "THE CRESTON HILL · JOURNAL"}
          </p>
          <Link
            to={to("/journal")}
            className={`border-b border-[#4A3B34]/45 pb-1 font-editorial-sans text-[#4A3B34] transition-colors hover:border-[#4A3B34] ${
              isThai ? "text-[13.5px] tracking-normal" : "text-[11px] uppercase tracking-[0.18em]"
            }`}
            data-testid="journal-back-link"
          >
            {isThai ? "← กลับสู่หน้าบันทึก" : "← BACK TO THE JOURNAL"}
          </Link>
        </div>
      </div>

      {/* Continue Reading — Two-Column Editorial Index */}
      {continueReading.length > 0 && (
        <section
          aria-label={isThai ? "อ่านบทความอื่นต่อ" : "Continue reading"}
          className="container-x border-t border-[#D8D0C5] py-16 md:py-24"
          data-testid="journal-continue-reading"
        >
          <div className="flex items-center gap-4">
            <p
              className={`font-editorial-sans text-[#625D58] ${
                isThai ? "text-[13.5px] tracking-normal" : "text-[11px] uppercase tracking-[0.22em]"
              }`}
            >
              {isThai ? "อ่านต่อ" : "CONTINUE READING"}
            </p>
            <span aria-hidden="true" className="bg-[#C4AD8A] editorial-diamond" />
          </div>

          <div className="mt-10 grid grid-cols-1 gap-10 md:grid-cols-2 lg:gap-12">
            {continueReading.map((item) => {
              const itemTitle = isThai ? item.title_th : item.title_en;
              const itemExcerpt = isThai ? item.excerpt_th : item.excerpt_en;
              const itemCat = j.categories[item.category] || item.category;
              return (
                <Link
                  key={item.slug}
                  to={to(`/journal/${item.slug}`)}
                  className="group block text-left"
                  data-testid={`journal-related-${item.slug}`}
                >
                  {(() => {
                    const relSlot = JOURNAL_SLOT_MAP[item.slug]?.hero;
                    const relMedia = relSlot ? resolveSlot(relSlot, lang, { src: item.hero_image }) : { src: item.hero_image };
                    if (relMedia.empty || !relMedia.src) return null;
                    return (
                      <div className="overflow-hidden bg-[#EFE7DC]">
                        <Img
                          src={relMedia.src}
                          alt={relMedia.alt || itemTitle}
                          sizes="(min-width: 768px) 48vw, 100vw"
                          style={buildCropStyle(relMedia)}
                          className="aspect-[16/10] w-full object-cover transition-transform duration-500 ease-estate group-hover:scale-[1.02]"
                        />
                      </div>
                    );
                  })()}
                  <p
                    className={`mt-5 font-editorial-sans text-[#625D58] ${
                      isThai ? "text-[13px] tracking-normal" : "text-[10.5px] uppercase tracking-[0.2em]"
                    }`}
                  >
                    {itemCat}
                    {item.read_time_minutes ? ` · ${item.read_time_minutes} ${j.minRead}` : ""}
                  </p>
                  <h2
                    className={`mt-3 font-display font-light text-[#4A3B34] transition-colors group-hover:text-[#5D4B43] ${
                      isThai ? "text-[26px] leading-[1.35] tracking-normal" : "text-[28px] leading-[1.2] sm:text-[30px]"
                    }`}
                  >
                    {itemTitle}
                  </h2>
                  <p className="mt-3 max-w-[50ch] font-editorial-sans text-[14.5px] leading-[1.72] text-[#625D58]">
                    {itemExcerpt}
                  </p>
                  <span
                    className={`mt-5 inline-flex items-center gap-2 border-b border-[#4A3B34]/40 pb-1 font-editorial-sans text-[#4A3B34] transition-colors group-hover:border-[#4A3B34] ${
                      isThai ? "text-[13.5px] tracking-normal" : "text-[11px] uppercase tracking-[0.18em]"
                    }`}
                  >
                    <span>{isThai ? "อ่านบทความ" : "READ THE ARTICLE"}</span>
                    <span aria-hidden="true">→</span>
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </article>
  );
}
