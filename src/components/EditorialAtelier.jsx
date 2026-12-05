import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import Img from "@/components/Img";
import { ImageReveal, Reveal } from "@/components/motion";
import { getStaggerDelay } from "@/lib/editorialMotion";
import {
  ATELIER_CHAPTERS,
  CURATED_FOLIO_PLATES,
  getActiveAtelierChapter,
  getNextAtelierChapterId,
} from "@/lib/editorialAtelier";

export default function EditorialAtelier() {
  const { t, to } = useLanguage();
  const reduce = useReducedMotion();
  const atelier = t.atelier;
  const [activeId, setActiveId] = useState(ATELIER_CHAPTERS[0].id);

  const activeSpec = getActiveAtelierChapter(ATELIER_CHAPTERS, activeId);
  const activeCopy = atelier.chapters[activeSpec.id];

  const stepChapter = (direction) => {
    setActiveId((prev) => getNextAtelierChapterId(ATELIER_CHAPTERS, prev, direction));
  };

  return (
    <section className="relative overflow-hidden bg-espresso text-parchment" data-testid="editorial-atelier">
      {/* Band 1: Monumental Full-Bleed Architectural Chapter Stage */}
      <div className="relative min-h-[76svh] w-full overflow-hidden lg:min-h-[84svh]">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSpec.id}
            initial={reduce ? false : { opacity: 0.2, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduce ? { opacity: 1 } : { opacity: 0.2 }}
            transition={reduce ? { duration: 0 } : { duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            <Img
              src={activeSpec.image}
              alt={activeCopy.alt}
              sizes="100vw"
              reveal={false}
              className="h-full w-full object-cover object-center"
            />
          </motion.div>
        </AnimatePresence>

        {/* Measured left & bottom readability scrim while keeping the upper photography transparent */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-espresso/80 via-espresso/45 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-espresso/90 via-espresso/30 to-transparent"
        />

        <div className="container-x relative z-10 flex min-h-[76svh] flex-col justify-between py-16 md:py-24 lg:min-h-[84svh]">
          {/* Top Chapter Rail */}
          <Reveal y={16} className="flex flex-col gap-6 border-b border-parchment/20 pb-6 lg:flex-row lg:items-center lg:justify-between">
            <p className="eyebrow !text-creston-ivory/90">
              {atelier.eyebrow}
            </p>

            <div
              role="tablist"
              aria-label={atelier.stageLabel}
              className="flex flex-wrap items-center gap-6 sm:gap-8"
            >
              {ATELIER_CHAPTERS.map((chapter) => {
                const isSelected = chapter.id === activeSpec.id;
                return (
                  <button
                    key={chapter.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveId(chapter.id)}
                    className={`relative pb-2 text-[12.5px] font-medium uppercase tracking-[0.18em] transition-colors duration-300 whitespace-nowrap ${
                      isSelected ? "text-parchment" : "text-parchment/60 hover:text-parchment/90"
                    }`}
                    data-testid={`atelier-tab-${chapter.id}`}
                  >
                    <span className="mr-2 font-display text-base tabular-nums text-creston-ivory/85">
                      {chapter.num}
                    </span>
                    <span>{atelier.chapters[chapter.id].tab}</span>
                    {isSelected &&
                      (reduce ? (
                        <span className="absolute inset-x-0 bottom-0 h-px bg-creston-ivory" />
                      ) : (
                        <motion.span
                          layoutId="atelier-tab-indicator"
                          className="absolute inset-x-0 bottom-0 h-px bg-creston-ivory"
                          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                        />
                      ))}
                  </button>
                );
              })}
            </div>
          </Reveal>

          {/* Monumental Typographic Statement */}
          <div className="my-auto py-12 lg:py-16">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSpec.id}
                initial={reduce ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? { opacity: 1 } : { opacity: 0, y: -12 }}
                transition={reduce ? { duration: 0 } : { duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="max-w-4xl text-left"
              >
                <p className="eyebrow !text-creston-ivory">
                  {activeSpec.num} / 03 &nbsp;·&nbsp; {activeCopy.declaration}
                </p>

                <h2
                  className="display-xl mt-5 uppercase text-parchment"
                  data-testid="atelier-active-heading"
                >
                  {activeCopy.lines.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </h2>

                <p className="lead mt-7 max-w-2xl !text-parchment/88">
                  {activeCopy.body}
                </p>

                <div className="mt-10 flex flex-wrap items-center gap-6">
                  <Link
                    to={to(activeSpec.to)}
                    className="btn-light border-creston-ivory/60 text-parchment hover:border-parchment hover:bg-parchment hover:text-espresso"
                    data-testid="atelier-chapter-cta"
                  >
                    <span>{activeCopy.cta}</span>
                    <ArrowRight className="btn-arrow h-4 w-4 shrink-0" strokeWidth={1.35} aria-hidden="true" />
                  </Link>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => stepChapter(-1)}
                      aria-label={atelier.prevChapter}
                      className="inline-flex h-12 w-12 items-center justify-center border border-parchment/35 text-parchment/85 transition-colors duration-300 hover:border-creston-ivory hover:text-parchment"
                      data-testid="atelier-prev-button"
                    >
                      <ArrowLeft className="h-4 w-4" strokeWidth={1.35} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => stepChapter(1)}
                      aria-label={atelier.nextChapter}
                      className="inline-flex h-12 w-12 items-center justify-center border border-parchment/35 text-parchment/85 transition-colors duration-300 hover:border-creston-ivory hover:text-parchment"
                      data-testid="atelier-next-button"
                    >
                      <ArrowRight className="h-4 w-4" strokeWidth={1.35} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Architectural Ledger Footer inside Stage */}
          <Reveal y={16} delay={0.1} className="grid grid-cols-1 gap-6 border-t border-parchment/20 pt-6 sm:grid-cols-3">
            {activeCopy.specs.map((spec) => (
              <div key={spec.label} className="text-left">
                <p className="eyebrow !text-creston-ivory/80">
                  {spec.label}
                </p>
                <p className="display-sm mt-2 text-parchment">
                  {spec.value}
                </p>
              </div>
            ))}
          </Reveal>
        </div>
      </div>

      {/* Band 2: THE CURATED FOLIO — Deep Khao Yai Forest 3-Column Museum Triptych */}
      <div className="border-t border-champagne/35 bg-forest py-24 md:py-32" data-testid="curated-folio">
        <div className="container-x">
          <Reveal className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="text-left">
              <p className="eyebrow !text-creston-ivory/85">
                {atelier.folio.eyebrow}
              </p>
              <h2 className="display-lg mt-4 uppercase tracking-[0.04em] text-parchment">
                {atelier.folio.title}
              </h2>
            </div>
            <p className="lead max-w-md text-left !text-parchment/80 lg:text-right">
              {atelier.folio.lead}
            </p>
          </Reveal>

          <div className="mt-14 grid grid-cols-1 gap-10 md:grid-cols-3 lg:gap-12">
            {CURATED_FOLIO_PLATES.map((plate, idx) => {
              const copy = atelier.folio.plates[plate.id];
              return (
                <Reveal key={plate.id} delay={getStaggerDelay(idx, 0.1)} className="flex flex-col">
                  <Link
                    to={to(plate.to)}
                    className="group flex flex-1 flex-col text-left focus-visible:outline-creston-ivory"
                    data-testid={`folio-plate-${plate.id}`}
                  >
                    <ImageReveal delay={getStaggerDelay(idx, 0.1)} y={14} scale={1.02} className="relative aspect-[4/4.2] w-full overflow-hidden bg-espresso">
                      <Img
                        src={plate.image}
                        alt={copy.alt}
                        sizes="(min-width: 768px) 30vw, 100vw"
                        className="h-full w-full object-cover transition-transform duration-[1400ms] ease-estate group-hover:scale-[1.045]"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-espresso/45 via-transparent to-transparent opacity-60 transition-opacity duration-500 group-hover:opacity-30"
                      />
                    </ImageReveal>

                    <div className="mt-7 flex flex-1 flex-col">
                      <h3 className="display-sm uppercase tracking-[0.14em] text-parchment transition-colors duration-300 group-hover:text-creston-ivory">
                        {copy.title}
                      </h3>

                      <p className="eyebrow mt-3 leading-[1.65] !text-creston-ivory/90">
                        {copy.declaration}
                      </p>

                      <p className="mt-3.5 text-[15px] leading-[1.8] text-parchment/80">
                        {copy.body}
                      </p>

                      <span className="mt-6 inline-flex items-center gap-2.5 pt-2 text-[12.5px] font-medium uppercase tracking-[0.2em] text-parchment/90 transition-colors duration-300 group-hover:text-creston-ivory">
                        <span>{atelier.folio.openLabel}</span>
                        <ArrowRight
                          className="h-4 w-4 transition-transform duration-400 ease-estate group-hover:translate-x-1.5"
                          strokeWidth={1.35}
                          aria-hidden="true"
                        />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>

          <Reveal y={12} delay={0.1}>
            <p className="mt-14 border-t border-parchment/15 pt-6 text-left text-[13px] leading-relaxed text-parchment/65">
              {atelier.disclaimer}
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
