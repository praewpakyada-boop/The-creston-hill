import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import { IMG, RESIDENCE_MEDIA } from "@/images";
import PageHero from "@/components/PageHero";
import CtaSection from "@/components/CtaSection";
import { Reveal } from "@/components/motion";

export default function Residences() {
  const { t } = useLanguage();
  usePageMeta(t.residencesPage.metaTitle, t.residencesPage.metaDesc);

  return (
    <div data-testid="residences-page">
      <PageHero
        image={IMG.aerial}
        overline={t.residencesPage.overline}
        lines={t.residencesPage.titleLines}
        lead={t.residencesPage.lead}
        testid="residences-hero"
      />

      <section className="container-x py-20 md:py-28" data-testid="residences-index">
        <div className="space-y-8">
          {t.residencesData.map((r, i) => (
            <Reveal key={r.key} delay={0.05}>
              <Link
                to={`/residences/${r.key}`}
                className="group grid overflow-hidden rounded-3xl border border-ink/8 bg-white shadow-soft transition-shadow duration-500 hover:shadow-lift md:grid-cols-12"
                data-testid={`residence-index-${r.key}-card`}
              >
                <div className={`overflow-hidden md:col-span-7 ${i % 2 === 1 ? "md:order-2" : ""}`}>
                  <img
                    src={RESIDENCE_MEDIA[r.key].exterior}
                    alt={`${r.type} exterior`}
                    loading="lazy"
                    className="aspect-[16/10] h-full w-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-[1.04]"
                  />
                </div>
                <div className="flex flex-col justify-center p-8 md:col-span-5 md:p-12">
                  <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-gold">
                    {t.common.ref} {r.code}
                  </p>
                  <h2 className="mt-2 font-display text-3xl font-medium md:text-4xl">{r.type}</h2>
                  <p className="mt-1 font-display text-xl text-sage">
                    {r.area} {t.common.sqm}
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-mist md:text-base">{r.desc}</p>
                  <span className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-ink">
                    {t.residencesPage.explore}
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container-x pb-24 md:pb-32" data-testid="residences-archive-note">
        <Reveal>
          <div className="rounded-3xl bg-parch p-8 md:p-12">
            <h2 className="font-display text-2xl font-medium md:text-3xl">{t.residencesPage.noteTitle}</h2>
            <p className="mt-4 max-w-3xl text-sm leading-relaxed text-mist md:text-base">{t.residencesPage.noteText}</p>
          </div>
        </Reveal>
      </section>

      <CtaSection />
    </div>
  );
}
