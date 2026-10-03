import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import { IMG } from "@/images";
import PageHero from "@/components/PageHero";
import CtaSection from "@/components/CtaSection";
import { Reveal, FadeImage } from "@/components/motion";

export default function Estate() {
  const { t } = useLanguage();
  usePageMeta(t.estate.metaTitle, t.estate.metaDesc);

  return (
    <div data-testid="estate-page">
      <PageHero
        image={IMG.lake}
        overline={t.estate.heroOverline}
        lines={t.estate.heroLines}
        lead={t.estate.heroLead}
        testid="estate-hero"
      />

      {/* STATS */}
      <section className="container-x py-20 md:py-28" data-testid="estate-stats">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Reveal>
              <p className="overline">{t.estate.factsOverline}</p>
              <h2 className="mt-4 font-display text-3xl font-medium leading-tight md:text-4xl">
                {t.estate.factsTitle}
              </h2>
            </Reveal>
          </div>
          <div className="lg:col-span-7">
            <div className="grid grid-cols-3 gap-6">
              {t.estate.stats.map((s, i) => (
                <Reveal key={i} delay={i * 0.1} data-testid={`estate-stat-${i}`}>
                  <p className="font-display text-5xl font-light text-ink md:text-7xl">{s.value}</p>
                  <p className="mt-2 text-xs font-semibold uppercase tracking-[0.16em] text-mist">{s.label}</p>
                </Reveal>
              ))}
            </div>
            <Reveal delay={0.3}>
              <p className="mt-8 text-xs leading-relaxed text-stone">{t.estate.statsNote}</p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* AERIAL */}
      <section className="container-x" data-testid="estate-aerial">
        <FadeImage src={IMG.aerial} alt="Aerial view of The Creston Hill estate" className="rounded-3xl shadow-soft" imgClassName="aspect-[16/8] w-full" />
      </section>

      {/* EDITORIAL */}
      <section className="container-x py-24 md:py-32" data-testid="estate-editorial">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <Reveal>
              <p className="overline">{t.estate.editorialOverline}</p>
              <h2 className="mt-4 font-display text-3xl font-medium leading-tight md:text-5xl">
                {t.estate.editorialTitle}
              </h2>
              <p className="mt-6 max-w-lg text-base leading-relaxed text-mist">{t.estate.editorialText}</p>
              <div className="mt-10 flex flex-wrap gap-4">
                <Link to="/masterplan" className="btn-primary" data-testid="estate-masterplan-link">
                  {t.estate.masterplanCta} <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/residences" className="btn-outline" data-testid="estate-residences-link">
                  {t.estate.residencesCta}
                </Link>
              </div>
            </Reveal>
          </div>
          <div className="lg:col-span-6">
            <div className="grid gap-px overflow-hidden rounded-3xl border border-ink/8 bg-ink/8 sm:grid-cols-2">
              {t.estate.facts.map((f, i) => (
                <Reveal key={i} delay={i * 0.06} className="bg-white p-7" data-testid={`estate-fact-${i}`}>
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-sage">{f.label}</p>
                  <p className="mt-2 text-sm font-medium leading-relaxed text-ink">{f.value}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* PRINCIPLES */}
      <section className="bg-parch/70 py-24 md:py-32" data-testid="estate-principles">
        <div className="container-x">
          <Reveal>
            <p className="overline">{t.estate.principlesOverline}</p>
            <h2 className="mt-4 max-w-2xl font-display text-3xl font-medium leading-tight md:text-5xl">
              {t.estate.principlesTitle}
            </h2>
          </Reveal>
          <div className="mt-14 grid gap-5 md:grid-cols-2">
            {t.estate.principles.map((p, i) => (
              <Reveal
                key={i}
                delay={i * 0.08}
                className="group rounded-3xl border border-ink/6 bg-cream p-8 transition-shadow duration-500 hover:shadow-soft md:p-10"
                data-testid={`estate-principle-${i}`}
              >
                <span className="font-display text-4xl font-light text-gold/60">0{i + 1}</span>
                <h3 className="mt-4 font-display text-2xl font-medium">{p.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-mist md:text-base">{p.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* RESIDENCE TEASER STRIP */}
      <section className="container-x py-24 md:py-32" data-testid="estate-residence-strip">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="overline">{t.residencesPage.overline}</p>
            <h2 className="mt-4 max-w-xl font-display text-3xl font-medium leading-tight md:text-4xl">
              {t.home.residences.title}
            </h2>
          </div>
          <Link to="/residences" className="link-underline inline-flex items-center gap-2" data-testid="estate-residences-strip-link">
            {t.home.residences.cta} <ArrowUpRight className="h-4 w-4" />
          </Link>
        </Reveal>
        <div className="mt-12 grid grid-cols-2 gap-5 lg:grid-cols-4">
          {t.residencesData.map((r, i) => (
            <Reveal key={r.key} delay={i * 0.08}>
              <Link to={`/residences/${r.key}`} className="group block" data-testid={`estate-residence-${r.key}-card`}>
                <div className="overflow-hidden rounded-2xl">
                  <img
                    src={`/assets/type-${r.key}-exterior.webp`}
                    alt={`${r.type} exterior`}
                    loading="lazy"
                    className="aspect-[4/5] w-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-[1.05]"
                  />
                </div>
                <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.22em] text-sage">
                  {t.common.ref} {r.code}
                </p>
                <h3 className="mt-1 font-display text-xl font-medium">{r.type}</h3>
                <p className="text-sm text-mist">
                  {r.area} {t.common.sqm}
                </p>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <CtaSection />
    </div>
  );
}
