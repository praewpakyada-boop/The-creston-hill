import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import { useMedia } from "@/context/MediaContext";
import usePageMeta from "@/hooks/usePageMeta";
import Img from "@/components/Img";
import { ImageReveal, Reveal } from "@/components/motion";
import ParallaxFrame from "@/components/ParallaxFrame";
import {
  EditorialDividerHeader,
  FullBleedPhotoHero,
} from "@/components/restored/RestoredPrimitives";
import { EditableMediaElement, EmptySlotAdminPlaceholder } from "@/components/media/EditableMedia";
import { ArchitecturalLanguageSection } from "@/pages/ArchitecturalLanguage";

// Ten-part Philosophy Editorial Index using 100% verified Creston Hill project photography (zero AI / zero banned CH-01)
const TEN_CHAPTERS = [
  {
    no: "01",
    img: "/assets/estate-valley-sunset.jpg",
    thTitle: "ผืนดิน\nที่ยืนยาว",
    thBody: "หุบเขาอันหาได้ยาก ที่ธรรมชาติค่อย ๆ หล่อหลอมขึ้นตามกาลเวลา และงดงามอย่างยั่งยืน",
    enTitle: "Enduring\nLand",
    enBody: "A rare valley shaped slowly by nature and held for lasting permanence.",
  },
  {
    no: "02",
    img: "/assets/creston-ii-exterior.jpg",
    thTitle: "สถาปัตยกรรม\nที่หยั่งรากในพื้นที่",
    thBody: "ภาษาการออกแบบที่เคารพผืนดิน ภูมิอากาศ และบริบทของเขาใหญ่",
    enTitle: "Grounded\nArchitecture",
    enBody: "An architectural grammar rooted in the terrain, climate and context of Khao Yai.",
  },
  {
    no: "03",
    img: "/assets/creston-iv-arrival.jpg",
    thTitle: "ภาษาการออกแบบ\nเหนือกาลเวลา",
    thBody: "American Contemporary: สัดส่วนคลาสสิก วัสดุธรรมชาติ และรายละเอียดอันประณีต",
    enTitle: "Timeless\nLanguage",
    enBody: "American Contemporary: classic proportions, honest materials and quiet detail.",
  },
  {
    no: "04",
    img: "/assets/creston-iv-veranda.jpg",
    thTitle: "ใช้ชีวิต\nร่วมกับธรรมชาติ",
    thBody: "บ้านที่เปิดรับทิวเขา อากาศบริสุทธิ์ และจังหวะของฤดูกาล",
    enTitle: "Living with\nNature",
    enBody: "Homes opening to mountain ridgelines, crisp air and the rhythm of seasons.",
  },
  {
    no: "05",
    img: "/assets/estate-lake.webp",
    thTitle: "ความหนาแน่นต่ำ\nโดยการออกแบบ",
    thBody: "57 แปลงใน 8 โซน แต่ละแปลงเว้นระยะห่างจากเพื่อนบ้านอย่างเหมาะสม",
    enTitle: "Low Density\nby Design",
    enBody: "57 plots across 8 zones, arranged with generous breathing space between neighbours.",
  },
  {
    no: "06",
    img: "/assets/creston-i-dusk.jpg",
    thTitle: "วัสดุที่งดงาม\nตามกาลเวลา",
    thBody: "หิน ไม้ และอิฐ ที่เลือกมาเพื่อให้งามขึ้นตามอายุ",
    enTitle: "Materials That\nAge Well",
    enBody: "Natural stone, warm timber and masonry selected to weather gracefully.",
  },
  {
    no: "07",
    img: "/assets/type-a-photo-pool.webp",
    thTitle: "สถาปนิกของคุณ\nข้อกำหนดของเรา",
    thBody: "คุณแต่งตั้งสถาปนิกเอง ทุกแบบบ้านผ่านการพิจารณาตามข้อกำหนดการออกแบบของโครงการ",
    enTitle: "Your Architect,\nOur Guidelines",
    enBody: "Appoint your own architect; every residence is reviewed within our shared design guidelines.",
  },
  {
    no: "08",
    img: "/assets/lifestyle-waterfall.jpg",
    thTitle: "ภูมิทัศน์\nมาก่อน",
    thBody: "แต่ละแปลงวางตามแนวลาดธรรมชาติของหุบเขา เปิดรับทิวทัศน์และแสงธรรมชาติ",
    enTitle: "Landscape\nFirst",
    enBody: "Every parcel follows the valley’s natural contours, welcoming views and daylight.",
  },
  {
    no: "09",
    img: "/assets/creston-iv-living-dining.jpg",
    thTitle: "การเยี่ยมชม\nโครงการ",
    thBody: "ยินดีต้อนรับผู้เยี่ยมชมทุกวัน 09.00–18.00 น. ชมภายใน Creston IV โดยการนัดหมาย",
    enTitle: "Private\nViewings",
    enBody: "Visitors are welcome daily; interior viewings of Creston IV are arranged by appointment.",
  },
  {
    no: "10",
    img: "/assets/legacy-lakeside.jpg",
    thTitle: "ที่ดิน\nเพื่อส่งต่อ",
    thBody: "ที่ดินส่วนบุคคลเพื่อสร้างบ้านในวันนี้ และส่งต่อในวันหน้า",
    enTitle: "Land to\nPass On",
    enBody: "Private titled valley land to build a family home today and pass on for generations.",
  },
];

