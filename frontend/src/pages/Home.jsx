import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import { IMG, RESIDENCE_MEDIA } from "@/images";
import { MaskedLines, Reveal, FadeImage } from "@/components/motion";
import EditorialMarquee from "@/components/Marquee";
import CtaSection from "@/components/CtaSection";

export default function Home() {
  const { t } = useLanguage();
  usePageMeta(t.home.metaTitle, t.home.metaDesc);

  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const scale = useTransform(scrollYProgress, [0, 1], [1.04, 1.16]);

  return (
    <div data-testid="home-page">
      {/* HERO */}
      <section ref={heroRef} className="relative flex min-h-[96vh] items-end overflow-hidden" data-testid="home-hero">
        <motion.div style={{ y, scale }} className="absolute inset-0 will-change-transform">
          <img src={IMG.hero} alt="Aerial view of The Creston Hill estate in Khao Yai" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-cream/70 via-cream/15 to-cream" />
          <div className="absolute inset-0 bg-gradient-to-r from-cream/55 via-transparent to-transparent" />
        </motion.div>
        <div className="container-x relative pb-20 pt-44 md:pb-28">
          <motion.p
            className="overline mb-5"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.25 }}
          >
            {t.home.heroOverline}
          </motion.p>
          <h1 className="font-display text-5xl font-medium leading-[1.02] tracking-tight text-ink sm:text-6xl lg:text-8xl">
            <MaskedLines lines={t.home.heroLines} delay={0.35} />
          </h1>
          <motion.p
            className="mt-7 max-w-xl text-base leading-relaxed text-mist md:text-lg"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.95 }}
          >
            {t.home.heroLead}
          </motion.p>
          <motion.div
            className="mt-10 flex flex-wrap items-center gap-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 1.15 }}
          >
            <Link to="/estate" className="btn-primary" data-testid="hero-explore-estate-button">
              {t.home.heroCtaPrimary} <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/contact?intent=visit" className="btn-outline" data-testid="hero-book-visit-button">
              {t.common.bookVisit}
            </Link>
          </motion.div>
        </div>
        <motion.div
          className="absolute bottom-8 right-8 hidden items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-ink/50 md:flex"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.6 }}
        >
          {t.common.scroll}
          <span className="block h-10 w-px bg-ink/25" />
        </motion.div>
      </section>

      <EditorialMarquee items={t.home.marquee} />

      {/* MANIFESTO */}
      <section className="container-x py-24 md:py-36" data-testid="home-manifesto">
        <Reveal>
          <p className="overline">{t.home.manifesto.overline}</p>
          <h2 className="mt-4 max-w-2xl font-display text-3xl font-medium leading-tight md:text-5xl">
            {t.home.manifesto.title}
          </h2>
        </Reveal>
        <div className="mt-16 grid gap-14 md:mt-24 md:grid-cols-3 md:gap-10">
          {t.home.manifesto.chapters.map((c, i) => (
            <Reveal key={c.num} delay={i * 0.12} className="relative" data-testid={`manifesto-chapter-${c.num}`}>
              <span className="pointer-events-none absolute -top-12 left-0 select-none font-display text-[6.5rem] font-light leading-none text-sage/15 md:text-[8rem]">
                {c.num}
              </span>
              <h3 className="relative font-display text-2xl font-medium md:text-3xl">{c.title}</h3>
              <p className="relative mt-4 text-sm leading-relaxed text-mist md:text-base">{c.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ESTATE TEASER */}
      <section className="bg-parch/70 py-24 md:py-32" data-testid="home-estate-teaser">
        <div className="container-x grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <FadeImage src={IMG.lakeside} alt="Residences along the estate lagoon at The Creston Hill" className="rounded-3xl shadow-soft" imgClassName="aspect-[4/3]" />
          </div>
          <div className="lg:col-span-5">
            <Reveal>
              <p className="overline">{t.home.estateTeaser.overline}</p>
              <h2 className="mt-4 font-display text-3xl font-medium leading-tight md:text-4xl">
                {t.home.estateTeaser.title}
              </h2>
              <p className="mt-5 text-base leading-relaxed text-mist">{t.home.estateTeaser.lead}</p>
              <ul className="mt-8 space-y-3">
                {t.home.estateTeaser.points.map((p, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm font-medium text-ink/80">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                    {p}
                  </li>
                ))}
              </ul>
              <Link to="/estate" className="link-underline mt-9 inline-flex items-center gap-2" data-testid="home-estate-teaser-link">
                {t.home.estateTeaser.cta} <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* LIFESTYLE */}
      <section className="container-x pt-24 md:pt-36" data-testid="home-lifestyle">
        <Reveal>
          <p className="overline">{t.home.lifestyle.overline}</p>
          <h2 className="mt-4 max-w-2xl font-display text-3xl font-medium leading-tight md:text-5xl">{t.home.lifestyle.title}</h2>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-mist">{t.home.lifestyle.lead}</p>
        </Reveal>
        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {t.home.lifestyle.items.map((item, i) => (
            <Reveal key={item.title} delay={i * 0.08}>
              <figure data-testid={`home-lifestyle-${i}`}>
                <div className="overflow-hidden rounded-3xl">
                  <img
                    src={IMG.lifestyle[i]}
                    alt={item.title}
                    loading="lazy"
                    className="aspect-[4/5] w-full object-cover transition-transform duration-[1400ms] ease-out hover:scale-[1.05]"
                  />
                </div>
                <figcaption className="mt-5">
                  <h3 className="font-display text-xl font-medium md:text-2xl">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-mist">{item.text}</p>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </section>

      {/* RESIDENCES PREVIEW */}
      <section className="container-x py-24 md:py-36" data-testid="home-residences">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="overline">{t.home.residences.overline}</p>
            <h2 className="mt-4 max-w-xl font-display text-3xl font-medium leading-tight md:text-5xl">
              {t.home.residences.title}
            </h2>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-mist">{t.home.residences.lead}</p>
          </div>
          <Link to="/residences" className="btn-outline" data-testid="home-residences-viewall-button">
            {t.home.residences.cta}
          </Link>
        </Reveal>
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-12">
          {t.residencesData.map((r, i) => (
            <Reveal
              key={r.key}
              delay={i * 0.08}
              className={i % 4 === 0 || i % 4 === 3 ? "lg:col-span-7" : "lg:col-span-5"}
            >
              <Link
                to={`/residences/${r.key}`}
                className="group relative block overflow-hidden rounded-3xl"
                data-testid={`home-residence-${r.key}-card`}
              >
                <img
                  src={RESIDENCE_MEDIA[r.key].exterior}
                  alt={`${r.type} exterior`}
                  loading="lazy"
                  className={`w-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-[1.05] ${
                    i % 4 === 0 || i % 4 === 3 ? "aspect-[16/9]" : "aspect-[4/3]"
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-6 md:p-8">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-cream/70">
                      {t.common.ref} {r.code} · {r.area} {t.common.sqm}
                    </p>
                    <h3 className="mt-1 font-display text-2xl font-medium text-cream md:text-3xl">{r.type}</h3>
                  </div>
                  <span className="rounded-full border border-cream/30 p-3 text-cream transition-colors duration-300 group-hover:border-honey group-hover:text-honey">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* BANYAN STRIP */}
      <section className="container-x pb-24 md:pb-36" data-testid="home-banyan-strip">
        <Reveal>
          <div className="rounded-3xl border border-ink/8 bg-white p-8 shadow-soft md:p-14">
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <p className="overline !text-gold">{t.home.banyan.overline}</p>
                <h2 className="mt-4 font-display text-3xl font-medium leading-tight md:text-4xl">
                  {t.home.banyan.title}
                </h2>
                <p className="mt-5 max-w-2xl text-base leading-relaxed text-mist">{t.home.banyan.text}</p>
              </div>
              <div className="lg:col-span-4 lg:text-right">
                <Link to="/developments" className="btn-primary" data-testid="home-banyan-link">
                  {t.home.banyan.cta} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* LOCATION TEASER */}
      <section className="relative overflow-hidden py-24 md:py-32" data-testid="home-location-teaser">
        <img src={IMG.lake} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-cream/82 backdrop-blur-[2px]" />
        <div className="container-x relative">
          <Reveal className="max-w-2xl">
            <p className="overline">{t.home.location.overline}</p>
            <h2 className="mt-4 font-display text-3xl font-medium leading-tight md:text-5xl">
              {t.home.location.title}
            </h2>
            <p className="mt-5 text-base leading-relaxed text-mist">{t.home.location.lead}</p>
            <Link to="/contact" className="link-underline mt-8 inline-flex items-center gap-2" data-testid="home-location-link">
              {t.home.location.cta} <ArrowUpRight className="h-4 w-4" />
            </Link>
          </Reveal>
        </div>
      </section>

      <CtaSection />
    </div>
  );
}
