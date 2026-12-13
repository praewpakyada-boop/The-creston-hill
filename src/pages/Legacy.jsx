import { SLOTS_BY_ID } from "@/data/mediaSlots";
import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import { useMedia } from "@/context/MediaContext";
import usePageMeta from "@/hooks/usePageMeta";
import ChapterRail from "@/components/ChapterRail";
import { ImageReveal, Reveal } from "@/components/motion";
import ParallaxFrame from "@/components/ParallaxFrame";
import {
  EditorialDividerHeader,
  FullBleedPhotoHero,
} from "@/components/restored/RestoredPrimitives";
import { EditableMediaElement } from "@/components/media/EditableMedia";

const philosophyHero = SLOTS_BY_ID["philosophy.hero"];
const guidelinesMedia = SLOTS_BY_ID["philosophy.pillar-2"];

export default function Legacy() {
  const { lang, t, to } = useLanguage();
  const { resolveSlot, visualEditMode } = useMedia();
  const { hash } = useLocation();
  const isThai = lang === "th";
  const l = t.legacy;

  usePageMeta(l.metaTitle, l.metaDesc, { image: "/assets/creston-iv-veranda.jpg" });

  useEffect(() => {
    if (!hash) return;
    const id = hash.replace(/^#/, "");
    const el = document.getElementById(id);
    if (el) {
      requestAnimationFrame(() => el.scrollIntoView({ behavior: "smooth", block: "start" }));
    }
  }, [hash]);

  const chapters = isThai
    ? [
        { id: "pillar-1", label: "I · ที่ดิน" },
        { id: "pillar-2", label: "II · ข้อกำหนด" },
        { id: "pillar-3", label: "III · AMERICAN CONTEMPORARY" },
        { id: "architectural-language", label: "ภาษาสถาปัตยกรรม" },
      ]
    : [
        { id: "pillar-1", label: "I · LAND" },
        { id: "pillar-2", label: "II · GUIDELINES" },
        { id: "pillar-3", label: "III · AMERICAN CONTEMPORARY" },
        { id: "architectural-language", label: "ARCHITECTURAL LANGUAGE" },
      ];

  const pillars = isThai
    ? [
        {
          id: "pillar-1",
          roman: "I",
          lines: ["ผืนดิน", "เป็นผู้กำหนด"],
          body: "แต่ละแปลงวางตามแนวลาดธรรมชาติของหุบเขา เปิดรับทิวทัศน์และแสงธรรมชาติ ถนนภายในและระบบสาธารณูปโภคแฝงตัวอย่างกลมกลืนกับภูมิทัศน์",
          tags: ["หุบเขา", "แนวลาด", "สันเขา"],
          img: "/media/philosophy-pillar-1.mov",
          poster: "/assets/estate-valley-sunset.jpg",
          imgLeft: false,
        },
        {
          id: "pillar-2",
          roman: "II",
          lines: ["ข้อกำหนด", "ไม่ใช่แบบสำเร็จรูป"],
          body: "บ้านตัวอย่างที่สร้างเสร็จสมบูรณ์ของเราถ่ายทอดสัดส่วนและความอบอุ่นที่เหมาะสมกับผืนหุบเขาแห่งนี้ คุณมีอิสระในการเลือกสถาปนิกและผู้รับเหมาก่อสร้างด้วยตนเอง ภายใต้กรอบภาษาสถาปัตยกรรม American Contemporary เดียวกัน เพื่อรักษาความงดงามและความกลมกลืนของภาพรวมโครงการให้ยืนยาว",
          tags: ["American Contemporary", "สถาปนิกและผู้รับเหมาของคุณ", "การพิจารณาแบบ"],
          img: guidelinesMedia.defaultSrc,
          poster: guidelinesMedia.defaultPoster,
          imgLeft: true,
        },
        {
          id: "pillar-3",
          roman: "III",
          lines: ["สถาปัตยกรรม", "American Contemporary"],
          body: "ภายใต้ภาษาสถาปัตยกรรมเดียวกัน บ้านทุกหลังยังคงสะท้อนตัวตนของครอบครัว ด้วยสถาปนิก แบบบ้าน และวิถีชีวิตที่คุณเลือกเอง",
          tags: ["ความหนาแน่นต่ำ", "ความเป็นส่วนตัว", "ความยั่งยืน"],
          img: "/media/pillar-3-american-contemporary.mp4?v=2",
          poster: "/assets/pillar-3-poster.jpg?v=2",
          imgLeft: false,
        },
      ]
    : [
        {
          id: "pillar-1",
          roman: "I",
          lines: ["The Land", "Leads."],
          body: "Each plot follows the valley’s natural slopes, opening towards views and daylight. Internal lanes and utilities sit quietly within the landscape.",
          tags: ["Valley", "Contours", "Ridges"],
          img: "/media/philosophy-pillar-1.mov",
          poster: "/assets/estate-valley-sunset.jpg",
          imgLeft: false,
        },
        {
          id: "pillar-2",
          roman: "II",
          lines: ["Guidelines,", "Not Templates."],
          body: "Our completed reference residences illustrate the proportion and warmth suited to this valley. You are free to appoint your own architect and builder, while every home honours one shared American Contemporary theme—preserving the visual harmony and enduring beauty of the entire estate.",
          tags: ["American Contemporary", "Your Architect & Builder", "Design Review"],
          img: guidelinesMedia.defaultSrc,
          poster: guidelinesMedia.defaultPoster,
          imgLeft: true,
        },
        {
          id: "pillar-3",
          roman: "III",
          lines: ["American Contemporary,", "Built as Your Own."],
          body: "Within the estate’s shared American Contemporary framework, the home is entirely yours—with the architect, layout and way of living you choose.",
          tags: ["Low Density", "Privacy", "Permanence"],
          img: "/media/pillar-3-american-contemporary.mp4?v=2",
          poster: "/assets/pillar-3-poster.jpg?v=2",
          imgLeft: false,
        },
      ];

  const estateResponsibilities = isThai
    ? [
        "เป็นเจ้าของและถือครองที่ดินของโครงการ",
        "กำหนดและดูแลผังแม่บทและข้อกำหนดการออกแบบ",
        "ดูแลภูมิทัศน์และสาธารณูปโภคส่วนกลาง",
      ]
    : [
        "Develops and holds the masterplanned valley estate",
        "Stewards the masterplan and Estate Design Guidelines",
        "Maintains estate landscaping and shared infrastructure",
      ];

  const ownerResponsibilities = isThai
    ? [
        "เลือกแปลงที่ดินของคุณ",
        "แต่งตั้งสถาปนิก วิศวกร และผู้รับเหมาของคุณเอง",
        "ออกแบบบ้านในแบบที่คุณต้องการ ตามข้อกำหนดการออกแบบ",
      ]
    : [
        "Select your private land parcel",
        "Appoint your own architect, engineer and contractor",
        "Design your home to your family’s rhythm within the guidelines",
      ];

  const railChapters = isThai
    ? [
        { id: "legacy-top", label: "ปรัชญา" },
        { id: "pillar-1", label: "ผืนดิน" },
        { id: "pillar-2", label: "ข้อกำหนด" },
        { id: "pillar-3", label: "American Contemporary" },
        { id: "our-role", label: "บทบาทของเรา" },
        { id: "architectural-language", label: "ภาษาสถาปัตยกรรม" },
      ]
    : [
        { id: "legacy-top", label: "Philosophy" },
        { id: "pillar-1", label: "The Land" },
        { id: "pillar-2", label: "Guidelines" },
        { id: "pillar-3", label: "American Contemporary" },
        { id: "our-role", label: "Our Role" },
        { id: "architectural-language", label: "Architecture" },
      ];

  return (
    <div id="legacy-top" className="bg-[#F7F2EA] text-[#4A3B34]" data-testid="legacy-page">
      <ChapterRail side="left" chapters={railChapters} />
      {/* Full-Width Valley Lake Hero */}
      <FullBleedPhotoHero
        slotId="philosophy.hero"
        video={philosophyHero.defaultSrc}
        poster={philosophyHero.defaultPoster}
        image={philosophyHero.defaultPoster}
        alt={philosophyHero.defaultAlt[lang]}
        objectPosition="50% 50%"
        eyebrow={isThai ? "ปรัชญา" : "PHILOSOPHY"}
        lines={
          isThai
            ? ["ความงดงามอันเป็นนิรันดร์", "ที่รังสรรค์จากความบริสุทธิ์แห่งธรรมชาติ"]
            : ["THE ETERNAL BEAUTY INSPIRED", "BY NATURE'S PURITY"]
        }
        align="bottom-left"
        compactHeadline
        italicSecondLine
        bottomScrollCue={{
          label: isThai ? "บทบาทของเรา" : "OUR ROLE",
          href: "#our-role",
          testid: "legacy-hero-role-cta",
        }}
        headerTone="light"
        testid="legacy-hero"
      />

      {/* Restored Horizontal Chapter Navigation Bar — Continuous Smooth Marquee */}
      <nav
        aria-label={isThai ? "หมวดปรัชญา" : "Philosophy chapters"}
        className="w-full overflow-hidden border-b border-[#D8D0C5] bg-[#F7F2EA]"
        data-testid="legacy-chapter-nav"
      >
        <div
          className="relative w-full py-5"
          style={{
            WebkitMaskImage:
              "linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%)",
            maskImage:
              "linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%)",
          }}
        >
          <div className="estate-marquee-track flex w-max items-center">
            {[0, 1, 2, 3].map((copyIdx) => (
              <div
                key={`ch-group-${copyIdx}`}
                aria-hidden={copyIdx > 0 || undefined}
                className="flex shrink-0 items-center gap-8 pr-8 sm:gap-10 sm:pr-10"
              >
                {chapters.map((ch) => (
                  <div key={`${copyIdx}-${ch.id}`} className="inline-flex shrink-0 items-center gap-8 sm:gap-10">
                    <a
                      href={`#${ch.id}`}
                      tabIndex={copyIdx > 0 ? -1 : undefined}
                      className={`whitespace-nowrap font-editorial-sans text-[#625D58] transition-colors hover:text-[#4A3B34] ${
                        isThai ? "text-[13.5px] tracking-normal" : "text-[11px] uppercase tracking-[0.2em]"
                      }`}
                    >
                      {ch.label}
                    </a>
                    <span aria-hidden="true" className="text-[10px] text-[#C4AD8A]">
                      ·
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </nav>

      {/* Centered Monograph Opening Statement before Pillar I (The Land Leads) */}
      <section
        className="w-full bg-[#F7F2EA] pt-16 pb-4 md:pt-24 md:pb-6"
        data-testid="legacy-intro-title"
      >
        <Reveal className="container-x text-center">
          <div className="mx-auto mb-5 h-px w-10 bg-[#C4AD8A]" aria-hidden="true" />
          {isThai && (
            <p className="mb-3 font-editorial-sans text-[10.5px] uppercase tracking-[0.26em] text-[#625D58]">
              PHILOSOPHY OF A LIVING LEGACY
            </p>
          )}
          <h2
            className={`mx-auto font-display font-light text-[#4A3B34] ${
              isThai
                ? "text-[clamp(28px,3.2vw,42px)] leading-[1.36] tracking-normal"
                : "text-[clamp(32px,3.8vw,50px)] leading-[1.12] tracking-[-0.01em]"
            }`}
          >
            {isThai ? "ปรัชญาแห่งมรดกที่มีชีวิต" : "Philosophy of a Living Legacy"}
          </h2>
          <div className="mx-auto mt-7 h-16 w-px bg-[#C4AD8A] md:mt-8 md:h-24" aria-hidden="true" />
        </Reveal>
      </section>

      {/* Roman Numeral Sections I, II & III — Full-Bleed 50/50 Split Alternating Video & Editorial */}
      <div data-testid="legacy-pillars">
        {pillars.map((pillar, idx) => (
          <section
            key={pillar.id}
            id={pillar.id}
            className={`grid min-h-[82svh] scroll-mt-[85px] snap-start grid-cols-1 lg:grid-cols-2 ${
              idx < pillars.length - 1 ? "border-b border-[#D8D0C5]" : ""
            }`}
            data-testid={`legacy-${pillar.id}`}
          >
            {/* Text Half */}
            <div
              className={`flex flex-col justify-center px-6 py-16 text-left sm:px-12 lg:px-16 xl:px-24 ${
                pillar.imgLeft ? "lg:order-2" : "lg:order-1"
              }`}
            >
              <Reveal className="max-w-[500px]">
                <p className="font-display text-[54px] font-light leading-none text-[#625D58]">
                  {pillar.roman}
                </p>
                <h2
                  className={`mt-5 font-display font-light text-[#4A3B34] ${
                    isThai
                      ? "text-[clamp(30px,3.2vw,42px)] leading-[1.35] tracking-normal"
                      : "text-[clamp(34px,3.6vw,48px)] leading-[1.12]"
                  }`}
                >
                  {pillar.lines.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </h2>
                <p className="mt-5 max-w-[44ch] font-editorial-sans text-[15px] leading-[1.82] text-[#625D58]">
                  {pillar.body}
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#D8D0C5] pt-4">
                  {pillar.tags.map((tag) => (
                    <span
                      key={tag}
                      className={`font-editorial-sans text-[#625D58] ${
                        isThai ? "text-[12.5px] tracking-normal" : "text-[10.5px] uppercase tracking-[0.18em]"
                      }`}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </Reveal>
            </div>

            {/* Full-Bleed Edge-to-Edge Video Half (Right for I & III, Left for II) */}
            {(() => {
              const slotId = `philosophy.${pillar.id}`;
              const pMedia = resolveSlot(slotId, lang, { src: pillar.img, alt: pillar.lines.join(" ") });
              if (pMedia.empty && !visualEditMode) return null;
              return (
                <ImageReveal
                  delay={0.08}
                  className={`relative min-h-[54svh] w-full overflow-hidden bg-[#2E2520] lg:min-h-[82svh] ${
                    pillar.imgLeft ? "lg:order-1" : "lg:order-2"
                  }`}
                >
                  <ParallaxFrame className="h-full w-full" range={6}>
                    <EditableMediaElement
                      slotId={slotId}
                      fallbackSrc={pillar.img}
                      fallbackPoster={pillar.poster}
                      fallbackAlt={pillar.lines.join(" ")}
                      sizes="(min-width: 1024px) 50vw, 100vw"
                      className={`h-full w-full object-cover ${
                        pillar.id === "pillar-3" ? "brightness-[0.98] contrast-[1.03] saturate-[0.9] sepia-[0.08]" : ""
                      }`}
                    />
                  </ParallaxFrame>
                </ImageReveal>
              );
            })()}
          </section>
        ))}
      </div>

      {/* Sculpted Project vs. Landowner Responsibility Charter — Positioned Directly After Pillar III */}
      <section
        id="our-role"
        className="relative flex min-h-[85svh] scroll-mt-24 snap-start flex-col justify-center overflow-hidden border-t border-[#D8D0C5] bg-gradient-to-b from-[#F7F2EA] via-[#F3ECE2] to-[#F7F2EA] py-20 md:py-28"
        data-testid="legacy-our-role"
      >
        {/* Philosophy Signature Motif: Classical Arch & Golden-Ratio Proportion Curves */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 720"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.42]"
        >
          <path d="M 380 720 L 380 340 A 340 340 0 0 1 1060 340 L 1060 720" stroke="#C4AD8A" strokeWidth="0.85" />
          <path d="M 460 720 L 460 340 A 260 260 0 0 1 980 340 L 980 720" stroke="#D8D0C5" strokeWidth="0.75" strokeDasharray="4 7" />
          <line x1="720" y1="0" x2="720" y2="720" stroke="#D8D0C5" strokeWidth="0.65" />
          <circle cx="720" cy="340" r="140" stroke="#D8D0C5" strokeWidth="0.65" />
        </svg>

        <div className="container-x relative">
          <EditorialDividerHeader label={isThai ? "บทบาทของเรา" : "OUR ROLE"} />

          <Reveal className="mt-8 text-left">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="block h-px w-7 bg-[#C4AD8A]" />
              <p className={`eyebrow !text-[#625D58] ${isThai ? "!tracking-normal" : ""}`}>
                {isThai ? "พันธสัญญาแห่งการดูแล" : "STEWARDSHIP CHARTER"}
              </p>
            </div>
            <h2
              className={`mt-4 font-display font-light text-[#4A3B34] ${
                isThai
                  ? "text-[clamp(28px,3.2vw,40px)] leading-[1.35] tracking-normal"
                  : "text-[clamp(32px,3.5vw,46px)] leading-[1.14]"
              }`}
            >
              {isThai
                ? "เราดูแลโครงการ บ้านเป็นของคุณ"
                : "We Care for the Valley. The Home Is Yours."}
            </h2>
          </Reveal>

          <div className="mt-12 grid grid-cols-1 gap-7 lg:grid-cols-2 lg:gap-9">
            {/* Left: The Creston Hill — Double-Framed Sculpted Charter Card */}
            <Reveal className="group border border-[#D8D0C5] bg-gradient-to-br from-[#F3ECE2] via-[#EFE7DC] to-[#EAE0D2] p-2 shadow-[0_32px_80px_-42px_rgba(74,59,52,0.26)] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-[#C4AD8A]">
              <div className="flex h-full flex-col border border-[#D8D0C5]/80 bg-[#F7F2EA]/90 p-7 text-left sm:p-9">
                <div className="flex items-center justify-between gap-4">
                  <span className="font-display text-[36px] font-light leading-none text-[#C4AD8A] transition-colors duration-400 group-hover:text-[#4A3B34]">
                    I
                  </span>
                  <span
                    className={`font-editorial-sans text-[#625D58] ${
                      isThai ? "text-[12px] tracking-normal" : "text-[10px] uppercase tracking-[0.22em]"
                    }`}
                  >
                    {isThai ? "ความรับผิดชอบของโครงการ" : "ESTATE STEWARDSHIP"}
                  </span>
                </div>
                <span
                  aria-hidden="true"
                  className="mt-4 block h-px w-10 bg-[#C4AD8A] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:w-16"
                />
                <h3
                  className={`mt-5 font-display font-light text-[#4A3B34] ${
                    isThai ? "text-[26px] leading-[1.35] tracking-normal" : "text-[30px] leading-[1.2]"
                  }`}
                >
                  {isThai ? "เดอะ เครสตัน ฮิลล์" : "The Creston Hill"}
                </h3>
                <ul className="mt-6 divide-y divide-[#D8D0C5]/80 border-y border-[#D8D0C5]/80">
                  {estateResponsibilities.map((item) => (
                    <li key={item} className="flex items-start gap-3 py-4 font-editorial-sans text-[14.5px] leading-[1.7] text-[#4A3B34]/90">
                      <span aria-hidden="true" className="mt-2.5 block h-px w-3 shrink-0 bg-[#C4AD8A]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>

            {/* Right: You & Your Team — Double-Framed Sculpted Charter Card */}
            <Reveal delay={0.08} className="group border border-[#D8D0C5] bg-gradient-to-br from-[#F3ECE2] via-[#EFE7DC] to-[#EAE0D2] p-2 shadow-[0_32px_80px_-42px_rgba(74,59,52,0.26)] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-[#C4AD8A]">
              <div className="flex h-full flex-col border border-[#D8D0C5]/80 bg-[#F7F2EA]/90 p-7 text-left sm:p-9">
                <div className="flex items-center justify-between gap-4">
                  <span className="font-display text-[36px] font-light leading-none text-[#C4AD8A] transition-colors duration-400 group-hover:text-[#4A3B34]">
                    II
                  </span>
                  <span
                    className={`font-editorial-sans text-[#625D58] ${
                      isThai ? "text-[12px] tracking-normal" : "text-[10px] uppercase tracking-[0.22em]"
                    }`}
                  >
                    {isThai ? "อิสระของเจ้าของบ้าน" : "LANDOWNER FREEDOM"}
                  </span>
                </div>
                <span
                  aria-hidden="true"
                  className="mt-4 block h-px w-10 bg-[#C4AD8A] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:w-16"
                />
                <h3
                  className={`mt-5 font-display font-light text-[#4A3B34] ${
                    isThai ? "text-[26px] leading-[1.35] tracking-normal" : "text-[30px] leading-[1.2]"
                  }`}
                >
                  {isThai ? "คุณและทีมของคุณ" : "You & Your Team"}
                </h3>
                <ul className="mt-6 divide-y divide-[#D8D0C5]/80 border-y border-[#D8D0C5]/80">
                  {ownerResponsibilities.map((item) => (
                    <li key={item} className="flex items-start gap-3 py-4 font-editorial-sans text-[14.5px] leading-[1.7] text-[#4A3B34]/90">
                      <span aria-hidden="true" className="mt-2.5 block h-px w-3 shrink-0 bg-[#C4AD8A]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Moved Misty Forest Ridgeline Cinema Interlude — Positioned Between Our Role and Architectural Language */}
      <section
        className="relative w-full overflow-hidden border-y border-[#D8D0C5] bg-[#2E2520]"
        data-cursor-theme="dark"
        data-testid="legacy-valley-interlude"
      >
        <div className="relative aspect-[16/9] w-full md:max-h-[82svh]">
          <video
            src="/media/philosophy-hero.mp4?v=4"
            poster="/media/philosophy-hero-poster.jpg?v=4"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            ref={(el) => {
              if (el) el.playbackRate = 0.45;
            }}
            aria-label={
              isThai
                ? "ทิวทัศน์หุบเขาและสายหมอกยามเช้าแห่งเขาใหญ่ ณ เดอะ เครสตัน ฮิลล์"
                : "Misty morning light drifting over the Khao Yai forest ridges at The Creston Hill"
            }
            className="h-full w-full object-cover object-center !filter-none"
          />
        </div>
      </section>

      <section id="architectural-language" className="container-x scroll-mt-24 py-16 text-center sm:py-20">
        <Link to={to("/collections/architectural-language")} className="link-line inline-flex min-h-11 items-center gap-2">
          {isThai ? "สำรวจภาษาสถาปัตยกรรม" : "EXPLORE ARCHITECTURAL LANGUAGE"}
          <span aria-hidden="true">→</span>
        </Link>
      </section>
    </div>
  );
}
