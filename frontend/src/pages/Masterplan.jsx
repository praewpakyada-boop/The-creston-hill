import { useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import PageHero from "@/components/PageHero";
import MasterplanExplorer from "@/components/MasterplanExplorer";
import Lightbox from "@/components/Lightbox";
import { Reveal } from "@/components/motion";
import { IMG } from "@/data/estate";

export default function Masterplan() {
  const { t, to } = useLanguage();
  const m = t.masterplan;
  const [full, setFull] = useState(null);
  usePageMeta(m.metaTitle, m.metaDesc, { image: IMG.masterplan });

  return (
    <div data-testid="masterplan-page">
      <PageHero eyebrow={m.hero.eyebrow} lines={m.hero.lines} lead={m.hero.lead} testid="masterplan-hero" />

      <section className="container-x pb-24 md:pb-36">
        <Reveal>
          <MasterplanExplorer onOpenFull={() => setFull({ src: IMG.masterplan, caption: m.explorer.caption })} />
        </Reveal>
      </section>

      <section className="bg-ivory py-24 md:py-32" data-testid="masterplan-archive">
        <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <p className="eyebrow">{m.archive.eyebrow}</p>
            <h2 className="display-lg mt-6">{m.archive.title}</h2>
          </Reveal>
          <Reveal delay={0.12} className="lg:col-span-6 lg:col-start-7 lg:pt-16">
            <p className="lead">{m.archive.text}</p>
            <Link to={to("/contact?interest=info")} className="btn-line mt-10" data-testid="masterplan-request-link">
              {m.archive.cta}
            </Link>
          </Reveal>
        </div>
      </section>

      <Lightbox image={full} onClose={() => setFull(null)} />
    </div>
  );
}
