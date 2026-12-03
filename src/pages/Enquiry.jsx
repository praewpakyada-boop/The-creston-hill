import { useSearchParams } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import EnquiryForm, { normalizeInterest } from "@/components/EnquiryForm";
import ChapterRail from "@/components/ChapterRail";
import { Reveal } from "@/components/motion";
import { FullBleedPhotoHero } from "@/components/restored/RestoredPrimitives";
import { CONTACT } from "@/data/estate";

export default function Enquiry() {
  const { lang, t } = useLanguage();
  const isThai = lang === "th";
  const c = t.contact;
  const [params] = useSearchParams();
  const asked = params.get("interest") || params.get("intent");
  const initialInterest = normalizeInterest(asked);
  usePageMeta(c.metaTitle, c.metaDesc, { image: "/assets/enquiry-gate-hero.jpg" });

  const foyerAlt = isThai
    ? "โถงทางเข้าทรงโดมพร้อมโคมไฟระย้าและบันไดวน ณ เดอะ เครสตัน ฮิลล์ เขาใหญ่"
    : "Domed rotunda foyer with wrought-iron chandelier and gallery balcony at The Creston Hill";

  const details = [
    ...(t.common.phone?.confirmed === true && t.common.phone?.value
      ? [{ label: c.details.call, value: t.common.phone.value, href: `tel:${CONTACT.tel}`, testid: "contact-phone" }]
      : []),
    { label: c.details.write, value: CONTACT.email, href: `mailto:${CONTACT.email}`, testid: "contact-email" },
    { label: isThai ? "การเยี่ยมชม" : "VISITS", value: isThai ? "ยินดีต้อนรับการเยี่ยมชม การพาชมโดยทีมงานกรุณานัดหมายล่วงหน้า" : "Visits welcome. Guided viewings by confirmed appointment.", testid: "contact-visit-policy" },
    { label: c.details.visit, value: c.details.address, href: CONTACT.googleMaps, external: true, testid: "contact-address" },
  ];

  const railChapters = isThai
    ? [
        { id: "enquiry-top", label: "ติดต่อสอบถาม" },
        { id: "contact-enquiry", label: "แบบฟอร์มนัดหมาย" },
      ]
    : [
        { id: "enquiry-top", label: "Enquiry" },
        { id: "contact-enquiry", label: "Get in Touch" },
      ];

  return (
    <div id="enquiry-top" className="bg-[#F7F2EA] text-[#4A3B34]" data-testid="enquiry-page">
      <ChapterRail side="left" chapters={railChapters} />
      {/* Unified Philosophy Cinema Hero — Bottom-Left Copy + Animated Scroll Cue */}
      <FullBleedPhotoHero
        slotId="enquiry.hero.foyer"
        video="/media/enquiry-hero-foyer.mp4?v=1"
        poster="/assets/enquiry-foyer-poster.jpg"
        image="/assets/enquiry-foyer-poster.jpg"
        alt={foyerAlt}
        objectPosition="50% 50%"
        eyebrow={c.hero.eyebrow}
        lines={isThai ? ["ติดต่อและนัดหมาย", "การเข้าชมส่วนตัว"] : ["CONTACT", "THE CRESTON HILL"]}
        headlineTestId="contact-hero"
        bottomScrollCue={{
          label: isThai ? "ติดต่อเรา" : "CONTACT",
          href: "#contact-enquiry",
          testid: "enquiry-hero-scroll",
        }}
        headerTone="light"
        testid="enquiry-hero"
      />

      {/* Sculpted Private Advisory Contact & Double-Framed Enquiry Form — Estate Crest Drafting Motif */}
      <section
        id="contact-enquiry"
        className="relative scroll-mt-12 overflow-hidden bg-gradient-to-b from-[#F7F2EA] via-[#F3ECE2] to-[#F7F2EA] py-20 md:py-28 lg:py-32"
        data-testid="contact-enquiry"
        data-motion-exclude="true"
      >
        {/* Enquiry Signature Motif: Private Correspondence Architectural Frame & Seal Curves */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 780"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.42]"
        >
          <rect x="64" y="48" width="1312" height="684" stroke="#D8D0C5" strokeWidth="0.75" />
          <rect x="84" y="68" width="1272" height="644" stroke="#C4AD8A" strokeWidth="0.65" strokeDasharray="4 8" />
          <circle cx="240" cy="610" r="180" stroke="#D8D0C5" strokeWidth="0.7" />
          <circle cx="240" cy="610" r="120" stroke="#C4AD8A" strokeWidth="0.65" strokeDasharray="3 6" />
        </svg>

        <div className="container-x relative">
          <div className="grid grid-cols-1 items-start gap-14 lg:grid-cols-12 lg:gap-16">
            {/* Left Column: Get in touch + Direct Contact */}
            <Reveal className="text-left lg:col-span-5" data-testid="contact-details-column">
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="block h-px w-7 bg-[#C4AD8A]" />
                <p className={`eyebrow !text-[#625D58] ${isThai ? "!tracking-normal" : ""}`}>
                  {isThai ? "สำนักงานที่ปรึกษาส่วนตัว" : "PRIVATE ADVISORY"}
                </p>
              </div>
              <h2
                className={`mt-4 font-display font-light text-[#4A3B34] ${
                  isThai
                    ? "text-[clamp(30px,3.2vw,42px)] leading-[1.35] tracking-normal"
                    : "text-[clamp(38px,4.2vw,56px)] leading-[1.06]"
                }`}
              >
                {isThai ? "พูดคุยกับทีมโครงการ" : "Get in touch"}
              </h2>
              <p className="mt-5 max-w-[38ch] font-editorial-sans text-[15px] leading-[1.8] text-[#625D58]">
                {c.form.lead}
              </p>

              <dl className="mt-10 divide-y divide-[#D8D0C5] border-y border-[#D8D0C5]">
                {details.map((d) => (
                  <div key={d.label} className="group py-5 text-left" data-testid={d.testid}>
                    <dt
                      className={`flex items-center gap-2.5 font-editorial-sans text-[12px] font-medium text-[#625D58] ${
                        isThai ? "tracking-normal" : "uppercase tracking-[0.18em]"
                      }`}
                    >
                      <span aria-hidden="true" className="block h-px w-3 bg-[#C4AD8A] transition-all duration-300 group-hover:w-5" />
                      <span>{d.label}</span>
                    </dt>
                    <dd className="mt-2 pl-5.5 font-editorial-sans text-[15.5px] leading-relaxed text-[#4A3B34]">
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

            {/* Right Column: Double-Framed Sculpted Private Advisory Form Card */}
            <Reveal delay={0.08} className="text-left lg:col-span-7">
              <div className="border border-[#D8D0C5] bg-gradient-to-br from-[#F3ECE2] via-[#EFE7DC] to-[#EAE0D2] p-2.5 shadow-[0_32px_80px_-42px_rgba(74,59,52,0.26)]">
                <div className="border border-[#D8D0C5]/80 bg-[#F7F2EA]/92 p-7 sm:p-10">
                  <div className="flex items-center gap-2.5">
                    <span aria-hidden="true" className="block h-px w-5 bg-[#C4AD8A]" />
                    <p
                      className={`font-editorial-sans text-[#625D58] ${
                        isThai ? "text-[12.5px] tracking-normal" : "text-[10.5px] uppercase tracking-[0.22em]"
                      }`}
                    >
                      {isThai ? "แบบฟอร์มนัดหมายเข้าชม" : "APPOINTMENT REQUEST"}
                    </p>
                  </div>
                  <h2
                    className={`mt-4 font-display font-light text-[#4A3B34] ${
                      isThai
                        ? "text-[clamp(28px,3vw,38px)] leading-[1.35] tracking-normal"
                        : "text-[clamp(34px,3.6vw,48px)] leading-[1.08]"
                    }`}
                  >
                    {isThai ? "ฝากข้อความเพื่อให้นัดหมาย" : "We are here for you"}
                  </h2>
                  <div className="mt-8">
                    <EnquiryForm initialInterest={initialInterest} />
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Visit Pillars: I · II · III — Sculpted Hover-Lift Cards */}
      <section className="border-t border-[#D8D0C5] bg-[#EFE7DC] py-16 md:py-24" data-testid="enquiry-pillars">
        <div className="container-x">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {c.pillars.map((pillar, i) => (
              <Reveal
                key={pillar.title}
                delay={i * 0.06}
                className="group flex h-full flex-col border border-[#D8D0C5] bg-gradient-to-b from-[#FAF6EF] to-[#F3ECE2] p-7 text-left shadow-[0_18px_48px_-34px_rgba(74,59,52,0.22)] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 hover:border-[#C4AD8A] hover:shadow-[0_28px_64px_-34px_rgba(74,59,52,0.28)] sm:p-8"
              >
                <p className="font-display text-[32px] font-light leading-none text-[#C4AD8A] transition-colors duration-400 group-hover:text-[#4A3B34]">
                  {pillar.numeral}
                </p>
                <span
                  aria-hidden="true"
                  className="mt-4 block h-px w-8 bg-[#C4AD8A] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:w-14"
                />
                <h2 className="mt-5 font-display text-[25px] font-normal leading-[1.2] text-[#4A3B34]">
                  {pillar.title}
                </h2>
                <p className="mt-3 max-w-[36ch] font-editorial-sans text-[14.5px] leading-[1.72] text-[#625D58]">
                  {pillar.text}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
