import { useSearchParams } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import { useMedia } from "@/context/MediaContext";
import usePageMeta from "@/hooks/usePageMeta";
import EnquiryForm, { normalizeInterest } from "@/components/EnquiryForm";
import { VisualSlotBadge, buildCropStyle } from "@/components/media/EditableMedia";
import Img from "@/components/Img";
import { CONTACT } from "@/data/estate";

export default function Enquiry() {
  const { lang, t } = useLanguage();
  const { resolveSlot } = useMedia();
  const isThai = lang === "th";
  const c = t.contact;
  const [params] = useSearchParams();
  const asked = params.get("interest") || params.get("intent");
  const initialInterest = normalizeInterest(asked);
  usePageMeta(c.metaTitle, c.metaDesc, { image: "/assets/creston-iv-foyer.jpg" });

  const foyerAlt = isThai
    ? "โถงต้อนรับทรงโค้งภายในเดอะ เครสตัน ฮิลล์ เขาใหญ่"
    : "Grand double-height circular foyer at The Creston Hill, Khao Yai";
  const foyerMedia = resolveSlot("enquiry.hero.foyer", lang, {
    src: "/assets/creston-iv-foyer.jpg",
    alt: foyerAlt,
    objectPosition: "58% 50%",
  });
  const hasFoyer = !foyerMedia.empty && Boolean(foyerMedia.src);

  const details = [
    ...(t.common.phone?.confirmed === true && t.common.phone?.value
      ? [{ label: c.details.call, value: t.common.phone.value, href: `tel:${CONTACT.tel}`, testid: "contact-phone" }]
      : []),
    { label: c.details.write, value: CONTACT.email, href: `mailto:${CONTACT.email}`, testid: "contact-email" },
    ...(t.common.hours?.confirmed === true && t.common.hours?.value
      ? [{ label: c.details.hours, value: t.common.hours.value, testid: "contact-hours" }]
      : []),
    { label: c.details.visit, value: c.details.address, href: CONTACT.googleMaps, external: true, testid: "contact-address" },
  ];

  return (
    <div className="bg-[#F7F2EA]" data-testid="enquiry-page">
      {/* Full-Bleed Soft-Wash Split flowing behind the transparent header at scrollY = 0 */}
      <section className="relative overflow-hidden bg-[#F7F2EA]" data-testid="contact-enquiry">
        {/* Desktop Background Photograph (right 65%) with Soft Ivory Wash into Form Column */}
        {hasFoyer && (
          <div
            className="pointer-events-none absolute inset-y-0 left-[32%] right-0 hidden overflow-hidden lg:block"
            aria-hidden="true"
          >
            <Img
              src={foyerMedia.src}
              alt={foyerMedia.alt || foyerAlt}
              priority
              sizes="68vw"
              style={buildCropStyle(foyerMedia)}
              className="h-full w-full object-cover"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(90deg, #F7F2EA 0%, rgba(247,242,234,0.92) 14%, rgba(247,242,234,0.48) 30%, rgba(247,242,234,0) 50%)",
              }}
            />
          </div>
        )}
        <VisualSlotBadge slotId="enquiry.hero.foyer" empty={!hasFoyer} position="bottom-right" />

        {/* Left Copy + Form Column */}
        <div className="container-editorial relative z-10 pb-14 pt-[124px] text-left lg:pb-20 lg:pt-[144px]">
          <div className="w-full max-w-[500px]" data-testid="contact-hero">
            <div className="flex items-center gap-3.5">
              <p className={isThai ? "v4-meta-th" : "v4-meta-en"}>
                {c.hero.eyebrow}
              </p>
              <span aria-hidden="true" className="block h-px w-10 bg-[#C4AD8A]" />
            </div>

            <h1
              className={`mt-6 font-display font-normal text-[#4A3B34] ${
                isThai
                  ? "text-[clamp(34px,4.2vw,52px)] leading-[1.35] tracking-normal"
                  : "text-[clamp(42px,4.4vw,58px)] leading-[1.04] tracking-[-0.005em]"
              }`}
            >
              {c.hero.lines.map((line, i) => (
                <span key={i} className="block">
                  {line}
                </span>
              ))}
            </h1>

            <p
              className={`mt-5 max-w-[40ch] text-[#4A3B34]/85 ${
                isThai
                  ? "font-editorial-sans text-[16px] leading-[1.75]"
                  : "font-display text-[20px] leading-[1.5]"
              }`}
            >
              {c.form.lead}
            </p>

            <div className="mt-9">
              <EnquiryForm initialInterest={initialInterest} />
            </div>
          </div>
        </div>

        {/* Mobile / Tablet Photograph below Form */}
        {hasFoyer && (
          <div className="relative h-[340px] w-full overflow-hidden bg-[#4A3B34] sm:h-[420px] lg:hidden">
            <Img
              src={foyerMedia.src}
              alt={foyerMedia.alt || foyerAlt}
              priority
              sizes="100vw"
              style={buildCropStyle(foyerMedia)}
              className="h-full w-full object-cover object-center"
            />
          </div>
        )}
      </section>

      {/* Visit Cards: I · II · III (Cormorant espresso 60%, pure architectural neutral hairlines, 1px espresso-12% top & inner dividers, no outer side borders) */}
      <section className="border-t border-[#4A3B34]/12 bg-[#F7F2EA]" data-testid="enquiry-pillars">
        <div className="container-x">
          <div className="grid grid-cols-1 md:grid-cols-3 md:gap-6">
            {c.pillars.map((pillar, i) => (
              <div
                key={pillar.title}
                className={`flex h-full flex-col py-10 text-left md:py-14 ${
                  i > 0
                    ? "border-t border-[#4A3B34]/12 md:border-l md:border-t-0 md:pl-10"
                    : ""
                } ${i < c.pillars.length - 1 ? "md:pr-10" : ""}`}
              >
                <p className="font-display text-[22px] font-light leading-none text-[#625D58]">
                  {pillar.numeral}
                </p>
                <h2 className="mt-4 font-display text-[26px] font-normal leading-[1.2] text-[#4A3B34]">
                  {pillar.title}
                </h2>
                <p className="mt-3 max-w-[36ch] font-editorial-sans text-[15px] leading-[1.7] text-[#4A3B34]/80">
                  {pillar.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Direct Estate Contact Strip (Confirmed Phone, Email & Address — pure architectural neutral hairlines) */}
      <section className="border-t border-[#4A3B34]/12 bg-[#F7F2EA] py-12" data-testid="contact-details-column">
        <div className="container-x">
          <dl className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-4 md:gap-8">
            {details.map((d) => (
              <div key={d.label} className="text-left" data-testid={d.testid}>
                <dt
                  className={`font-editorial-sans text-[14px] font-medium text-[#625D58] ${
                    isThai ? "tracking-normal" : "uppercase tracking-[0.18em]"
                  }`}
                >
                  {d.label}
                </dt>
                <dd className="mt-2 text-[15px] leading-relaxed text-[#4A3B34] tabular-nums">
                  {d.href ? (
                    <a
                      href={d.href}
                      target={d.external ? "_blank" : undefined}
                      rel={d.external ? "noopener noreferrer" : undefined}
                      className="font-display text-[21px] font-normal transition-opacity duration-200 hover:opacity-75"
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
        </div>
      </section>
    </div>
  );
}
