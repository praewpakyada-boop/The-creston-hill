import EditorialSequence from "@/components/editorial/EditorialSequence";
import { ArrowRight } from "lucide-react";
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
import { EXPERIENCE_3D, isActiveExperience } from "@/data/experiences";
import { PUBLICATION_GATES } from "@/data/publication";

// A spatial sequence per architectural reference: photographs of a completed reference where they
// exist, otherwise the design-stage renderings (always labelled as such).
const walkOf = (r) =>
  r.photos.length
    ? r.photos.map((p) => ({ src: p.src, cap: p.cap, rendering: false }))
    : [r.exterior, ...r.renderings].map((src) => ({ src, cap: null, rendering: true }));

export default function Experiences() {
  const { t, to } = useLanguage();
  const x = t.experience;
  const [ref, setRef] = useState("a");
  const [step, setStep] = useState(0);
  usePageMeta(x.metaTitle, x.metaDesc, { image: IMG.lakeside });

  const residence = RESIDENCES.find((r) => r.key === ref);
  const WALK = walkOf(residence);
  const name = t.residencesData[ref].type;
  const choose = (key) => {
    setRef(key);
    setStep(0);
  };

  const go = (d) => setStep((s) => (s + d + WALK.length) % WALK.length);

  useEffect(() => {
    // Preload the next photograph so stepping forward is instant.
    const next = new Image();
    next.src = WALK[(step + 1) % WALK.length].src;
  }, [step, WALK]);

  const current = WALK[step];
  const caption = current.rendering ? `${t.common.renderingShort} ${step + 1}` : t.residence.photoCaps[current.cap];

  return (
    <div data-testid="experience-page">
      <PageHero eyebrow={x.hero.eyebrow} lines={x.hero.lines} lead={x.hero.lead} testid="experience-hero">
        <p className="eyebrow mt-8 !text-[#625D58]" data-testid="experience-status">
          {x.status}
        </p>
      </PageHero>

      <EditorialSequence page="experiences">
      <section className="container-x pb-24 md:pb-32" data-testid="experience-registry">
        <Reveal className="max-w-2xl">
          <p className="eyebrow">{x.gate.eyebrow}</p>
          <h2 className="display-md mt-5">{x.gate.title}</h2>
          <p className="lead mt-5">{x.gate.text}</p>
        </Reveal>
        <ul className="mt-10 border-t border-walnut/12">
          {EXPERIENCE_3D.map((e) => {
            const active = isActiveExperience(e, PUBLICATION_GATES.immersiveMediaVerified);
            return (
              <li key={e.id} className="flex min-h-[72px] flex-wrap items-center justify-between gap-4 border-b border-walnut/12 py-5" data-testid={`experience-3d-${e.id}`}>
                <span className="font-display text-[26px] font-light leading-none">{e.label}</span>
                {active ? (
                  <a href={e.mediaReference} target="_blank" rel="noopener noreferrer" className="link-line">
                    {x.gate.open}
                  </a>
                ) : (
                  <span className="text-[12.5px] uppercase tracking-[0.16em] text-walnut-muted">{x.gate.pending}</span>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <section className="container-x pb-24 md:pb-32" data-testid="experience-references">
        <Reveal className="mb-10 max-w-2xl">
          <p className="eyebrow">{x.refs.eyebrow}</p>
          <h2 className="display-md mt-5">{x.refs.title}</h2>
          <p className="lead mt-5">{x.refs.text}</p>
        </Reveal>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {RESIDENCES.map((r) => {
            const on = r.key === ref;
            return (
              <li key={r.key}>
                <button
                  type="button"
                  onClick={() => choose(r.key)}
                  aria-pressed={on}
                  className={`group block w-full text-left outline-offset-4 transition-[color,transform] duration-[400ms] ease-estate hover:-translate-y-[1px] ${on ? "text-walnut" : "text-walnut-soft hover:text-walnut"}`}
                  data-testid={`experience-ref-${r.key}`}
                >
                  <span className={`flex min-h-[80px] items-baseline justify-between gap-4 border-b py-6 transition-colors duration-[400ms] ease-estate ${on ? "border-mushroom" : "border-walnut/12 group-hover:border-mushroom/50"}`}>
                    <span className="font-display text-[26px] font-light leading-none transition-colors duration-[400ms] ease-estate group-hover:text-mushroom">{t.residencesData[r.key].type}</span>
                    <span className="text-[12.5px] uppercase tracking-[0.16em] text-walnut-muted">{r.photos.length ? x.refs.photos : x.refs.renderings}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="bg-ivory py-24 md:py-36" data-testid="experience-walk">
        <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-4">
            <p className="eyebrow">{x.walk.eyebrow}</p>
            <h2 className="display-lg mt-6">
              {x.walk.title} {name}
            </h2>
            <p className="lead mt-6">{residence.photos.length ? x.walk.text : x.walk.textRenderings}</p>
            <ol className="mt-10 hidden border-t border-walnut/12 lg:block">
              {WALK.map((p, i) => (
                <li key={p.src} className="border-b border-walnut/12">
                  <button
                    type="button"
                    onClick={() => setStep(i)}
                    aria-current={i === step ? "step" : undefined}
                    className={`flex w-full items-baseline gap-5 py-3 text-left text-[15px] transition-[color,transform] duration-[380ms] ease-estate hover:translate-x-1 ${i === step ? "text-walnut" : "text-walnut-muted hover:text-walnut"}`}
                  >
                    <span className="w-6 font-display text-sm">{String(i + 1).padStart(2, "0")}</span>
                    {p.rendering ? `${t.common.renderingShort} ${i + 1}` : t.residence.photoCaps[p.cap]}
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
              aria-label={`${x.walk.title} ${name}`}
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
                  <Img src={current.src} alt={`${name} — ${caption}`} sizes="(min-width: 1024px) 64vw, 100vw" reveal={false} className="h-full w-full object-cover" />
                </motion.div>
              </AnimatePresence>
              {current.rendering && (
                <span className="media-badge absolute left-3 top-3">{t.common.rendering}</span>
              )}
            </div>
            <div className="mt-5 flex items-center justify-between gap-6">
              <p className="text-sm text-walnut-soft" aria-live="polite">
                <span className="eyebrow mr-3">
                  {x.walk.step} {step + 1} {x.walk.of} {WALK.length}
                </span>
                {caption}
              </p>
              <div className="flex shrink-0 border border-walnut/20">
                <button type="button" onClick={() => go(-1)} aria-label={t.common.previous} className="flex h-12 w-12 items-center justify-center transition-colors duration-[380ms] ease-estate hover:bg-limestone" data-testid="walk-prev">
                  ←
                </button>
                <button type="button" onClick={() => go(1)} aria-label={t.common.next} className="flex h-12 w-12 items-center justify-center border-l border-walnut/20 transition-colors duration-[380ms] ease-estate hover:bg-limestone" data-testid="walk-next">
                  →
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-x pt-24 md:pt-36" data-testid="experience-panorama">
        <Reveal className="mb-10 max-w-2xl">
          <p className="eyebrow">{x.pano.eyebrow}</p>
          <h2 className="display-md mt-5">{x.pano.title}</h2>
        </Reveal>
        <Reveal delay={0.08}>
          <PanoramaViewer src={IMG.lakeside} alt={t.home.legacy.caption} badge={x.pano.badge} hint={x.pano.hint} leftLabel={x.pano.left} rightLabel={x.pano.right} />
          <p className="mt-6 max-w-2xl border-t border-walnut/12 pt-5 text-sm leading-relaxed text-walnut-soft" data-testid="experience-honesty">
            {x.pano.honesty}
          </p>
        </Reveal>
      </section>

      <section className="container-x py-28 text-center md:py-40">
        <Reveal className="mx-auto max-w-2xl">
          <h2 className="display-lg">{x.closing.title}</h2>
          <p className="lead mx-auto mt-6">{x.closing.text}</p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-6">
            <Link to={to("/enquiry?interest=visit")} className="btn-solid" data-testid="experience-visit-link">
              <span>{t.common.bookVisit}</span>
              <ArrowRight className="btn-arrow h-3.5 w-3.5 shrink-0" strokeWidth={1.35} aria-hidden="true" />
            </Link>
            <Link to={to(`/collections/${ref}`)} className="link-line" data-testid="experience-collection-link">
              {name}
            </Link>
          </div>
        </Reveal>
      </section>
      </EditorialSequence>
    </div>
  );
}
