import { Shield, Trees, Footprints, Waves, Building2, Leaf, Sparkles, ConciergeBell, UtensilsCrossed, KeyRound, Home, Award, Compass, Binoculars, Grape, Flag, Coffee, Flower2 } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import { IMG } from "@/images";
import PageHero from "@/components/PageHero";
import CtaSection from "@/components/CtaSection";
import { Reveal, FadeImage } from "@/components/motion";

const ESTATE_ICONS = [Shield, Trees, Footprints, Waves, Building2, Leaf];
const BANYAN_ICONS = [Award, Sparkles, UtensilsCrossed, ConciergeBell, Home, KeyRound];
const NEARBY_ICONS = [Trees, Binoculars, Grape, Flag, Coffee, Flower2];

export default function Amenities() {
  const { t } = useLanguage();
  usePageMeta(t.amenities.metaTitle, t.amenities.metaDesc);
  const a = t.amenities;

  return (
    <div data-testid="amenities-page">
      <PageHero
        image={IMG.golden}
        overline={a.heroOverline}
        lines={a.heroLines}
        lead={a.heroLead}
        testid="amenities-hero"
      />

      {/* ESTATE AMENITIES */}
      <section className="container-x py-20 md:py-28" data-testid="amenities-estate">
        <Reveal>
          <p className="overline">{a.estate.overline}</p>
          <h2 className="mt-4 max-w-2xl font-display text-3xl font-medium leading-tight md:text-5xl">{a.estate.title}</h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-mist">{a.estate.lead}</p>
        </Reveal>
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {a.estate.items.map((item, i) => {
            const Icon = ESTATE_ICONS[i % ESTATE_ICONS.length];
            return (
              <Reveal
                key={i}
                delay={(i % 3) * 0.08}
                className="rounded-3xl border border-ink/6 bg-parch/60 p-8 transition-shadow duration-500 hover:shadow-soft"
                data-testid={`amenity-estate-${i}`}
              >
                <span className="inline-flex rounded-full bg-white p-3 text-sage">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-5 font-display text-xl font-medium md:text-2xl">{item.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-mist">{item.text}</p>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* BANYAN OWNER PRIVILEGES — WHITE ZONE */}
      <section className="container-x pb-20 md:pb-28" data-testid="amenities-banyan">
        <Reveal>
          <div className="rounded-3xl border border-ink/10 bg-white p-8 shadow-soft md:p-14">
            <div className="grid gap-10 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <p className="overline !text-gold">{a.banyan.overline}</p>
                <h2 className="mt-4 font-display text-3xl font-medium leading-tight md:text-4xl">{a.banyan.title}</h2>
                <p className="mt-4 text-sm leading-relaxed text-mist md:text-base">{a.banyan.lead}</p>
                <FadeImage src={IMG.spa} alt="Banyan Tree spa entrance" className="mt-8 hidden rounded-2xl lg:block" imgClassName="aspect-[4/3]" />
              </div>
              <div className="lg:col-span-8">
                <div className="grid gap-px overflow-hidden rounded-2xl border border-ink/8 bg-ink/8 sm:grid-cols-2">
                  {a.banyan.items.map((item, i) => {
                    const Icon = BANYAN_ICONS[i % BANYAN_ICONS.length];
                    return (
                      <div key={i} className="bg-white p-7" data-testid={`amenity-banyan-${i}`}>
                        <span className="inline-flex rounded-full bg-parch p-2.5 text-gold">
                          <Icon className="h-4 w-4" />
                        </span>
                        <h3 className="mt-4 font-display text-lg font-medium">{item.title}</h3>
                        <p className="mt-2 text-sm leading-relaxed text-mist">{item.text}</p>
                      </div>
                    );
                  })}
                </div>
                <p className="mt-6 text-xs leading-relaxed text-stone">{a.banyan.note}</p>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* PLANNED FACILITIES */}
      <section className="bg-parch/70 py-20 md:py-28" data-testid="amenities-planned">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Reveal>
              <p className="overline">{a.planned.overline}</p>
              <h2 className="mt-4 font-display text-3xl font-medium leading-tight md:text-4xl">{a.planned.title}</h2>
              <p className="mt-4 text-base leading-relaxed text-mist">{a.planned.lead}</p>
              <p className="mt-6 text-xs leading-relaxed text-stone">{a.planned.note}</p>
            </Reveal>
          </div>
          <div className="lg:col-span-7">
            <ul className="grid gap-3 sm:grid-cols-2">
              {a.planned.items.map((item, i) => (
                <Reveal key={i} delay={i * 0.06}>
                  <li
                    className="flex items-center gap-3 rounded-2xl border border-ink/8 bg-cream px-6 py-5 text-sm font-semibold text-ink"
                    data-testid={`amenity-planned-${i}`}
                  >
                    <Compass className="h-4 w-4 shrink-0 text-gold" />
                    {item}
                  </li>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* NEARBY KHAO YAI */}
      <section className="container-x py-20 md:py-28" data-testid="amenities-nearby">
        <Reveal>
          <p className="overline">{a.nearby.overline}</p>
          <h2 className="mt-4 max-w-2xl font-display text-3xl font-medium leading-tight md:text-5xl">{a.nearby.title}</h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-mist">{a.nearby.lead}</p>
        </Reveal>
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {a.nearby.items.map((item, i) => {
            const Icon = NEARBY_ICONS[i % NEARBY_ICONS.length];
            return (
              <Reveal
                key={i}
                delay={(i % 3) * 0.08}
                className="group rounded-3xl border border-ink/6 bg-white p-8 transition-shadow duration-500 hover:shadow-soft"
                data-testid={`amenity-nearby-${i}`}
              >
                <span className="inline-flex rounded-full bg-parch p-3 text-sage transition-colors duration-300 group-hover:text-gold">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-5 font-display text-xl font-medium">{item.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-mist">{item.text}</p>
              </Reveal>
            );
          })}
        </div>
        <FadeImage src={IMG.road} alt="Forest road near Khao Yai" className="mt-14 rounded-3xl shadow-soft" imgClassName="aspect-[16/7] w-full" />
      </section>

      <CtaSection />
    </div>
  );
}
