import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import PageHero from "@/components/PageHero";
import Img from "@/components/Img";
import NextLinks from "@/components/NextLinks";
import { Reveal } from "@/components/motion";
import { IMG, ZONES } from "@/data/estate";
import { PUBLICATION_GATES } from "@/data/publication";

// Land Plot Sale: a collection of its own, separate from the Creston A–D architectural references.
export default function LandPlots() {
  const { t, to } = useLanguage();
  const l = t.land;
  usePageMeta(l.metaTitle, l.metaDesc, { image: IMG.estateAerial });

  return (
    <div data-testid="land-page">
      <PageHero eyebrow={l.hero.eyebrow} lines={l.hero.lines} lead={l.hero.lead} testid="land-hero" />

      <Reveal as="figure" className="container-x" data-testid="land-aerial">
        <div className="relative aspect-[16/9] overflow-hidden bg-limestone md:aspect-[2.2/1]">
          <Img
            src={IMG.estateAerial}
            alt={l.alt}
            priority
            className="h-full w-full scale-[1.7] object-cover object-[63%_80%]"
            style={{ transformOrigin: "63% 80%" }}
          />
          <span className="absolute left-3 top-3 bg-porcelain/90 px-2.5 py-1 text-[10px] uppercase tracking-[0.2em] text-walnut-soft">{t.masterplan.aerial.badge}</span>
        </div>
        <figcaption className="caption mt-3">{l.caption}</figcaption>
      </Reveal>

      {PUBLICATION_GATES.cadastralGeometryApproved ? <section className="container-x grid gap-12 py-24 md:py-36 lg:grid-cols-12 lg:gap-16" data-testid="land-facts">
        <Reveal className="lg:col-span-5">
          <p className="eyebrow">{l.facts.eyebrow}</p>
          <h2 className="display-lg mt-6">{l.facts.title}</h2>
          <p className="lead mt-6">{l.facts.text}</p>
        </Reveal>
        <div className="lg:col-span-6 lg:col-start-7">
          <dl className="border-t border-walnut/12">
            {l.facts.items.map((f, i) => (
              <Reveal key={f.label} delay={i * 0.04} className="grid gap-1 border-b border-walnut/12 py-5 sm:grid-cols-5 sm:gap-6">
                <dt className="eyebrow pt-1 sm:col-span-2">{f.label}</dt>
                <dd className="text-[15px] leading-relaxed text-walnut sm:col-span-3">{f.value}</dd>
              </Reveal>
            ))}
          </dl>
          <ul className="mt-8 flex flex-wrap gap-2" aria-label={l.facts.zonesLabel}>
            {ZONES.map((z) => (
              <li key={z.key} className="border border-walnut/15 px-3 py-1.5 text-xs tracking-[0.12em] text-walnut-soft">
                {t.masterplan.explorer.zone} {z.label}
              </li>
            ))}
          </ul>
          <p className="mt-6 border-l border-bronze/50 pl-4 text-sm leading-relaxed text-walnut-soft" data-testid="land-count-note">
            {l.facts.countNote}
          </p>
          <p className="mt-4 text-xs text-walnut-muted">{t.common.sourceNote}</p>
          <Link to={to("/masterplan")} className="link-line mt-8" data-testid="land-masterplan-link">
            {l.facts.cta}
          </Link>
        </div>
      </section> : (
        <section className="container-x py-16 md:py-24" data-testid="land-verification-pending">
          <h2 className="display-md">{l.facts.title}</h2>
          <p className="lead mt-6 max-w-2xl">{l.facts.countNote}</p>
        </section>
      )}

      <section className="bg-ivory py-24 md:py-32" data-testid="land-verify">
        <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <p className="eyebrow">{l.verify.eyebrow}</p>
            <h2 className="display-lg mt-6">{l.verify.title}</h2>
          </Reveal>
          <Reveal delay={0.12} className="lg:col-span-6 lg:col-start-7 lg:pt-16">
            <ul className="border-t border-walnut/12">
              {l.verify.items.map((item) => (
                <li key={item} className="border-b border-walnut/12 py-4 text-[15px] leading-relaxed text-walnut-soft">
                  {item}
                </li>
              ))}
            </ul>
            <Link to={to("/enquiry?interest=land")} className="btn-solid mt-10" data-testid="land-enquire-link">
              {l.verify.cta}
            </Link>
          </Reveal>
        </div>
      </section>

      <NextLinks keys={["collections", "location"]} />
    </div>
  );
}
