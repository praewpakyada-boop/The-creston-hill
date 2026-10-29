import { useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import PageHero from "@/components/PageHero";
import Img from "@/components/Img";
import Lightbox from "@/components/Lightbox";
import { Reveal } from "@/components/motion";
import { CONTACT, IMG } from "@/data/estate";

export default function Location() {
  const { t, to } = useLanguage();
  const l = t.location;
  const c = t.contact;
  const [open, setOpen] = useState(null);
  usePageMeta(l.metaTitle, l.metaDesc, { image: IMG.lake });

  return (
    <div data-testid="location-page">
      <PageHero eyebrow={l.hero.eyebrow} lines={l.hero.lines} lead={l.hero.lead} testid="location-hero" />

      <section className="container-x pb-24 md:pb-32" data-testid="location-map">
        <div className="border border-walnut/12 bg-white">
          <div className="flex flex-col gap-2 p-6 sm:flex-row sm:items-baseline sm:justify-between sm:p-8">
            <p className="eyebrow">{l.map.eyebrow}</p>
            <p className="text-sm text-walnut-muted">{l.map.hint}</p>
          </div>
          <div className="aspect-[4/3] bg-limestone sm:aspect-[16/8]">
            <iframe title={c.location.mapTitle} src={CONTACT.mapEmbed} className="h-full w-full grayscale-[35%]" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          </div>
          <div className="grid gap-6 border-t border-walnut/12 p-6 sm:p-8 md:grid-cols-12 md:items-center">
            <div className="md:col-span-8">
              <p className="eyebrow">{c.details.visit}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-walnut" data-testid="location-address">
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

      <section className="bg-ivory py-24 md:py-36" data-testid="location-route">
        <div className="container-x grid gap-14 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <p className="eyebrow">{c.location.eyebrow}</p>
            <h2 className="display-lg mt-6">{c.location.title}</h2>
            <ol className="mt-10 border-t border-walnut/12">
              {c.location.steps.map((s, i) => (
                <li key={s} className="flex gap-6 border-b border-walnut/12 py-5 text-[15px] leading-relaxed text-walnut-soft">
                  <span className="font-display text-lg text-walnut">{i + 1}</span>
                  {s}
                </li>
              ))}
            </ol>
            <p className="mt-6 text-xs leading-relaxed text-walnut-muted">{c.location.note}</p>
          </Reveal>
          <Reveal delay={0.12} className="lg:col-span-7">
            <figure>
              <button type="button" onClick={() => setOpen({ src: IMG.routeMap, caption: c.location.routeCaption })} className="block w-full border border-walnut/12 bg-white p-3" data-testid="location-route-button">
                <Img src={IMG.routeMap} alt={c.location.routeCaption} sizes="(min-width: 1024px) 55vw, 100vw" className="w-full" />
              </button>
              <figcaption className="caption mt-3">{c.location.routeCaption}</figcaption>
            </figure>
          </Reveal>
        </div>
      </section>

      <section className="container-x grid gap-10 py-24 md:py-32 lg:grid-cols-12 lg:gap-16" data-testid="location-setting">
        <Reveal className="lg:col-span-5">
          <p className="eyebrow">{l.setting.eyebrow}</p>
          <h2 className="display-lg mt-6">{l.setting.title}</h2>
        </Reveal>
        <Reveal delay={0.12} className="space-y-6 lg:col-span-6 lg:col-start-7 lg:pt-16">
          {l.setting.paragraphs.map((p) => (
            <p key={p} className="lead">
              {p}
            </p>
          ))}
        </Reveal>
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

      <Lightbox image={open} onClose={() => setOpen(null)} />
    </div>
  );
}
