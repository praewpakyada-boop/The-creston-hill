import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import PageHero from "@/components/PageHero";
import Img from "@/components/Img";
import { Reveal } from "@/components/motion";

export default function Legacy() {
  const { t, to } = useLanguage();
  const l = t.legacy;
  const [lead, ...gallery] = l.gallery;
  usePageMeta(l.metaTitle, l.metaDesc, { image: lead.src });

  return (
    <div data-testid="legacy-page">
      <PageHero eyebrow={l.hero.eyebrow} lines={l.hero.lines} lead={l.hero.lead} testid="legacy-hero" />

      <Reveal as="figure" data-testid="legacy-panorama">
        <div className="aspect-[16/9] overflow-hidden bg-limestone md:aspect-[2.5/1]">
          <Img src={lead.src} alt={lead.cap} priority className="h-full w-full object-cover" />
        </div>
        <figcaption className="container-x caption mt-3">{lead.cap}</figcaption>
      </Reveal>

      <section className="container-x py-24 md:py-36" data-testid="legacy-built">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <p className="eyebrow">{l.built.eyebrow}</p>
            <h2 className="display-lg mt-6">{l.built.title}</h2>
          </Reveal>
          <Reveal delay={0.12} className="lg:col-span-6 lg:col-start-7 lg:pt-16">
            <p className="lead">{l.built.text}</p>
          </Reveal>
        </div>
        <div className="mt-16 grid gap-x-5 gap-y-10 sm:grid-cols-2">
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

      <section className="border-b border-walnut/12">
        <div className="container-x grid md:grid-cols-2">
          {[
            { label: l.next.residences, path: "/residences", num: "03" },
            { label: l.next.masterplan, path: "/masterplan", num: "02" },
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
