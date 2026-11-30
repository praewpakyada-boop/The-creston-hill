import { Link, useSearchParams } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import { useMedia } from "@/context/MediaContext";
import usePageMeta from "@/hooks/usePageMeta";
import AerialExplorer, { DESTINATIONS } from "@/components/AerialExplorer";
import { EditableMediaElement, EmptySlotAdminPlaceholder } from "@/components/media/EditableMedia";
import { ImageReveal, Reveal } from "@/components/motion";
import { DescriptorStrip, FullBleedPhotoHero } from "@/components/restored/RestoredPrimitives";
import { IMG } from "@/data/estate";

const MASTERPLAN_HERO_VIDEO = "/media/masterplan-hero.mp4";
const MASTERPLAN_HERO_POSTER = IMG.lakeside;

export default function Masterplan() {
  const { lang, t, to } = useLanguage();
  const { resolveSlot, visualEditMode } = useMedia();
  const isThai = lang === "th";
  const m = t.masterplan;
  const consultMedia = resolveSlot("masterplan.consultation", lang, { src: "/assets/creston-i-exterior.jpg", alt: m.archive.title });
  const [params, setParams] = useSearchParams();
  const view = DESTINATIONS.some((d) => d.key === params.get("view")) ? params.get("view") : "overview";

  const visibleHighlights = (m.highlights || []).filter(
    (item) => item && item.confirmed === true && Boolean(item.title) && Boolean(item.text),
  );
  const highlightsColsClass =
    visibleHighlights.length === 1
      ? "md:grid-cols-1"
      : visibleHighlights.length === 2
        ? "md:grid-cols-2"
        : "md:grid-cols-3";
  usePageMeta(
    m.metaTitle || (isThai ? "ผังแม่บทโครงการ — เดอะ เครสตัน ฮิลล์ เขาใหญ่" : "Masterplan — The Creston Hill, Khao Yai"),
    m.metaDesc || m.lead,
    { image: IMG.estateAerial },
  );

  // Each destination has its own address (?view=creston), so a view can be shared or bookmarked.
  const select = (key) => setParams(key === "overview" ? {} : { view: key }, { replace: true, preventScrollReset: true });

  return (
    <div className="bg-[#F7F2EA] text-[#4A3B34]" data-testid="masterplan-page">
      {/* Unified Restored Full-Bleed Hero + Descriptor Strip matching all sibling editorial chapters */}
      <FullBleedPhotoHero
        slotId="masterplan.hero"
        video={MASTERPLAN_HERO_VIDEO}
        poster={MASTERPLAN_HERO_POSTER}
        image={MASTERPLAN_HERO_POSTER}
        alt={m.aerial.alt}
        objectPosition="50% 50%"
        eyebrow={m.hero.eyebrow}
        lines={m.hero.lines}
        lead={m.hero.lead}
        primaryCta={{
          label: m.hero.exploreCta,
          href: "#aerial-explorer",
          variant: "outline",
          testid: "masterplan-hero-explore",
        }}
        secondaryCta={{
          label: isThai ? "นัดหมายเข้าชม →" : "PRIVATE VIEWING →",
          to: "/enquiry?interest=land",
          variant: "solid",
          testid: "masterplan-hero-enquire",
        }}
        headerTone="light"
        testid="masterplan-hero"
      />

      <DescriptorStrip />

      {/* Masterplan Principles Band */}
      {visibleHighlights.length > 0 && (
        <section className="border-y border-[#4A3B34]/15 bg-[#EFE7DC]/75 py-20 md:py-24" data-testid="masterplan-highlights">
          <div className="container-editorial">
            <Reveal className="max-w-2xl text-left">
              <p className={`eyebrow !text-[#625D58] ${isThai ? "!tracking-normal" : ""}`}>{m.highlightsEyebrow}</p>
              <h2 className="display-md mt-4 text-[#4A3B34]">{m.highlightsTitle}</h2>
            </Reveal>
            <ol className={`mt-10 grid grid-cols-1 border-t border-[#4A3B34]/15 ${highlightsColsClass}`}>
              {visibleHighlights.map((item, i) => (
                <Reveal
                  key={item.title}
                  as="li"
                  delay={i * 0.08}
                  className={`border-b border-[#4A3B34]/15 py-8 text-left md:border-b-0 md:px-8 md:py-10 ${
                    i === 0 ? "md:pl-0" : "md:border-l"
                  } ${i === visibleHighlights.length - 1 ? "md:pr-0" : ""}`}
                >
                  <span className="font-display text-sm text-[#625D58]">{["I", "II", "III"][i] || String(i + 1)}</span>
                  <h3 className="mt-4 font-display text-[26px] font-normal leading-snug text-[#4A3B34]">{item.title}</h3>
                  <p className="mt-3 text-[15px] leading-[1.75] text-[#625D58]">{item.text}</p>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* The Valley Estate Aerial Explorer */}
      <section id="aerial-explorer" className="container-editorial py-20 md:py-28" data-testid="masterplan-destination">
        <Reveal className="mb-10 max-w-2xl text-left">
          <p className={`eyebrow !text-[#625D58] ${isThai ? "!tracking-normal" : ""}`}>{m.aerial.eyebrow}</p>
          <h2 className="display-md mt-4 text-[#4A3B34]">{m.aerial.title}</h2>
        </Reveal>
        <Reveal delay={0.08}>
          <AerialExplorer active={view} onSelect={select} />
          <p className="mt-8 max-w-3xl border-t border-[#4A3B34]/15 pt-5 text-left text-sm leading-relaxed text-[#625D58]" data-testid="masterplan-aerial-note">
            {m.aerial.note}
          </p>
        </Reveal>
      </section>

      {/* Split Private Consultation Feature */}
      <section className="border-t border-[#4A3B34]/15 bg-[#F7F2EA]" data-testid="masterplan-archive">
        <div className="grid items-stretch lg:grid-cols-2">
          {!consultMedia.empty && consultMedia.src ? (
            <ImageReveal className="relative min-h-[360px] overflow-hidden bg-[#4A3B34] lg:min-h-[520px]">
              <EditableMediaElement
                slotId="masterplan.consultation"
                fallbackSrc="/assets/creston-i-exterior.jpg"
                fallbackAlt={m.archive.title}
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
            </ImageReveal>
          ) : visualEditMode ? (
            <div className="p-8">
              <EmptySlotAdminPlaceholder slotId="masterplan.consultation" className="min-h-[360px]" />
            </div>
          ) : null}

          <div className="flex items-center px-6 py-16 text-left sm:px-10 lg:px-16 lg:py-24">
            <Reveal className="max-w-md">
              <p className={`eyebrow !text-[#625D58] ${isThai ? "!tracking-normal" : ""}`}>{m.archive.eyebrow}</p>
              <div className="mt-4 h-[1px] w-10 bg-[#C4AD8A]" aria-hidden="true" />
              <h2 className="display-md mt-6 text-[#4A3B34]">{m.archive.title}</h2>
              <p className="lead mt-5 text-[#5D4B43]">{m.archive.text}</p>
              <Link
                to={to("/enquiry?interest=land")}
                className={`mt-9 inline-flex min-h-[48px] items-center justify-center bg-[#4A3B34] px-8 font-editorial-sans text-[12px] font-medium text-[#F7F2EA] transition-all duration-300 ease-estate hover:-translate-y-[1.5px] hover:bg-[#5D4B43] ${
                  isThai ? "leading-[1.6] tracking-normal" : "uppercase tracking-[0.2em]"
                }`}
                data-testid="masterplan-request-link"
              >
                <span>{t.cta.enquire}</span>
              </Link>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
}
