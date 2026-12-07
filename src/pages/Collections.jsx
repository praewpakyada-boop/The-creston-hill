import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { m, useReducedMotion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { useCollectionsContent } from "@/hooks/useContent";
import usePageMeta from "@/hooks/usePageMeta";
import ResidenceCard from "@/components/ResidenceCard";
import ChapterRail from "@/components/ChapterRail";
import { Reveal, ScrollStagger, ScrollStaggerItem, SectionReveal } from "@/components/motion";
import {
  DescriptorStrip,
  EditorialDividerHeader,
  FullBleedPhotoHero,
} from "@/components/restored/RestoredPrimitives";
import { RESIDENCES } from "@/data/estate";

const COLLECTIONS_HERO_VIDEO = "/media/collections-hero-aerial.mp4?v=1";
const COLLECTIONS_HERO_POSTER = "/assets/collections-aerial-poster.jpg?v=1";
const COLLECTIONS_TWILIGHT_VIDEO = "/media/collections-hero-starry.mp4?v=3";
const COLLECTIONS_TWILIGHT_POSTER = "/assets/collections-starry-poster.jpg?v=3";

export default function Collections() {
  const { lang, t, to } = useLanguage();
  const reduce = useReducedMotion();
  const isThai = lang === "th";
  const r = t.residences;
  const content = useCollectionsContent();
  const archCard = content.architecturalLanguageCard;
  const [filter, setFilter] = useState("all");

  usePageMeta(r.metaTitle, r.metaDesc, { image: content.metaImage });

  const showArch = filter === "all" || filter === "arch";

  const railChapters = isThai
    ? [
        { id: "collections-top", label: "คอลเลกชัน" },
        { id: "collections-land-summary", label: "ที่ดินและสถาปัตยกรรม" },
        { id: "collections-twilight", label: "บรรยากาศยามค่ำ" },
        { id: "collections-arch", label: "เครสตัน I–IV" },
      ]
    : [
        { id: "collections-top", label: "Collections" },
        { id: "collections-land-summary", label: "Land & Architecture" },
        { id: "collections-twilight", label: "Twilight Pavilion" },
        { id: "collections-arch", label: "Creston I–IV" },
      ];

  return (
    <div id="collections-top" className="bg-[#F7F2EA] text-[#4A3B34]" data-testid="collections-page">
      <ChapterRail side="left" chapters={content.railChapters} />
      <FullBleedPhotoHero
        slotId={content.heroMedia.slotId}
        video={content.heroMedia.video}
        poster={content.heroMedia.poster}
        image={content.heroMedia.image}
        alt={r.hero.lines.join(" ")}
        objectPosition={content.heroMedia.objectPosition}
        eyebrow={r.hero.eyebrow}
        lines={r.hero.lines}
        bottomScrollCue={{
          label: content.heroScrollCueLabel,
          href: "#collections-land-summary",
          testid: "collections-hero-land",
        }}
        headerTone="light"
        testid="collections-hero"
      />

      <DescriptorStrip />

      {/* Land Collection & Architectural Language Dual Editorial Strip — Architectural Blueprint Grid Motif */}
      <SectionReveal
        id="collections-land-summary"
        className="relative scroll-mt-12 overflow-hidden border-b border-[#D8D0C5]/80 bg-gradient-to-b from-[#F7F2EA] via-[#F3ECE2] to-[#F7F2EA] py-16 md:py-24"
        data-testid="collections-land-summary"
      >
        {/* Collections Signature Motif: Architectural Elevation & Proportion Drafting Lines */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 440"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.4]"
        >
          <line x1="0" y1="110" x2="1440" y2="110" stroke="#D8D0C5" strokeWidth="0.7" />
          <line x1="0" y1="330" x2="1440" y2="330" stroke="#D8D0C5" strokeWidth="0.7" strokeDasharray="4 7" />
          <line x1="480" y1="0" x2="480" y2="440" stroke="#D8D0C5" strokeWidth="0.7" />
          <line x1="960" y1="0" x2="960" y2="440" stroke="#D8D0C5" strokeWidth="0.7" />
          <line x1="160" y1="440" x2="620" y2="0" stroke="#C4AD8A" strokeWidth="0.75" />
          <line x1="820" y1="440" x2="1280" y2="0" stroke="#C4AD8A" strokeWidth="0.75" strokeDasharray="3 8" />
        </svg>

        <div className="container-x relative">
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:gap-9">
            <Reveal className="group border border-[#D8D0C5] bg-gradient-to-br from-[#F3ECE2] via-[#EFE7DC] to-[#EAE0D2] p-2 shadow-[0_32px_80px_-42px_rgba(74,59,52,0.26)] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 hover:border-[#C4AD8A]">
              <div className="flex h-full flex-col border border-[#D8D0C5]/80 bg-[#F7F2EA]/90 p-7 text-left md:p-10">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5">
                    <span aria-hidden="true" className="block h-px w-5 bg-[#C4AD8A]" />
                    <p className="eyebrow">{r.land.eyebrow}</p>
                  </div>
                  <span className="font-display text-[22px] font-light text-[#C4AD8A]">01</span>
                </div>
                <h2 className="display-md mt-5 text-[#4A3B34]">{r.land.title}</h2>
                <span
                  aria-hidden="true"
                  className="mt-4 block h-px w-8 bg-[#C4AD8A] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:w-14"
                />
                <p className="mt-4 font-editorial-sans text-[14.5px] leading-[1.78] text-[#625D58]">
                  {r.land.text}
                </p>
                <div className="mt-auto pt-7">
                  <Link
                    to={to("/collections/land")}
                    className="link-line inline-flex items-center gap-2"
                    data-testid="collections-filter-land"
                  >
                    <span>{r.land.cta}</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.08} className="group border border-[#D8D0C5] bg-gradient-to-br from-[#F3ECE2] via-[#EFE7DC] to-[#EAE0D2] p-2 shadow-[0_32px_80px_-42px_rgba(74,59,52,0.26)] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 hover:border-[#C4AD8A]">
              <div className="flex h-full flex-col border border-[#D8D0C5]/80 bg-[#F7F2EA]/90 p-7 text-left md:p-10">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5">
                    <span aria-hidden="true" className="block h-px w-5 bg-[#C4AD8A]" />
                    <p className="eyebrow">{archCard.eyebrow}</p>
                  </div>
                  <span className="font-display text-[22px] font-light text-[#C4AD8A]">{archCard.number}</span>
                </div>
                <h2 className="display-md mt-5 text-[#4A3B34]">{archCard.title}</h2>
                <span
                  aria-hidden="true"
                  className="mt-4 block h-px w-8 bg-[#C4AD8A] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:w-14"
                />
                <p className="mt-4 font-editorial-sans text-[14.5px] leading-[1.78] text-[#625D58]">
                  {archCard.description}
                </p>
                <div className="mt-auto pt-7">
                  <Link
                    to={to(archCard.path)}
                    className="link-line inline-flex items-center gap-2"
                    data-testid={archCard.testid}
                  >
                    <span>{archCard.ctaLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </SectionReveal>

      {/* SECTION 3: Full-Bleed Twilight Boardwalk & Starry Valley Interlude */}
      <section
        id="collections-twilight"
        className="relative scroll-mt-12 overflow-hidden border-y border-[#D8D0C5] bg-[#2E2520]"
        data-cursor-theme="dark"
        data-testid="collections-twilight-interlude"
      >
        <div className="relative aspect-[16/9] w-full md:max-h-[82svh]">
          <video
            src={COLLECTIONS_TWILIGHT_VIDEO}
            poster={COLLECTIONS_TWILIGHT_POSTER}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-label={
              isThai
                ? "ทางเดินไม้ริมทะเลสาบและศาลาชมวิวใต้แสงดาวยามค่ำคืน ณ เดอะ เครสตัน ฮิลล์ เขาใหญ่"
                : "Lakeside boardwalk and timber pavilion under the Khao Yai twilight sky at The Creston Hill"
            }
            className="h-full w-full object-cover object-center !filter-none"
          />
        </div>
      </section>

      {/* ARCHITECTURAL REFERENCES: Creston I–IV */}
      {showArch && (
        <section id="collections-arch" className="container-x scroll-mt-12 py-24 md:py-32" data-testid="collections-arch">
          <EditorialDividerHeader label={r.arch.eyebrow} />
          <div className="mt-12 flex flex-wrap items-end justify-between gap-8">
            <Reveal className="max-w-2xl text-left">
              <h2 className="display-lg text-[#4A3B34]">{r.arch.heading}</h2>
              <p className="lead mt-4">{r.arch.sub}</p>
            </Reveal>
            <div className="flex flex-wrap gap-2" role="group" aria-label={r.filters.all}>
              {["all", "arch"].map((key) => {
                const active = filter === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setFilter(key)}
                    aria-pressed={active}
                    className={`relative isolate min-h-[40px] cursor-pointer overflow-hidden border px-4 py-2 font-editorial-sans text-[11px] transition-colors ${
                      isThai ? "text-[13px] tracking-normal" : "uppercase tracking-[0.18em]"
                    } ${
                      active
                        ? `border-[#4A3B34] text-[#F7F2EA] ${reduce ? "bg-[#4A3B34]" : "bg-transparent"}`
                        : "border-[#D8D0C5] text-[#625D58] hover:border-[#4A3B34]"
                    }`}
                  >
                    {active && !reduce && (
                      <m.span
                        layoutId="collections-filter-bg"
                        transition={KINETIC_SPRING}
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 -z-10 bg-[#4A3B34]"
                      />
                    )}
                    <span className="relative z-10">{r.filters[key]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-16 space-y-20 md:mt-20 md:space-y-28">
            {RESIDENCES.map((res, i) => (
              <Reveal
                key={res.key}
                delay={0.05}
                className={i > 0 ? "border-t border-[#D8D0C5]/75 pt-20 md:pt-28" : ""}
              >
                <ResidenceCard
                  residence={res}
                  index={i}
                  aspect="aspect-[16/10]"
                  sizes="(min-width: 1024px) 56vw, 100vw"
                />
              </Reveal>
            ))}
          </div>

          <Reveal y={14} delay={0.08} className="mt-24 border-t border-[#D8D0C5]/75 pt-16 text-center md:mt-28">
            <p
              className={`font-display text-[24px] font-light text-[#4A3B34] sm:text-[28px] ${
                isThai ? "not-italic" : "italic"
              }`}
              data-testid="collections-disclaimer"
            >
              {content.closingStatement.headline}
            </p>
            <p className="mx-auto mt-3 max-w-2xl font-editorial-sans text-[14.5px] leading-[1.75] text-[#625D58]">
              {r.imageryNote}
            </p>
            <p className="mt-2 font-editorial-sans text-[14.5px] text-[#625D58]">
              {content.closingStatement.subcopy}
            </p>
          </Reveal>
        </section>
      )}
    </div>
  );
}
