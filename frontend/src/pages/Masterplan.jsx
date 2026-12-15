import { Link, useSearchParams } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import AerialExplorer, { DESTINATIONS } from "@/components/AerialExplorer";
import ParcelPlan from "@/components/ParcelPlan";
import MasterplanVideoHero from "@/components/MasterplanVideoHero";
import { Reveal } from "@/components/motion";
import { IMG } from "@/data/estate";

export default function Masterplan() {
  const { t, to } = useLanguage();
  const m = t.masterplan;
  const [params, setParams] = useSearchParams();
  const view = DESTINATIONS.some((d) => d.key === params.get("view")) ? params.get("view") : "overview";
  usePageMeta(m.metaTitle, m.metaDesc, { image: IMG.estateAerial });

  // Each destination has its own address (?view=banyan), so a view can be shared or bookmarked.
  const select = (key) => setParams(key === "overview" ? {} : { view: key }, { replace: true, preventScrollReset: true });

  return (
    <div data-testid="masterplan-page">
      <MasterplanVideoHero eyebrow={m.hero.eyebrow} lines={m.hero.lines} lead={m.hero.lead} />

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

      <div id="zones" data-testid="masterplan-zones">
        <ParcelPlan />
      </div>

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

    </div>
  );
}
