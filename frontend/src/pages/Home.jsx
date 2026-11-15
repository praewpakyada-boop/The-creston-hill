import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import PageHero from "@/components/PageHero";
import MobileEstateHero from "@/components/MobileEstateHero";
import Img from "@/components/Img";
import { Reveal } from "@/components/motion";
import ResidenceCard from "@/components/ResidenceCard";
import { CONTACT, IMG, RESIDENCES } from "@/data/estate";
import { PUBLICATION_GATES } from "@/data/publication";

// Direction A — "Timeless Estate": ivory and limestone grounds, editorial serif, framed photography.
export default function Home({ preview = false }) {
  const { t, to } = useLanguage();
  const h = t.home;
  usePageMeta(h.metaTitle, h.metaDesc, { noindex: preview });

  return (
    <div data-testid="home-page">
      <MobileEstateHero />
      <div className="hidden md:block">
      <PageHero image={IMG.aerial} eyebrow={h.hero.eyebrow} lines={h.hero.lines} lead={h.hero.lead} caption={h.hero.caption} height="full" testid="home-hero">
        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
          <Link to={to("/legacy")} className="btn-light" data-testid="home-hero-primary">
            {h.hero.primary}
          </Link>
          <Link to={to("/enquiry")} className="link-line !text-porcelain after:!bg-porcelain/50" data-testid="home-hero-secondary">
            {h.hero.secondary}
          </Link>
        </div>
      </PageHero>
      </div>

      {/* Introduction and figures */}
      <section className="container-x bg-ivory py-16 md:bg-transparent md:py-36" data-testid="home-intro">
        <Reveal className="mx-auto max-w-4xl text-center">
          <p className="eyebrow">{h.intro.eyebrow}</p>
          <p className="mt-8 font-display text-[26px] font-light leading-[1.35] text-walnut sm:text-[34px] lg:text-[42px]">{h.intro.statement}</p>
          <span aria-hidden="true" className="mx-auto mt-12 block h-10 w-px bg-bronze/50" />
        </Reveal>
        {PUBLICATION_GATES.cadastralGeometryApproved && <dl className="mx-auto mt-12 grid max-w-5xl grid-cols-2 border-t border-walnut/12 md:grid-cols-4">
          {h.facts.map((f, i) => (
            <Reveal
              key={f.label}
              delay={i * 0.08}
              className={`border-b border-walnut/12 px-4 py-8 text-center md:border-b-0 md:py-10 ${i % 2 ? "" : "border-r"} md:border-r ${i === 3 ? "md:border-r-0" : ""}`}
            >
              <dt className="sr-only">{f.label}</dt>
              <dd>
                <span className="block font-display text-5xl font-light text-walnut lg:text-6xl">{f.value}</span>
                <span className="eyebrow mt-3 block">{f.label}</span>
              </dd>
            </Reveal>
          ))}
        </dl>}
        {PUBLICATION_GATES.cadastralGeometryApproved && <p className="mt-8 text-center text-xs text-walnut-muted">{t.common.sourceNote}</p>}
      </section>

      {/* Estate vision */}
      <section className="container-x pb-16 pt-16 md:pb-36 md:pt-0" data-testid="home-vision">
        <div className="grid items-end gap-10 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-7">
            <figure>
              <div className="-mx-5 aspect-[4/3] overflow-hidden bg-limestone sm:mx-0">
                <Img src="/assets/type-a-photo-lakeside.webp" alt={h.vision.caption} sizes="(min-width: 1024px) 58vw, 100vw" className="h-full w-full object-cover" />
              </div>
              <figcaption className="caption mt-3">{h.vision.caption}</figcaption>
            </figure>
          </Reveal>
          <Reveal delay={0.15} className="lg:col-span-4 lg:col-start-9 lg:pb-12">
            <p className="eyebrow">{h.vision.eyebrow}</p>
            <h2 className="display-lg mt-6">{h.vision.title}</h2>
            <p className="lead mt-6">{h.vision.text}</p>
            <Link to={to("/legacy")} className="link-line mt-10" data-testid="home-vision-link">
              {h.vision.cta}
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Masterplan */}
      <section className="bg-ivory py-16 md:py-36" data-testid="home-masterplan">
        <div className="container-x">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
            <Reveal className="lg:col-span-4">
              <p className="eyebrow">{h.masterplan.eyebrow}</p>
              <h2 className="display-lg mt-6">{h.masterplan.title}</h2>
              <p className="lead mt-6">{h.masterplan.text}</p>
              <Link to={to("/masterplan")} className="link-line mt-10" data-testid="home-masterplan-link">
                {h.masterplan.cta}
              </Link>
            </Reveal>
            <Reveal as="figure" delay={0.15} className="lg:col-span-8">
              <Link to={to("/masterplan")} className="group relative block aspect-[1672/941] overflow-hidden bg-limestone" data-testid="home-aerial-link">
                <Img src={IMG.estateAerial} alt={t.masterplan.aerial.alt} sizes="(min-width: 1024px) 64vw, 100vw" className="h-full w-full object-cover transition-transform duration-[1600ms] ease-estate group-hover:scale-[1.03]" />
                <span className="absolute left-3 top-3 bg-porcelain/90 px-2.5 py-1 text-[10px] uppercase tracking-[0.2em] text-walnut-soft">{t.masterplan.aerial.badge}</span>
              </Link>
              <figcaption className="caption mt-3">{t.masterplan.aerial.caption}</figcaption>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Residences */}
      <section className="py-16 md:py-36" data-testid="home-residences">
        <div className="container-x flex flex-wrap items-end justify-between gap-8">
          <Reveal className="max-w-xl">
            <p className="eyebrow">{h.collections.eyebrow}</p>
            <h2 className="display-lg mt-6">{h.collections.title}</h2>
            <p className="lead mt-6">{h.collections.text}</p>
          </Reveal>
          <Reveal delay={0.1}>
            <Link to={to("/collections")} className="btn-line" data-testid="home-residences-link">
              {h.collections.cta}
            </Link>
          </Reveal>
        </div>
        {/* Featured land collection. Estate landscape is context, not a plot boundary. */}
        <Link to={to("/collections/land")} className="container-x group mt-12 block" data-testid="home-featured-land">
          <div className="relative aspect-[4/3] overflow-hidden bg-limestone sm:aspect-[16/9]">
            <Img src={IMG.lakeside} alt={h.vision.caption} sizes="100vw" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]" />
          </div>
          <div className="mt-5 flex flex-wrap items-end justify-between gap-5 border-b border-walnut/15 pb-5">
            <div>
              <p className="eyebrow">{t.residences.land.eyebrow}</p>
              <h3 className="font-display mt-3 text-[36px] font-light leading-[1.05] text-walnut sm:text-[44px]">Creston LAND</h3>
            </div>
            <span className="link-line">{t.residences.land.cta}</span>
          </div>
        </Link>
        {/* One dominant architectural photograph per section at every viewport. */}
        <div className="container-x mt-12 grid gap-y-14 md:mt-20 md:gap-y-28">
          {RESIDENCES.map((r, i) => (
            <Reveal key={r.key} delay={i * 0.08} className="max-w-5xl">
              <ResidenceCard residence={r} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* Legacy Estate */}
      <section className="pb-16 md:pb-36" data-testid="home-legacy">
        <Reveal>
          <figure>
            <div className="aspect-[4/3] overflow-hidden bg-limestone sm:aspect-[16/9] lg:aspect-[2.5/1]">
              <Img src={IMG.lakeside} alt={h.legacy.caption} className="h-full w-full object-cover" />
            </div>
            <figcaption className="container-x caption mt-3">{h.legacy.caption}</figcaption>
          </figure>
        </Reveal>
        <div className="container-x mt-14 grid gap-8 lg:mt-20 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <p className="eyebrow">{h.legacy.eyebrow}</p>
            <h2 className="display-lg mt-6">{h.legacy.title}</h2>
          </Reveal>
          <Reveal delay={0.12} className="lg:col-span-5 lg:col-start-8 lg:pt-14">
            <p className="lead">{h.legacy.text}</p>
            <Link to={to("/legacy")} className="link-line mt-10" data-testid="home-legacy-link">
              {h.legacy.cta}
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Partnered development — text only: no imagery of it has been authorised for this site */}
      <section className="container-x pb-16 md:pb-36" data-testid="home-partner">
        <Reveal className="border-y border-walnut/12 py-16 text-center md:py-24">
          <p className="eyebrow">{h.partner.eyebrow}</p>
          <h2 className="display-md mx-auto mt-6 max-w-3xl">{h.partner.title}</h2>
          <p className="lead mx-auto mt-6 max-w-2xl">{h.partner.text}</p>
          <Link to={to("/developments")} className="link-line mt-10" data-testid="home-partner-link">
            {h.partner.cta}
          </Link>
        </Reveal>
      </section>

      {/* Destination */}
      <section className="relative overflow-hidden bg-walnut text-porcelain" data-testid="home-nature">
        <div className="grid lg:grid-cols-2">
          <Reveal className="relative min-h-[60svh] lg:min-h-[86svh]">
            <Img src={IMG.lake} alt={h.vision.caption} sizes="(min-width: 1024px) 50vw, 100vw" className="absolute inset-0 h-full w-full object-cover" />
          </Reveal>
          <div className="flex items-center px-5 py-20 sm:px-8 lg:px-16 xl:px-24">
            <Reveal className="max-w-md">
              <p className="eyebrow !text-porcelain/60">{h.nature.eyebrow}</p>
              <h2 className="display-lg mt-6">{h.nature.title}</h2>
              <p className="mt-6 text-[15px] leading-[1.75] text-porcelain/75 lg:text-[17px]">{h.nature.text}</p>
              <Link to={to("/lifestyles")} className="link-line mt-10 !text-porcelain after:!bg-porcelain/40" data-testid="home-nature-link">
                {h.nature.cta}
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Private enquiry */}
      <section className="container-x py-20 text-center md:py-40" data-testid="home-enquiry">
        <Reveal className="mx-auto max-w-3xl">
          <p className="eyebrow">{h.enquiry.eyebrow}</p>
          <h2 className="display-lg mt-6">{h.enquiry.title}</h2>
          <p className="lead mx-auto mt-6 max-w-xl">{h.enquiry.text}</p>
          <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
            <Link to={to("/enquiry")} className="btn-solid" data-testid="home-enquiry-link">
              {h.enquiry.cta}
            </Link>
            {PUBLICATION_GATES.officialContactApproved && (
              <a href={`tel:${CONTACT.tel}`} className="btn-line" data-testid="home-call-link">
                {t.common.call} {CONTACT.phone}
              </a>
            )}
          </div>
          {PUBLICATION_GATES.officialContactApproved && <p className="mt-8 text-sm text-walnut-muted">{t.common.hours}</p>}
        </Reveal>
      </section>
    </div>
  );
}
