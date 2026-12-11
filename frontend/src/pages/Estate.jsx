import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import PageHero from "@/components/PageHero";
import { Reveal } from "@/components/motion";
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
    lang === "th" ? "The Estate — The Creston Hill" : "The Estate — The Creston Hill",
    lang === "th" ? "The Creston Hill, Khao Yai, Thailand" : "A landscape-led estate in Khao Yai, Thailand.",
    { image: IMG.lakeside }
  );

  return (
    <div data-testid="estate-page">
      <PageHero
        image={IMG.lakeside}
        eyebrow="THE CRESTON HILL"
        lines={lang === "th" ? ["เดอะ เอสเตท"] : ["THE ESTATE"]}
        lead={lang === "th" ? "One destination. Distinct collections." : "One destination. Distinct collections."}
        testid="estate-hero"
      />
      <section className="container-x grid gap-10 border-b border-walnut/12 py-24 md:py-36 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-5">
          <p className="eyebrow">{intro.eyebrow}</p>
          <h2 className="display-lg mt-6">{intro.title}</h2>
        </Reveal>
        <Reveal delay={0.12} className="space-y-6 lg:col-span-6 lg:col-start-7 lg:pt-16">
          {intro.paragraphs.map((paragraph) => <p key={paragraph} className="lead">{paragraph}</p>)}
        </Reveal>
      </section>
      <nav className="container-x flex flex-col gap-6 border-b border-walnut/12 py-16 sm:flex-row sm:items-center sm:justify-between" aria-label="Explore the estate">
        <Link to={to("/legacy")} className="link-line">{lang === "th" ? "ESTATE LEGACY" : "ESTATE LEGACY"}</Link>
        <Link to={to("/masterplan")} className="link-line">{t.nav.masterplan}</Link>
        <Link to={to("/collections")} className="link-line">{t.nav.collections}</Link>
      </nav>
    </div>
  );
}