export default function Legacy() {
  const { lang, t } = useLanguage();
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
        { id: "architectural-language", label: "IV · ภาษาสถาปัตยกรรม" },
      ]
    : [
        { id: "pillar-1", label: "I · LAND" },
        { id: "pillar-2", label: "II · GUIDELINES" },
        { id: "pillar-3", label: "III · AMERICAN CONTEMPORARY" },
        { id: "architectural-language", label: "IV · ARCHITECTURAL LANGUAGE" },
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
          body: "คุณแต่งตั้งสถาปนิกของคุณเอง บ้านทุกหลังออกแบบตามข้อกำหนดการออกแบบของโครงการ เดอะ เครสตัน ฮิลล์ ไม่ใช่ผู้รับเหมาและไม่ได้สร้างบ้านให้ผู้ซื้อ",
          tags: ["American Contemporary", "สถาปนิกของคุณ", "การพิจารณาแบบ"],
          img: "/media/philosophy-pillar-2.mov",
          poster: "/assets/estate-lakeside.webp",
          imgLeft: true,
        },
        {
          id: "pillar-3",
          roman: "III",
          lines: ["สถาปัตยกรรม", "American Contemporary"],
          body: "ภายใต้ภาษาสถาปัตยกรรมเดียวกัน บ้านทุกหลังยังคงสะท้อนตัวตนของครอบครัว ด้วยสถาปนิก แบบบ้าน และวิถีชีวิตที่คุณเลือกเอง",
          tags: ["ความหนาแน่นต่ำ", "ความเป็นส่วนตัว", "ความยั่งยืน"],
          img: "/media/philosophy-pillar-3.mp4",
          poster: "/assets/creston-iv-veranda.jpg",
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
          body: "You appoint your own architect. Every home is designed within our estate architectural guidelines; The Creston Hill does not act as a building contractor.",
          tags: ["American Contemporary", "Your Architect", "Design Review"],
          img: "/media/philosophy-pillar-2.mov",
          poster: "/assets/estate-lakeside.webp",
          imgLeft: true,
        },
        {
          id: "pillar-3",
          roman: "III",
          lines: ["American Contemporary,", "Built as Your Own."],
          body: "Within the estate’s shared American Contemporary framework, the home is entirely yours—with the architect, layout and way of living you choose.",
          tags: ["Low Density", "Privacy", "Permanence"],
          img: "/media/philosophy-pillar-3.mp4",
          poster: "/assets/creston-iv-veranda.jpg",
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

  return (
    <div className="bg-[#F7F2EA] text-[#4A3B34]" data-testid="legacy-page">
      {/* Restored Full-Width Photographic Hero matching TH 02 · ปรัชญา@1x.png */}
      <FullBleedPhotoHero
        slotId="philosophy.hero"
        video="/media/philosophy-hero.mp4?v=3"
        poster="/media/philosophy-hero-poster.jpg?v=3"
        image="/media/philosophy-hero-poster.jpg?v=3"
        alt={
          isThai
            ? "ทิวทัศน์มุมสูงหุบเขาและทะเลสาบเขาใหญ่ ณ เดอะ เครสตัน ฮิลล์"
            : "Aerial view of the Khao Yai valley ridgeline and estate lake at The Creston Hill"
        }
        objectPosition="50% 45%"
        eyebrow={isThai ? "ปรัชญา" : "PHILOSOPHY"}
        lines={
          isThai
            ? ["วิถีการถือครองที่ดิน", "อย่างมีความหมาย"]
            : ["A CONSIDERED WAY", "TO HOLD LAND."]
        }
        lead={
          isThai
            ? "ความเคารพต่อผืนดิน ข้อกำหนดการออกแบบ และสถาปัตยกรรม American Contemporary — ที่ดินส่วนบุคคลในเขาใหญ่ เพื่อส่งต่อหลายรุ่น"
            : "Respect for the land, thoughtful guidelines and an American Contemporary architectural language—private Khao Yai land held for generations."
        }
        primaryCta={{
          label: isThai ? "บทบาทของเรา ↓" : "OUR ROLE ↓",
          href: "#our-role",
          variant: "outline",
          testid: "legacy-hero-role-cta",
        }}
        headerTone="light"
        videoPlaybackRate={0.45}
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
        </Reveal>
      </section>

      {/* Restored Roman Numeral Sections I, II & III — One Dedicated Full-Viewport Section per Message & Visual */}
      <div data-testid="legacy-pillars">
        {pillars.map((pillar, idx) => (
          <section
            key={pillar.id}
            id={pillar.id}
            className={`flex min-h-[calc(100svh-85px)] scroll-mt-[85px] snap-start items-center py-20 md:min-h-[100svh] md:py-28 ${
              idx < pillars.length - 1 ? "border-b border-[#D8D0C5]/60" : ""
            }`}
            data-testid={`legacy-${pillar.id}`}
          >
            <div className="container-x w-full">
              <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
                {/* Text Column */}
                <Reveal
                  className={`text-left lg:col-span-5 ${
                    pillar.imgLeft ? "lg:order-2 lg:col-start-8" : "lg:order-1"
                  }`}
                >
                  <p className="font-display text-[54px] font-light leading-none text-[#625D58]">
                    {pillar.roman}
                  </p>
                  <h2
                    className={`mt-5 font-display font-light text-[#4A3B34] ${
                      isThai
                        ? "text-[clamp(30px,3.2vw,42px)] leading-[1.35] tracking-normal"
                        : "text-[clamp(34px,3.6vw,46px)] leading-[1.14]"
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

                {/* Photography Column */}
                {(() => {
                  const slotId = `philosophy.${pillar.id}`;
                  const pMedia = resolveSlot(slotId, lang, { src: pillar.img, alt: pillar.lines.join(" ") });
                  if (pMedia.empty && !visualEditMode) return null;
                  return (
                    <ImageReveal
                      delay={0.1}
                      className={`lg:col-span-6 ${
                        pillar.imgLeft ? "lg:order-1 lg:col-start-1" : "lg:order-2 lg:col-start-7"
                      }`}
                    >
                      <ParallaxFrame className="aspect-[4/3] w-full bg-[#EFE7DC]" range={7}>
                        <EditableMediaElement
                          slotId={slotId}
                          fallbackSrc={pillar.img}
                          fallbackPoster={pillar.poster}
                          fallbackAlt={pillar.lines.join(" ")}
                          sizes="(min-width: 1024px) 48vw, 100vw"
                          className={`h-full w-full object-cover ${
                            pillar.id === "pillar-3" ? "brightness-[0.98] contrast-[1.03] saturate-[0.9] sepia-[0.08]" : ""
                          }`}
                        />
                      </ParallaxFrame>
                    </ImageReveal>
                  );
                })()}
              </div>
            </div>
          </section>
        ))}
      </div>

      {/* Section IV: Full Architectural Language (Hero, Materials Monograph Grid & Four Principles) */}
      <ArchitecturalLanguageSection embedded />

      {/* Restored Project vs. Landowner Responsibility Comparison */}
      <section
        id="our-role"
        className="container-x flex min-h-[85svh] scroll-mt-24 snap-start flex-col justify-center py-20 md:py-28"
        data-testid="legacy-our-role"
      >
        <EditorialDividerHeader label={isThai ? "บทบาทของเรา" : "OUR ROLE"} />

        <Reveal className="mt-8 text-left">
          <h2
            className={`font-display font-light text-[#4A3B34] ${
              isThai
                ? "text-[clamp(28px,3.2vw,40px)] leading-[1.35] tracking-normal"
                : "text-[clamp(32px,3.5vw,44px)] leading-[1.15]"
            }`}
          >
            {isThai
              ? "เราดูแลโครงการ บ้านเป็นของคุณ"
              : "We Care for the Valley. The Home Is Yours."}
          </h2>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 border-t border-[#D8D0C5] lg:grid-cols-2">
          {/* Left: The Creston Hill */}
          <div className="py-10 text-left lg:pr-12">
            <h3
              className={`font-display font-light text-[#4A3B34] ${
                isThai ? "text-[26px] leading-[1.35] tracking-normal" : "text-[28px] leading-[1.2]"
              }`}
            >
              {isThai ? "เดอะ เครสตัน ฮิลล์" : "The Creston Hill"}
            </h3>
            <ul className="mt-6 divide-y divide-[#D8D0C5] border-b border-[#D8D0C5]">
              {estateResponsibilities.map((item) => (
                <li key={item} className="py-4 font-editorial-sans text-[14.5px] leading-[1.7] text-[#4A3B34]/90">
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Right: You & Your Team */}
          <div className="border-t border-[#D8D0C5] py-10 text-left lg:border-l lg:border-t-0 lg:pl-12">
            <h3
              className={`font-display font-light text-[#4A3B34] ${
                isThai ? "text-[26px] leading-[1.35] tracking-normal" : "text-[28px] leading-[1.2]"
              }`}
            >
              {isThai ? "คุณและทีมของคุณ" : "You & Your Team"}
            </h3>
            <ul className="mt-6 divide-y divide-[#D8D0C5] border-b border-[#D8D0C5]">
              {ownerResponsibilities.map((item) => (
                <li key={item} className="py-4 font-editorial-sans text-[14.5px] leading-[1.7] text-[#4A3B34]/90">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Restored Ten-Part Philosophy Editorial Index (2 rows × 5 cards matching TH 02 · ปรัชญา@1x.png) */}
      <section className="container-x pb-24 pt-10 md:pb-32" data-testid="legacy-ten-chapters">
        <EditorialDividerHeader label={isThai ? "สิบบท" : "TEN CHAPTERS"} />

        <ol className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
          {TEN_CHAPTERS.map((card) => (
            <li
              key={card.no}
              className="flex flex-col border border-[#D8D0C5] bg-[#F7F2EA] text-left"
              data-testid={`philosophy-chapter-${card.no}`}
            >
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-baseline justify-between gap-2">
                  <span
                    className={`font-editorial-sans text-[#625D58] ${
                      isThai ? "text-[11px] tracking-normal" : "text-[9.5px] uppercase tracking-[0.18em]"
                    }`}
                  >
                    {isThai ? "ปรัชญา" : "PHILOSOPHY"}
                  </span>
                  <span className="font-display text-[15px] font-light text-[#4A3B34] tabular-nums">
                    {card.no}
                  </span>
                </div>

                <h3
                  className={`mt-4 whitespace-pre-line font-display font-light text-[#4A3B34] ${
                    isThai ? "text-[21px] leading-[1.35] tracking-normal" : "text-[22px] leading-[1.2]"
                  }`}
                >
                  {isThai ? card.thTitle : card.enTitle}
                </h3>

                <p className="mt-3 font-editorial-sans text-[13px] leading-[1.68] text-[#625D58]">
                  {isThai ? card.thBody : card.enBody}
                </p>
              </div>

              {(() => {
                const chSlot = `philosophy.chapter-${card.no}`;
                const chMedia = resolveSlot(chSlot, lang, {
                  src: card.img,
                  alt: isThai ? card.thTitle.replace("\n", " ") : card.enTitle.replace("\n", " "),
                });
                if (chMedia.empty && !visualEditMode) return null;
                return (
                  <div className="relative mt-auto aspect-square w-full overflow-hidden bg-[#EFE7DC]">
                    {chMedia.empty ? (
                      <EmptySlotAdminPlaceholder slotId={chSlot} className="h-full w-full" />
                    ) : (
                      <EditableMediaElement
                        slotId={chSlot}
                        fallbackSrc={card.img}
                        fallbackAlt={isThai ? card.thTitle.replace("\n", " ") : card.enTitle.replace("\n", " ")}
                        sizes="(min-width: 1024px) 18vw, (min-width: 640px) 45vw, 100vw"
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                );
              })()}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
