import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useReducedMotion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { useMedia } from "@/context/MediaContext";
import { VisualSlotBadge, EmptySlotAdminPlaceholder, buildCropStyle } from "@/components/media/EditableMedia";
import Img from "@/components/Img";
import { ImageReveal, Reveal } from "@/components/motion";
import { RESIDENCES } from "@/data/estate";

/**
 * Official Property Lookbook architectural reference notes & highlights (Pages 02–06).
 * Strictly derived from The Creston Hill A Property Lookbook & verified archive specifications.
 */
const LOOKBOOK_META = {
  a: {
    indexLine: {
      en: "Stone piers, warm plaster and a timber portico.",
      th: "เสาหินธรรมชาติ ผนังปูนฉาบโทนอุ่น และมุขทางเข้างานไม้",
    },
    highlights: {
      en: [
        "1 en-suite master, 2 bedrooms, staff room",
        "Pool, terrace, fireplaces, two kitchens",
        "Two-car garage plus one space",
      ],
      th: [
        "ห้องนอนมาสเตอร์ 1 ห้อง · ห้องนอน 2 ห้อง · ห้องแม่บ้าน",
        "สระว่ายน้ำ ระเบียง เตาผิง และครัวสองส่วน",
        "โรงจอดรถ 2 คัน พร้อมพื้นที่จอดเพิ่ม 1 คัน",
      ],
    },
  },
  b: {
    indexLine: {
      en: "Single storey in timber, masonry and limestone.",
      th: "บ้านชั้นเดียวในงานไม้ธรรมชาติ หินก่อ และหินปูน",
    },
    highlights: {
      en: [
        "1 en-suite master, 2 bedrooms, staff room",
        "Pool, terrace, meditation room",
        "Two-car garage plus one space",
      ],
      th: [
        "ห้องนอนมาสเตอร์ 1 ห้อง · ห้องนอน 2 ห้อง · ห้องแม่บ้าน",
        "สระว่ายน้ำ ระเบียง และห้องสมาธิสงบส่วนตัว",
        "โรงจอดรถ 2 คัน พร้อมพื้นที่จอดเพิ่ม 1 คัน",
      ],
    },
  },
  c: {
    indexLine: {
      en: "Broad roof planes and verandas facing the lagoon.",
      th: "ผืนหลังคากว้างและระเบียงเปิดรับทิวทัศน์ทะเลสาบ",
    },
    highlights: {
      en: [
        "2 en-suite masters, 2 bedrooms, 2 staff rooms",
        "Pool, terrace, fireplaces, two kitchens",
        "Two-car garage plus two spaces",
      ],
      th: [
        "ห้องนอนมาสเตอร์ 2 ห้อง · ห้องนอน 2 ห้อง · ห้องแม่บ้าน 2 ห้อง",
        "สระว่ายน้ำ ระเบียง เตาผิง และครัวสองส่วน",
        "โรงจอดรถ 2 คัน พร้อมพื้นที่จอดเพิ่ม 2 คัน",
      ],
    },
  },
  d: {
    indexLine: {
      en: "Forecourt, rotunda foyer and separate wings.",
      th: "ลานต้อนรับ โถงโรทันดา และปีกอาคารแยกเป็นสัดส่วน",
    },
    highlights: {
      en: [
        "2 en-suite masters, 2 bedrooms, 2 staff rooms",
        "Courtyard gardens, bedroom pavilions",
        "Three-car garage plus two spaces",
      ],
      th: [
        "ห้องนอนมาสเตอร์ 2 ห้อง · ห้องนอน 2 ห้อง · ห้องแม่บ้าน 2 ห้อง",
        "สวนคอร์ทยาร์ด และศาลาห้องนอนแยกเป็นสัดส่วน",
        "โรงจอดรถ 3 คัน พร้อมพื้นที่จอดเพิ่ม 2 คัน",
      ],
    },
  },
};

