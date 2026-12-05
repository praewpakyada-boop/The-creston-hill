import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import PageHero from "@/components/PageHero";
import { Reveal, ScrollFade, SectionReveal } from "@/components/motion";
import { IMG } from "@/data/estate";

/**
 * Distinct /estate editorial route, separate from Estate Legacy.
 * Reuses already translated estate philosophy instead of introducing
 * unapproved area, ownership, amenity or completion claims.
 */
export default function Estate() {
  const { lang, t, to } = useLanguage();
  const intro = t.estate.philosophy;
  usePageMeta(
    lang === "th" ? "ผืนแผ่นดินแห่งหุบเขา — เดอะ เครสตัน ฮิลล์" : "The Estate — The Creston Hill",
    lang === "th" ? "เดอะ เครสตัน ฮิลล์ เขาใหญ่ ประเทศไทย" : "A landscape-led estate in Khao Yai, Thailand.",
    { image: IMG.lakeside }
  );

  return (
    <div data-testid="estate-page">
      <PageHero
        image={IMG.lakeside}
        eyebrow={lang === "th" ? "เดอะ เครสตัน ฮิลล์" : "THE CRESTON HILL"}
        lines={lang === "th" ? ["ผืนแผ่นดินแห่งหุบเขา"] : ["THE ESTATE"]}
        lead={lang === "th" ? "หนึ่งจุดหมาย คอลเลกชันที่แตกต่างอย่างลงตัว" : "One destination. Distinct collections."}
        testid="estate-hero"
      />
      <SectionReveal className="container-x grid items-start gap-10 border-b border-walnut/12 py-24 text-left md:py-36 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-5">
          <p className="eyebrow">{intro.eyebrow}</p>
          <h2 className="display-lg mt-6">{intro.title}</h2>
        </Reveal>
        <Reveal delay={0.12} className="space-y-6 lg:col-span-6 lg:col-start-7">
          {intro.paragraphs.map((paragraph) => <p key={paragraph} className="lead">{paragraph}</p>)}
        </Reveal>
      </SectionReveal>
      <ScrollFade
        as="nav"
        y={10}
        className="container-x flex flex-col gap-6 border-b border-walnut/12 py-16 sm:flex-row sm:items-center sm:justify-between"
        aria-label="Explore the estate"
      >
        <Link to={to("/legacy")} className="link-line">{t.nav.legacy}</Link>
        <Link to={to("/masterplan")} className="link-line">{t.nav.masterplan}</Link>
        <Link to={to("/collections")} className="link-line">{t.nav.collections}</Link>
      </ScrollFade>
    </div>
  );
}
