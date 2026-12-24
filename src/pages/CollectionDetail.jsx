import EditorialSequence from "@/components/editorial/EditorialSequence";
import { useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import { useMedia } from "@/context/MediaContext";
import usePageMeta from "@/hooks/usePageMeta";
import Img from "@/components/Img";
import ChapterRail from "@/components/ChapterRail";
import Lightbox from "@/components/Lightbox";
import { ImageReveal, Reveal } from "@/components/motion";
import {
  DescriptorStrip,
  EditorialDividerHeader,
  FullBleedPhotoHero,
} from "@/components/restored/RestoredPrimitives";
import { EmptySlotAdminPlaceholder, VisualSlotBadge } from "@/components/media/EditableMedia";
import { RESIDENCES, resolveResidence } from "@/data/estate";
import { SLOTS_BY_ID } from "@/data/mediaSlots";

export default function ResidenceDetail() {
  const { key } = useParams();
  const { lang, t, to } = useLanguage();
  const { resolveGallery, visualEditMode } = useMedia();
  const [open, setOpen] = useState(null);
  const residence = resolveResidence(key);
  const data = residence ? t.residencesData[residence.key] : null;
  const heroSlot = residence ? SLOTS_BY_ID[`${residence.slug}.hero`] : null;
  const r = t.residence;
  const isThai = lang === "th";
  const brand = isThai ? "เดอะ เครสตัน ฮิลล์" : "The Creston Hill";

  usePageMeta(
    data ? `${data.type}${data.subtitle ? ` — ${data.subtitle}` : ""} · ${brand}` : brand,
    data?.desc,
    { image: heroSlot?.defaultPoster },
  );

  if (!residence || !data) return <Navigate to={to("/collections")} replace />;

  const idx = RESIDENCES.findIndex((item) => item.key === residence.key);
  const prevRes = idx > 0 ? RESIDENCES[idx - 1] : null;
  const nextRes = idx < RESIDENCES.length - 1 ? RESIDENCES[idx + 1] : null;

  const galleryId = `${residence.slug}.gallery`;
  const resolvedGal = resolveGallery(galleryId, lang);
  const galleryPhotos = resolvedGal.empty ? [] : resolvedGal.items;
  const lightboxItems = galleryPhotos.map((p) => ({
    src: p.src,
    cap: p.resolvedCaption || (p.capKey ? r.photoCaps[p.capKey] : null) || data.type,
  }));

  const features = Array.isArray(data.features) ? data.features : [];
  const half = Math.ceil(features.length / 2);
  const leftFeatures = features.slice(0, half);
  const rightFeatures = features.slice(half);

  const storeysLabel = t.common.storeys?.[residence.storeys] || String(residence.storeys);
  const monographVariant = residence.roman.toLowerCase();

  const railChapters = isThai
    ? [
        { id: "residence-top", label: data.type },
        { id: "residence-overview", label: "รายละเอียด" },
      ]
    : [
        { id: "residence-top", label: data.type },
        { id: "residence-overview", label: "Overview" },
      ];

  return (
    <div
      id="residence-top"
      className="bg-[#F7F2EA] text-[#4A3B34]"
      data-testid={`residence-detail-${residence.slug}`}
      data-monograph-variant={monographVariant}
    >
      <ChapterRail side="left" chapters={railChapters} />
      {/* Full-bleed architectural reference film */}
      <FullBleedPhotoHero
        slotId={heroSlot.id}
        video={heroSlot.defaultSrc}
        poster={heroSlot.defaultPoster}
        image={heroSlot.defaultPoster}
        alt={`${data.type} — ${data.subtitle}`}
        eyebrow={data.eyebrow}
        lines={[isThai ? data.type : data.type.toUpperCase(), data.subtitle]}
        bottomScrollCue={{
          label: isThai ? "รายละเอียด" : "OVERVIEW",
          href: "#residence-overview",
          testid: "residence-hero-enquire",
        }}
        headerTone={residence.key === "b" ? "dark" : "light"}
        testid="residence-hero"
      />

      {/* Restored Horizontal Descriptor Strip */}
      <DescriptorStrip />

      {/* Section 1: Completed Architectural Reference — Individual Monograph Composition */}
      <EditorialSequence page={residence.slug}>
      <section id="residence-overview" className="container-x scroll-mt-12 py-20 md:py-28" data-testid="residence-overview">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Column: Narrative */}
          <Reveal className="text-left lg:col-span-5">
            <div className="flex items-center gap-3.5">
              <span aria-hidden="true" className="block shrink-0 bg-[#C4AD8A] editorial-diamond editorial-diamond--small" />
              <p
                className={`font-editorial-sans text-[#625D58] ${
                  isThai ? "text-[13px] tracking-normal" : "text-[10.5px] uppercase tracking-[0.22em]"
                }`}
              >
                {r.specEyebrow}
              </p>
            </div>

            <h2
              className={`mt-5 font-display font-light text-[#4A3B34] ${
                isThai
                  ? "text-[clamp(28px,3.2vw,42px)] leading-[1.34] tracking-normal"
                  : "text-[clamp(34px,3.6vw,46px)] leading-[1.12] tracking-[-0.01em]"
              }`}
            >
              {data.subtitle}
            </h2>

            <p
              className={`mt-6 text-[#4A3B34]/90 ${
                isThai
                  ? "font-editorial-sans text-[16px] leading-[1.78]"
                  : "font-display text-[20px] italic leading-[1.52]"
              }`}
            >
              {data.desc}
            </p>

            {data.body && (
              <p className="mt-5 font-editorial-sans text-[14.5px] leading-[1.78] text-[#625D58]">
                {data.body}
              </p>
            )}

            <p className="mt-6 max-w-[44ch] font-editorial-sans text-[13px] leading-[1.7] text-[#625D58]">
              {r.specNote}
            </p>

            {residence.key !== "d" && <p className="mt-5 text-sm">{isThai ? "เปิดให้ชมภายนอก" : "Exterior viewing only."}</p>}
            {residence.key === "d" && r.crestonIvPlotNote && (
              <div className="mt-7 border-l border-[#C4AD8A] pl-5 text-left" data-testid="creston-iv-viewing-note">
                <p
                  className={`font-editorial-sans text-[#625D58] ${
                    isThai ? "text-[12.5px] tracking-normal" : "text-[10.5px] uppercase tracking-[0.2em]"
                  }`}
                >
                  {r.crestonIvPlotNote.eyebrow}
                </p>
                <p className="mt-1.5 font-editorial-sans text-[14px] text-[#4A3B34]">
                  {r.crestonIvPlotNote.headline} {r.crestonIvPlotNote.body}
                </p>
              </div>
            )}
          </Reveal>

          {/* Right Column: Double-Framed Sculpted Architectural Specification Ledger */}
          <Reveal delay={0.08} className="text-left lg:col-span-7">
            <div className="border border-[#D8D0C5] bg-gradient-to-br from-[#F3ECE2] via-[#EFE7DC] to-[#EAE0D2] p-2 shadow-[0_32px_80px_-42px_rgba(74,59,52,0.26)]">
              <div className="border border-[#D8D0C5]/80 bg-[#F7F2EA]/90 p-7 sm:p-9">
                {/* Large Numerical Specifications Bar */}
                <dl
                  className="grid grid-cols-1 gap-8 border-b border-[#D8D0C5] pb-8 sm:grid-cols-3"
                  data-testid="residence-key-metrics"
                >
                  <div>
                    <dd className="font-display text-[38px] font-light leading-[1.06] text-[#4A3B34] tabular-nums">
                      {residence.area}
                    </dd>
                    <dt
                      className={`mt-2.5 font-editorial-sans text-[#625D58] ${
                        isThai ? "text-[12.5px] tracking-normal" : "text-[10px] uppercase tracking-[0.2em]"
                      }`}
                    >
                      {isThai ? "ตร.ม. · พื้นที่ใช้สอยอ้างอิง" : "SQ M · REFERENCE HOME AREA"}
                    </dt>
                  </div>
                  <div>
                    <dd className="font-display text-[38px] font-light leading-[1.06] text-[#4A3B34]">
                      {storeysLabel}
                    </dd>
                    <dt
                      className={`mt-2.5 font-editorial-sans text-[#625D58] ${
                        isThai ? "text-[12.5px] tracking-normal" : "text-[10px] uppercase tracking-[0.2em]"
                      }`}
                    >
                      {isThai ? "จำนวนชั้น" : "STOREYS"}
                    </dt>
                  </div>
                  <div>
                    <dd className="font-display text-[38px] font-light leading-[1.06] text-[#4A3B34] tabular-nums">
                      {residence.garage}
                    </dd>
                    <dt
                      className={`mt-2.5 font-editorial-sans text-[#625D58] ${
                        isThai ? "text-[12.5px] tracking-normal" : "text-[10px] uppercase tracking-[0.2em]"
                      }`}
                    >
                      {isThai ? "โรงจอดรถ + ที่จอดรถ" : "GARAGE + PARKING"}
                    </dt>
                  </div>
                </dl>

                {/* Two-Column Fine-Lined Specification List */}
                {features.length > 0 && (
                  <div className="mt-4 grid grid-cols-1 gap-x-10 sm:grid-cols-2" data-testid="residence-specs-list">
                    <ul className="divide-y divide-[#D8D0C5]/80">
                      {leftFeatures.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5 py-3.5 font-editorial-sans text-[14px] text-[#4A3B34]/90">
                          <span aria-hidden="true" className="mt-2.5 block shrink-0 bg-[#C4AD8A] editorial-diamond editorial-diamond--small" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                    <ul className="divide-y divide-[#D8D0C5]/80 border-t border-[#D8D0C5]/80 sm:border-t-0">
                      {rightFeatures.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5 py-3.5 font-editorial-sans text-[14px] text-[#4A3B34]/90">
                          <span aria-hidden="true" className="mt-2.5 block shrink-0 bg-[#C4AD8A] editorial-diamond editorial-diamond--small" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Section 2: Completed Photography Section (honest note for Creston II — zero fictional photos) */}
      <section className="container-x relative pb-16 pt-4 md:pb-20" data-testid="residence-completed-photography">
        <div className="relative flex items-center justify-between gap-4">
          <div className="flex-1">
            <EditorialDividerHeader label={r.photosEyebrow} />
          </div>
          {visualEditMode && (
            <VisualSlotBadge slotId={galleryId} isGallery empty={galleryPhotos.length === 0} position="top-right" />
          )}
        </div>

        {galleryPhotos.length > 0 ? (
          /* Architectural Photographic Monograph Layout: Alternating Full-Width Master Plates & Asymmetric 7:5 Detail Spreads */
          <div className="mt-12 grid grid-cols-1 gap-y-12 md:gap-y-16 lg:grid-cols-12 lg:gap-x-10">
            {galleryPhotos.map((photoItem, pIdx) => {
              const cap = photoItem.resolvedCaption || (photoItem.capKey ? r.photoCaps[photoItem.capKey] : null) || data.type;
              const mod = pIdx % 4;
              const spanClass =
                monographVariant === "ii"
                  ? "lg:col-span-10 lg:col-start-2"
                  : monographVariant === "iii"
                    ? mod === 0
                      ? "lg:col-span-8"
                      : mod === 1
                        ? "lg:col-span-4"
                        : mod === 2
                          ? "lg:col-span-12"
                          : "lg:col-span-6"
                    : monographVariant === "iv"
                      ? mod === 0
                        ? "lg:col-span-12"
                        : mod === 1
                          ? "lg:col-span-5"
                          : mod === 2
                            ? "lg:col-span-7"
                            : "lg:col-span-12"
                      : mod === 0
                        ? "lg:col-span-12"
                        : mod === 1
                          ? "lg:col-span-7"
                          : mod === 2
                            ? "lg:col-span-5"
                            : "lg:col-span-10 lg:col-start-2";
              const aspectClass =
                mod === 0
                  ? "aspect-[16/10] md:aspect-[21/10]"
                  : mod === 1
                    ? "aspect-[4/3]"
                    : mod === 2
                      ? "aspect-[4/3] lg:aspect-[5/4]"
                      : "aspect-[16/10]";
              const sizesAttr =
                mod === 0
                  ? "(min-width: 1024px) 92vw, 100vw"
                  : mod === 1
                    ? "(min-width: 1024px) 56vw, 100vw"
                    : mod === 2
                      ? "(min-width: 1024px) 38vw, 100vw"
                      : "(min-width: 1024px) 78vw, 100vw";
              const plateNum = String(pIdx + 1).padStart(2, "0");

              return (
                <ImageReveal
                  as="figure"
                  delay={mod === 2 ? 0.1 : 0}
                  key={photoItem.id || `${photoItem.src}-${pIdx}`}
                  className={`group text-left ${spanClass}`}
                >
                  <button
                    type="button"
                    onClick={() => setOpen(pIdx)}
                    aria-label={`${cap} — ${t.common.viewFull}`}
                    className="relative block w-full overflow-hidden border border-[#D8D0C5]/75 bg-[#EFE7DC] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4A3B34] focus-visible:outline-offset-4"
                    data-testid={`residence-photo-${pIdx}`}
                  >
                    <Img
                      src={photoItem.src}
                      alt={photoItem.resolvedAlt || `${data.type} — ${cap}`}
                      sizes={sizesAttr}
                      data-photo-grade={photoItem.grade || undefined}
                      style={photoItem.objectPosition ? { objectPosition: photoItem.objectPosition } : undefined}
                      className={`${aspectClass} w-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.025]`}
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-3.5 right-3.5 border border-[#F7F2EA]/40 bg-[#4A3B34]/65 px-3 py-1 font-editorial-sans text-[10px] uppercase tracking-[0.2em] text-[#F7F2EA] opacity-0 backdrop-blur-[2px] transition-opacity duration-300 group-hover:opacity-100"
                    >
                      {isThai ? "ขยายเต็มภาพ ↗" : "FULL FRAME ↗"}
                    </span>
                  </button>
                  <figcaption className="mt-3.5 flex items-baseline justify-between gap-4 border-t border-[#D8D0C5]/70 pt-3">
                    <span className="font-editorial-sans text-[12.5px] leading-relaxed text-[#5D4B43]">
                      {cap}
                    </span>
                    <span className="shrink-0 font-display text-[12px] tracking-[0.16em] text-[#81736A]">
                      {isThai ? `ภาพที่ ${plateNum}` : `PLATE ${plateNum}`}
                    </span>
                  </figcaption>
                </ImageReveal>
              );
            })}
          </div>
        ) : visualEditMode ? (
          <div className="mt-8">
            <EmptySlotAdminPlaceholder slotId={galleryId} isGallery className="aspect-[16/5]" />
          </div>
        ) : (
          <p className="mt-8 max-w-[44ch] text-left font-editorial-sans text-[14px] leading-[1.7] text-[#625D58]">
            {isThai
              ? `ภาพถ่ายที่สร้างจริงของ ${data.type} ปัจจุบันประกอบด้วยภาพด้านหน้าอาคารที่แสดงด้านบน สามารถนัดหมายกับทีมที่ปรึกษาเพื่อรับชมข้อมูลเพิ่มเติมเป็นการส่วนตัว`
              : `Completed photography of ${data.type} currently comprises the front elevation shown above; additional architectural reference briefs are shared during private consultation.`}
          </p>
        )}
      </section>

      {/* Section 3: Previous / Back to Collections / Next Residence Navigation */}
      <nav
        aria-label={isThai ? "นำทางระหว่างแบบอ้างอิง" : "Residence navigation"}
        className="container-x pb-16 pt-4 md:pb-20"
        data-testid="residence-prev-next"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-y border-[#D8D0C5] py-6">
          <div className="min-w-[140px] text-left">
            {prevRes && (
              <Link
                to={to(`/collections/${prevRes.slug}`)}
                className={`inline-flex items-center gap-2 border-b border-[#4A3B34]/40 pb-1 font-editorial-sans text-[#4A3B34] transition-colors hover:border-[#4A3B34] ${
                  isThai ? "text-[13.5px] tracking-normal" : "text-[10.5px] uppercase tracking-[0.2em]"
                }`}
                data-testid="residence-prev-link"
              >
                <span aria-hidden="true">←</span>
                <span>{t.residencesData[prevRes.key].type}</span>
              </Link>
            )}
          </div>

          <Link
            to={to("/collections")}
            className={`inline-flex items-center border-b border-[#4A3B34]/40 pb-1 font-editorial-sans text-[#4A3B34] transition-colors hover:border-[#4A3B34] ${
              isThai ? "text-[13.5px] tracking-normal" : "text-[10.5px] uppercase tracking-[0.2em]"
            }`}
            data-testid="residence-back-collections"
          >
            {r.all}
          </Link>

          <div className="min-w-[140px] text-right">
            {nextRes && (
              <Link
                to={to(`/collections/${nextRes.slug}`)}
                className={`inline-flex items-center gap-2 border-b border-[#4A3B34]/40 pb-1 font-editorial-sans text-[#4A3B34] transition-colors hover:border-[#4A3B34] ${
                  isThai ? "text-[13.5px] tracking-normal" : "text-[10.5px] uppercase tracking-[0.2em]"
                }`}
                data-testid="residence-next-link"
              >
                <span>{t.residencesData[nextRes.key].type}</span>
                <span aria-hidden="true">→</span>
              </Link>
            )}
          </div>
        </div>
      </nav>

      {open !== null && (
        <Lightbox
          items={lightboxItems}
          index={open}
          onClose={() => setOpen(null)}
          onChange={setOpen}
        />
      )}
      </EditorialSequence>
    </div>
  );
}
