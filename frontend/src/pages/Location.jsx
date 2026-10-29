import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import PageHero from "@/components/PageHero";
import { CONTACT, IMG } from "@/data/estate";

// One Google Maps viewport, searching the estate's area. No directions, route map or entrance pin:
// the visitor entrance is confirmed by the estate team with each appointment.
export default function Location() {
  const { t, to } = useLanguage();
  const l = t.location;
  const c = t.contact;
  usePageMeta(l.metaTitle, l.metaDesc, { image: IMG.lake });

  return (
    <div data-testid="location-page">
      <PageHero eyebrow={l.hero.eyebrow} lines={l.hero.lines} lead={l.hero.lead} testid="location-hero" />

      <section className="container-x pb-24 md:pb-32" data-testid="location-map">
        <div className="border border-walnut/12 bg-surface p-3 sm:p-4">
          <div className="flex flex-col gap-2 px-3 pb-4 pt-2 sm:flex-row sm:items-baseline sm:justify-between sm:px-4">
            <p className="eyebrow">{l.map.eyebrow}</p>
            <p className="text-sm text-walnut-muted">{l.map.hint}</p>
          </div>
          <div className="aspect-[4/3] border border-walnut/12 bg-limestone sm:aspect-[16/8]">
            <iframe title={l.map.title} src={CONTACT.mapEmbed} className="h-full w-full" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          </div>
          <div className="grid gap-6 px-3 pb-2 pt-6 sm:px-4 md:grid-cols-12 md:items-center">
            <div className="md:col-span-8">
              <p className="text-[15px] leading-relaxed text-walnut" data-testid="location-address">
                {c.details.address}
              </p>
              <p className="mt-3 text-xs leading-relaxed text-walnut-muted">{l.map.note}</p>
            </div>
            <div className="md:col-span-4 md:text-right">
              <a href={CONTACT.maps} target="_blank" rel="noopener noreferrer" className="btn-line" data-testid="location-maps-link">
                {t.common.directions} ↗
              </a>
            </div>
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
          <Link to={to("/enquiry?interest=visit")} className="btn-solid shrink-0" data-testid="location-visit-link">
            {t.common.bookVisit}
          </Link>
        </div>
      </section>
    </div>
  );
}
