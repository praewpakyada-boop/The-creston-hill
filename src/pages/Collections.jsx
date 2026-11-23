import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import PageHero from "@/components/PageHero";
import ResidenceCard from "@/components/ResidenceCard";
import AmbientVideoFrame from "@/components/AmbientVideoFrame";
import { ImageReveal, Reveal } from "@/components/motion";
import { IMG, RESIDENCES } from "@/data/estate";

const FILTERS = ["all", "land", "arch"];
const COLLECTIONS_HERO_VIDEO = {
  mp4: "/media/collections-hero.mp4",
  width: 1280,
  height: 720,
};
const COLLECTIONS_HERO_POSTER = "/media/collections-hero.jpg";
const LAND_VIDEO_SRC = "/media/collections-land.mp4";

export default function Collections() {
  const { lang, t, to } = useLanguage();
  const isThai = lang === "th";
  const r = t.residences;
  const c = r.compare.cols;
  const [filter, setFilter] = useState("all");
  usePageMeta(r.metaTitle, r.metaDesc, { image: COLLECTIONS_HERO_POSTER });

  const showLand = filter === "all" || filter === "land";
  const showArch = filter === "all" || filter === "arch";

  return (
    <div data-testid="collections-page">
      <PageHero
        eyebrow={r.hero.eyebrow}
        lines={r.hero.lines}
        lead={r.hero.lead}
        image={COLLECTIONS_HERO_POSTER}
        video={COLLECTIONS_HERO_VIDEO}
        caption={t.home.hero.caption}
        testid="collections-hero"
      >
        <div
          className="mt-10 flex flex-wrap items-center gap-3 border-t border-[#F7F2EA]/25 pt-8"
          role="group"
          aria-label={r.filters.all}
          data-testid="collections-filter-bar"
        >
          {FILTERS.map((key) => {
            if (key === "land") {
              return (
                <Link
                  key={key}
                  to={to("/collections/land")}
                  className={`inline-flex min-h-[44px] items-center gap-2 border border-[#F7F2EA]/55 bg-[#4A3B34]/40 px-5 py-2.5 text-[12.5px] font-medium text-[#F7F2EA] backdrop-blur-sm transition-colors duration-300 ease-estate hover:border-[#F7F2EA] hover:bg-[#F7F2EA] hover:text-[#4A3B34] ${
                    isThai ? "tracking-normal" : "uppercase tracking-[0.18em]"
                  }`}
                  data-testid="collections-filter-land"
                >
                  <span>{r.filters[key]}</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                </Link>
              );
            }
            const active = filter === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                aria-pressed={active}
                className={`min-h-[44px] border px-5 py-2.5 text-[12.5px] font-medium transition-colors duration-300 ease-estate ${
                  isThai ? "tracking-normal" : "uppercase tracking-[0.18em]"
                } ${
                  active
                    ? "border-[#F7F2EA] bg-[#F7F2EA] text-[#4A3B34]"
                    : "border-[#F7F2EA]/40 bg-[#4A3B34]/35 text-[#F7F2EA] backdrop-blur-sm hover:border-[#F7F2EA] hover:bg-[#F7F2EA]/15"
                }`}
                data-testid={`collections-filter-${key}`}
              >
                {r.filters[key]}
              </button>
            );
          })}
        </div>
      </PageHero>

      {/* THE CORE OFFERING: LAND Collection */}
      {showLand && (
        <section className="border-t border-walnut/12 py-20 md:py-28" data-testid="collections-land">
          <Link to={to("/collections/land")} className="container-x group grid items-center gap-10 lg:grid-cols-12 lg:gap-16" data-testid="collections-land-link">
            <ImageReveal className="lg:col-span-7">
              <AmbientVideoFrame
                src={LAND_VIDEO_SRC}
                poster={IMG.estateAerial}
                alt={r.land.alt}
                aspectClassName="aspect-[16/10]"
                sizes="(min-width: 1024px) 58vw, 100vw"
                hoverScale
                testidPrefix="collections-land-video"
              />
            </ImageReveal>
            <Reveal delay={0.12} className="text-left lg:col-span-5">
              <p className="eyebrow">{r.land.eyebrow}</p>
              <h2 className="display-lg mt-6 transition-colors duration-500 group-hover:text-bronze">{r.land.title}</h2>
              <p className="lead mt-6">{r.land.text}</p>
              <span className="link-line mt-10 inline-flex items-center gap-2">
                <span>{r.land.cta}</span>
              </span>
            </Reveal>
          </Link>
        </section>
      )}

      {/* ARCHITECTURAL REFERENCES: Creston I–IV */}
      {showArch && (
        <>
          <section className="collection-wrapper container-x border-t border-walnut/12 py-20 md:py-28" data-testid="collections-arch">
            <Reveal className="mb-14 max-w-2xl text-left">
              <p className="eyebrow">{r.arch.eyebrow}</p>
              <h2 className="display-lg mt-5">{r.arch.heading}</h2>
              <p className="lead mt-5">{r.arch.sub}</p>
            </Reveal>
            <div className="collection-showcase">
              {RESIDENCES.map((res, i) => (
                <Reveal key={res.key} delay={(i % 2) * 0.1} className="w-full">
                  <ResidenceCard residence={res} aspect="aspect-[4/3]" sizes="(min-width: 768px) 46vw, 100vw" />
                </Reveal>
              ))}
            </div>
            <Reveal y={14} delay={0.08} className="mt-14 text-center">
              <p
                className={`font-display text-[24px] font-light text-[#4A3B34] sm:text-[28px] ${
                  isThai ? "not-italic" : "italic"
                }`}
                data-testid="collections-disclaimer"
              >
                {isThai ? "ภูมิประเทศมาก่อน สถาปัตยกรรมตาม" : "Terrain first. Architecture follows."}
              </p>
              <p className="mt-2 font-editorial-sans text-[14.5px] text-[#5E5248]">
                {isThai
                  ? "บ้านทุกหลังออกแบบภายใต้ธีมและแนวทางสถาปัตยกรรมเดียวกันของโครงการ"
                  : "Every residence is designed within the estate's unified architectural theme."}
              </p>
            </Reveal>
          </section>

          {/* The four concepts side by side */}
          <section className="bg-ivory py-24 md:py-32" data-testid="residences-compare">
            <div className="container-x">
              <Reveal>
                <h2 className="display-md">{r.compare.title}</h2>
              </Reveal>
              <Reveal delay={0.1} className="mt-12 overflow-x-auto">
                <table className="w-full min-w-[720px] border-t border-walnut/15 text-left">
                  <caption className="sr-only">{r.compare.title}</caption>
                  <thead>
                    <tr className="eyebrow border-b border-walnut/15">
                      {[c.type, c.area, c.storeys, c.masters, c.garage, c.staff].map((h) => (
                        <th key={h} scope="col" className="py-4 pr-6 font-medium">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {RESIDENCES.map((res) => (
                      <tr
                        key={res.key}
                        className="border-b border-walnut/15 align-middle text-[15px] text-walnut-soft tabular-nums transition-colors duration-[350ms] ease-estate hover:bg-walnut/[0.03]"
                      >
                        <th scope="row" className="py-5 pr-6 font-normal">
                          <Link
                            to={to(`/collections/${res.slug}`)}
                            className="inline-block font-display text-3xl font-light text-walnut transition-[color,transform] duration-[400ms] ease-estate hover:translate-x-1 hover:text-bronze sm:text-4xl"
                          >
                            {t.residencesData[res.key].type}
                          </Link>
                        </th>
                        <td className="py-5 pr-6 text-walnut">
                          {res.area} {t.common.sqm}
                        </td>
                        <td className="py-5 pr-6">{t.common.storeys[res.storeys]}</td>
                        <td className="py-5 pr-6">{res.masters}</td>
                        <td className="py-5 pr-6">{res.garage}</td>
                        <td className="py-5 pr-6">{res.staff}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Reveal>
              <p className="mt-6 text-[13.5px] leading-relaxed text-walnut-muted">{t.residence.disclaimer}</p>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
