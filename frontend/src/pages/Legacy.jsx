import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import PageHero from "@/components/PageHero";
import Img from "@/components/Img";
import NextLinks from "@/components/NextLinks";
import { Reveal } from "@/components/motion";
import { IMG } from "@/data/estate";
import { PUBLICATION_GATES } from "@/data/publication";

// Estate Legacy: the estate as a whole, then the residences already built within it.
export default function Legacy() {
  const { t, to } = useLanguage();
  const e = t.estate;
  const l = t.legacy;
  const [lead, ...gallery] = l.gallery;
  usePageMeta(l.metaTitle, l.metaDesc, { image: IMG.lake });

  return (
    <div data-testid="legacy-page">
      <PageHero image={IMG.lake} eyebrow={l.hero.eyebrow} lines={l.hero.lines} lead={l.hero.lead} caption={t.home.vision.caption} testid="legacy-hero" />

      <section className="container-x grid gap-10 py-24 md:py-36 lg:grid-cols-12 lg:gap-16" data-testid="legacy-philosophy">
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

      {PUBLICATION_GATES.cadastralGeometryApproved && <section className="bg-ivory py-24 md:py-36" data-testid="legacy-facts">
        <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <figure>
              <div className="aspect-[4/5] overflow-hidden bg-limestone">
                <Img src="/assets/type-c-photo-lakeside.webp" alt={`${t.residencesData.c.type} — ${t.residence.photoCaps.lakeside}`} sizes="(min-width: 1024px) 40vw, 100vw" className="h-full w-full object-cover" />
              </div>
              <figcaption className="caption mt-3">
                {t.residencesData.c.type} — {t.residence.photoCaps.lakeside}
              </figcaption>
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
      </section>}

      <section className="py-24 md:py-36" data-testid="legacy-built">
        <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <p className="eyebrow">{l.built.eyebrow}</p>
            <h2 className="display-lg mt-6">{l.built.title}</h2>
          </Reveal>
          <Reveal delay={0.12} className="lg:col-span-6 lg:col-start-7 lg:pt-16">
            <p className="lead">{l.built.text}</p>
          </Reveal>
        </div>
        <Reveal as="figure" className="mt-16" data-testid="legacy-panorama">
          <div className="aspect-[16/9] overflow-hidden bg-limestone md:aspect-[2.5/1]">
            <Img src={lead.src} alt={lead.cap} className="h-full w-full object-cover" />
          </div>
          <figcaption className="container-x caption mt-3">{lead.cap}</figcaption>
        </Reveal>
        <div className="container-x mt-16 grid gap-x-5 gap-y-10 sm:grid-cols-2">
          {gallery.map((g, i) => (
            <Reveal as="figure" key={g.src} delay={(i % 2) * 0.1} className={i % 2 ? "sm:mt-16" : ""}>
              <div className="aspect-[4/3] overflow-hidden bg-limestone">
                <Img src={g.src} alt={g.cap} sizes="(min-width: 640px) 48vw, 100vw" className="h-full w-full object-cover" />
              </div>
              <figcaption className="caption mt-3">{g.cap}</figcaption>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container-x pb-24 md:pb-36" data-testid="legacy-components">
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
                    <span className="link-line mt-8">{c.cta}</span>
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

      <section className="bg-ivory py-24 md:py-36" data-testid="legacy-archive">
        <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <p className="eyebrow">{l.archive.eyebrow}</p>
            <h2 className="display-lg mt-6">{l.archive.title}</h2>
            <p className="lead mt-6">{l.archive.text}</p>
          </Reveal>
          <div className="lg:col-span-6 lg:col-start-7">
            <ul className="border-t border-walnut/12">
              {l.archive.items.map((item, i) => (
                <Reveal as="li" key={item.title} delay={i * 0.06} className="grid gap-2 border-b border-walnut/12 py-6 sm:grid-cols-5 sm:gap-6">
                  <h3 className="font-display text-2xl font-light sm:col-span-2">{item.title}</h3>
                  <p className="text-[15px] leading-relaxed text-walnut-soft sm:col-span-3">{item.text}</p>
                </Reveal>
              ))}
            </ul>
            <p className="mt-8 text-sm italic leading-relaxed text-walnut-muted">{l.archive.name}</p>
          </div>
        </div>
      </section>

      <NextLinks keys={["masterplan", "collections"]} />
    </div>
  );
}
