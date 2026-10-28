import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import PageHero from "@/components/PageHero";
import Img from "@/components/Img";
import NextLinks from "@/components/NextLinks";
import { Reveal } from "@/components/motion";
import { IMG } from "@/data/estate";

function Group({ group, tone = "light", testid }) {
  const dark = tone === "dark";
  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-16" data-testid={testid}>
      <Reveal className="lg:col-span-4">
        <p className={`eyebrow ${dark ? "!text-porcelain/55" : ""}`}>{group.eyebrow}</p>
        <h2 className="display-lg mt-6">{group.title}</h2>
      </Reveal>
      <div className="lg:col-span-7 lg:col-start-6">
        <ul className={`border-t ${dark ? "border-porcelain/15" : "border-walnut/12"}`}>
          {group.items.map((item, i) => (
            <Reveal as="li" key={item.title} delay={i * 0.05} className={`grid gap-2 border-b py-6 sm:grid-cols-2 sm:gap-8 ${dark ? "border-porcelain/15" : "border-walnut/12"}`}>
              <h3 className="font-display text-2xl font-light">{item.title}</h3>
              <p className={`text-[15px] leading-relaxed ${dark ? "text-porcelain/70" : "text-walnut-soft"}`}>{item.text}</p>
            </Reveal>
          ))}
        </ul>
        {group.note && <p className={`mt-6 text-sm leading-relaxed ${dark ? "text-porcelain/50" : "text-walnut-muted"}`}>{group.note}</p>}
      </div>
    </div>
  );
}

export default function Lifestyles() {
  const { t } = useLanguage();
  const a = t.amenities;
  usePageMeta(a.metaTitle, a.metaDesc, { image: a.gallery[0].src });

  return (
    <div data-testid="lifestyles-page">
      <PageHero eyebrow={a.hero.eyebrow} lines={a.hero.lines} lead={a.hero.lead} testid="amenities-hero" />

      <section className="container-x pb-24 md:pb-36">
        <div className="grid gap-5 md:grid-cols-3">
          {a.gallery.map((g, i) => (
            <Reveal as="figure" key={g.src} delay={i * 0.08} className={i === 1 ? "md:mt-20" : ""}>
              <div className="aspect-[4/5] overflow-hidden bg-limestone">
                <Img src={g.src} alt={g.cap} sizes="(min-width: 768px) 32vw, 100vw" className="h-full w-full object-cover" />
              </div>
              <figcaption className="caption mt-3">{g.cap}</figcaption>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container-x pb-24 md:pb-36">
        <Group group={a.residence} testid="amenities-residence" />
      </section>

      <section className="bg-ivory py-24 md:py-36">
        <div className="container-x">
          <Group group={a.estate} testid="amenities-estate" />
        </div>
      </section>

      <section className="bg-walnut text-porcelain">
        <Reveal as="figure">
          <div className="aspect-[16/9] overflow-hidden md:aspect-[2.5/1]">
            <Img src={IMG.lake} alt={t.home.vision.caption} className="h-full w-full object-cover opacity-90" />
          </div>
        </Reveal>
        <div className="container-x py-24 md:py-32">
          <Group group={a.beyond} tone="dark" testid="amenities-beyond" />
        </div>
      </section>

      <NextLinks keys={["location", "enquiry"]} />
    </div>
  );
}
