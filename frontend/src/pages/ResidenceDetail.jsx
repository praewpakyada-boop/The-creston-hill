import { useRef, useState } from "react";
import { Link, useParams, Navigate } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowLeft, ArrowRight, Expand, Check } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import { RESIDENCE_MEDIA } from "@/images";
import { MaskedLines, Reveal } from "@/components/motion";
import Lightbox from "@/components/Lightbox";
import CtaSection from "@/components/CtaSection";

const ORDER = ["a", "b", "c", "d"];

export default function ResidenceDetail() {
  const { key } = useParams();
  const { t } = useLanguage();
  const data = t.residencesData.find((r) => r.key === key);
  const media = RESIDENCE_MEDIA[key];
  const [lightbox, setLightbox] = useState(null);

  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "20%"]);

  usePageMeta(
    data ? `${data.type} · ${data.area} ${t.common.sqm} — The Creston Hill` : "The Creston Hill",
    data ? data.desc : undefined
  );

  if (!data || !media) return <Navigate to="/residences" replace />;

  const nextKey = ORDER[(ORDER.indexOf(key) + 1) % ORDER.length];
  const nextData = t.residencesData.find((r) => r.key === nextKey);
  const interestParam = `type${key.toUpperCase()}`;

  return (
    <div data-testid={`residence-${key}-page`}>
      {/* EXTERIOR HERO */}
      <section ref={heroRef} className="relative flex min-h-[88vh] items-end overflow-hidden" data-testid={`residence-${key}-hero`}>
        <motion.div style={{ y }} className="absolute inset-0 will-change-transform">
          <img src={media.exterior} alt={`${data.type} exterior`} className="h-full w-full scale-105 object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-cream/60 via-transparent to-cream" />
        </motion.div>
        <div className="container-x relative pb-16 pt-44 md:pb-24">
          <motion.p
            className="overline"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.25 }}
          >
            {t.residenceDetail.exteriorLabel} · {t.common.ref} {data.code}
          </motion.p>
          <h1 className="mt-4 font-display text-6xl font-medium leading-none tracking-tight text-ink md:text-8xl">
            <MaskedLines lines={[data.type]} delay={0.35} />
          </h1>
          <motion.p
            className="mt-4 font-display text-2xl font-light text-sage md:text-3xl"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8 }}
          >
            {data.area} <span className="text-base uppercase tracking-[0.2em]">{t.common.sqm}</span>
          </motion.p>
          <motion.p
            className="mt-5 max-w-xl text-base leading-relaxed text-mist md:text-lg"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.95 }}
          >
            {data.desc}
          </motion.p>
        </div>
      </section>

      {/* SPEC + FLOOR PLAN */}
      <section className="container-x py-20 md:py-28" data-testid={`residence-${key}-spec`}>
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <Reveal>
              <p className="overline">{t.residenceDetail.specOverline}</p>
              <h2 className="mt-4 font-display text-3xl font-medium md:text-4xl">{data.type}.</h2>
              <ul className="mt-8 space-y-3.5">
                {data.features.map((f, i) => (
                  <li key={i} className="flex items-start gap-3 border-b border-ink/6 pb-3.5 text-sm font-medium text-ink/85 md:text-base">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                    {f}
                  </li>
                ))}
              </ul>
              <p className="mt-7 text-xs leading-relaxed text-stone">{t.residenceDetail.archiveNote}</p>
            </Reveal>
          </div>
          <div className="lg:col-span-6">
            <Reveal delay={0.15}>
              <button
                onClick={() => setLightbox({ src: media.plan, caption: `${data.type} · ${t.residenceDetail.floorPlan}` })}
                className="group relative block w-full overflow-hidden rounded-3xl border border-ink/8 bg-white p-4 shadow-soft"
                data-testid={`residence-${key}-plan-button`}
              >
                <img
                  src={media.plan}
                  alt={`${data.type} floor plan`}
                  loading="lazy"
                  className="w-full rounded-2xl object-contain transition-transform duration-[1400ms] ease-out group-hover:scale-[1.02]"
                />
                <span className="absolute bottom-8 right-8 inline-flex items-center gap-2 rounded-full bg-ink/80 px-4 py-2 text-xs font-semibold text-cream backdrop-blur">
                  <Expand className="h-3.5 w-3.5" /> {t.residenceDetail.floorPlan} · {t.residenceDetail.viewFull}
                </span>
              </button>
            </Reveal>
          </div>
        </div>
      </section>

      {/* INTERIOR GALLERY */}
      <section className="bg-parch/70 py-20 md:py-28" data-testid={`residence-${key}-gallery`}>
        <div className="container-x">
          <Reveal>
            <p className="overline">{t.residenceDetail.galleryOverline}</p>
            <h2 className="mt-4 font-display text-3xl font-medium md:text-4xl">{data.type}</h2>
          </Reveal>
          <div className={`mt-12 grid gap-5 ${media.interiors.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
            {media.interiors.map((src, i) => (
              <Reveal key={i} delay={i * 0.08}>
                <button
                  onClick={() => setLightbox({ src, caption: `${data.type} · ${t.residenceDetail.galleryOverline} ${i + 1}` })}
                  className="group relative block w-full overflow-hidden rounded-2xl"
                  data-testid={`residence-${key}-gallery-${i}`}
                >
                  <img
                    src={src}
                    alt={`${data.type} interior ${i + 1}`}
                    loading="lazy"
                    className="aspect-[4/5] w-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-[1.05]"
                  />
                  <span className="absolute bottom-4 right-4 rounded-full bg-ink/70 p-2.5 text-cream opacity-0 backdrop-blur transition-opacity duration-300 group-hover:opacity-100">
                    <Expand className="h-3.5 w-3.5" />
                  </span>
                </button>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* NEXT / ENQUIRE */}
      <section className="container-x flex flex-wrap items-center justify-between gap-6 py-16 md:py-20" data-testid={`residence-${key}-nav`}>
        <Link to="/residences" className="link-underline inline-flex items-center gap-2" data-testid={`residence-${key}-back-link`}>
          <ArrowLeft className="h-4 w-4" /> {t.residenceDetail.backAll}
        </Link>
        <div className="flex flex-wrap items-center gap-4">
          <Link to={`/residences/${nextKey}`} className="btn-outline" data-testid={`residence-${key}-next-link`}>
            {t.residenceDetail.next}: {nextData.type} <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to={`/contact?interest=${interestParam}`} className="btn-primary" data-testid={`residence-${key}-enquire-button`}>
            {t.residenceDetail.enquire} {data.type}
          </Link>
        </div>
      </section>

      <CtaSection />
      <Lightbox image={lightbox} onClose={() => setLightbox(null)} />
    </div>
  );
}
