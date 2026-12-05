import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import ResidenceCard from "@/components/ResidenceCard";
import ChapterRail from "@/components/ChapterRail";
import { Reveal, ScrollStagger, ScrollStaggerItem, SectionReveal } from "@/components/motion";
import {
  DescriptorStrip,
  EditorialDividerHeader,
  FullBleedPhotoHero,
} from "@/components/restored/RestoredPrimitives";
import { KINETIC_SPRING } from "@/lib/editorialMotion";
import { RESIDENCES } from "@/data/estate";

const COLLECTIONS_HERO_VIDEO = "/media/collections-hero.mp4";
const COLLECTIONS_HERO_POSTER = "/media/collections-hero.jpg";

export default function Collections() {
  const { lang, t, to } = useLanguage();
  const reduce = useReducedMotion();
  const isThai = lang === "th";
  const r = t.residences;
  const [filter, setFilter] = useState("all");

  usePageMeta(r.metaTitle, r.metaDesc, { image: COLLECTIONS_HERO_POSTER });

  const showArch = filter === "all" || filter === "arch";

  const railChapters = isThai
    ? [
        { id: "collections-top", label: "คอลเลกชัน" },
        { id: "collections-land-summary", label: "ที่ดินและสถาปัตยกรรม" },
      ]
    : [
        { id: "collections-top", label: "Collections" },
        { id: "collections-land-summary", label: "Land & Architecture" },
      ];

  return (
    <div id="collections-top" className="bg-[#F7F2EA] text-[#4A3B34]" data-testid="collections-page">
      <ChapterRail side="left" chapters={railChapters} />
      <FullBleedPhotoHero
        slotId="collections.hero"
        video={COLLECTIONS_HERO_VIDEO}
        poster={COLLECTIONS_HERO_POSTER}
        image={COLLECTIONS_HERO_POSTER}
        alt={r.hero.lines.join(" ")}
        objectPosition="50% 50%"
        eyebrow={r.hero.eyebrow}
        lines={r.hero.lines}
        bottomScrollCue={{
          label: isThai ? "คอลเลกชัน" : "COLLECTIONS",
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
                    <p className="eyebrow">{isThai ? "แนวทางการออกแบบ" : "UNIFIED GRAMMAR"}</p>
                  </div>
                  <span className="font-display text-[22px] font-light text-[#C4AD8A]">02</span>
                </div>
                <h2 className="display-md mt-5 text-[#4A3B34]">
                  {isThai ? "ภาษาสถาปัตยกรรม" : "Architectural Language"}
                </h2>
                <span
                  aria-hidden="true"
                  className="mt-4 block h-px w-8 bg-[#C4AD8A] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:w-14"
                />
                <p className="mt-4 font-editorial-sans text-[14.5px] leading-[1.78] text-[#625D58]">
                  {isThai
                    ? "สำรวจวัสดุธรรมชาติ สัดส่วน และสี่หลักการสำคัญของสถาปัตยกรรม American Contemporary ณ เดอะ เครสตัน ฮิลล์"
                    : "Explore the natural stone, warm timber, masonry and four guiding principles shaping every residence in the valley."}
                </p>
                <div className="mt-auto pt-7">
                  <Link
                    to={to("/legacy#architectural-language")}
                    className="link-line inline-flex items-center gap-2"
                    data-testid="collections-arch-lang-link"
                  >
                    <span>{isThai ? "ชมภาษาสถาปัตยกรรม" : "EXPLORE ARCHITECTURAL LANGUAGE"}</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </SectionReveal>

      {/* ARCHITECTURAL REFERENCES: Creston I–IV */}
      {showArch && (
        <SectionReveal className="collection-wrapper container-x py-20 md:py-28" data-testid="collections-arch">
          <EditorialDividerHeader label={r.arch.eyebrow} />
          <div className="mt-10 flex flex-wrap items-end justify-between gap-6">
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
                      <motion.span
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

          <ScrollStagger stagger={0.09} className="collection-showcase mt-12">
            {RESIDENCES.map((res) => (
              <ScrollStaggerItem key={res.key} y={14} className="w-full">
                <ResidenceCard residence={res} aspect="aspect-[4/3]" sizes="(min-width: 768px) 46vw, 100vw" />
              </ScrollStaggerItem>
            ))}
          </ScrollStagger>

          <Reveal y={14} delay={0.08} className="mt-16 text-center">
            <p
              className={`font-display text-[24px] font-light text-[#4A3B34] sm:text-[28px] ${
                isThai ? "not-italic" : "italic"
              }`}
              data-testid="collections-disclaimer"
            >
              {isThai ? "ภูมิประเทศมาก่อน สถาปัตยกรรมตาม" : "Terrain first. Architecture follows."}
            </p>
            <p className="mt-2 font-editorial-sans text-[14.5px] text-[#625D58]">
              {isThai
                ? "บ้านทุกหลังออกแบบภายใต้ธีมและแนวทางสถาปัตยกรรมเดียวกันของโครงการ"
                : "Every residence is designed within the estate’s unified architectural theme."}
            </p>
          </Reveal>
        </SectionReveal>
      )}
    </div>
  );
}