function LookbookPlate({ residence, data, aspect, sizes, dark = false }) {
  const { lang, t, to } = useLanguage();
  const { resolveSlot, visualEditMode } = useMedia();
  const reduce = useReducedMotion();
  const isThai = lang === "th";
  const slotId = `${residence.slug}.card.media`;
  const resolved = resolveSlot(slotId, lang, {
    alt: `${data.type} — ${t.residence.completedCaption}`,
  });
  const mediaStyle = buildCropStyle(resolved);
  const fallbackPoster = resolved.poster || residence.exterior;

  if (resolved.empty || !resolved.src) {
    return visualEditMode ? (
      <EmptySlotAdminPlaceholder slotId={slotId} className={aspect} />
    ) : null;
  }

  return (
    <Link
      to={to(`/collections/${residence.slug}`)}
      className="group block h-full"
      data-cursor="explore"
      data-cursor-label="VIEW"
    >
      <figure className="heritage-plate flex h-full flex-col">
        <ImageReveal
          y={10}
          scale={1.01}
          className={`relative w-full flex-1 overflow-hidden ${dark ? "bg-[#3A2E28]" : "bg-[#EFE7DC]"} ${aspect}`}
        >
          {resolved.kind === "video" && !reduce ? (
            <video
              key={resolved.src}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              poster={fallbackPoster}
              aria-label={resolved.alt || `${data.type} — ${t.residence.completedCaption}`}
              style={mediaStyle}
              className="heritage-arch-plate-img h-full w-full object-cover transition-transform duration-[850ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02]"
            >
              <source src={resolved.src} type={resolved.mime || "video/mp4"} />
            </video>
          ) : (
            <Img
              src={resolved.kind === "video" ? fallbackPoster : resolved.src}
              alt={resolved.alt || `${data.type} — ${t.residence.completedCaption}`}
              sizes={sizes}
              style={mediaStyle}
              className="heritage-arch-plate-img h-full w-full object-cover transition-transform duration-[850ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02]"
            />
          )}
          <VisualSlotBadge slotId={slotId} position="top-right" />
        </ImageReveal>
        <figcaption
          className={`flex items-center justify-between gap-3 border-t px-4 py-2.5 font-editorial-sans ${
            dark
              ? "border-[#F7F2EA]/16 bg-[#4A3B34] text-[#F7F2EA]/76"
              : "border-[#D8D0C5] bg-[#F7F2EA] text-[#625D58]"
          } ${isThai ? "text-[11.5px] tracking-normal" : "text-[9.5px] uppercase tracking-[0.2em]"}`}
        >
          <span className="inline-flex items-center gap-2">
            <span aria-hidden="true" className="block bg-[#C4AD8A] editorial-diamond editorial-diamond--small" />
            <span>{t.residence.completedCaption}</span>
          </span>
          <span className={`font-display text-[13px] tracking-[0.12em] ${dark ? "text-[#C4AD8A]" : "text-[#81736A]"}`}>
            {residence.roman}
          </span>
        </figcaption>
      </figure>
    </Link>
  );
}

