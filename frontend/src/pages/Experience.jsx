import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import { IMG } from "@/images";
import PageHero from "@/components/PageHero";
import Panorama360 from "@/components/Panorama360";
import CtaSection from "@/components/CtaSection";
import { Reveal, FadeImage } from "@/components/motion";

export default function Experience() {
  const { t } = useLanguage();
  usePageMeta(t.experience.metaTitle, t.experience.metaDesc);
  const e = t.experience;

  return (
    <div data-testid="experience-page">
      <PageHero
        image={IMG.aerial}
        overline={e.heroOverline}
        lines={e.heroLines}
        lead={e.heroLead}
        testid="experience-hero"
      />

      {/* 360 PANORAMA */}
      <section className="container-x py-20 md:py-28" data-testid="experience-360">
        <Reveal>
          <p className="overline">{e.pano.overline}</p>
          <h2 className="mt-4 max-w-2xl font-display text-3xl font-medium leading-tight md:text-5xl">{e.pano.title}</h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-mist">{e.pano.lead}</p>
        </Reveal>
        <Reveal delay={0.15} className="mt-12">
          <Panorama360 src={IMG.hero} hint={e.pano.hint} badge={e.pano.badge} />
        </Reveal>
      </section>

      {/* CHAPTERS */}
      <section className="bg-parch/70 py-20 md:py-28" data-testid="experience-chapters">
        <div className="container-x">
          <Reveal>
            <p className="overline">{e.chaptersOverline}</p>
            <h2 className="mt-4 max-w-2xl font-display text-3xl font-medium leading-tight md:text-4xl">
              {e.chaptersTitle}
            </h2>
          </Reveal>
          <div className="mt-16 grid gap-14 md:grid-cols-3 md:gap-10">
            {e.chapters.map((c, i) => (
              <Reveal key={c.num} delay={i * 0.12} className="relative" data-testid={`experience-chapter-${c.num}`}>
                <span className="pointer-events-none absolute -top-12 left-0 select-none font-display text-[6.5rem] font-light leading-none text-sage/15">
                  {c.num}
                </span>
                <h3 className="relative font-display text-2xl font-medium md:text-3xl">{c.title}</h3>
                <p className="relative mt-4 text-sm leading-relaxed text-mist md:text-base">{c.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* WIDE IMAGE + CLOSING */}
      <section className="container-x py-20 md:py-28" data-testid="experience-closing">
        <FadeImage src={IMG.lake} alt="The lagoon at The Creston Hill" className="rounded-3xl shadow-soft" imgClassName="aspect-[16/8] w-full" />
        <Reveal className="mx-auto mt-16 max-w-2xl text-center">
          <p className="font-display text-2xl font-light italic leading-snug text-ink md:text-3xl">{e.closing}</p>
          <Link to="/contact?intent=visit" className="btn-primary mt-8" data-testid="experience-book-visit-button">
            {t.common.bookVisit} <ArrowRight className="h-4 w-4" />
          </Link>
        </Reveal>
      </section>

      <CtaSection />
    </div>
  );
}
