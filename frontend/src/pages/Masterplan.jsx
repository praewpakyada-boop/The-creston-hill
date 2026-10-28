import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import PageHero from "@/components/PageHero";
import AerialExplorer, { DESTINATIONS } from "@/components/AerialExplorer";
import MasterplanExplorer from "@/components/MasterplanExplorer";
import Lightbox from "@/components/Lightbox";
import { Reveal } from "@/components/motion";
import { IMG } from "@/data/estate";

export default function Masterplan() {
  const { t, to } = useLanguage();
  const m = t.masterplan;
  const [full, setFull] = useState(null);
  const [params, setParams] = useSearchParams();
  const view = DESTINATIONS.some((d) => d.key === params.get("view")) ? params.get("view") : "overview";
  usePageMeta(m.metaTitle, m.metaDesc, { image: IMG.estateAerial });

  // Each destination has its own address (?view=banyan), so a view can be shared or bookmarked.
  const select = (key) => setParams(key === "overview" ? {} : { view: key }, { replace: true, preventScrollReset: true });

  return (
    <div data-testid="masterplan-page">
      <PageHero eyebrow={m.hero.eyebrow} lines={m.hero.lines} lead={m.hero.lead} testid="masterplan-hero" />

      <section className="container-x pb-24 md:pb-32" data-testid="masterplan-destination">
        <Reveal className="mb-10 max-w-2xl">
          <p className="eyebrow">{m.aerial.eyebrow}</p>
          <h2 className="display-md mt-5">{m.aerial.title}</h2>
        </Reveal>
        <AerialExplorer active={view} onSelect={select} />
        <p className="mt-8 max-w-3xl border-l border-bronze/50 pl-5 text-sm leading-relaxed text-walnut-soft" data-testid="masterplan-aerial-note">
          {m.aerial.note}
        </p>
      </section>

      <section className="border-t border-walnut/12 py-24 md:py-32" id="zones" data-testid="masterplan-zones">
        <div className="container-x">
          <Reveal className="mb-12 max-w-2xl">
            <p className="eyebrow">{m.explorer.eyebrow}</p>
            <h2 className="display-md mt-5">{m.explorer.heading}</h2>
            <p className="lead mt-5">{m.explorer.lead}</p>
          </Reveal>
          <Reveal>
            <MasterplanExplorer onOpenFull={() => setFull({ src: IMG.masterplan, caption: m.explorer.caption })} />
          </Reveal>
        </div>
      </section>

      <section className="bg-ivory py-24 md:py-32" data-testid="masterplan-archive">
        <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <p className="eyebrow">{m.archive.eyebrow}</p>
            <h2 className="display-lg mt-6">{m.archive.title}</h2>
          </Reveal>
          <Reveal delay={0.12} className="lg:col-span-6 lg:col-start-7 lg:pt-16">
            <p className="lead">{m.archive.text}</p>
            <Link to={to("/enquiry?interest=info")} className="btn-line mt-10" data-testid="masterplan-request-link">
              {m.archive.cta}
            </Link>
          </Reveal>
        </div>
      </section>

      <Lightbox image={full} onClose={() => setFull(null)} />
    </div>
  );
}
