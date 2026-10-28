import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import PageHero from "@/components/PageHero";
import ResidenceCard from "@/components/ResidenceCard";
import { Reveal } from "@/components/motion";
import Img from "@/components/Img";
import { IMG, RESIDENCES } from "@/data/estate";

export default function Collections() {
  const { t, to } = useLanguage();
  const r = t.residences;
  const c = r.compare.cols;
  usePageMeta(r.metaTitle, r.metaDesc, { image: "/assets/type-a-photo-exterior.webp" });

  return (
    <div data-testid="collections-page">
      <PageHero eyebrow={r.hero.eyebrow} lines={r.hero.lines} lead={r.hero.lead} testid="collections-hero" />

      <section className="container-x pb-20 md:pb-28">
        <div className="grid gap-x-8 gap-y-16 sm:grid-cols-2">
          {RESIDENCES.map((res, i) => (
            <Reveal key={res.key} delay={(i % 2) * 0.1} className={i % 2 ? "sm:mt-24" : ""}>
              <ResidenceCard residence={res} aspect="aspect-[4/5]" sizes="(min-width: 640px) 45vw, 100vw" />
            </Reveal>
          ))}
        </div>
        <p className="mt-14 max-w-2xl text-sm leading-relaxed text-walnut-muted">{r.imageryNote}</p>
      </section>

      {/* Land is a separate collection, not a fifth residence type */}
      <section className="border-t border-walnut/12 py-24 md:py-32" data-testid="collections-land">
        <Link to={to("/collections/land")} className="container-x group grid items-center gap-10 lg:grid-cols-12 lg:gap-16" data-testid="collections-land-link">
          <div className="lg:col-span-7">
            <div className="relative aspect-[16/10] overflow-hidden bg-limestone">
              <Img
                src={IMG.estateAerial}
                alt={r.land.alt}
                sizes="(min-width: 1024px) 58vw, 100vw"
                className="h-full w-full scale-[1.9] object-cover object-[63%_80%] transition-transform duration-[1600ms] ease-estate group-hover:scale-[1.96]"
                style={{ transformOrigin: "63% 80%" }}
              />
              <span className="absolute left-3 top-3 bg-porcelain/90 px-2.5 py-1 text-[10px] uppercase tracking-[0.2em] text-walnut-soft">{t.masterplan.aerial.badge}</span>
            </div>
          </div>
          <div className="lg:col-span-5">
            <p className="eyebrow">{r.land.eyebrow}</p>
            <h2 className="display-lg mt-6 transition-colors duration-500 group-hover:text-bronze">{r.land.title}</h2>
            <p className="lead mt-6">{r.land.text}</p>
            <span className="link-line mt-10">{r.land.cta}</span>
          </div>
        </Link>
      </section>

      {/* The four types side by side — an index read across, not a spreadsheet */}
      <section className="bg-ivory py-24 md:py-32" data-testid="residences-compare">
        <div className="container-x">
          <Reveal>
            <h2 className="display-md">{r.compare.title}</h2>
          </Reveal>
          <div className="mt-12 overflow-x-auto">
            <table className="w-full min-w-[720px] border-t border-walnut/15 text-left">
              <caption className="sr-only">{r.compare.title}</caption>
              <thead>
                <tr className="eyebrow border-b border-walnut/15">
                  {[c.type, c.ref, c.area, c.storeys, c.masters, c.garage, c.staff].map((h) => (
                    <th key={h} scope="col" className="py-4 pr-6 font-medium">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {RESIDENCES.map((res) => (
                  <tr key={res.key} className="border-b border-walnut/15 text-[15px] text-walnut-soft">
                    <th scope="row" className="py-6 pr-6 font-normal">
                      <Link to={to(`/collections/${res.key}`)} className="font-display text-4xl font-light text-walnut transition-colors hover:text-bronze">
                        {res.key.toUpperCase()}
                      </Link>
                    </th>
                    <td className="py-6 pr-6">{res.code}</td>
                    <td className="py-6 pr-6 text-walnut">
                      {res.area} {t.common.sqm}
                    </td>
                    <td className="py-6 pr-6">{t.common.storeys[res.storeys]}</td>
                    <td className="py-6 pr-6">{res.masters}</td>
                    <td className="py-6 pr-6">{res.garage}</td>
                    <td className="py-6 pr-6">{res.staff}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-6 text-xs text-walnut-muted">{t.residence.specNote}</p>
        </div>
      </section>
    </div>
  );
}
