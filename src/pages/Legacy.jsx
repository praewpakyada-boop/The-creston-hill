import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import PageHero from "@/components/PageHero";
import Img from "@/components/Img";
import AmbientVideoFrame from "@/components/AmbientVideoFrame";
import NextLinks from "@/components/NextLinks";
import { ImageReveal, Reveal } from "@/components/motion";
import { IMG } from "@/data/estate";
import { PUBLICATION_GATES } from "@/data/publication";

// 02 / THE LEGACY: philosophy, three estate pillars, curated visual references, and estate documentation.
export default function Legacy() {
  const { t, to } = useLanguage();
  const e = t.estate;
  const l = t.legacy;
  const [lead, ...gallery] = l.gallery;
  usePageMeta(l.metaTitle, l.metaDesc, { image: IMG.lake });

  return (
    <div data-testid="legacy-page">
      <PageHero image={IMG.lake} headerInk="dark" eyebrow={l.hero.eyebrow} lines={l.hero.lines} lead={l.hero.lead} caption={t.home.vision.caption} testid="legacy-hero" />

      {/* Nature Sets the Rhythm. Architecture Answers. */}
      <section className="container-x grid items-start gap-10 pt-20 pb-14 text-left md:pt-28 md:pb-16 lg:grid-cols-12 lg:gap-16" data-testid="legacy-philosophy">
        <Reveal className="lg:col-span-5">
          <p className="eyebrow">{l.rhythm.eyebrow}</p>
          <h2 className="display-lg mt-6">{l.rhythm.heading}</h2>
        </Reveal>
        <Reveal delay={0.12} className="space-y-6 lg:col-span-6 lg:col-start-7">
          <p className="lead">{l.rhythm.body}</p>
          <p className="text-[15px] leading-[1.8] text-walnut-muted">{l.body2}</p>
        </Reveal>
      </section>

      {/* Three Pillars — Numbered Editorial Photo Strip (01 · 02 · 03) */}
      <section className="legacy-pillars-section border-y border-[#D8D0C5] bg-[#EFE7DC]/65 py-16 md:py-24" data-testid="legacy-pillars">
        <div className="container-x">
          <ol className="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-0">
            {l.pillars.map((pillar, i) => {
              const pillarImg = [
                "/assets/estate-valley-sunset.jpg",
                "/assets/creston-i-exterior.jpg",
                "/assets/creston-iv-foyer.jpg",
              ][i];
              return (
                <Reveal
                  key={pillar.label}
                  as="li"
                  delay={i * 0.08}
                  className={`flex flex-col text-left ${
                    i > 0 ? "border-t border-[#D8D0C5] pt-10 md:border-l md:border-t-0 md:pl-8 md:pt-0" : ""
                  } ${i < l.pillars.length - 1 ? "md:pr-8" : ""}`}
                >
                  <span className="font-display text-[32px] font-light leading-none text-[#96763B]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {pillarImg && (
                    <div className="mt-4 aspect-[16/10] w-full overflow-hidden bg-[#D8D0C5]">
                      <Img
                        src={pillarImg}
                        alt={pillar.subhead}
                        sizes="(min-width: 768px) 30vw, 100vw"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                  <p className="eyebrow mt-6 !text-[#7A5E2E]">{pillar.label}</p>
                  <span aria-hidden="true" className="mt-3 block h-px w-8 bg-[#B08F5E]" />
                  <h3 className="mt-4 font-display text-[25px] font-light leading-snug text-[#3E342C]">
                    {pillar.subhead}
                  </h3>
                  <p className="mt-3 text-[14.5px] leading-[1.8] text-[#5E5248]">{pillar.body}</p>
                </Reveal>
              );
            })}
          </ol>
        </div>
      </section>

      {PUBLICATION_GATES.cadastralGeometryApproved && (
        <section id="estate-specs" className="estate-specs-section container-x pb-16 md:pb-20" data-testid="legacy-facts">
          <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
            <ImageReveal as="figure" className="lg:col-span-5">
              <AmbientVideoFrame
                src="/media/legacy-valley.mp4"
                poster="/media/legacy-valley-poster.jpg"
                alt={l.videoCaption}
                aspectClassName="aspect-[3/4]"
                objectPosition="50% 48%"
                sizes="(min-width: 1024px) 40vw, 100vw"
                testidPrefix="legacy-valley-video"
              />
              <figcaption className="caption mt-3">
                {l.videoCaption}
              </figcaption>
            </ImageReveal>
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
              <p className="mt-6 text-[13.5px] leading-relaxed text-walnut-muted">{t.common.sourceNote}</p>
            </div>
          </div>
        </section>
      )}

      {/* Curated visual references with mandatory disclaimer */}
      <section className="border-t border-walnut/12 py-16 md:py-24" data-testid="legacy-built">
        <div className="container-x grid items-start gap-10 text-left lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <p className="eyebrow">{l.built.eyebrow}</p>
            <h2 className="display-lg mt-6">{l.built.title}</h2>
          </Reveal>
          <Reveal delay={0.12} className="lg:col-span-6 lg:col-start-7">
            <p className="lead">{l.built.text}</p>
            <p className="mt-6 border-l-2 border-[#B08F5E] pl-5 text-sm leading-relaxed text-[#5E5248]" data-testid="legacy-disclaimer">
              {l.disclaimer}
            </p>
          </Reveal>
        </div>
        <ImageReveal as="figure" className="mt-16" data-testid="legacy-panorama">
          <div className="aspect-[16/9] overflow-hidden bg-limestone md:aspect-[2.5/1]">
            <Img src={lead.src} alt={lead.cap} className="h-full w-full object-cover" />
          </div>
          <figcaption className="container-x caption mt-3">{lead.cap}</figcaption>
        </ImageReveal>
        <div className="container-x mt-16 grid gap-x-8 gap-y-12 sm:grid-cols-2">
          {gallery.map((g, i) => (
            <ImageReveal as="figure" key={g.src} delay={(i % 2) * 0.1}>
              <div className="aspect-[4/3] overflow-hidden bg-limestone">
                <Img src={g.src} alt={g.cap} sizes="(min-width: 640px) 48vw, 100vw" className="h-full w-full object-cover" />
              </div>
              <figcaption className="caption mt-3">{g.cap}</figcaption>
            </ImageReveal>
          ))}
        </div>
      </section>

      <section className="container-x pb-16 md:pb-20" data-testid="legacy-components">
        <Reveal className="max-w-2xl">
          <p className="eyebrow">{e.components.eyebrow}</p>
          <h2 className="display-lg mt-6">{e.components.title}</h2>
        </Reveal>
        <ol className="mt-14 grid border-t border-walnut/12 md:grid-cols-3">
          {e.components.items.map((c, i) => {
            const numeral = ["I", "II", "III"][i] || String(i + 1);
            const body = (
              <>
                <span className="font-display text-sm text-walnut-muted">{numeral}</span>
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
                    <span className="link-line mt-8 inline-flex items-center gap-2">
                      <span>{c.cta}</span>
                    </span>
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

      <section id="consultation-notice" className="consultation-notice-section bg-ivory pt-16 md:pt-20" data-testid="legacy-archive">
        <div className="container-x grid items-start gap-12 text-left lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <p className="eyebrow">{l.archive.eyebrow}</p>
            <h2 className="display-lg mt-6">{l.archive.title}</h2>
            <p className="lead mt-6">{l.archive.text}</p>
          </Reveal>
          <div className="lg:col-span-6 lg:col-start-7">
            <ul className="border-t border-walnut/12">
              {l.archive.items.map((item, i) => (
                <Reveal as="li" key={item.title} delay={i * 0.06} className="grid items-baseline gap-2 border-b border-walnut/12 py-6 sm:grid-cols-5 sm:gap-6">
                  <h3 className="font-display text-2xl font-light sm:col-span-2">{item.title}</h3>
                  <p className="text-[15px] leading-relaxed text-walnut-soft sm:col-span-3">{item.text}</p>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <NextLinks keys={["masterplan", "collections"]} />
    </div>
  );
}
