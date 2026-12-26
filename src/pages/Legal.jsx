import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import PageHero from "@/components/PageHero";
import { Reveal } from "@/components/motion";

function LegalPage({ kind }) {
  const { t } = useLanguage();
  const L = t.legal;
  usePageMeta(L[`${kind}Meta`], L[`${kind}Lead`]);
  const sections = L[`${kind}Sections`];

  return (
    <div className="bg-[#F7F2EA] text-[#4A3B34]" data-testid={`${kind}-page`}>
      <PageHero eyebrow={L[`${kind}Overline`]} lines={[L[`${kind}Title`]]} lead={L[`${kind}Lead`]} testid={`${kind}-hero`} />
      <section className="container-x pb-24 md:pb-36">
        <div className="max-w-4xl border-t border-[#D8D0C5] text-left">
          {sections.map((sec, i) => (
            <Reveal
              key={sec.title}
              delay={i * 0.04}
              className="grid items-baseline gap-3 border-b border-[#D8D0C5] py-8 md:grid-cols-3 md:gap-10"
              data-testid={`${kind}-section-${i}`}
            >
              <h2 className="eyebrow flex items-center gap-2.5">
                <span aria-hidden="true" className="inline-block bg-[#C4AD8A] editorial-diamond editorial-diamond--small" />
                <span>{sec.title}</span>
              </h2>
              <p className="text-[15.5px] leading-[1.85] text-walnut-soft md:col-span-2">{sec.text}</p>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}

export function Privacy() {
  return <LegalPage kind="privacy" />;
}

export function Terms() {
  return <LegalPage kind="terms" />;
}

export function NotFound() {
  const { t, to } = useLanguage();
  const L = t.legal;
  usePageMeta(L.notFoundMeta, L.notFoundLead, { noindex: true });
  return (
    <div data-testid="not-found-page">
      <PageHero eyebrow={L.notFoundOverline} lines={[L.notFoundTitle]} lead={L.notFoundLead} testid="not-found-hero">
        <Link to={to("/")} className="btn-solid mt-10" data-testid="not-found-home-link">
          {L.notFoundHome}
        </Link>
      </PageHero>
      <div className="pb-24" />
    </div>
  );
}
