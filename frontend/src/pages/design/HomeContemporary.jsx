import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import { useOverlayHeader } from "@/components/HeaderTone";
import Img from "@/components/Img";
import { Lines, Reveal, EASE } from "@/components/motion";
import MasterplanExplorer from "@/components/MasterplanExplorer";
import { CONTACT, IMG, RESIDENCES, coverOf } from "@/data/estate";

// Direction B — "Contemporary Architectural Luxury": monolithic walnut blocks,
// full-bleed photography, oversized numerals and a strict grid. Concept page only.
export default function HomeContemporary() {
  const { t, to } = useLanguage();
  const h = t.home;
  const reduce = useReducedMotion();
  const [hovered, setHovered] = useState(RESIDENCES[0].key);
  usePageMeta(`${h.metaTitle} · Direction B`, h.metaDesc, { noindex: true });
  useOverlayHeader(true);

  return (
    <div data-testid="home-contemporary">
      {/* Split monolith */}
      <section className="grid min-h-[100svh] bg-[#1E1712] lg:grid-cols-12">
        <div className="relative order-2 flex flex-col justify-end px-5 pb-14 pt-16 text-porcelain sm:px-8 lg:order-1 lg:col-span-5 lg:px-14 lg:pb-20 xl:px-20">
          <p className="eyebrow !text-porcelain/50">{h.hero.eyebrow}</p>
          <h1 className="mt-8 font-display text-[52px] font-light leading-[0.95] tracking-[-0.02em] sm:text-7xl xl:text-[96px]">
            <Lines lines={h.hero.lines} delay={0.2} />
          </h1>
          <p className="mt-8 max-w-sm text-[15px] leading-[1.75] text-porcelain/65">{h.hero.lead}</p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link to={to("/legacy")} className="btn-light">
              {h.hero.primary}
            </Link>
          </div>
        </div>
        <div className="relative order-1 min-h-[58svh] overflow-hidden lg:order-2 lg:col-span-7 lg:min-h-0">
          <motion.div className="absolute inset-0" initial={reduce ? false : { scale: 1.08 }} animate={{ scale: 1 }} transition={{ duration: 2.4, ease: EASE }}>
            <Img src={IMG.aerial} alt={h.hero.caption} priority sizes="(min-width: 1024px) 58vw, 100vw" className="h-full w-full object-cover" />
          </motion.div>
          <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#1E1712]/70 to-transparent" />
        </div>
      </section>

      {/* Statement + numerals */}
      <section className="container-x py-24 md:py-40">
        <Reveal>
          <p className="max-w-5xl font-display text-[30px] font-light leading-[1.2] tracking-[-0.01em] sm:text-5xl lg:text-[64px]">{h.intro.statement}</p>
        </Reveal>
        <dl className="mt-20 grid grid-cols-2 gap-y-12 lg:grid-cols-4">
          {h.facts.map((f, i) => (
            <Reveal key={f.label} delay={i * 0.06} className="border-l border-walnut/15 pl-5">
              <dt className="eyebrow">{f.label}</dt>
              <dd className="mt-4 font-display text-6xl font-light leading-none lg:text-[112px]">{f.value}</dd>
            </Reveal>
          ))}
        </dl>
      </section>

      {/* Full-bleed with a solid caption block */}
      <section className="relative">
        <div className="h-[70svh] overflow-hidden lg:h-[92svh]">
          <Img src="/assets/type-a-photo-lakeside.webp" alt={h.vision.caption} className="h-full w-full object-cover" />
        </div>
        <Reveal className="relative -mt-24 ml-5 mr-5 max-w-xl bg-porcelain p-8 sm:ml-8 lg:-mt-48 lg:ml-14 lg:p-14 xl:ml-20">
          <p className="eyebrow">{h.vision.eyebrow}</p>
          <h2 className="display-md mt-5">{h.vision.title}</h2>
          <p className="lead mt-5">{h.vision.text}</p>
        </Reveal>
      </section>

      {/* Monolithic masterplan block */}
      <section className="mt-24 bg-[#1E1712] py-24 text-porcelain md:mt-36 md:py-36">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <p className="eyebrow !text-porcelain/50">{h.masterplan.eyebrow}</p>
            <h2 className="display-lg mt-6">{h.masterplan.title}</h2>
            <p className="mt-6 text-[15px] leading-[1.75] text-porcelain/65">{h.masterplan.text}</p>
          </Reveal>
          <Reveal delay={0.1} className="bg-ivory p-3 text-walnut lg:col-span-8">
            <MasterplanExplorer compact />
          </Reveal>
        </div>
      </section>

      {/* Residences as an index */}
      <section className="container-x py-24 md:py-40">
        <p className="eyebrow">{h.collections.eyebrow}</p>
        <div className="mt-10 grid gap-12 lg:grid-cols-12">
          <ul className="border-t border-walnut/15 lg:col-span-7" onMouseLeave={() => setHovered(RESIDENCES[0].key)}>
            {RESIDENCES.map((r) => (
              <li key={r.key} className="border-b border-walnut/15">
                <Link to={to(`/collections/${r.key}`)} onMouseEnter={() => setHovered(r.key)} onFocus={() => setHovered(r.key)} className="group grid grid-cols-12 items-baseline gap-4 py-7">
                  <span className="col-span-3 font-display text-6xl font-light leading-none transition-colors group-hover:text-bronze lg:text-8xl">{r.key.toUpperCase()}</span>
                  <span className="col-span-5 text-sm uppercase tracking-[0.2em] text-walnut-soft">{t.common.storeys[r.storeys]}</span>
                  <span className="col-span-4 text-right font-display text-3xl font-light">
                    {r.area} <span className="text-base">{t.common.sqm}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="relative hidden aspect-[4/5] overflow-hidden bg-limestone lg:col-span-5 lg:block">
            {RESIDENCES.map((r) => (
              <Img
                key={r.key}
                src={coverOf(r).src}
                alt=""
                sizes="40vw"
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${hovered === r.key ? "opacity-100" : "opacity-0"}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Legacy panorama */}
      <section>
        <div className="aspect-[16/10] overflow-hidden lg:aspect-[2.5/1]">
          <Img src={IMG.lakeside} alt={h.legacy.caption} className="h-full w-full object-cover" />
        </div>
        <div className="container-x grid gap-8 py-20 lg:grid-cols-12">
          <h2 className="display-lg lg:col-span-6">{h.legacy.title}</h2>
          <p className="lead lg:col-span-5 lg:col-start-8">{h.legacy.text}</p>
        </div>
      </section>

      {/* Partner monolith + enquiry */}
      <section className="grid lg:grid-cols-2">
        <div className="bg-limestone px-5 py-20 sm:px-8 lg:px-14 lg:py-32 xl:px-20">
          <p className="eyebrow">{h.partner.eyebrow}</p>
          <h2 className="display-md mt-6">{h.partner.title}</h2>
          <p className="lead mt-6 max-w-md">{h.partner.text}</p>
        </div>
        <div className="bg-[#1E1712] px-5 py-20 text-porcelain sm:px-8 lg:px-14 lg:py-32 xl:px-20">
          <p className="eyebrow !text-porcelain/50">{h.enquiry.eyebrow}</p>
          <h2 className="display-md mt-6">{h.enquiry.title}</h2>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link to={to("/enquiry")} className="btn-light">
              {h.enquiry.cta}
            </Link>
            <a href={`tel:${CONTACT.tel}`} className="link-line !text-porcelain after:!bg-porcelain/40">
              {CONTACT.phone}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