function LookbookSpecsRow({ residence, dark = false }) {
  const { lang, t } = useLanguage();
  const isThai = lang === "th";
  const bedrooms = residence.masters + 2;
  const bathrooms = `${residence.masters + 2} + 1`;

  const specs = [
    { label: isThai ? "พื้นที่ใช้สอย" : "Reference Area", value: `${residence.area} ${t.common.sqm}` },
    { label: isThai ? "ห้องนอน" : "Bedrooms", value: String(bedrooms) },
    { label: isThai ? "ห้องน้ำ" : "Bathrooms", value: bathrooms },
    { label: isThai ? "ที่จอดรถ" : "Parking", value: residence.garage },
  ];

  const borderTone = dark ? "border-[#F7F2EA]/18" : "border-[#D8D0C5]";
  const labelTone = dark ? "text-[#F7F2EA]/68" : "text-[#625D58]";
  const valTone = dark ? "text-[#F7F2EA]" : "text-[#4A3B34]";

  return (
    <dl className={`grid grid-cols-2 border-y sm:grid-cols-4 ${borderTone}`}>
      {specs.map((spec, idx) => (
        <div
          key={spec.label}
          className={`py-3 ${idx % 2 === 1 ? `border-l pl-3 ${borderTone}` : "pr-3"} ${
            idx >= 2 ? `border-t sm:border-l sm:border-t-0 sm:pl-3 ${borderTone}` : ""
          } ${idx < 3 ? "sm:pr-3" : ""}`}
        >
          <dt className={`font-editorial-sans text-[11.5px] ${labelTone}`}>{spec.label}</dt>
          <dd className={`mt-0.5 font-editorial-sans text-[14.5px] font-medium tabular-nums ${valTone}`}>
            {spec.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * Property Lookbook — Four Distinct Editorial Spreads (Creston I–IV).
 * Direct architectural translation of The Creston Hill A Property Lookbook (Pages 02–06):
 * - Index Spread: "Four homes, one valley." + hairline 4-residence directory
 * - Creston I: Full-width panoramic top plate + textured Ivory folio below
 * - Creston II: Asymmetric editorial split (Plate Left 62% | Textured Warm Stone Folio Right 38%)
 * - Creston III: Textured Venetian Espresso Plaster top band + full-width panoramic plate below
 * - Creston IV: Reversed asymmetric split (Textured Ivory Folio Left 38% + Viewing Note | Plate Right 62%)
 */
export default function LookbookResidenceSpreads() {
  const { lang, t, to } = useLanguage();
  const isThai = lang === "th";
  const r = t.residences;

  const byKey = Object.fromEntries(RESIDENCES.map((res) => [res.key, res]));
  const c1 = byKey.a;
  const c2 = byKey.b;
  const c3 = byKey.c;
  const c4 = byKey.d;
  const d1 = t.residencesData.a;
  const d2 = t.residencesData.b;
  const d3 = t.residencesData.c;
  const d4 = t.residencesData.d;

  return (
    <div className="space-y-16 md:space-y-24">
      {/* LOOKBOOK PAGE 02 — OPENING INDEX SPREAD ("Four homes, one valley.") */}
      <div className="border border-[#D8D0C5] bg-[#F7F2EA] p-7 text-left sm:p-10 md:p-14">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          <Reveal className="lg:col-span-5">
            <div className="flex items-center gap-2.5">
              <span aria-hidden="true" className="block bg-[#C4AD8A] editorial-diamond editorial-diamond--small" />
              <p className={`eyebrow ${isThai ? "!tracking-normal" : ""}`}>
                {isThai ? "สมุดภาพสถาปัตยกรรม · CRESTON I–IV" : "PROPERTY LOOKBOOK · CRESTON I–IV"}
              </p>
            </div>
            <h2
              className={`mt-5 font-display font-light text-[#4A3B34] ${
                isThai
                  ? "text-[clamp(30px,3.5vw,46px)] leading-[1.32] tracking-normal"
                  : "text-[clamp(36px,4.2vw,58px)] leading-[1.06] tracking-[-0.012em]"
              }`}
            >
              {isThai ? r.arch.heading : <>Four Homes,<br />One Valley.</>}
            </h2>
            <p className="mt-5 max-w-[40ch] font-editorial-sans text-[15px] leading-[1.82] text-[#625D58]">
              {r.arch.sub}
            </p>
            <p className="mt-5 border-l border-[#C4AD8A] pl-3.5 font-editorial-sans text-[13px] leading-[1.72] text-[#625D58]">
              {r.imageryNote}
            </p>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-7">
            <ol className="divide-y divide-[#D8D0C5] border-y border-[#D8D0C5]">
              {RESIDENCES.map((res) => {
                const itemData = t.residencesData[res.key];
                const meta = LOOKBOOK_META[res.key];
                return (
                  <li key={res.key}>
                    <a
                      href={`#lookbook-${res.slug}`}
                      className="group flex items-baseline justify-between gap-6 py-4 transition-colors duration-300 hover:bg-[#EFE7DC]/55 sm:px-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-baseline gap-3">
                          <span className="font-display text-[15px] font-light tracking-[0.12em] text-[#A49386] group-hover:text-[#4A3B34]">
                            {res.roman}
                          </span>
                          <span className="font-display text-[24px] font-light text-[#4A3B34] sm:text-[26px]">
                            {itemData.type}
                          </span>
                        </div>
                        <p className="mt-1 pl-6 font-editorial-sans text-[13.5px] leading-[1.65] text-[#625D58]">
                          {meta.indexLine[lang]}
                        </p>
                      </div>
                      <ArrowRight
                        className="h-4 w-4 shrink-0 text-[#81736A] transition-transform duration-300 group-hover:translate-x-1 group-hover:text-[#4A3B34]"
                        strokeWidth={1.4}
                        aria-hidden="true"
                      />
                    </a>
                  </li>
                );
              })}
            </ol>
          </Reveal>
        </div>
      </div>

      {/* LOOKBOOK PAGE 03 — SPREAD I: CRESTON I (Panoramic Plate Above + Textured Ivory Folio Below) */}
      <article
        id={`lookbook-${c1.slug}`}
        className="scroll-mt-24 border border-[#D8D0C5] bg-[#F7F2EA] text-left"
        data-testid="residence-card-a"
      >
        <LookbookPlate
          residence={c1}
          data={d1}
          aspect="aspect-[16/10] md:aspect-[21/10]"
          sizes="(min-width: 1024px) 88vw, 100vw"
        />
        <div className="grid grid-cols-1 gap-8 p-7 sm:p-10 lg:grid-cols-12 lg:gap-12 lg:p-12">
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p className={`eyebrow ${isThai ? "!tracking-normal" : ""}`}>{d1.eyebrow}</p>
              <h3 className="mt-3 font-display text-[clamp(36px,4vw,54px)] font-light leading-[1.08] text-[#4A3B34]">
                {d1.type}
              </h3>
              <p className="mt-4 max-w-[36ch] font-editorial-sans text-[15px] leading-[1.78] text-[#625D58]">
                {d1.desc}
              </p>
            </div>
            <div className="mt-8">
              <Link to={to(`/collections/${c1.slug}`)} className="link-line inline-flex items-center gap-2">
                <span>{d1.viewCta}</span>
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-6 lg:col-span-7">
            <LookbookSpecsRow residence={c1} />
            <ul className="space-y-2 border-l border-[#C4AD8A] pl-4 font-editorial-sans text-[13.5px] leading-[1.7] text-[#625D58]">
              {LOOKBOOK_META.a.highlights[lang].map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        </div>
      </article>

      {/* LOOKBOOK PAGE 04 — SPREAD II: CRESTON II (Asymmetric Split: Plate Left 62% | Warm Stone Folio Right 38%) */}
      <article
        id={`lookbook-${c2.slug}`}
        className="scroll-mt-24 grid grid-cols-1 border border-[#D8D0C5] bg-[#EFE7DC] text-left lg:grid-cols-12"
        data-testid="residence-card-b"
      >
        <div className="lg:col-span-7">
          <LookbookPlate
            residence={c2}
            data={d2}
            aspect="aspect-[4/3] lg:aspect-auto lg:min-h-[520px]"
            sizes="(min-width: 1024px) 54vw, 100vw"
          />
        </div>
        <div className="flex flex-col justify-between gap-8 border-t border-[#D8D0C5] p-7 sm:p-10 lg:col-span-5 lg:border-l lg:border-t-0 lg:p-11">
          <div>
            <p className={`eyebrow ${isThai ? "!tracking-normal" : ""}`}>{d2.eyebrow}</p>
            <h3 className="mt-3 font-display text-[clamp(34px,3.6vw,48px)] font-light leading-[1.08] text-[#4A3B34]">
              {d2.type}
            </h3>
            <p className="mt-4 font-editorial-sans text-[15px] leading-[1.8] text-[#625D58]">
              {d2.desc}
            </p>
            <ul className="mt-6 space-y-2 border-l border-[#C4AD8A] pl-4 font-editorial-sans text-[13.5px] leading-[1.68] text-[#625D58]">
              {LOOKBOOK_META.b.highlights[lang].map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
          <div className="space-y-6">
            <LookbookSpecsRow residence={c2} />
            <Link to={to(`/collections/${c2.slug}`)} className="link-line inline-flex items-center gap-2">
              <span>{d2.viewCta}</span>
            </Link>
          </div>
        </div>
      </article>

      {/* LOOKBOOK PAGE 05 — SPREAD III: CRESTON III (Textured Venetian Espresso Plaster Band Above + Panoramic Plate Below) */}
      <article
        id={`lookbook-${c3.slug}`}
        className="scroll-mt-24 border border-[#4A3B34] text-left"
        data-cursor-theme="dark"
        data-testid="residence-card-c"
      >
        <div className="heritage-surface-dark grid grid-cols-1 gap-8 p-7 text-[#F7F2EA] sm:p-10 lg:grid-cols-12 lg:gap-12 lg:p-12">
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <div className="flex items-center gap-2.5">
                <span aria-hidden="true" className="block bg-[#C4AD8A] editorial-diamond editorial-diamond--small" />
                <p
                  className={`font-editorial-sans text-[#C4AD8A] ${
                    isThai ? "text-[12.5px] tracking-normal" : "text-[10.5px] uppercase tracking-[0.24em]"
                  }`}
                >
                  {d3.eyebrow}
                </p>
              </div>
              <h3 className="mt-3 font-display text-[clamp(36px,4vw,54px)] font-light leading-[1.08] text-[#F7F2EA]">
                {d3.type}
              </h3>
              <p className="mt-4 max-w-[36ch] font-editorial-sans text-[15px] leading-[1.78] text-[#F7F2EA]/82">
                {d3.desc}
              </p>
            </div>
            <div className="mt-8">
              <Link
                to={to(`/collections/${c3.slug}`)}
                className="link-line inline-flex items-center gap-2 !text-[#F7F2EA] after:!bg-[#C4AD8A]"
              >
                <span>{d3.viewCta}</span>
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-6 lg:col-span-7">
            <LookbookSpecsRow residence={c3} dark />
            <ul className="space-y-2 border-l border-[#C4AD8A]/80 pl-4 font-editorial-sans text-[13.5px] leading-[1.7] text-[#F7F2EA]/78">
              {LOOKBOOK_META.c.highlights[lang].map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        </div>
        <LookbookPlate
          residence={c3}
          data={d3}
          aspect="aspect-[16/10] md:aspect-[21/10]"
          sizes="(min-width: 1024px) 88vw, 100vw"
          dark
        />
      </article>

      {/* LOOKBOOK PAGE 06 — SPREAD IV: CRESTON IV (Reversed Asymmetric Split: Ivory Folio Left 38% | Plate Right 62%) */}
      <article
        id={`lookbook-${c4.slug}`}
        className="scroll-mt-24 grid grid-cols-1 border border-[#D8D0C5] bg-[#F7F2EA] text-left lg:grid-cols-12"
        data-testid="residence-card-d"
      >
        <div className="order-2 flex flex-col justify-between gap-8 border-t border-[#D8D0C5] p-7 sm:p-10 lg:order-1 lg:col-span-5 lg:border-r lg:border-t-0 lg:p-11">
          <div>
            <p className={`eyebrow ${isThai ? "!tracking-normal" : ""}`}>{d4.eyebrow}</p>
            <h3 className="mt-3 font-display text-[clamp(34px,3.6vw,48px)] font-light leading-[1.08] text-[#4A3B34]">
              {d4.type}
            </h3>
            <p className="mt-4 font-editorial-sans text-[15px] leading-[1.8] text-[#625D58]">
              {d4.desc}
            </p>
            <ul className="mt-6 space-y-2 border-l border-[#C4AD8A] pl-4 font-editorial-sans text-[13.5px] leading-[1.68] text-[#625D58]">
              {LOOKBOOK_META.d.highlights[lang].map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>

          <div className="space-y-5">
            <LookbookSpecsRow residence={c4} />
            <p
              className={`border border-[#C4AD8A]/75 bg-[#EFE7DC]/75 px-3.5 py-2.5 font-editorial-sans font-medium text-[#4A3B34] ${
                isThai ? "text-[12.5px] tracking-normal" : "text-[10.5px] uppercase tracking-[0.2em]"
              }`}
            >
              {t.residence.crestonIvInteriorViewing}
            </p>
            <Link to={to(`/collections/${c4.slug}`)} className="link-line inline-flex items-center gap-2">
              <span>{d4.viewCta}</span>
            </Link>
          </div>
        </div>

        <div className="order-1 lg:order-2 lg:col-span-7">
          <LookbookPlate
            residence={c4}
            data={d4}
            aspect="aspect-[4/3] lg:aspect-auto lg:min-h-[540px]"
            sizes="(min-width: 1024px) 54vw, 100vw"
          />
        </div>
      </article>
    </div>
  );
}
