import { Link } from "react-router-dom";
import { ArrowRight, Award, ConciergeBell, Leaf, Sparkles } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import { IMG } from "@/images";
import PageHero from "@/components/PageHero";
import CtaSection from "@/components/CtaSection";
import { Reveal, FadeImage } from "@/components/motion";

const PILLAR_ICONS = [Award, ConciergeBell, Sparkles, Leaf];

export default function Developments() {
  const { t } = useLanguage();
  usePageMeta(t.developments.metaTitle, t.developments.metaDesc);
  const b = t.developments.banyan;

  return (
    <div data-testid="developments-page">
      <PageHero
        image={IMG.spa}
        overline={t.developments.heroOverline}
        lines={t.developments.heroLines}
        lead={t.developments.heroLead}
        testid="developments-hero"
      />

      {/* BANYAN WHITE ZONE */}
      <section className="container-x py-20 md:py-28" data-testid="banyan-zone">
        <Reveal>
          <div className="overflow-hidden rounded-3xl border border-ink/10 bg-white shadow-soft">
            <div className="border-b border-ink/8 px-8 py-10 md:px-14 md:py-14">
              <p className="overline !text-gold">{b.label}</p>
              <h2 className="mt-4 font-display text-3xl font-medium leading-tight md:text-5xl">{b.title}</h2>
              <div className="mt-6 flex flex-wrap gap-3">
                <span className="rounded-full bg-parch px-4 py-2 text-xs font-semibold text-ink" data-testid="banyan-developed-by">
                  {b.developedBy}
                </span>
                <span className="rounded-full bg-parch px-4 py-2 text-xs font-semibold text-ink" data-testid="banyan-managed-by">
                  {b.managedBy}
                </span>
              </div>
              <p className="mt-6 max-w-2xl text-base leading-relaxed text-mist">{b.text}</p>
            </div>
            <div className="grid md:grid-cols-2">
              {b.pillars.map((p, i) => {
                const Icon = PILLAR_ICONS[i % PILLAR_ICONS.length];
                return (
                  <Reveal
                    key={i}
                    delay={i * 0.06}
                    className={`p-8 md:p-12 ${i % 2 === 0 ? "md:border-r" : ""} ${i < 2 ? "border-b" : ""} border-ink/8`}
                    data-testid={`banyan-pillar-${i}`}
                  >
                    <span className="inline-flex rounded-full bg-parch p-3 text-gold">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-5 font-display text-2xl font-medium">{p.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-mist md:text-base">{p.text}</p>
                  </Reveal>
                );
              })}
            </div>
            <div className="border-t border-ink/8 bg-parch/50 px-8 py-8 md:px-14">
              <p className="text-xs leading-relaxed text-stone md:text-sm" data-testid="banyan-distinction-note">
                {b.note}
              </p>
              <Link to="/contact?intent=banyan" className="btn-primary mt-6" data-testid="banyan-enquire-button">
                {b.cta} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      {/* IMAGE BAND */}
      <section className="container-x pb-24 md:pb-32" data-testid="developments-image-band">
        <div className="grid gap-5 md:grid-cols-12">
          <FadeImage src={IMG.spa} alt="Banyan Tree wellness setting" className="rounded-3xl shadow-soft md:col-span-7" imgClassName="aspect-[16/9]" />
          <FadeImage src={IMG.golden} alt="Golden morning over the Khao Yai foothills" className="rounded-3xl shadow-soft md:col-span-5" imgClassName="aspect-[16/9] md:aspect-auto md:h-full" delay={0.12} />
        </div>
      </section>

      <CtaSection />
    </div>
  );
}
