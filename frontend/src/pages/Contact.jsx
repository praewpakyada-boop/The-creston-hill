import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import PageHero from "@/components/PageHero";
import EnquiryForm, { INTERESTS } from "@/components/EnquiryForm";
import Img from "@/components/Img";
import Lightbox from "@/components/Lightbox";
import { Reveal } from "@/components/motion";
import { CONTACT, IMG } from "@/data/estate";

export default function Contact() {
  const { t } = useLanguage();
  const c = t.contact;
  const [params] = useSearchParams();
  const [open, setOpen] = useState(null);
  const asked = params.get("interest") || params.get("intent");
  const initialInterest = INTERESTS.includes(asked) ? asked : "visit";
  usePageMeta(c.metaTitle, c.metaDesc, { image: "/assets/type-d-photo-arrival.webp" });

  const details = [
    { label: c.details.call, value: CONTACT.phone, href: `tel:${CONTACT.tel}`, testid: "contact-phone" },
    { label: c.details.write, value: CONTACT.email, href: `mailto:${CONTACT.email}`, testid: "contact-email" },
    { label: c.details.hours, value: t.common.hours, testid: "contact-hours" },
    { label: c.details.visit, value: c.details.address, testid: "contact-address" },
  ];

  return (
    <div data-testid="contact-page">
      <PageHero eyebrow={c.hero.eyebrow} lines={c.hero.lines} lead={c.hero.lead} testid="contact-hero" />

      <section className="container-x grid gap-16 pb-24 md:pb-36 lg:grid-cols-12 lg:gap-16" data-testid="contact-enquiry">
        <div className="lg:col-span-4">
          <dl className="border-t border-walnut/12">
            {details.map((d) => (
              <div key={d.label} className="border-b border-walnut/12 py-6" data-testid={d.testid}>
                <dt className="eyebrow">{d.label}</dt>
                <dd className="mt-2 text-[15px] leading-relaxed text-walnut">
                  {d.href ? (
                    <a href={d.href} className="font-display text-2xl font-light hover:text-bronze">
                      {d.value}
                    </a>
                  ) : (
                    d.value
                  )}
                </dd>
              </div>
            ))}
          </dl>
          <a href={CONTACT.maps} target="_blank" rel="noopener noreferrer" className="link-line mt-8" data-testid="contact-maps-link">
            {t.common.directions} ↗
          </a>
        </div>
        <Reveal className="bg-ivory p-6 sm:p-10 lg:col-span-7 lg:col-start-6 lg:p-14">
          <p className="eyebrow">{c.form.eyebrow}</p>
          <h2 className="display-md mt-5">{c.form.title}</h2>
          <p className="lead mt-5 max-w-xl">{c.form.lead}</p>
          <div className="mt-12">
            <EnquiryForm initialInterest={initialInterest} />
          </div>
        </Reveal>
      </section>

      <section className="border-t border-walnut/12 py-24 md:py-36" data-testid="contact-location">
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
          <Reveal delay={0.12} className="space-y-10 lg:col-span-7">
            <div className="aspect-[4/3] overflow-hidden bg-limestone sm:aspect-[16/10]" data-testid="contact-map">
              <iframe title={c.location.mapTitle} src={CONTACT.mapEmbed} className="h-full w-full grayscale-[35%]" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            </div>
            <figure>
              <button type="button" onClick={() => setOpen({ src: IMG.routeMap, caption: c.location.routeCaption })} className="block w-full border border-walnut/12 bg-white p-3" data-testid="contact-route-button">
                <Img src={IMG.routeMap} alt={c.location.routeCaption} sizes="(min-width: 1024px) 55vw, 100vw" className="w-full" />
              </button>
              <figcaption className="caption mt-3">{c.location.routeCaption}</figcaption>
            </figure>
          </Reveal>
        </div>
      </section>

      <Lightbox image={open} onClose={() => setOpen(null)} />
    </div>
  );
}
