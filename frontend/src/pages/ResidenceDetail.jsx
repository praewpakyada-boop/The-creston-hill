import { useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import PageHero from "@/components/PageHero";
import Img from "@/components/Img";
import Lightbox from "@/components/Lightbox";
import { Reveal } from "@/components/motion";
import { RESIDENCES, coverOf } from "@/data/estate";

function Tile({ src, caption, onOpen, className = "", aspect = "aspect-[4/3]", sizes = "(min-width: 1024px) 33vw, 100vw", testid }) {
  return (
    <figure className={`flex flex-col ${className}`}>
      <button type="button" onClick={onOpen} className="group relative block flex-1 overflow-hidden bg-limestone" data-testid={testid}>
        <Img src={src} alt={caption} sizes={sizes} className={`${aspect} w-full object-cover transition-transform duration-[1600ms] ease-estate group-hover:scale-[1.04]`} />
      </button>
      <figcaption className="caption mt-3">{caption}</figcaption>
    </figure>
  );
}

export default function ResidenceDetail() {
  const { key } = useParams();
  const { t, to } = useLanguage();
  const [open, setOpen] = useState(null);
  const residence = RESIDENCES.find((r) => r.key === key);
  const data = residence ? t.residencesData[key] : null;
  const r = t.residence;

  usePageMeta(
    data ? `${data.type} · ${residence.area} ${t.common.sqm} — The Creston Hill` : "The Creston Hill",
    data?.desc,
    { image: residence ? coverOf(residence).src : undefined }
  );

  if (!residence) return <Navigate to={to("/residences")} replace />;

  const cover = coverOf(residence);
  const index = RESIDENCES.indexOf(residence);
  const next = RESIDENCES[(index + 1) % RESIDENCES.length];
  const renderings = [residence.exterior, ...residence.renderings];
  const photos = residence.photos;
  // The lead photograph spans 4×2 of a six-column grid; leftovers that would leave a gap run in halves.
  const rest = photos.length - 3;
  const halves = rest % 3 === 1 ? 4 : rest % 3 === 2 ? 2 : 0;

  return (
    <div data-testid={`residence-${key}-page`}>
      <PageHero
        image={cover.src}
        eyebrow={`${t.nav.residences} — ${t.common.ref} ${residence.code}`}
        lines={[data.type]}
        lead={data.desc}
        caption={cover.rendering ? t.common.rendering : t.common.photograph}
        testid={`residence-${key}-hero`}
      />

      <section className="border-b border-walnut/12" data-testid={`residence-${key}-facts`}>
        <dl className="container-x grid grid-cols-3">
          {[
            { label: r.facts.area, value: residence.area, unit: t.common.sqm },
            { label: r.facts.storeys, value: t.common.storeys[residence.storeys] },
            { label: r.facts.ref, value: residence.code },
          ].map((f, i) => (
            <div key={f.label} className={`py-8 md:py-12 ${i ? "border-l border-walnut/12 pl-4 sm:pl-8" : "pr-4"}`}>
              <dt className="eyebrow">{f.label}</dt>
              <dd className="mt-3 font-display text-2xl font-light sm:text-4xl lg:text-5xl">
                {f.value} {f.unit && <span className="text-base sm:text-xl">{f.unit}</span>}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="container-x grid gap-14 py-24 md:py-32 lg:grid-cols-12 lg:gap-16" data-testid={`residence-${key}-spec`}>
        <Reveal className="lg:col-span-5">
          <p className="eyebrow">{r.specEyebrow}</p>
          <h2 className="display-md mt-6">{data.type}</h2>
          <ul className="mt-10 border-t border-walnut/12">
            {data.features.map((f) => (
              <li key={f} className="border-b border-walnut/12 py-3.5 text-[15px] text-walnut">
                {f}
              </li>
            ))}
          </ul>
          <p className="mt-6 text-xs leading-relaxed text-walnut-muted">{r.specNote}</p>
        </Reveal>
        <Reveal delay={0.12} className="lg:col-span-7">
          <p className="eyebrow">{r.floorPlan}</p>
          <button
            type="button"
            onClick={() => setOpen({ src: residence.plan, caption: `${data.type} · ${r.floorPlan} — ${data.planCaption}` })}
            className="group mt-6 block w-full border border-walnut/12 bg-white p-4 sm:p-8"
            data-testid={`residence-${key}-plan-button`}
          >
            <Img src={residence.plan} alt={`${data.type} ${r.floorPlan}`} sizes="(min-width: 1024px) 55vw, 100vw" className="w-full object-contain" />
          </button>
          <div className="mt-4 flex flex-wrap items-baseline justify-between gap-4">
            <p className="caption" data-testid={`residence-${key}-plan-caption`}>
              {data.planCaption}
            </p>
            <button type="button" onClick={() => setOpen({ src: residence.plan, caption: `${data.type} · ${r.floorPlan} — ${data.planCaption}` })} className="link-line">
              {t.common.viewFull}
            </button>
          </div>
        </Reveal>
      </section>

      {photos.length > 0 && (
        <section className="container-x pb-24 md:pb-32" data-testid={`residence-${key}-photos`}>
          <Reveal className="max-w-2xl">
            <p className="eyebrow">{r.photosEyebrow}</p>
            <h2 className="display-lg mt-6">{r.photosTitle}</h2>
            <p className="lead mt-5">{r.photosNote}</p>
          </Reveal>
          <div className="mt-14 grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-6">
            {photos.map((p, i) => {
              const lead = i === 0;
              const half = !lead && i >= photos.length - halves;
              const span = lead ? "sm:col-span-2 lg:col-span-4 lg:row-span-2" : half ? "lg:col-span-3" : "lg:col-span-2";
              const aspect = lead ? "aspect-[4/3] lg:aspect-auto lg:h-full" : half ? "aspect-[4/3] lg:aspect-[16/9]" : "aspect-[4/3]";
              const caption = r.photoCaps[p.cap];
              return (
                <Reveal key={p.src} delay={(i % 3) * 0.06} className={span}>
                  <Tile
                    src={p.src}
                    caption={caption}
                    aspect={aspect}
                    className={lead ? "h-full" : ""}
                    sizes={lead ? "(min-width: 1024px) 64vw, 100vw" : "(min-width: 1024px) 32vw, 50vw"}
                    onOpen={() => setOpen({ src: p.src, caption: `${data.type} · ${caption}` })}
                    testid={`residence-${key}-photo-${i}`}
                  />
                </Reveal>
              );
            })}
          </div>
        </section>
      )}

      <section className="bg-ivory py-24 md:py-32" data-testid={`residence-${key}-renderings`}>
        <div className="container-x">
          <Reveal className="max-w-2xl">
            <p className="eyebrow">{r.renderingsEyebrow}</p>
            <h2 className="display-md mt-6">{data.type}</h2>
            <p className="lead mt-5">{r.renderingsNote}</p>
          </Reveal>
          <div className={`mt-12 grid gap-5 sm:grid-cols-2 ${renderings.length % 2 ? "lg:grid-cols-3" : ""}`}>
            {renderings.map((src, i) => (
              <Reveal key={src} delay={(i % 3) * 0.06}>
                <Tile
                  src={src}
                  caption={`${t.common.renderingShort} ${i + 1}`}
                  aspect="aspect-[16/10]"
                  onOpen={() => setOpen({ src, caption: `${data.type} · ${t.common.rendering}` })}
                  testid={`residence-${key}-rendering-${i}`}
                />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x grid gap-px border-b border-walnut/12 md:grid-cols-2" data-testid={`residence-${key}-nav`}>
        <div className="flex flex-col items-start justify-center gap-6 py-16 md:pr-12">
          <Link to={to("/residences")} className="link-line" data-testid={`residence-${key}-back-link`}>
            ← {r.all}
          </Link>
          <Link to={to(`/contact?interest=type${key.toUpperCase()}`)} className="btn-solid" data-testid={`residence-${key}-enquire-button`}>
            {r.enquire} {data.type}
          </Link>
        </div>
        <Link
          to={to(`/residences/${next.key}`)}
          className="group flex items-center justify-between gap-6 border-t border-walnut/12 py-16 md:border-l md:border-t-0 md:pl-12"
          data-testid={`residence-${key}-next-link`}
        >
          <span>
            <span className="eyebrow block">{r.next}</span>
            <span className="mt-3 block font-display text-4xl font-light transition-colors duration-500 group-hover:text-bronze md:text-5xl">
              {t.residencesData[next.key].type}
            </span>
          </span>
          <span className="w-28 shrink-0 overflow-hidden bg-limestone md:w-40">
            <Img src={coverOf(next).src} alt="" sizes="160px" className="aspect-[4/5] w-full object-cover" />
          </span>
        </Link>
      </section>

      <Lightbox image={open} onClose={() => setOpen(null)} />
    </div>
  );
}
