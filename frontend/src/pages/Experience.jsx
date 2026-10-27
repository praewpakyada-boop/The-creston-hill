import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import PageHero from "@/components/PageHero";
import PanoramaViewer from "@/components/PanoramaViewer";
import Img from "@/components/Img";
import { Reveal, EASE } from "@/components/motion";
import { IMG, RESIDENCES } from "@/data/estate";

const WALK = RESIDENCES.find((r) => r.key === "a").photos;

export default function Experience() {
  const { t, to } = useLanguage();
  const x = t.experience;
  const [step, setStep] = useState(0);
  usePageMeta(x.metaTitle, x.metaDesc, { image: IMG.lakeside });

  const go = (d) => setStep((s) => (s + d + WALK.length) % WALK.length);

  useEffect(() => {
    // Preload the next photograph so stepping forward is instant.
    const next = new Image();
    next.src = WALK[(step + 1) % WALK.length].src;
  }, [step]);

  const current = WALK[step];
  const caption = t.residence.photoCaps[current.cap];

  return (
    <div data-testid="experience-page">
      <PageHero eyebrow={x.hero.eyebrow} lines={x.hero.lines} lead={x.hero.lead} testid="experience-hero" />

      <section className="container-x pb-24 md:pb-36" data-testid="experience-panorama">
        <Reveal className="mb-10 max-w-2xl">
          <p className="eyebrow">{x.pano.eyebrow}</p>
          <h2 className="display-md mt-5">{x.pano.title}</h2>
        </Reveal>
        <PanoramaViewer src={IMG.lakeside} alt={t.home.legacy.caption} badge={x.pano.badge} hint={x.pano.hint} leftLabel={x.pano.left} rightLabel={x.pano.right} />
        <p className="mt-6 max-w-2xl border-l border-bronze/50 pl-5 text-sm leading-relaxed text-walnut-soft" data-testid="experience-honesty">
          {x.pano.honesty}
        </p>
      </section>

      <section className="bg-ivory py-24 md:py-36" data-testid="experience-walk">
        <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-4">
            <p className="eyebrow">{x.walk.eyebrow}</p>
            <h2 className="display-lg mt-6">{x.walk.title}</h2>
            <p className="lead mt-6">{x.walk.text}</p>
            <ol className="mt-10 hidden border-t border-walnut/12 lg:block">
              {WALK.map((p, i) => (
                <li key={p.src} className="border-b border-walnut/12">
                  <button
                    type="button"
                    onClick={() => setStep(i)}
                    aria-current={i === step ? "step" : undefined}
                    className={`flex w-full items-baseline gap-5 py-3 text-left text-[15px] transition-colors ${i === step ? "text-walnut" : "text-walnut-muted hover:text-walnut"}`}
                  >
                    <span className="w-6 font-display text-sm">{String(i + 1).padStart(2, "0")}</span>
                    {t.residence.photoCaps[p.cap]}
                  </button>
                </li>
              ))}
            </ol>
          </Reveal>

          <div className="lg:col-span-8">
            <div
              className="relative aspect-[4/3] overflow-hidden bg-limestone"
              tabIndex={0}
              role="group"
              aria-roledescription="slideshow"
              aria-label={x.walk.title}
              onKeyDown={(e) => {
                if (e.key === "ArrowLeft") go(-1);
                if (e.key === "ArrowRight") go(1);
              }}
              data-testid="walk-stage"
            >
              <AnimatePresence initial={false}>
                <motion.div
                  key={current.src}
                  className="absolute inset-0"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.9, ease: EASE }}
                >
                  <Img src={current.src} alt={caption} sizes="(min-width: 1024px) 64vw, 100vw" className="h-full w-full object-cover" />
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="mt-5 flex items-center justify-between gap-6">
              <p className="text-sm text-walnut-soft" aria-live="polite">
                <span className="eyebrow mr-3">
                  {x.walk.step} {step + 1} {x.walk.of} {WALK.length}
                </span>
                {caption}
              </p>
              <div className="flex shrink-0 border border-walnut/20">
                <button type="button" onClick={() => go(-1)} aria-label={t.common.previous} className="flex h-12 w-12 items-center justify-center hover:bg-limestone" data-testid="walk-prev">
                  ←
                </button>
                <button type="button" onClick={() => go(1)} aria-label={t.common.next} className="flex h-12 w-12 items-center justify-center border-l border-walnut/20 hover:bg-limestone" data-testid="walk-next">
                  →
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-x py-28 text-center md:py-40">
        <Reveal className="mx-auto max-w-2xl">
          <h2 className="display-lg">{x.closing.title}</h2>
          <p className="lead mt-6">{x.closing.text}</p>
          <Link to={to("/contact?interest=visit")} className="btn-solid mt-10" data-testid="experience-visit-link">
            {t.common.bookVisit}
          </Link>
        </Reveal>
      </section>
    </div>
  );
}
