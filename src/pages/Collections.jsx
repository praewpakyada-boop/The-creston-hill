import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import ResidenceCard from "@/components/ResidenceCard";
import ChapterRail from "@/components/ChapterRail";
import { Reveal } from "@/components/motion";
import {
  DescriptorStrip,
  EditorialDividerHeader,
  FullBleedPhotoHero,
} from "@/components/restored/RestoredPrimitives";
import { RESIDENCES } from "@/data/estate";

const COLLECTIONS_HERO_VIDEO = "/media/collections-hero.mp4?v=2";
const COLLECTIONS_HERO_POSTER = "/assets/type-c-photo-lakeside.webp";

export default function Collections() {
  const { lang, t, to } = useLanguage();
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

      {/* Land Collection & Architectural Language Dual Editorial Strip */}
      <section id="collections-land-summary" className="container-x scroll-mt-12 pt-16 md:pt-20" data-testid="collections-land-summary">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="border border-[#D8D0C5] bg-[#EFE7DC] p-8 text-left md:p-10">
            <p className="eyebrow">{r.land.eyebrow}</p>
            <h2 className="display-md mt-4 text-[#4A3B34]">{r.land.title}</h2>
            <p className="mt-4 font-editorial-sans text-[14.5px] leading-[1.75] text-[#625D58]">
              {r.land.text}
            </p>
            <Link
              to={to("/collections/land")}
              className="link-line mt-7 inline-flex items-center gap-2"
              data-testid="collections-filter-land"
            >
              <span>{r.land.cta}</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
            </Link>
          </div>

          <div className="border border-[#D8D0C5] bg-[#F7F2EA] p-8 text-left md:p-10">
            <p className="eyebrow">{isThai ? "แนวทางการออกแบบ" : "UNIFIED GRAMMAR"}</p>
            <h2 className="display-md mt-4 text-[#4A3B34]">
              {isThai ? "ภาษาสถาปัตยกรรม" : "Architectural Language"}
            </h2>
            <p className="mt-4 font-editorial-sans text-[14.5px] leading-[1.75] text-[#625D58]">
              {isThai
                ? "สำรวจวัสดุธรรมชาติ สัดส่วน และสี่หลักการสำคัญของสถาปัตยกรรม American Contemporary ณ เดอะ เครสตัน ฮิลล์"
                : "Explore the natural stone, warm timber, masonry and four guiding principles shaping every residence in the valley."}
            </p>
            <Link
              to={to("/legacy#architectural-language")}
              className="link-line mt-7 inline-flex items-center gap-2"
              data-testid="collections-arch-lang-link"
            >
              <span>{isThai ? "ชมภาษาสถาปัตยกรรม" : "EXPLORE ARCHITECTURAL LANGUAGE"}</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* ARCHITECTURAL REFERENCES: Creston I–IV */}
      {showArch && (
        <section className="collection-wrapper container-x py-20 md:py-28" data-testid="collections-arch">
          <EditorialDividerHeader label={r.arch.eyebrow} />
          <div className="mt-10 flex flex-wrap items-end justify-between gap-6">
            <Reveal className="max-w-2xl text-left">
              <h2 className="display-lg text-[#4A3B34]">{r.arch.heading}</h2>
              <p className="lead mt-4">{r.arch.sub}</p>
            </Reveal>
            <div className="flex flex-wrap gap-2" role="group" aria-label={r.filters.all}>
              {["all", "arch"].map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  aria-pressed={filter === key}
                  className={`min-h-[40px] border px-4 py-2 font-editorial-sans text-[11px] transition-colors ${
                    isThai ? "text-[13px] tracking-normal" : "uppercase tracking-[0.18em]"
                  } ${
                    filter === key
                      ? "border-[#4A3B34] bg-[#4A3B34] text-[#F7F2EA]"
                      : "border-[#D8D0C5] text-[#625D58] hover:border-[#4A3B34]"
                  }`}
                >
                  {r.filters[key]}
                </button>
              ))}
            </div>
          </div>

          <div className="collection-showcase mt-12">
            {RESIDENCES.map((res, i) => (
              <Reveal key={res.key} delay={(i % 2) * 0.08} className="w-full">
                <ResidenceCard residence={res} aspect="aspect-[4/3]" sizes="(min-width: 768px) 46vw, 100vw" />
              </Reveal>
            ))}
          </div>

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
        </section>
      )}
    </div>
  );
}
