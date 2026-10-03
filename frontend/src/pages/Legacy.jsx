import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import { IMG } from "@/images";
import PageHero from "@/components/PageHero";
import CtaSection from "@/components/CtaSection";
import { Reveal, FadeImage } from "@/components/motion";

export default function Legacy() {
  const { t } = useLanguage();
  usePageMeta(t.legacy.metaTitle, t.legacy.metaDesc);

  return (
    <div data-testid="legacy-page">
      <PageHero
        image={IMG.golden}
        overline={t.legacy.heroOverline}
        lines={t.legacy.heroLines}
        lead={t.legacy.heroLead}
        testid="legacy-hero"
      />

      {/* PULL QUOTE */}
      <section className="container-x py-20 md:py-28" data-testid="legacy-quote">
        <Reveal>
          <blockquote className="mx-auto max-w-3xl text-center">
            <p className="font-display text-2xl font-light italic leading-snug text-ink md:text-4xl">
              {t.legacy.quote}
            </p>
            <cite className="mt-6 block text-xs font-semibold uppercase not-italic tracking-[0.24em] text-sage">
              {t.legacy.quoteBy}
            </cite>
          </blockquote>
        </Reveal>
      </section>

      {/* CHAPTERS */}
      <section className="bg-parch/70 py-24 md:py-32" data-testid="legacy-chapters">
        <div className="container-x">
          <Reveal>
            <p className="overline">{t.legacy.chaptersOverline}</p>
            <h2 className="mt-4 max-w-2xl font-display text-3xl font-medium leading-tight md:text-5xl">
              {t.legacy.chaptersTitle}
            </h2>
          </Reveal>
          <div className="mt-16 grid gap-14 md:grid-cols-2 md:gap-x-16 md:gap-y-20">
            {t.legacy.chapters.map((c, i) => (
              <Reveal key={c.num} delay={(i % 2) * 0.12} className="relative" data-testid={`legacy-chapter-${c.num}`}>
                <span className="pointer-events-none absolute -top-12 left-0 select-none font-display text-[6rem] font-light leading-none text-sage/15 md:text-[7.5rem]">
                  {c.num}
                </span>
                <h3 className="relative font-display text-2xl font-medium md:text-3xl">{c.title}</h3>
                <p className="relative mt-4 text-sm leading-relaxed text-mist md:text-base">{c.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* TIMELINE */}
      <section className="container-x py-24 md:py-32" data-testid="legacy-timeline">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Reveal>
              <p className="overline">{t.legacy.timelineOverline}</p>
              <h2 className="mt-4 font-display text-3xl font-medium leading-tight md:text-4xl">
                {t.legacy.timelineTitle}
              </h2>
            </Reveal>
            <FadeImage src={IMG.lake} alt="The estate lake at The Creston Hill" className="mt-10 hidden rounded-3xl shadow-soft lg:block" imgClassName="aspect-[3/4]" />
          </div>
          <div className="lg:col-span-8">
            <ol className="relative border-l border-ink/10 pl-8 md:pl-12">
              {t.legacy.timeline.map((m, i) => (
                <Reveal key={i} as="li" delay={i * 0.1} className="relative pb-12 last:pb-0" data-testid={`timeline-item-${i}`}>
                  <span className="absolute -left-[37px] top-1.5 h-3 w-3 rounded-full border-2 border-gold bg-cream md:-left-[53px]" />
                  <p className="overline !text-gold">{m.year}</p>
                  <h3 className="mt-2 font-display text-xl font-medium md:text-2xl">{m.title}</h3>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-mist md:text-base">{m.text}</p>
                </Reveal>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <CtaSection />
    </div>
  );
}
