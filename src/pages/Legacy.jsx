import EditorialSequence from "@/components/editorial/EditorialSequence";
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

  const architectureLabel = isThai ? "วิสัยทัศน์ทางสถาปัตยกรรม" : "Architectural Vision";

  const railChapters = isThai
    ? [
        { id: "legacy-top", label: "ปรัชญา" },
        { id: "pillar-1", label: "ผืนดิน" },
        { id: "pillar-2", label: "ข้อกำหนด" },
        { id: "pillar-3", label: "American Contemporary" },
        { id: "our-role", label: architectureLabel },
        { id: "architectural-language", label: "ภาษาสถาปัตยกรรม" },
      ]
    : [
        { id: "legacy-top", label: "Philosophy" },
        { id: "pillar-1", label: "The Land" },
        { id: "pillar-2", label: "Guidelines" },
        { id: "pillar-3", label: "American Contemporary" },
        { id: "our-role", label: architectureLabel },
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
          label: architectureLabel,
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
      <EditorialSequence page="philosophy">
      <section
        className="w-full bg-[#F7F2EA] pt-16 pb-4 md:pt-24 md:pb-6"
        data-testid="legacy-intro-title"
      >
        <Reveal className="container-x text-center">
          <div className="mx-auto mb-5 bg-[#C4AD8A] editorial-diamond" aria-hidden="true" />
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
          <div className="mx-auto mt-7 editorial-diamond bg-[#C4AD8A] md:mt-8" aria-hidden="true" />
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

      <section
        id="our-role"
        aria-labelledby="legacy-architecture-vision"
        className="scroll-mt-24 border-t border-[#D8D0C5] bg-[#F3ECE2] py-20 md:py-28"
        data-testid="legacy-our-role"
      >
        <Reveal className="container-x">
          <div className="mx-auto max-w-4xl text-left">
            <h2
              id="legacy-architecture-vision"
              className={`font-display font-light ${isThai
                ? "text-[clamp(28px,4vw,48px)] leading-[1.4]"
                : "text-[clamp(38px,5vw,68px)] leading-[1.08]"}`}
            >
              {isThai
                ? "สุนทรียภาพแห่งสถาปัตยกรรม American Contemporary ที่ถูกรังสรรค์อย่างเป็นหนึ่งเดียว"
                : "Timeless American Contemporary, Curated in Harmony."}
            </h2>
            <p className="mt-7 max-w-[65ch] font-editorial-sans text-base leading-[1.85] text-[#625D58] sm:text-lg">
              {isThai
                ? "ความสง่างามที่ยั่งยืน เกิดจากวิสัยทัศน์แห่งความงามที่เป็นหนึ่งเดียวกัน ที่ The Creston Hill เราถ่ายทอดจิตวิญญาณแห่งการอยู่อาศัยท่ามกลางขุนเขาผ่านภาษาทางสถาปัตยกรรมสไตล์ American Contemporary การกำหนดแนวทางการออกแบบให้เป็นมาตรฐานเดียวกันทั้งโครงการ ไม่เพียงช่วยรักษาบรรยากาศที่อบอุ่นและกลมกลืนกับธรรมชาติ แต่ยังเป็นการปกป้องคุณค่าและมูลค่าของอาณาจักรแห่งนี้ให้คงความงดงามเหนือกาลเวลา"
                : "True prestige comes from a shared vision of beauty. At The Creston Hill, we preserve the soul of the landscape through a unified architectural language—American Contemporary. By curating every residence under a cohesive design standard, we protect the timeless charm, visual harmony, and enduring value of our community for generations to come."}
            </p>
            <p className={`mt-9 max-w-[60ch] border-l border-[#C4AD8A] pl-5 font-display ${isThai
              ? "text-lg leading-[1.65]"
              : "text-[clamp(25px,3vw,36px)] italic leading-[1.25]"}`}>
              {isThai
                ? "เพราะวิสัยทัศน์ทางสถาปัตยกรรมที่เป็นหนึ่งเดียว คือหลักประกันว่าทิวทัศน์ที่คุณมองเห็น และมรดกที่คุณครอบครอง จะงดงามทรงคุณค่าตลอดไป"
                : "A unified architectural vision ensures that your view—and your investment—remains a masterpiece forever."}
            </p>
          </div>
        </Reveal>
      </section>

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
      </EditorialSequence>
    </div>
  );
}
