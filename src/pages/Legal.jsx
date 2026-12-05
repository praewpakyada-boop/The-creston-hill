import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import PageHero from "@/components/PageHero";
import { Reveal, SectionReveal } from "@/components/motion";

function LegalPage({ kind }) {
  const { t } = useLanguage();
  const L = t.legal;
  usePageMeta(L[`${kind}Meta`], L[`${kind}Lead`]);
  const sections = L[`${kind}Sections`];

  return (
    <div data-testid={`${kind}-page`}>
      <PageHero eyebrow={L[`${kind}Overline`]} lines={[L[`${kind}Title`]]} lead={L[`${kind}Lead`]} testid={`${kind}-hero`} />
      <SectionReveal className="container-x pb-24 md:pb-36">
        <div className="max-w-4xl border-t border-walnut/12 text-left">
          {sections.map((sec, i) => (
            <Reveal key={sec.title} delay={i * 0.04} className="grid items-baseline gap-3 border-b border-walnut/12 py-8 md:grid-cols-3 md:gap-10" data-testid={`${kind}-section-${i}`}>
              <h2 className="eyebrow">{sec.title}</h2>
              <p className="text-[15px] leading-[1.8] text-walnut-soft md:col-span-2">{sec.text}</p>
            </Reveal>
          ))}
        </div>
      </SectionReveal>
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
