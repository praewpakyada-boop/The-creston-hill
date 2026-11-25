import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import PageHero from "@/components/PageHero";
import {
  ReversedEditorialSplit,
  ArchitecturalReferenceIndex,
  StatementPage,
} from "@/components/editorial/EditorialLayouts";
import { IMG, RESIDENCES } from "@/data/estate";

const FILTERS = ["all", "land", "arch"];
// Verified lakeside residence photograph — deep Khao Yai ridge canopy behind transparent header (>= 8.4:1 AAA)
const COLLECTIONS_HERO_IMAGE = "/assets/type-c-photo-lakeside.webp";

export default function Collections() {
  const { lang, t, to } = useLanguage();
  const isThai = lang === "th";
  const r = t.residences;
  const landSlide = t.home?.folio?.slides?.[0];
  const [filter, setFilter] = useState("all");
  usePageMeta(r.metaTitle, r.metaDesc, { image: COLLECTIONS_HERO_IMAGE });

  const showLand = filter === "all" || filter === "land";
  const showArch = filter === "all" || filter === "arch";

  const residenceItems = RESIDENCES.map((res) => {
    const info = t.residencesData[res.key];
    const storeysLabel = t.common.storeys?.[res.storeys] || "";
    const specs = `${res.area} ${t.common.sqm} · ${storeysLabel}`;
    const plateSrc =
      res.key === "a"
        ? "/assets/type-a-photo-exterior.webp"
        : res.key === "b"
          ? "/assets/type-b-exterior.webp"
          : res.key === "c"
            ? "/assets/creston-iii-exterior.jpg"
            : "/assets/creston-iv-exterior.jpg";

    return {
      slug: res.slug,
      roman: res.roman,
      title: info.type,
      caption: t.residence.completedCaption,
      specs,
      viewLabel: info.viewCta,
      imageSrc: plateSrc,
      imageAlt: `${info.type} — ${t.residence.completedCaption}`,
      to: to(`/collections/${res.slug}`),
    };
  });

  return (
    <div className="bg-[#F7F2EA] text-[#4A3B34]" data-testid="collections-page">
      <PageHero
        eyebrow={r.hero.eyebrow}
        lines={r.hero.lines}
        lead={r.hero.lead}
        image={COLLECTIONS_HERO_IMAGE}
        headerInk="light"
        caption={t.home.hero.caption}
        testid="collections-hero"
      >
        <div
          className="mt-10 flex flex-wrap items-center gap-3 border-t border-[#F7F2EA]/25 pt-8"
          role="group"
          aria-label={r.filters.all}
          data-testid="collections-filter-bar"
        >
          {FILTERS.map((key) => {
            if (key === "land") {
              return (
                <Link
                  key={key}
                  to={to("/collections/land")}
                  className={`inline-flex min-h-[44px] items-center gap-2 border border-[#F7F2EA]/65 bg-[#4A3B34]/65 px-5 py-2.5 text-[12.5px] font-medium text-[#F7F2EA] transition-colors duration-300 hover:border-[#F7F2EA] hover:bg-[#F7F2EA] hover:text-[#4A3B34] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F7F2EA] ${
                    isThai ? "tracking-normal" : "uppercase tracking-[0.15em]"
                  }`}
                  data-testid="collections-filter-land"
                >
                  <span>{r.filters[key]}</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                </Link>
              );
            }
            const active = filter === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                aria-pressed={active}
                className={`min-h-[44px] border px-5 py-2.5 text-[12.5px] font-medium transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F7F2EA] ${
                  isThai ? "tracking-normal" : "uppercase tracking-[0.15em]"
                } ${
                  active
                    ? "border-[#F7F2EA] bg-[#F7F2EA] text-[#4A3B34]"
                    : "border-[#F7F2EA]/45 bg-[#4A3B34]/55 text-[#F7F2EA] hover:border-[#F7F2EA] hover:bg-[#F7F2EA]/20"
                }`}
                data-testid={`collections-filter-${key}`}
              >
                {r.filters[key]}
              </button>
            );
          })}
        </div>
      </PageHero>

      {/* PRINCIPAL OFFERING — Land Collection First (Master 02 Reversed Split) */}
      {showLand && (
        <ReversedEditorialSplit
          id="land-collection"
          eyebrow={isThai ? "01 — คอลเลกชันที่ดิน · หลักของโครงการ" : "01 — LAND COLLECTION · PRINCIPAL OFFERING"}
          heading={isThai ? "เริ่มต้นจากผืนดิน" : "Begin With the Land."}
          body={
            landSlide?.body ||
            (isThai
              ? "แปลงที่ดินส่วนบุคคลในหุบเขาเขาใหญ่ 57 แปลง 8 โซน ภายใต้ธีมสถาปัตยกรรม American Contemporary เดียวกัน เพื่อให้บ้านทุกหลังกลมกลืนกับภูมิทัศน์อย่างยั่งยืน"
              : "57 private valley plots across 8 planning zones governed by a unified American Contemporary architectural theme, ensuring every future home belongs to the Khao Yai terrain.")
          }
          quote={isThai ? "57 แปลง · 8 โซน · หมูสี ปากช่อง เขาใหญ่" : "57 Private Plots · 8 Zones · Mu Si, Pak Chong"}
          cta={{
            to: to("/collections/land"),
            label: isThai ? "สำรวจคอลเลกชันที่ดิน →" : "EXPLORE LAND COLLECTION →",
            variant: "primary",
            testid: "collections-land-primary-cta",
          }}
          secondaryCta={{
            to: to("/masterplan"),
            label: isThai ? "ชมผังแม่บท →" : "VIEW MASTERPLAN →",
            testid: "collections-masterplan-cta",
          }}
          imageSrc={IMG.estateAerial}
          imageAlt={
            isThai
              ? "ภาพถ่ายทางอากาศของแปลงที่ดินและทะเลสาบกลางหุบเขา เดอะ เครสตัน ฮิลล์"
              : "Aerial overview of The Creston Hill valley plots and central lagoon"
          }
          imagePosition="50% 48%"
          isThai={isThai}
          testid="collections-land-feature"
        />
      )}

      {/* ARCHITECTURAL REFERENCES — Disciplined 2-Column Editorial Index (Master 04) */}
      {showArch && (
        <ArchitecturalReferenceIndex
          id="architectural-references"
          eyebrow={r.arch.eyebrow}
          heading={r.arch.heading}
          body={r.arch.sub}
          items={residenceItems}
          note={
            isThai
              ? "ภูมิประเทศมาก่อน สถาปัตยกรรมตาม — บ้านทุกหลังออกแบบภายใต้ธีมและแนวทางสถาปัตยกรรมเดียวกันของโครงการ"
              : "Terrain first. Architecture follows. Every residence is designed within the estate's unified architectural theme."
          }
          cta={{
            to: to("/enquiry?interest=viewing"),
            label: isThai ? "นัดหมายเข้าชมส่วนตัว →" : "PRIVATE VIEWING →",
            testid: "collections-viewing-cta",
          }}
          isThai={isThai}
          testid="collections-arch"
        />
      )}

      {/* Editorial Statement Interlude (Master 05 — Dark Walnut Tonal Rhythm) */}
      <StatementPage
        eyebrow={isThai ? "แนวทางสถาปัตยกรรม" : "ARCHITECTURAL PRINCIPLE"}
        statement={
          isThai
            ? "ไม่ใช่บ้านแบบสำเร็จรูป แต่คือบทพิสูจน์ของความเป็นไปได้"
            : "Not catalogue homes — completed studies of what belongs in this valley."
        }
        cta={{
          to: to("/collections/land"),
          label: isThai ? "ดูรายละเอียดแปลงที่ดิน →" : "VIEW LAND GUIDELINES →",
          testid: "collections-statement-land-cta",
        }}
        isThai={isThai}
        testid="collections-statement"
      />
    </div>
  );
}
