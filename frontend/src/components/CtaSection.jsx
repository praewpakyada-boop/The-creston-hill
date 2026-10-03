import { Link } from "react-router-dom";
import { Phone } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { Reveal } from "@/components/motion";

export default function CtaSection() {
  const { t } = useLanguage();
  return (
    <section className="container-x py-20 md:py-28" data-testid="cta-section">
      <Reveal>
        <div className="relative overflow-hidden rounded-3xl bg-ink px-8 py-14 text-center md:px-16 md:py-20">
          <svg viewBox="0 0 72 56" className="pointer-events-none absolute -right-8 -top-6 h-40 w-auto text-cream/8" aria-hidden="true">
            <circle cx="52" cy="14" r="5.5" stroke="currentColor" strokeWidth="1.6" />
            <path d="M6 46 L26 16 L38 34 L46 24 L66 46" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path d="M18 46 L33 27 L48 46" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </svg>
          <h2 className="relative font-display text-3xl font-medium leading-tight text-cream md:text-5xl">
            {t.cta.title}
          </h2>
          <p className="relative mx-auto mt-5 max-w-xl text-sm leading-relaxed text-cream/60 md:text-base">
            {t.cta.lead}
          </p>
          <div className="relative mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              to="/contact?intent=visit"
              className="inline-flex items-center gap-2 rounded-full bg-honey px-8 py-3.5 text-sm font-semibold text-ink transition-[background-color,transform] duration-300 hover:-translate-y-0.5 hover:bg-cream"
              data-testid="cta-section-book-visit-button"
            >
              {t.common.bookVisit}
            </Link>
            <a
              href="tel:+66807773636"
              className="inline-flex items-center gap-2 rounded-full border border-cream/25 px-8 py-3.5 text-sm font-semibold text-cream transition-colors duration-300 hover:border-honey hover:text-honey"
              data-testid="cta-section-call-button"
            >
              <Phone className="h-4 w-4" /> {t.common.phone}
            </a>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
