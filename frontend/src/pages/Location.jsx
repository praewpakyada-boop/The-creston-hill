import { useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import PageHero from "@/components/PageHero";
import { CONTACT, IMG } from "@/data/estate";

// Khao Yai as the estate's setting: one landscape photograph and one Google Map of the Mu Si
// area. No route, entrance pin or driving time is published until the visitor entrance is
// approved. The map is a third-party embed, so it loads only when the visitor asks for it.
export default function Location() {
  const { t, to } = useLanguage();
  const l = t.location;
  const c = t.contact;
  const [showMap, setShowMap] = useState(false);
  usePageMeta(l.metaTitle, l.metaDesc, { image: IMG.lake });

  return (
    <div data-testid="location-page">
      <PageHero image={IMG.lake} eyebrow={l.hero.eyebrow} lines={l.hero.lines} lead={l.hero.lead} caption={l.hero.caption} testid="location-hero" />

      <section className="container-x py-24 md:py-32" data-testid="location-map">
        <div className="flex flex-col gap-2 border-b border-walnut/12 pb-5 sm:flex-row sm:items-baseline sm:justify-between">
          <p className="eyebrow">{l.map.eyebrow}</p>
          {showMap && <p className="text-sm text-walnut-muted">{l.map.hint}</p>}
        </div>
        <div className="mt-6 aspect-[4/3] border border-walnut/12 bg-limestone sm:aspect-[16/8]">
          {showMap ? (
            <iframe title={l.map.title} src={CONTACT.mapEmbed} className="h-full w-full" loading="lazy" referrerPolicy="no-referrer-when-downgrade" data-testid="location-map-frame" />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-6 px-6 text-center">
              <button type="button" onClick={() => setShowMap(true)} className="btn-line" data-testid="location-map-load">
                {l.map.load}
              </button>
              <p className="max-w-md text-xs leading-relaxed text-walnut-soft">{l.map.consent}</p>
            </div>
          )}
        </div>
        <div className="mt-6 grid gap-6 md:grid-cols-12 md:items-center">
          <div className="md:col-span-8">
            <p className="text-[15px] leading-relaxed text-walnut" data-testid="location-address">
              {c.details.address}
            </p>
            <p className="mt-3 text-xs leading-relaxed text-walnut-muted">{l.map.note}</p>
          </div>
          <div className="md:col-span-4 md:text-right">
            <Link to={to("/enquire?interest=visit")} className="btn-line" data-testid="location-arrival-link">
              {l.map.cta}
            </Link>
          </div>
        </div>
      </section>

      <section className="border-t border-walnut/12 bg-limestone/40 py-20 md:py-24" data-testid="location-visit">
        <div className="container-x flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div>
            <p className="eyebrow">{l.visit.eyebrow}</p>
            <h2 className="display-md mt-4">{l.visit.title}</h2>
            <p className="mt-3 text-[15px] text-walnut-soft">{l.visit.text}</p>
          </div>
          <Link to={to("/enquire?interest=visit")} className="btn-solid shrink-0" data-testid="location-visit-link">
            {t.common.bookVisit}
          </Link>
        </div>
      </section>
    </div>
  );
}
