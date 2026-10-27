import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import PageHero from "@/components/PageHero";
import { Reveal } from "@/components/motion";
import { BANYAN } from "@/data/estate";

// The partnered development is presented in type only: no imagery of it is authorised for this site.
export default function Developments() {
  const { t, to } = useLanguage();
  const d = t.developments;
  const b = d.banyan;
  usePageMeta(d.metaTitle, d.metaDesc);

  return (
    <div data-testid="developments-page">
      <PageHero eyebrow={d.hero.eyebrow} lines={d.hero.lines} lead={d.hero.lead} testid="developments-hero" />

      <section className="container-x pb-24 md:pb-36" data-testid="developments-banyan">
        <div className="border-t border-walnut/12 pt-16 md:pt-24">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <Reveal className="lg:col-span-6">
              <p className="eyebrow">{b.eyebrow}</p>
              <h2 className="display-lg mt-6">{b.name}</h2>
              <dl className="mt-10 grid grid-cols-2 border-t border-walnut/12">
                {b.roles.map((role, i) => (
                  <div key={role.label} className={`py-6 ${i ? "border-l border-walnut/12 pl-6" : "pr-6"}`}>
                    <dt className="eyebrow">{role.label}</dt>
                    <dd className="mt-2 font-display text-2xl font-light">{role.value}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
            <Reveal delay={0.12} className="lg:col-span-5 lg:col-start-8 lg:pt-16">
              <p className="lead">{b.text}</p>
              <h3 className="eyebrow mt-12">{b.distinctTitle}</h3>
              <ul className="mt-5 border-t border-walnut/12">
                {b.distinct.map((item) => (
                  <li key={item} className="border-b border-walnut/12 py-4 text-[15px] text-walnut">
                    {item}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="bg-walnut py-24 text-porcelain md:py-32" data-testid="developments-contact">
        <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <h2 className="display-md">{b.contactTitle}</h2>
            <p className="mt-6 text-[15px] leading-[1.75] text-porcelain/70">{b.contactText}</p>
          </Reveal>
          <Reveal delay={0.12} className="lg:col-span-6 lg:col-start-7">
            <ul className="border-t border-porcelain/15">
              {[
                { href: BANYAN.web, label: BANYAN.webLabel, external: true },
                { href: `mailto:${BANYAN.email}`, label: BANYAN.email },
                { href: `tel:${BANYAN.tel}`, label: BANYAN.phone },
              ].map((c) => (
                <li key={c.href} className="border-b border-porcelain/15">
                  <a
                    href={c.href}
                    {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="flex items-center justify-between gap-6 break-all py-5 font-display text-xl font-light transition-colors hover:text-champagne sm:text-2xl"
                  >
                    {c.label}
                    <span aria-hidden="true" className="shrink-0 text-sm">↗</span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-8 text-sm leading-relaxed text-porcelain/50">{b.note}</p>
          </Reveal>
        </div>
      </section>

      <section className="container-x py-20 text-center md:py-28">
        <Link to={to("/legacy")} className="link-line">
          {t.nav.legacy}
        </Link>
      </section>
    </div>
  );
}
