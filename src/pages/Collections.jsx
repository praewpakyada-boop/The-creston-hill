import EditorialSequence from "@/components/editorial/EditorialSequence";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import LookbookResidenceSpreads from "@/components/LookbookResidenceSpreads";
import ChapterRail from "@/components/ChapterRail";
import { Reveal } from "@/components/motion";
import {
  DescriptorStrip,
  EditorialDividerHeader,
  FullBleedPhotoHero,
} from "@/components/restored/RestoredPrimitives";
import { SLOTS_BY_ID } from "@/data/mediaSlots";

const collectionsHero = SLOTS_BY_ID["collections.hero"];

export default function Collections() {
  const { lang, t, to } = useLanguage();
  const isThai = lang === "th";
  const r = t.residences;

  usePageMeta(r.metaTitle, r.metaDesc, { image: collectionsHero.defaultPoster });

  const railChapters = isThai
    ? [
        { id: "collections-top", label: "คอลเลกชัน" },
        { id: "collections-land-summary", label: "ที่ดินและสถาปัตยกรรม" },
        { id: "lookbook-creston-i", label: "Creston I" },
        { id: "lookbook-creston-ii", label: "Creston II" },
        { id: "lookbook-creston-iii", label: "Creston III" },
        { id: "lookbook-creston-iv", label: "Creston IV" },
      ]
    : [
        { id: "collections-top", label: "Collections" },
        { id: "collections-land-summary", label: "Land & Architecture" },
        { id: "lookbook-creston-i", label: "Creston I" },
        { id: "lookbook-creston-ii", label: "Creston II" },
        { id: "lookbook-creston-iii", label: "Creston III" },
        { id: "lookbook-creston-iv", label: "Creston IV" },
      ];

  return (
    <div id="collections-top" className="bg-[#F7F2EA] text-[#4A3B34]" data-testid="collections-page">
      <ChapterRail side="left" chapters={railChapters} />
      <FullBleedPhotoHero
        slotId="collections.hero"
        video={collectionsHero.defaultSrc}
        poster={collectionsHero.defaultPoster}
        image={collectionsHero.defaultPoster}
        alt={collectionsHero.defaultAlt[lang]}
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
      <EditorialSequence page="collections">
      <section
        id="collections-land-summary"
        className="relative scroll-mt-12 overflow-hidden border-b border-[#D8D0C5]/80 bg-[#F7F2EA] py-16 md:py-24"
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
            <Reveal className="group border border-[#D8D0C5] bg-[#EFE7DC] p-2 transition-colors duration-400 hover:border-[#C4AD8A]">
              <div className="flex h-full flex-col border border-[#D8D0C5]/80 bg-[#F7F2EA] p-7 text-left md:p-10">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5">
                    <span aria-hidden="true" className="block bg-[#C4AD8A] editorial-diamond editorial-diamond--small" />
                    <p className="eyebrow">{r.land.eyebrow}</p>
                  </div>
                  <span className="font-display text-[22px] font-light text-[#C4AD8A]">01</span>
                </div>
                <h2 className="display-md mt-5 text-[#4A3B34]">{r.land.title}</h2>
                <span
                  aria-hidden="true"
                  className="mt-4 block bg-[#C4AD8A] editorial-diamond editorial-diamond--small"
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

            <Reveal delay={0.08} className="group border border-[#D8D0C5] bg-[#EFE7DC] p-2 transition-colors duration-400 hover:border-[#C4AD8A]">
              <div className="flex h-full flex-col border border-[#D8D0C5]/80 bg-[#F7F2EA] p-7 text-left md:p-10">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5">
                    <span aria-hidden="true" className="block bg-[#C4AD8A] editorial-diamond editorial-diamond--small" />
                    <p className="eyebrow">{isThai ? "แนวทางการออกแบบ" : "UNIFIED GRAMMAR"}</p>
                  </div>
                  <span className="font-display text-[22px] font-light text-[#C4AD8A]">02</span>
                </div>
                <h2 className="display-md mt-5 text-[#4A3B34]">
                  {isThai ? "ภาษาสถาปัตยกรรม" : "Architectural Language"}
                </h2>
                <span
                  aria-hidden="true"
                  className="mt-4 block bg-[#C4AD8A] editorial-diamond editorial-diamond--small"
                />
                <p className="mt-4 font-editorial-sans text-[14.5px] leading-[1.78] text-[#625D58]">
                  {isThai
                    ? "สำรวจวัสดุธรรมชาติ สัดส่วน และสี่หลักการสำคัญของสถาปัตยกรรม American Contemporary ณ เดอะ เครสตัน ฮิลล์"
                    : "Explore the natural stone, warm timber, masonry and four guiding principles shaping every residence in the valley."}
                </p>
                <div className="mt-auto pt-7">
                  <Link
                    to={to("/collections/architectural-language")}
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
      </section>

      {/* ARCHITECTURAL REFERENCES: Creston I–IV — Property Lookbook Editorial Spreads */}
      <section className="collection-wrapper container-x py-20 md:py-28" data-testid="collections-arch">
          <EditorialDividerHeader label={r.arch.eyebrow} />

          <div className="mt-10">
            <LookbookResidenceSpreads />
          </div>

          <Reveal y={14} delay={0.08} className="mt-20 text-center">
            <div aria-hidden="true" className="mb-6 flex justify-center">
              <span className="editorial-diamond-triple">
                <span className="editorial-diamond editorial-diamond--small bg-[#C4AD8A]/75" />
                <span className="editorial-diamond--double" />
                <span className="editorial-diamond editorial-diamond--small bg-[#C4AD8A]/75" />
              </span>
            </div>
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
        </section>
      </EditorialSequence>
    </div>
  );
}
