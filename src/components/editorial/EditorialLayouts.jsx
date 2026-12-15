import { motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import Img from "@/components/Img";

const V4_EASE = [0.22, 1, 0.36, 1];
const V4_VIEWPORT = { once: true, amount: 0.12 };

/**
 * V4 Editorial Motion: 400ms entrance, max 16px rise, once per element.
 * Respects prefers-reduced-motion; priority bypasses initial hiding for LCP Hero.
 */
export function EditorialReveal({
  children,
  as = "div",
  delay = 0,
  priority = false,
  className = "",
  ...rest
}) {
  const reduce = useReducedMotion();
  if (reduce || priority) {
    const StaticTag = as;
    return (
      <StaticTag className={className} data-v4-motion="static" {...rest}>
        {children}
      </StaticTag>
    );
  }

  const MotionTag = motion[as] || motion.div;
  return (
    <MotionTag
      className={className}
      data-v4-motion="editorial-400ms"
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={V4_VIEWPORT}
      transition={{ duration: 0.4, ease: V4_EASE, delay: Math.min(delay, 0.16) }}
      {...rest}
    >
      {children}
    </MotionTag>
  );
}

/**
 * Layout 01 — Asymmetric 40/60 Editorial Split (Hero)
 * 40% Pearl Ivory editorial column / 60% full-bleed verified project photography.
 * Uses min-height: 100svh so content expands naturally without clipping.
 */
export function AsymmetricEditorialSplit({
  eyebrow,
  titleLines,
  lead,
  primaryCta,
  secondaryCta,
  imageSrc,
  imageAlt,
  imagePosition = "50% 42%",
  caption,
  isThai = false,
  testid = "v4-hero-split",
}) {
  return (
    <section
      className="relative grid min-h-[100svh] w-full grid-cols-1 bg-[#F7F2EA] text-[#4A3B34] lg:grid-cols-12"
      data-testid={testid}
      data-v4-layout="01-editorial-split"
    >
      {/* Left 40% (5/12 cols on desktop): Editorial Column on Pearl Ivory */}
      <div className="flex flex-col justify-between bg-[#F7F2EA] px-6 pb-14 pt-[124px] text-left sm:px-10 md:px-12 lg:col-span-5 lg:px-14 lg:pb-16 lg:pt-[152px] xl:px-16">
        <div aria-hidden="true" className="hidden lg:block" />

        <EditorialReveal priority className="max-w-[34rem]">
          <p className={isThai ? "v4-meta-th" : "v4-meta-en"} data-testid="home-hero-eyebrow">
            {eyebrow}
          </p>

          <h1
            className={`mt-6 text-[#4A3B34] ${isThai ? "v4-hero-th" : "v4-hero-en"}`}
            data-testid="home-hero-heading"
          >
            {titleLines.map((line, idx) => (
              <span key={idx} className="block">
                {line}
              </span>
            ))}
          </h1>

          <span aria-hidden="true" className="mt-8 block bg-[#C4AD8A] editorial-diamond" />

          <p className="v4-body mt-7 max-w-[38ch] text-[#5D4B43]" data-testid="home-hero-lead">
            {lead}
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-5">
            {primaryCta && (
              <a
                href={primaryCta.href}
                className={`v4-cta-primary ${isThai ? "tracking-normal" : "uppercase tracking-[0.15em]"}`}
                data-testid="home-hero-primary"
              >
                {primaryCta.label}
              </a>
            )}
            {secondaryCta && (
              <Link
                to={secondaryCta.to}
                className={`v4-cta-link ${isThai ? "tracking-normal" : "uppercase tracking-[0.15em]"}`}
                data-testid="home-hero-secondary"
              >
                {secondaryCta.label}
              </Link>
            )}
          </div>
        </EditorialReveal>

        <div className="mt-12 flex items-center justify-between border-t border-[#D8D0C5] pt-5">
          <p className={isThai ? "v4-meta-th" : "v4-meta-en"} data-testid="home-hero-caption">
            {caption}
          </p>
          <span className={isThai ? "v4-meta-th" : "v4-meta-en"}>01 / 07</span>
        </div>
      </div>

      {/* Right 60% (7/12 cols on desktop): Full-Bleed Authentic Project Photography (Square Edges) */}
      <div className="relative min-h-[54svh] w-full overflow-hidden bg-[#EFE7DC] lg:col-span-7 lg:min-h-[100svh]">
        <Img
          src={imageSrc}
          alt={imageAlt}
          priority
          sizes="(min-width: 1024px) 58vw, 100vw"
          style={{ objectPosition: imagePosition }}
          className="h-full w-full object-cover contrast-[0.98] saturate-[0.94]"
          data-testid="home-hero-image"
        />
      </div>
    </section>
  );
}

/**
 * Layout 02 — Reversed Asymmetric Editorial Split (Master 02)
 * Padded Warm Ivory monograph frame (.v4-section-space + .container-editorial) keeps scrolled
 * transparent navigation over calm Warm Ivory while framing the square-edged photograph on the left (5/12).
 */
export function ReversedEditorialSplit({
  id,
  eyebrow,
  heading,
  body,
  quote,
  cta,
  secondaryCta,
  imageSrc,
  imageAlt,
  imageCaption,
  imagePosition = "50% 50%",
  isThai = false,
  testid = "v4-reversed-split",
}) {
  return (
    <section
      id={id}
      className="v4-section-space scroll-mt-24 border-y border-[#D8D0C5] bg-[#EFE7DC] text-[#4A3B34]"
      data-testid={testid}
      data-v4-layout="02-reversed-split"
    >
      <div className="container-editorial">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16 xl:gap-20">
          {/* Left 42% (5/12 cols): Framed square-edged authentic project photograph */}
          <EditorialReveal as="figure" className="lg:col-span-5">
            <div className="aspect-[4/5] w-full overflow-hidden bg-[#D8D0C5] sm:aspect-[4/3] lg:aspect-[4/5]">
              <Img
                src={imageSrc}
                alt={imageAlt}
                sizes="(min-width: 1024px) 42vw, 100vw"
                style={{ objectPosition: imagePosition }}
                className="h-full w-full object-cover contrast-[0.98] saturate-[0.94]"
              />
            </div>
            {imageCaption && (
              <figcaption className={`mt-3 text-left ${isThai ? "v4-meta-th" : "v4-meta-en"}`}>
                {imageCaption}
              </figcaption>
            )}
          </EditorialReveal>

          {/* Right 58% (7/12 cols): Editorial narrative on Warm Ivory */}
          <div className="text-left lg:col-span-7 lg:pl-4">
            <EditorialReveal className="max-w-[38rem]">
              <p className={isThai ? "v4-meta-th" : "v4-meta-en"}>{eyebrow}</p>
              <h2 className={`mt-6 text-[#4A3B34] ${isThai ? "v4-display-th" : "v4-display-en"}`}>
                {heading}
              </h2>
              <span aria-hidden="true" className="mt-8 block bg-[#C4AD8A] editorial-diamond" />
              <p className="v4-body mt-7 text-[#4A3B34]">{body}</p>
              {quote && (
                <blockquote
                  className={`mt-8 border-l border-[#C4AD8A] pl-5 text-[#5D4B43] ${
                    isThai ? "v4-subhead-th not-italic" : "v4-subhead-en italic"
                  }`}
                >
                  {quote}
                </blockquote>
              )}
              <div className="mt-10 flex flex-wrap items-center gap-8">
                {cta && (
                  <Link
                    to={cta.to}
                    className={
                      cta.variant === "primary"
                        ? `v4-cta-primary ${isThai ? "tracking-normal" : "uppercase tracking-[0.15em]"}`
                        : `v4-cta-link ${isThai ? "tracking-normal" : "uppercase tracking-[0.15em]"}`
                    }
                    data-testid={cta.testid}
                  >
                    {cta.label}
                  </Link>
                )}
                {secondaryCta && (
                  <Link
                    to={secondaryCta.to}
                    className={`v4-cta-link ${isThai ? "tracking-normal" : "uppercase tracking-[0.15em]"}`}
                    data-testid={secondaryCta.testid}
                  >
                    {secondaryCta.label}
                  </Link>
                )}
              </div>
            </EditorialReveal>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Layout 03 — Panoramic Photography Plate
 * Wide square-edged landscape photograph anchored by restrained architectural copy and CTA.
 */
export function PanoramicPhotographyPlate({
  id,
  eyebrow,
  heading,
  body,
  caption,
  stats,
  cta,
  secondaryCta,
  imageSrc,
  imageAlt,
  imagePosition = "50% 50%",
  surface = "pearl",
  isThai = false,
  testid = "v4-panoramic-plate",
}) {
  const bgClass = surface === "warm" ? "bg-[#EFE7DC]" : "bg-[#F7F2EA]";
  return (
    <section
      id={id}
      className={`v4-section-space border-b border-[#D8D0C5] ${bgClass} text-[#4A3B34]`}
      data-testid={testid}
      data-v4-layout="03-panoramic-plate"
    >
      <div className="container-editorial">
        <EditorialReveal className="grid items-end gap-8 text-left lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className={isThai ? "v4-meta-th" : "v4-meta-en"}>{eyebrow}</p>
            <h2 className={`mt-5 text-[#4A3B34] ${isThai ? "v4-display-th" : "v4-display-en"}`}>
              {heading}
            </h2>
          </div>
          {stats && (
            <div className="lg:col-span-5 lg:text-right">
              <p className={isThai ? "v4-meta-th" : "v4-meta-en"}>{stats}</p>
            </div>
          )}
        </EditorialReveal>

        <EditorialReveal as="figure" className="mt-10 md:mt-14">
          <div className="aspect-[16/10] w-full overflow-hidden bg-[#D8D0C5] md:aspect-[21/9]">
            <Img
              src={imageSrc}
              alt={imageAlt}
              sizes="(min-width: 1512px) 1440px, 100vw"
              style={{ objectPosition: imagePosition }}
              className="h-full w-full object-cover contrast-[0.98] saturate-[0.94]"
            />
          </div>
          {caption && (
            <figcaption className={`mt-4 text-left ${isThai ? "v4-meta-th" : "v4-meta-en"}`}>
              {caption}
            </figcaption>
          )}
        </EditorialReveal>

        <EditorialReveal className="mt-10 grid items-center gap-8 border-t border-[#D8D0C5] pt-8 text-left lg:grid-cols-12">
          <p className="v4-body max-w-[54ch] text-[#5D4B43] lg:col-span-7">{body}</p>
          <div className="flex flex-wrap items-center gap-6 lg:col-span-5 lg:justify-end">
            {cta && (
              <Link
                to={cta.to}
                className={
                  cta.variant === "primary"
                    ? `v4-cta-primary ${isThai ? "tracking-normal" : "uppercase tracking-[0.15em]"}`
                    : `v4-cta-link ${isThai ? "tracking-normal" : "uppercase tracking-[0.15em]"}`
                }
                data-testid={cta.testid}
              >
                {cta.label}
              </Link>
            )}
            {secondaryCta && (
              <Link
                to={secondaryCta.to}
                className={`v4-cta-link ${isThai ? "tracking-normal" : "uppercase tracking-[0.15em]"}`}
                data-testid={secondaryCta.testid}
              >
                {secondaryCta.label}
              </Link>
            )}
          </div>
        </EditorialReveal>
      </div>
    </section>
  );
}

/**
 * Layout 04 — Architectural Reference Index (Two-Column Monograph Index)
 * Clean 2-column architectural index for Creston I–IV. Square edges, hairlines, zero generic cards.
 */
export function ArchitecturalReferenceIndex({
  id,
  eyebrow,
  heading,
  body,
  items,
  note,
  cta,
  isThai = false,
  testid = "v4-architectural-index",
}) {
  return (
    <section
      id={id}
      className="v4-section-space border-b border-[#D8D0C5] bg-[#F7F2EA] text-[#4A3B34]"
      data-testid={testid}
      data-v4-layout="04-architectural-index"
    >
      <div className="container-editorial">
        <EditorialReveal className="grid items-end gap-8 border-b border-[#D8D0C5] pb-10 text-left lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className={isThai ? "v4-meta-th" : "v4-meta-en"}>{eyebrow}</p>
            <h2 className={`mt-5 text-[#4A3B34] ${isThai ? "v4-display-th" : "v4-display-en"}`}>
              {heading}
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="v4-body text-[#5D4B43]">{body}</p>
          </div>
        </EditorialReveal>

        <div className="mt-14 grid grid-cols-1 gap-x-12 gap-y-16 md:grid-cols-2 lg:gap-x-16 lg:gap-y-20">
          {items.map((item, idx) => (
            <EditorialReveal key={item.slug} delay={(idx % 2) * 0.08}>
              <Link
                to={item.to}
                className="group block text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4A3B34]"
                data-testid={`home-reference-${item.slug}`}
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#D8D0C5]">
                  <Img
                    src={item.imageSrc}
                    alt={item.imageAlt}
                    sizes="(min-width: 768px) 46vw, 100vw"
                    className="h-full w-full object-cover contrast-[0.98] saturate-[0.94]"
                  />
                </div>
                <div className="mt-5 flex items-baseline justify-between gap-4 border-b border-[#D8D0C5] pb-4">
                  <div>
                    <p className={isThai ? "v4-meta-th" : "v4-meta-en"}>{item.caption}</p>
                    <h3 className={`mt-2 text-[#4A3B34] transition-colors duration-300 group-hover:text-[#5D4B43] ${isThai ? "v4-subhead-th" : "v4-subhead-en"}`}>
                      {item.title}
                    </h3>
                  </div>
                  <span className="font-display text-[22px] font-light tracking-[0.12em] text-[#625D58]">
                    {item.roman}
                  </span>
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                  <span className={isThai ? "v4-meta-th" : "v4-meta-en"}>{item.specs}</span>
                  <span className={`v4-cta-link !pb-0.5 ${isThai ? "tracking-normal" : "uppercase tracking-[0.15em]"}`}>
                    {item.viewLabel}
                  </span>
                </div>
              </Link>
            </EditorialReveal>
          ))}
        </div>

        <EditorialReveal className="mt-16 flex flex-col items-start justify-between gap-6 border-t border-[#D8D0C5] pt-10 text-left md:flex-row md:items-center">
          <p className={`max-w-2xl text-[#4A3B34] ${isThai ? "v4-subhead-th not-italic" : "v4-subhead-en italic"}`} data-testid="home-references-note">
            {note}
          </p>
          {cta && (
            <Link
              to={cta.to}
              className={`v4-cta-link shrink-0 ${isThai ? "tracking-normal" : "uppercase tracking-[0.15em]"}`}
              data-testid={cta.testid}
            >
              {cta.label}
            </Link>
          )}
        </EditorialReveal>
      </div>
    </section>
  );
}

/**
 * Master 05 — Statement Page (Dark Walnut Editorial Interlude)
 * Creates deliberate tonal rhythm across the composed sequence (Dark Walnut #4A3B34 + Pearl Ivory #F7F2EA).
 */
export function StatementPage({
  id,
  eyebrow,
  statement,
  subline,
  cta,
  isThai = false,
  testid = "v4-statement-page",
}) {
  return (
    <section
      id={id}
      className="v4-section-space bg-[#4A3B34] text-[#F7F2EA]"
      data-testid={testid}
      data-v4-layout="05-statement-page"
    >
      <div className="container-editorial text-center">
        <EditorialReveal className="mx-auto flex max-w-4xl flex-col items-center">
          <span aria-hidden="true" className="block bg-[#C4AD8A] editorial-diamond" />
          {eyebrow && (
            <p
              className={`mt-7 text-[#EFE7DC] ${
                isThai ? "v4-meta-th !text-[#EFE7DC]" : "v4-meta-en !text-[#EFE7DC]"
              }`}
            >
              {eyebrow}
            </p>
          )}
          <blockquote
            className={`mt-7 text-[#F7F2EA] ${
              isThai ? "v4-display-th not-italic" : "v4-display-en italic"
            }`}
          >
            {statement}
          </blockquote>
          {subline && (
            <p className="v4-body mt-7 max-w-[52ch] text-[#EFE7DC]">{subline}</p>
          )}
          <span aria-hidden="true" className="mt-10 block bg-[#A49386]/60 editorial-diamond" />
          {cta && (
            <Link
              to={cta.to}
              className={`mt-9 inline-flex items-center gap-2 border-b border-[#F7F2EA] pb-1 font-editorial-sans text-[12px] font-medium text-[#F7F2EA] transition-colors duration-200 hover:border-[#C4AD8A] hover:text-[#EFE7DC] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F7F2EA] ${
                isThai ? "tracking-normal" : "uppercase tracking-[0.15em]"
              }`}
              data-testid={cta.testid}
            >
              {cta.label}
            </Link>
          )}
        </EditorialReveal>
      </div>
    </section>
  );
}

/**
 * Location Editorial Section — Verified Geographic Narrative + Facts + Atmospheric Ridge Plate
 */
export function TypographicStatement({
  id,
  eyebrow,
  heading,
  body,
  facts,
  imageSrc,
  imageAlt,
  cta,
  isThai = false,
  testid = "v4-typographic-statement",
}) {
  return (
    <section
      id={id}
      className="v4-section-space border-b border-[#D8D0C5] bg-[#F7F2EA] text-[#4A3B34]"
      data-testid={testid}
      data-v4-layout="06-location-monograph"
    >
      <div className="container-editorial">
        <EditorialReveal className="grid items-end gap-8 text-left lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className={isThai ? "v4-meta-th" : "v4-meta-en"}>{eyebrow}</p>
            <h2 className={`mt-5 text-[#4A3B34] ${isThai ? "v4-display-th" : "v4-display-en"}`}>
              {heading}
            </h2>
            <p className="v4-body mt-6 max-w-[48ch] text-[#5D4B43]">{body}</p>
          </div>
          <div className="lg:col-span-5 lg:flex lg:justify-end">
            {cta && (
              <Link
                to={cta.to}
                className={`v4-cta-link ${isThai ? "tracking-normal" : "uppercase tracking-[0.15em]"}`}
                data-testid={cta.testid}
              >
                {cta.label}
              </Link>
            )}
          </div>
        </EditorialReveal>

        {facts && facts.length > 0 && (
          <EditorialReveal className="mt-12 grid grid-cols-1 border-y border-[#D8D0C5] text-left sm:grid-cols-3">
            {facts.map((fact, idx) => (
              <div
                key={fact.label}
                className={`py-7 ${
                  idx > 0 ? "border-t border-[#D8D0C5] sm:border-l sm:border-t-0 sm:pl-8" : ""
                } ${idx < facts.length - 1 ? "sm:pr-8" : ""}`}
              >
                <p className={isThai ? "v4-meta-th" : "v4-meta-en"}>{fact.label}</p>
                <p className={`mt-2.5 text-[#4A3B34] ${isThai ? "v4-subhead-th" : "v4-subhead-en"}`}>
                  {fact.value}
                </p>
              </div>
            ))}
          </EditorialReveal>
        )}

        {imageSrc && (
          <EditorialReveal as="figure" className="mt-12">
            <div className="aspect-[16/9] w-full overflow-hidden bg-[#D8D0C5] md:aspect-[2.35/1]">
              <Img
                src={imageSrc}
                alt={imageAlt}
                sizes="(min-width: 1512px) 1440px, 100vw"
                className="h-full w-full object-cover object-center contrast-[0.98] saturate-[0.94]"
              />
            </div>
          </EditorialReveal>
        )}
      </div>
    </section>
  );
}

/**
 * Layout 06 — Image-Led Closing Composition (Master 06 — Private Viewing)
 * Padded Warm Ivory monograph frame keeps scrolled transparent header over pure Warm Ivory,
 * transitioning cleanly into the existing Dark Walnut Corporate Footer.
 */
export function ClosingComposition({
  id,
  eyebrow,
  heading,
  body,
  advisoryNote,
  cta,
  imageSrc,
  imageAlt,
  imagePosition = "12% 50%",
  isThai = false,
  testid = "v4-closing-composition",
}) {
  return (
    <section
      id={id}
      className="v4-section-space bg-[#EFE7DC] text-[#4A3B34]"
      data-testid={testid}
      data-v4-layout="06-closing-composition"
    >
      <div className="container-editorial">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16 xl:gap-20">
          <EditorialReveal as="figure" className="lg:col-span-5">
            <div className="aspect-[16/10] w-full overflow-hidden bg-[#D8D0C5] lg:aspect-[5/4]">
              <Img
                src={imageSrc}
                alt={imageAlt}
                sizes="(min-width: 1024px) 42vw, 100vw"
                style={{ objectPosition: imagePosition }}
                className="h-full w-full object-cover contrast-[0.98] saturate-[0.94]"
              />
            </div>
          </EditorialReveal>

          <div className="text-left lg:col-span-7 lg:pl-4">
            <EditorialReveal className="max-w-[36rem]">
              <p className={isThai ? "v4-meta-th" : "v4-meta-en"}>{eyebrow}</p>
              <h2 className={`mt-6 text-[#4A3B34] ${isThai ? "v4-display-th" : "v4-display-en"}`}>
                {heading}
              </h2>
              <span aria-hidden="true" className="mt-8 block bg-[#C4AD8A] editorial-diamond" />
              <p className="v4-body mt-7 text-[#5D4B43]">{body}</p>
              {cta && (
                <div className="mt-10">
                  <Link
                    to={cta.to}
                    className={`v4-cta-primary ${isThai ? "tracking-normal" : "uppercase tracking-[0.15em]"}`}
                    data-testid={cta.testid}
                  >
                    {cta.label}
                  </Link>
                </div>
              )}
              {advisoryNote && (
                <p className={`mt-7 ${isThai ? "v4-meta-th" : "v4-meta-en"}`}>{advisoryNote}</p>
              )}
            </EditorialReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
