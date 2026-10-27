import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import PageHero from "@/components/PageHero";
import Img from "@/components/Img";
import { Reveal } from "@/components/motion";
import { IMG } from "@/data/estate";

export default function Estate() {
  const { t, to } = useLanguage();
  const e = t.estate;
  usePageMeta(e.metaTitle, e.metaDesc, { image: IMG.lake });

  return (
    <div data-testid="estate-page">
      <PageHero image={IMG.lake} eyebrow={e.hero.eyebrow} lines={e.hero.lines} lead={e.hero.lead} caption={t.home.vision.caption} testid="estate-hero" />

      <section className="container-x grid gap-10 py-24 md:py-36 lg:grid-cols-12 lg:gap-16" data-testid="estate-philosophy">
        <Reveal className="lg:col-span-5">
          <p className="eyebrow">{e.philosophy.eyebrow}</p>
          <h2 className="display-lg mt-6">{e.philosophy.title}</h2>
        </Reveal>
        <Reveal delay={0.12} className="space-y-6 lg:col-span-6 lg:col-start-7 lg:pt-16">
          {e.philosophy.paragraphs.map((p) => (
            <p key={p} className="lead">
              {p}
            </p>
          ))}
        </Reveal>
      </section>

      <section className="bg-ivory py-24 md:py-36" data-testid="estate-facts">
        <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <figure>
              <div className="aspect-[4/5] overflow-hidden bg-limestone">
                <Img src="/assets/type-c-photo-lakeside.webp" alt={`${t.residencesData.c.type} — ${t.residence.photoCaps.lakeside}`} sizes="(min-width: 1024px) 40vw, 100vw" className="h-full w-full object-cover" />
              </div>
              <figcaption className="caption mt-3">{t.residencesData.c.type} — {t.residence.photoCaps.lakeside}</figcaption>
            </figure>
          </Reveal>
          <div className="lg:col-span-6 lg:col-start-7">
            <Reveal>
              <h2 className="display-md">{e.factsTitle}</h2>
            </Reveal>
            <dl className="mt-10 border-t border-walnut/12">
              {e.facts.map((f, i) => (
                <Reveal key={f.label} delay={i * 0.04} className="grid gap-1 border-b border-walnut/12 py-5 sm:grid-cols-5 sm:gap-6">
                  <dt className="eyebrow pt-1 sm:col-span-2">{f.label}</dt>
                  <dd className="text-[15px] leading-relaxed text-walnut sm:col-span-3">{f.value}</dd>
                </Reveal>
              ))}
            </dl>
            <p className="mt-6 text-xs text-walnut-muted">{t.common.sourceNote}</p>
          </div>
        </div>
      </section>

      <section className="py-24 md:py-36" data-testid="estate-architecture">
        <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-4">
            <p className="eyebrow">{e.architecture.eyebrow}</p>
            <h2 className="display-lg mt-6">{e.architecture.title}</h2>
            <p className="lead mt-6">{e.architecture.text}</p>
          </Reveal>
          <Reveal delay={0.12} className="lg:col-span-8">
            <figure>
              <div className="aspect-[3/2] overflow-hidden bg-limestone">
                <Img src="/assets/type-d-photo-exterior.webp" alt={e.architecture.caption} sizes="(min-width: 1024px) 64vw, 100vw" className="h-full w-full object-cover" />
              </div>
              <figcaption className="caption mt-3">{e.architecture.caption}</figcaption>
            </figure>
          </Reveal>
        </div>
      </section>

      <section className="container-x pb-24 md:pb-36" data-testid="estate-components">
        <Reveal className="max-w-2xl">
          <p className="eyebrow">{e.components.eyebrow}</p>
          <h2 className="display-lg mt-6">{e.components.title}</h2>
        </Reveal>
        <ol className="mt-14 grid border-t border-walnut/12 md:grid-cols-3">
          {e.components.items.map((c, i) => {
            const body = (
              <>
                <span className="font-display text-sm text-walnut-muted">0{i + 1}</span>
                <h3 className="mt-6 font-display text-[28px] font-light leading-tight">{c.name}</h3>
                <p className="mt-4 text-[15px] leading-[1.75] text-walnut-soft">{c.text}</p>
              </>
            );
            return (
              <Reveal
                key={c.name}
                as="li"
                delay={i * 0.08}
                className={`border-b border-walnut/12 py-10 md:border-b-0 md:px-8 md:py-12 ${i ? "md:border-l" : "md:pl-0"} ${i === 2 ? "md:pr-0" : ""}`}
              >
                {c.to ? (
                  <Link to={to(c.to)} className="group block">
                    {body}
                    <span className="link-line mt-8">{t.nav[c.to.slice(1)]}</span>
                  </Link>
                ) : (
                  body
                )}
              </Reveal>
            );
          })}
        </ol>
        <p className="mt-8 max-w-2xl text-sm leading-relaxed text-walnut-muted">{e.components.note}</p>
      </section>

      <section className="border-t border-walnut/12" data-testid="estate-next">
        <div className="container-x grid md:grid-cols-2">
          {[
            { label: e.next.masterplan, path: "/masterplan", num: "02" },
            { label: e.next.residences, path: "/residences", num: "03" },
          ].map((n, i) => (
            <Link
              key={n.path}
              to={to(n.path)}
              className={`group flex items-baseline justify-between gap-6 py-12 md:py-16 ${i ? "border-t border-walnut/12 md:border-l md:border-t-0 md:pl-12" : "md:pr-12"}`}
            >
              <span className="font-display text-3xl font-light transition-colors duration-500 group-hover:text-bronze md:text-4xl">{n.label}</span>
              <span className="font-display text-sm text-walnut-muted">{n.num}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
