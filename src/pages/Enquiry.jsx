import { useSearchParams } from "react-router-dom";
import { useReducedMotion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { useMedia } from "@/context/MediaContext";
import usePageMeta from "@/hooks/usePageMeta";
import { useOverlayHeader } from "@/components/HeaderTone";
import EnquiryForm, { normalizeInterest } from "@/components/EnquiryForm";
import { VisualSlotBadge, buildCropStyle } from "@/components/media/EditableMedia";
import Img from "@/components/Img";
import { Reveal } from "@/components/motion";
import { CONTACT } from "@/data/estate";

export default function Enquiry() {
  useOverlayHeader("light");
  const { lang, t } = useLanguage();
  const { resolveSlot } = useMedia();
  const reduce = useReducedMotion();
  const isThai = lang === "th";
  const c = t.contact;
  const [params] = useSearchParams();
  const asked = params.get("interest") || params.get("intent");
  const initialInterest = normalizeInterest(asked);
  usePageMeta(c.metaTitle, c.metaDesc, { image: "/assets/enquiry-gate-hero.jpg" });

  const foyerAlt = isThai
    ? "บรรยากาศหุบเขาและสถาปัตยกรรม ณ เดอะ เครสตัน ฮิลล์ เขาใหญ่"
    : "Khao Yai valley estate and architecture at The Creston Hill";
  const foyerMedia = resolveSlot("enquiry.hero.foyer", lang, {
    kind: "video",
    src: "/media/enquiry-hero.mp4?v=1",
    poster: "/assets/enquiry-gate-hero.jpg",
    alt: foyerAlt,
    objectPosition: "50% 45%",
  });
  const hasFoyer = !foyerMedia.empty && Boolean(foyerMedia.src);

  const details = [
    ...(t.common.phone?.confirmed === true && t.common.phone?.value
      ? [{ label: c.details.call, value: t.common.phone.value, href: `tel:${CONTACT.tel}`, testid: "contact-phone" }]
      : []),
    { label: c.details.write, value: CONTACT.email, href: `mailto:${CONTACT.email}`, testid: "contact-email" },
    { label: isThai ? "การเยี่ยมชม" : "VISITS", value: isThai ? "ยินดีต้อนรับการเยี่ยมชม การพาชมโดยทีมงานกรุณานัดหมายล่วงหน้า" : "Visits welcome. Guided viewings by confirmed appointment.", testid: "contact-visit-policy" },
    { label: c.details.visit, value: c.details.address, href: CONTACT.googleMaps, external: true, testid: "contact-address" },
  ];

  return (
    <div className="bg-[#F7F2EA] text-[#4A3B34]" data-testid="enquiry-page">
      {/* Architectural Panoramic Hero — full-bleed behind transparent header */}
      {hasFoyer && (
        <div
          className="relative min-h-[100svh] w-full overflow-hidden bg-[#4A3B34]"
          data-cursor-theme="dark"
          data-media-slot="enquiry.hero.foyer"
        >
          {foyerMedia.kind === "video" && !reduce ? (
            <video
              key={foyerMedia.src}
              src={foyerMedia.src}
              autoPlay
              muted
              loop
              playsInline
              preload={foyerMedia.src?.startsWith("blob:") ? "auto" : "metadata"}
              poster={foyerMedia.poster || "/assets/enquiry-gate-hero.jpg"}
              aria-label={foyerMedia.alt || foyerAlt}
              onLoadedMetadata={(e) => {
                if (typeof foyerMedia.playbackRate === "number") {
                  e.currentTarget.playbackRate = foyerMedia.playbackRate;
                }
              }}
              onPlay={(e) => {
                if (typeof foyerMedia.playbackRate === "number") {
                  e.currentTarget.playbackRate = foyerMedia.playbackRate;
                }
              }}
              style={buildCropStyle(foyerMedia)}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <Img
              src={foyerMedia.kind === "video" ? foyerMedia.poster || "/assets/enquiry-gate-hero.jpg" : foyerMedia.src}
              alt={foyerMedia.alt || foyerAlt}
              priority
              sizes="100vw"
              style={buildCropStyle(foyerMedia)}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          <div
            className="container-x absolute inset-x-0 bottom-8 z-10 text-left md:bottom-12"
            style={{ textShadow: "0 2px 16px rgba(24,18,14,0.45)" }}
          >
            <p
              className={`font-editorial-sans text-[11px] font-medium text-[#F7F3E8]/90 ${
                isThai ? "text-[13px] tracking-normal" : "uppercase tracking-[0.24em]"
              }`}
            >
              {c.hero.eyebrow}
            </p>
            <h1
              className={`mt-3 font-display font-light text-[#F7F3E8] ${
                isThai
                  ? "text-[clamp(34px,4.5vw,56px)] leading-[1.3] tracking-normal"
                  : "text-[clamp(44px,5.8vw,84px)] leading-[0.98] tracking-[-0.015em]"
              }`}
              data-testid="contact-hero"
            >
              {isThai ? "ติดต่อและนัดหมายเข้าชม" : "Contact"}
            </h1>
          </div>
          <VisualSlotBadge slotId="enquiry.hero.foyer" empty={!hasFoyer} position="bottom-right" />
        </div>
      )}

      {/* Velaa-Inspired Two-Column Contact & Underline-Only Form */}
      <section className="bg-[#F7F2EA] py-20 md:py-28 lg:py-32" data-testid="contact-enquiry" data-motion-exclude="true">
        <div className="container-x">
          <div className="grid grid-cols-1 items-start gap-16 lg:grid-cols-12 lg:gap-20">
            {/* Left Column: Frameless Architectural Timber Plaque + Get in touch + Direct Contact */}
            <Reveal className="text-left lg:col-span-5" data-testid="contact-details-column">
              <figure className="mb-10 overflow-hidden">
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#4A3B34]">
                  <Img
                    src="/assets/enquiry-timber-sign.jpg"
                    alt={
                      isThai
                        ? "ป้ายไม้และตราสัญลักษณ์ เดอะ เครสตัน ฮิลล์ เขาใหญ่"
                        : "The Creston Hill brushed brass and weathered timber estate emblem, Khao Yai"
                    }
                    sizes="(min-width: 1024px) 38vw, 100vw"
                    className="h-full w-full object-cover"
                  />
                </div>
              </figure>

              <h2
                className={`font-display font-light text-[#4A3B34] ${
                  isThai
                    ? "text-[clamp(30px,3.2vw,42px)] leading-[1.35] tracking-normal"
                    : "text-[clamp(38px,4.2vw,58px)] leading-[1.06]"
                }`}
              >
                {isThai ? "พูดคุยกับทีมโครงการ" : "Get in touch"}
              </h2>
              <p className="mt-5 max-w-[38ch] font-editorial-sans text-[15px] leading-[1.8] text-[#625D58]">
                {c.form.lead}
              </p>

              <dl className="mt-12 space-y-8 border-t border-[#D8D0C5] pt-10">
                {details.map((d) => (
                  <div key={d.label} className="text-left" data-testid={d.testid}>
                    <dt
                      className={`font-editorial-sans text-[12px] font-medium text-[#625D58] ${
                        isThai ? "tracking-normal" : "uppercase tracking-[0.18em]"
                      }`}
                    >
                      {d.label}
                    </dt>
                    <dd className="mt-2 font-editorial-sans text-[15.5px] leading-relaxed text-[#4A3B34]">
                      {d.href ? (
                        <a
                          href={d.href}
                          target={d.external ? "_blank" : undefined}
                          rel={d.external ? "noopener noreferrer" : undefined}
                          className="inline-block border-b border-transparent pb-0.5 transition-colors duration-200 hover:border-[#4A3B34]"
                        >
                          {d.value}
                        </a>
                      ) : (
                        d.value
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </Reveal>

            {/* Right Column: We are here for you + Thin Underline-Only EnquiryForm */}
            <Reveal delay={0.08} className="text-left lg:col-span-7">
              <h2
                className={`font-display font-light text-[#4A3B34] ${
                  isThai
                    ? "text-[clamp(30px,3.2vw,42px)] leading-[1.35] tracking-normal"
                    : "text-[clamp(38px,4.2vw,58px)] leading-[1.06]"
                }`}
              >
                {isThai ? "ฝากข้อความเพื่อให้นัดหมาย" : "We are here for you"}
              </h2>
              <div className="mt-10">
                <EnquiryForm initialInterest={initialInterest} />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Visit Pillars: I · II · III */}
      <section className="border-t border-[#D8D0C5] bg-[#EFE7DC]" data-testid="enquiry-pillars">
        <div className="container-x">
          <div className="grid grid-cols-1 md:grid-cols-3 md:gap-6">
            {c.pillars.map((pillar, i) => (
              <div
                key={pillar.title}
                className={`flex h-full flex-col py-12 text-left md:py-16 ${
                  i > 0
                    ? "border-t border-[#D8D0C5] md:border-l md:border-t-0 md:pl-10"
                    : ""
                } ${i < c.pillars.length - 1 ? "md:pr-10" : ""}`}
              >
                <p className="font-display text-[22px] font-light leading-none text-[#625D58]">
                  {pillar.numeral}
                </p>
                <h2 className="mt-4 font-display text-[26px] font-normal leading-[1.2] text-[#4A3B34]">
                  {pillar.title}
                </h2>
                <p className="mt-3 max-w-[36ch] font-editorial-sans text-[15px] leading-[1.7] text-[#625D58]">
                  {pillar.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
