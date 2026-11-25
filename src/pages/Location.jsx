import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import { useOverlayHeader } from "@/components/HeaderTone";
import EstateGoogleMap from "@/components/EstateGoogleMap";
import Img from "@/components/Img";
import { Reveal } from "@/components/motion";
import { CONTACT, IMG } from "@/data/estate";

export default function Location() {
  const { lang, t, to } = useLanguage();
  const isThai = lang === "th";
  const l = t.location;
  const region = l.region;
  const gettingHere = l.gettingHere;

  useOverlayHeader("light");
  usePageMeta(l.metaTitle, l.metaDesc, { image: IMG.lake });

  return (
    <div className="bg-[#F7F2EA]" data-testid="location-page">
      {/* Atmospheric Full-Bleed Khao Yai Hero */}
      <section
        className="relative flex min-h-[540px] items-end overflow-clip bg-[#4A3B34] md:min-h-[640px]"
        data-testid="location-hero"
      >
        <Img
          src="/assets/estate-lakeside.webp"
          alt={l.hero.caption || l.hero.lines.join(" ")}
          priority
          sizes="100vw"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        {/* Independent lower-left headline readability scrim — top header band remains 100% clear */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(74,59,52,0) 38%, rgba(74,59,52,0.80) 100%), radial-gradient(ellipse 68% 66% at 0% 82%, rgba(74,59,52,0.74) 0%, rgba(74,59,52,0) 74%)",
          }}
          aria-hidden="true"
        />

        <div className="container-editorial relative z-[2] pb-16 pt-36 text-left md:pb-20 md:pt-44">
          <Reveal className="max-w-[640px] text-[#F5F0E3]">
            <p
              className="font-editorial-sans text-[12px] font-medium uppercase tracking-[0.26em] text-[#F5F0E3]"
              style={{ textShadow: "0 1px 10px rgba(0,0,0,0.28)" }}
            >
              {l.hero.eyebrow}
            </p>
            <div className="mt-4 h-[1px] w-9 bg-[#F5F0E3]" aria-hidden="true" />
            <h1
              className="mt-6 font-display text-[clamp(48px,6vw,78px)] font-light leading-[1.02] tracking-[0.04em] text-[#F5F0E3]"
              style={{ textShadow: "0 1px 14px rgba(0,0,0,0.3)" }}
            >
              {l.hero.lines.map((line, i) => (
                <span key={i} className="block">
                  {line}
                </span>
              ))}
            </h1>
            <p
              className={`mt-5 max-w-[44ch] text-[#F5F0E3]/95 ${
                isThai
                  ? "font-editorial-sans text-[17px] leading-[1.75]"
                  : "font-display text-[22px] italic leading-[1.45]"
              }`}
              style={{ textShadow: "0 1px 12px rgba(0,0,0,0.3)" }}
            >
              {l.hero.lead}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="#getting-here"
                className={`inline-flex min-h-[48px] items-center justify-center border border-[#4A3B34] bg-[#4A3B34] px-7 font-editorial-sans text-[13px] font-medium text-[#F7F2EA] transition-all duration-300 ease-estate hover:-translate-y-[1.5px] hover:border-[#5D4B43] hover:bg-[#5D4B43] ${
                  isThai ? "tracking-normal" : "uppercase tracking-[0.18em]"
                }`}
                data-testid="location-hero-getting-here"
              >
                {l.hero.primaryCta}
              </a>
              <Link
                to={to("/enquiry?interest=viewing")}
                className={`inline-flex min-h-[48px] items-center justify-center border border-[#F5F0E3] bg-transparent px-7 font-editorial-sans text-[13px] font-medium text-[#F5F0E3] transition-all duration-300 ease-estate hover:-translate-y-[1.5px] hover:bg-[#F5F0E3] hover:text-[#4A3B34] ${
                  isThai ? "tracking-normal" : "uppercase tracking-[0.18em]"
                }`}
                data-testid="location-hero-viewing"
              >
                {l.hero.secondaryCta}
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* REGION — เชิงเขาใหญ่ */}
      <section className="border-b border-[#3B2A22]/15 bg-[#EFE8D8]/60 py-20 md:py-24" data-testid="location-region">
        <div className="container-editorial text-left">
          <Reveal className="max-w-2xl">
            <p className="eyebrow !text-[#625D58]">{region.eyebrow}</p>
            <h2 className="display-md mt-4 text-[#3B2A22]">{region.heading}</h2>
            <p className="lead mt-4 text-[#4A3A31]">{region.lead}</p>
          </Reveal>

          <ol className="mt-12 grid grid-cols-1 border-t border-[#3B2A22]/15 md:grid-cols-3">
            {region.items.map((item, i) => (
              <Reveal
                key={item.title}
                as="li"
                delay={i * 0.08}
                className={`border-b border-[#3B2A22]/15 py-8 text-left md:border-b-0 md:px-8 md:py-10 ${
                  i === 0 ? "md:pl-0" : "md:border-l"
                } ${i === region.items.length - 1 ? "md:pr-0" : ""}`}
              >
                <span className="font-display text-sm text-[#625D58]">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-3 font-display text-[26px] font-normal leading-snug text-[#3B2A22]">{item.title}</h3>
                <p className="mt-3 text-[15px] leading-[1.8] text-[#5A4A40]">{item.text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* GETTING HERE — Interactive Map, Travel Time Table & Address */}
      <section id="getting-here" className="container-editorial scroll-mt-24 py-20 md:py-28" data-testid="location-map">
        <Reveal className="max-w-3xl text-left">
          <p className="eyebrow !text-[#625D58]">{gettingHere.eyebrow}</p>
          <h2 className="display-md mt-4 text-[#3B2A22]">{gettingHere.heading}</h2>
          <p className="lead mt-4 text-[#4A3A31]">{gettingHere.lead}</p>
        </Reveal>

        <Reveal delay={0.08} className="mt-10">
          <EstateGoogleMap />
          <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2 text-left font-editorial-sans text-[13px] leading-relaxed text-[#5A4A40]">
            <p>{gettingHere.mapDisclaimer}</p>
            <p className="text-[12px] text-[#6E6258]">
              {isThai ? "แผนที่แสดงตำแหน่งโดยสังเขป — ไม่ได้ยึดตามมาตราส่วนจริง" : "Illustrative map — not to scale."}
            </p>
          </div>
        </Reveal>

        {/* Travel Distance & Time Table */}
        <Reveal delay={0.12} className="mt-14">
          <div className="overflow-x-auto border-t border-[#3B2A22]/20" data-testid="location-travel-table">
            <table className="w-full border-collapse text-left font-editorial-sans">
              <thead>
                <tr className="border-b border-[#3B2A22]/15 text-[12px] font-medium text-[#625D58]">
                  <th className={`py-4 pr-6 font-medium ${isThai ? "tracking-normal" : "uppercase tracking-[0.18em]"}`}>
                    {gettingHere.tableHeaders.destination}
                  </th>
                  <th className={`px-4 py-4 font-medium ${isThai ? "tracking-normal" : "uppercase tracking-[0.18em]"}`}>
                    {gettingHere.tableHeaders.distance}
                  </th>
                  <th className={`py-4 pl-4 text-right font-medium ${isThai ? "tracking-normal" : "uppercase tracking-[0.18em]"}`}>
                    {gettingHere.tableHeaders.time}
                  </th>
                </tr>
              </thead>
              <tbody>
                {gettingHere.rows.map((row) => (
                  <tr key={row.destination} className="border-b border-[#3B2A22]/12 text-[15px] text-[#3B2A22]">
                    <td className="py-4 pr-6 font-normal">{row.destination}</td>
                    <td className="whitespace-nowrap px-4 py-4 tabular-nums text-[#5A4A40]">{row.distance}</td>
                    <td className="whitespace-nowrap py-4 pl-4 text-right tabular-nums text-[#3B2A22]">{row.time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 max-w-4xl text-left font-editorial-sans text-[13.5px] leading-[1.7] text-[#5A4A40]">
            {gettingHere.footnote}
          </p>
        </Reveal>

        {/* Address & Google Maps Navigation Strip */}
        <Reveal delay={0.16} className="mt-14 grid gap-8 border-t border-[#3B2A22]/15 pt-10 text-left md:grid-cols-12 md:items-start">
          <div className="md:col-span-7">
            <p className={`eyebrow !text-[#625D58] ${isThai ? "!tracking-normal" : ""}`}>{gettingHere.addressHeading}</p>
            <p className="mt-3 whitespace-pre-line font-display text-[24px] font-normal leading-[1.45] text-[#3B2A22]" data-testid="location-address">
              {l.addressDetail}
            </p>
          </div>
          <div className="md:col-span-5">
            <p className={`eyebrow !text-[#625D58] ${isThai ? "!tracking-normal" : ""}`}>{gettingHere.directionsHeading}</p>
            <div className="mt-4">
              <a
                href={CONTACT.googleMaps}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex min-h-[48px] items-center justify-center gap-2 border border-[#3B2A22]/25 bg-transparent px-7 font-editorial-sans text-[14px] font-medium text-[#3B2A22] transition-colors duration-200 hover:border-[#3B2A22] hover:bg-[#3B2A22] hover:text-[#F5F0E3] ${
                  isThai ? "tracking-normal" : "uppercase tracking-[0.14em]"
                }`}
                data-testid="location-maps-utility-link"
              >
                <span>{gettingHere.directionsCta} ↗</span>
              </a>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
