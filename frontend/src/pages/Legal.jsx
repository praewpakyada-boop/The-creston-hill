import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import { Reveal } from "@/components/motion";

function LegalPage({ kind }) {
  const { t } = useLanguage();
  const L = t.legal;
  usePageMeta(L[`${kind}Meta`], L[`${kind}Lead`]);
  const sections = L[`${kind}Sections`];

  return (
    <div data-testid={`${kind}-page`}>
      <section className="container-x pb-12 pt-40 md:pt-48">
        <Reveal>
          <p className="overline">{L[`${kind}Overline`]}</p>
          <h1 className="mt-5 font-display text-5xl font-medium leading-[1.04] tracking-tight md:text-6xl">{L[`${kind}Title`]}</h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-mist md:text-lg">{L[`${kind}Lead`]}</p>
        </Reveal>
      </section>
      <section className="container-x pb-20 md:pb-28">
        <div className="max-w-3xl divide-y divide-ink/8 border-y border-ink/8">
          {sections.map((sec, i) => (
            <Reveal key={sec.title} delay={i * 0.04}>
              <div className="grid gap-3 py-7 md:grid-cols-3 md:gap-8" data-testid={`${kind}-section-${i}`}>
                <h2 className="text-[11px] font-bold uppercase tracking-[0.22em] text-sage">{sec.title}</h2>
                <p className="text-sm leading-relaxed text-ink/85 md:col-span-2 md:text-base">{sec.text}</p>
              </div>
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
  const { t } = useLanguage();
  const L = t.legal;
  usePageMeta(L.notFoundMeta, L.notFoundLead);
  return (
    <section className="container-x flex min-h-[70vh] flex-col justify-end pb-20 pt-40" data-testid="not-found-page">
      <p className="overline">{L.notFoundOverline}</p>
      <h1 className="mt-5 font-display text-5xl font-medium leading-[1.04] tracking-tight md:text-6xl">{L.notFoundTitle}</h1>
      <p className="mt-6 max-w-xl text-base leading-relaxed text-mist md:text-lg">{L.notFoundLead}</p>
      <Link to="/" className="btn-primary mt-9 self-start" data-testid="not-found-home-link">
        <ArrowLeft className="h-4 w-4" /> {L.notFoundHome}
      </Link>
    </section>
  );
}
