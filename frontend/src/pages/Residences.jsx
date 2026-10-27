import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import PageHero from "@/components/PageHero";
import ResidenceCard from "@/components/ResidenceCard";
import { Reveal } from "@/components/motion";
import { RESIDENCES } from "@/data/estate";

export default function Residences() {
  const { t, to } = useLanguage();
  const r = t.residences;
  const c = r.compare.cols;
  usePageMeta(r.metaTitle, r.metaDesc, { image: "/assets/type-a-photo-exterior.webp" });

  return (
    <div data-testid="residences-page">
      <PageHero eyebrow={r.hero.eyebrow} lines={r.hero.lines} lead={r.hero.lead} testid="residences-hero" />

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
                      <Link to={to(`/residences/${res.key}`)} className="font-display text-4xl font-light text-walnut transition-colors hover:text-bronze">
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
