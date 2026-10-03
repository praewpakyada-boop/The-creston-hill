import { useState } from "react";
import { Link } from "react-router-dom";
import { Expand, ArrowRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import { IMG } from "@/images";
import PageHero from "@/components/PageHero";
import EstatePlan from "@/components/EstatePlan";
import Lightbox from "@/components/Lightbox";
import CtaSection from "@/components/CtaSection";
import { Reveal } from "@/components/motion";

export default function Masterplan() {
  const { t } = useLanguage();
  usePageMeta(t.masterplan.metaTitle, t.masterplan.metaDesc);
  const [lightbox, setLightbox] = useState(null);

  return (
    <div data-testid="masterplan-page">
      <PageHero
        image={IMG.hero}
        overline={t.masterplan.heroOverline}
        lines={t.masterplan.heroLines}
        lead={t.masterplan.heroLead}
        testid="masterplan-hero"
      />

      {/* ZONES */}
      <section className="container-x py-20 md:py-28" data-testid="masterplan-zones">
        <Reveal>
          <p className="overline">{t.masterplan.zonesOverline}</p>
          <h2 className="mt-4 max-w-2xl font-display text-3xl font-medium leading-tight md:text-4xl">
            {t.masterplan.zonesTitle}
          </h2>
        </Reveal>
        <div className="mt-10 flex flex-wrap gap-3">
          {t.masterplan.zones.map((z, i) => (
            <Reveal key={z} delay={i * 0.05}>
              <span
                className="inline-flex h-14 min-w-14 items-center justify-center rounded-full border border-ink/12 bg-white px-5 font-display text-lg font-medium text-ink"
                data-testid={`zone-chip-${z}`}
              >
                {z}
              </span>
            </Reveal>
          ))}
        </div>
      </section>

      {/* SCHEMATIC */}
      <section className="container-x pb-24 md:pb-32" data-testid="masterplan-schematic">
        <Reveal>
          <p className="overline">{t.masterplan.schematic.overline}</p>
          <h2 className="mt-4 max-w-2xl font-display text-3xl font-medium leading-tight md:text-4xl">
            {t.masterplan.schematic.title}
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-mist">{t.masterplan.schematic.lead}</p>
        </Reveal>
        <div className="mt-12">
          <EstatePlan />
        </div>
      </section>

      {/* ARCHIVE MASTERPLAN IMAGE */}
      <section className="bg-parch/70 py-24 md:py-32" data-testid="masterplan-archive">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Reveal>
              <p className="overline">{t.masterplan.archiveOverline}</p>
              <h2 className="mt-4 font-display text-3xl font-medium leading-tight md:text-4xl">
                {t.masterplan.archiveTitle}
              </h2>
              <p className="mt-5 text-base leading-relaxed text-mist">{t.masterplan.archiveText}</p>
              <Link to="/contact?intent=info" className="btn-primary mt-9" data-testid="masterplan-request-info-button">
                {t.masterplan.archiveCta} <ArrowRight className="h-4 w-4" />
              </Link>
            </Reveal>
          </div>
          <div className="lg:col-span-7">
            <Reveal delay={0.15}>
              <button
                onClick={() => setLightbox({ src: IMG.masterplan, caption: t.masterplan.archiveCaption })}
                className="group relative block w-full overflow-hidden rounded-3xl border border-ink/8 bg-white p-3 shadow-soft"
                data-testid="masterplan-archive-image-button"
              >
                <img
                  src={IMG.masterplan}
                  alt={t.masterplan.archiveCaption}
                  loading="lazy"
                  className="w-full rounded-2xl object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-[1.03]"
                />
                <span className="absolute bottom-6 right-6 inline-flex items-center gap-2 rounded-full bg-ink/80 px-4 py-2 text-xs font-semibold text-cream backdrop-blur">
                  <Expand className="h-3.5 w-3.5" /> {t.masterplan.viewFull}
                </span>
              </button>
              <p className="mt-4 text-center text-[11px] uppercase tracking-[0.22em] text-stone">
                {t.common.notToScale}
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <CtaSection />
      <Lightbox image={lightbox} onClose={() => setLightbox(null)} />
    </div>
  );
}
