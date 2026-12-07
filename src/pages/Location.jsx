import { useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { useLocationContent } from "@/hooks/useContent";
import usePageMeta from "@/hooks/usePageMeta";
import ChapterRail from "@/components/ChapterRail";
import { Reveal, ScrollStagger, ScrollStaggerItem, SectionReveal } from "@/components/motion";
import { DescriptorStrip, FullBleedPhotoHero } from "@/components/restored/RestoredPrimitives";
import EstateGoogleMap from "@/components/EstateGoogleMap";
import { CONTACT, IMG } from "@/data/contentStore";

export default function Location() {
  const { lang, t } = useLanguage();
  const isThai = lang === "th";
  const l = t.location;
  const content = useLocationContent();
  const gh = content.gettingHere;
  const [activeDistanceId, setActiveDistanceId] = useState(null);
  const activeDistance = gh.distances.find((d) => d.id === activeDistanceId) || null;

  usePageMeta(l.metaTitle, l.metaDesc, { image: IMG.lake });

  return (
    <div id="location-top" className="bg-[#F7F2EA] text-[#4A3B34]" data-testid="location-page">
      <ChapterRail side="left" chapters={content.railChapters} />
      {/* Full-Bleed Arrival Gate Cinema Hero */}
      <FullBleedPhotoHero
        slotId={content.hero.slotId}
        video={content.hero.video}
        poster={content.hero.poster}
        image={content.hero.image}
        alt={content.hero.alt}
        objectPosition={content.hero.objectPosition}
        eyebrow={content.hero.eyebrow}
        lines={content.hero.lines}
        bottomScrollCue={content.hero.scrollCue}
        headerTone="light"
        testid="location-hero"
      />

      {/* Horizontal Editorial Descriptor Strip */}
      <DescriptorStrip />

      {/* Sculpted Travelling to The Creston Hill — Compass & Cartographic Coordinate Motif */}
      <SectionReveal
        id="getting-here"
        className="relative overflow-hidden bg-gradient-to-b from-[#F7F2EA] via-[#F3ECE2] to-[#F7F2EA] py-24 md:py-32 lg:py-36"
        data-testid="location-getting-here"
      >
        {/* Location Signature Motif: Architectural Compass Rose & Coordinate Hairlines */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 760"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.42]"
        >
          <circle cx="1160" cy="210" r="240" stroke="#D8D0C5" strokeWidth="0.8" />
          <circle cx="1160" cy="210" r="175" stroke="#C4AD8A" strokeWidth="0.75" strokeDasharray="4 7" />
          <circle cx="1160" cy="210" r="90" stroke="#D8D0C5" strokeWidth="0.7" />
          <line x1="1160" y1="0" x2="1160" y2="520" stroke="#D8D0C5" strokeWidth="0.65" />
          <line x1="820" y1="210" x2="1440" y2="210" stroke="#D8D0C5" strokeWidth="0.65" />
        </svg>

        <div className="container-x relative">
          <div className="grid grid-cols-1 items-start gap-14 lg:grid-cols-12 lg:gap-16">
            {/* Left: Double-Framed Sculpted Cartography Plate */}
            <Reveal className="lg:col-span-6">
              <div
                className="relative border border-[#D8D0C5] bg-[#EFE7DC] p-2.5"
                data-motion-exclude="true"
              >
                <div className="relative border border-[#D8D0C5]/80 bg-[#F7F2EA] p-1">
                  <EstateGoogleMap className="mt-0" heightClass="h-[440px] sm:h-[520px] lg:h-[580px]" />
                  {activeDistance && (
                    <div
                      aria-live="polite"
                      data-testid="location-active-route-indicator"
                      className="pointer-events-none absolute left-4 top-4 z-20 border border-[#C4AD8A] bg-[#F7F2EA]/95 px-4 py-2.5 text-left text-[#4A3B34]"
                    >
                      <p className="font-editorial-sans text-[10px] uppercase tracking-[0.2em] text-[#625D58]">
                        {isThai ? "เส้นทางอ้างอิง" : "ROUTE VECTOR"}
                      </p>
                      <p className="mt-0.5 font-display text-[17px] font-normal text-[#4A3B34]">
                        {activeDistance.place} · <span className="tabular-nums">{activeDistance.value}</span>
                      </p>
                    </div>
                  )}
                </div>
              </div>
              <p className="mt-4 text-left font-editorial-sans text-[12px] leading-relaxed text-[#625D58]">
                {content.mapFootnote}
              </p>
            </Reveal>

            {/* Right: Travelling to The Creston Hill + Sculpted Distance & Address Ledger */}
            <Reveal delay={0.08} className="text-left lg:col-span-6">
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="block h-px w-7 bg-[#C4AD8A]" />
                <p className={`eyebrow !text-[#625D58] ${isThai ? "!tracking-normal" : ""}`}>
                  {gh.eyebrow}
                </p>
              </div>

              <h2
                className={`mt-4 font-display font-light text-[#4A3B34] ${
                  isThai
                    ? "text-[clamp(32px,3.6vw,46px)] leading-[1.35] tracking-normal"
                    : "text-[clamp(38px,4.4vw,56px)] leading-[1.06] tracking-[-0.01em]"
                }`}
              >
                {isThai ? (
                  gh.headingTh
                ) : (
                  <>
                    {gh.headingEnLead} <em className="italic">{gh.headingEnEmphasis}</em>
                  </>
                )}
              </h2>

              {/* Structured Travel Notes separated by 1px Architectural Hairlines */}
              <div className="mt-8 divide-y divide-[#D8D0C5] border-y border-[#D8D0C5]">
                {gh.travelNotes.map((note) => (
                  <div key={note.id} className="py-5">
                    <h3 className="font-display text-[23px] font-normal text-[#4A3B34]">
                      {note.heading}
                    </h3>
                    <p className="mt-2 max-w-[50ch] font-editorial-sans text-[14.5px] leading-[1.8] text-[#625D58]">
                      {note.body}
                    </p>
                  </div>
                ))}
              </div>

              {/* Sculpted Double-Framed Distance & Address Ledger Card */}
              <div className="mt-8 border border-[#D8D0C5] bg-gradient-to-br from-[#F3ECE2] via-[#EFE7DC] to-[#EAE0D2] p-2">
                <div className="border border-[#D8D0C5]/80 bg-[#F7F2EA]/90 p-6 sm:p-8">
                  <ScrollStagger as="dl" stagger={0.07} className="divide-y divide-[#D8D0C5]/80" data-testid="location-distances-table">
                    {gh.distances.map((row) => (
                      <ScrollStaggerItem
                        key={row.id}
                        y={10}
                        duration={0.72}
                        onMouseEnter={() => setActiveDistanceId(row.id)}
                        onMouseLeave={() => setActiveDistanceId(null)}
                        onFocus={() => setActiveDistanceId(row.id)}
                        onBlur={() => setActiveDistanceId(null)}
                        tabIndex={0}
                        className={`group flex cursor-default items-baseline justify-between gap-4 px-2 py-3 transition-colors duration-200 first:pt-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4A3B34] ${
                          activeDistanceId === row.id ? "bg-[#EFE7DC]" : ""
                        }`}
                      >
                        <dt className="flex items-center gap-2.5 font-editorial-sans text-[14.5px] font-normal text-[#4A3B34]">
                          <span aria-hidden="true" className="block h-px w-3 bg-[#C4AD8A] transition-all duration-300 group-hover:w-5" />
                          <span>{row.place}</span>
                        </dt>
                        <dd className="shrink-0 font-display text-[19px] font-normal text-[#4A3B34] tabular-nums">
                          {row.value}
                        </dd>
                      </ScrollStaggerItem>
                    ))}
                  </ScrollStagger>

                  <dl className="mt-5 divide-y divide-[#D8D0C5]/80 border-t border-[#D8D0C5]">
                    <div className="grid grid-cols-1 gap-1.5 py-3.5 sm:grid-cols-12 sm:items-baseline">
                      <dt
                        className={`font-editorial-sans text-[#625D58] sm:col-span-3 ${
                          isThai ? "text-[13px] tracking-normal" : "text-[10.5px] uppercase tracking-[0.2em]"
                        }`}
                      >
                        {gh.addressLabel}
                      </dt>
                      <dd className="font-editorial-sans text-[14px] text-[#4A3B34] sm:col-span-9">
                        {gh.address}
                      </dd>
                    </div>
                    <div className="grid grid-cols-1 gap-1.5 py-3.5 sm:grid-cols-12 sm:items-baseline">
                      <dt
                        className={`font-editorial-sans text-[#625D58] sm:col-span-3 ${
                          isThai ? "text-[13px] tracking-normal" : "text-[10.5px] uppercase tracking-[0.2em]"
                        }`}
                      >
                        {gh.visitsLabel}
                      </dt>
                      <dd className="font-editorial-sans text-[14px] text-[#4A3B34] tabular-nums sm:col-span-9">
                        {gh.visitPolicy}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-6">
                    <a
                      href={CONTACT.googleMaps}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link-line inline-flex items-center gap-2"
                      data-testid="location-open-google-maps"
                    >
                      <span>{gh.openGoogleMapsLabel}</span>
                    </a>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </SectionReveal>
    </div>
  );
}
