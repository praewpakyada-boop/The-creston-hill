import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import { useOverlayHeader } from "@/components/HeaderTone";
import {
  AsymmetricEditorialSplit,
  ReversedEditorialSplit,
  PanoramicPhotographyPlate,
  ArchitecturalReferenceIndex,
  StatementPage,
  TypographicStatement,
  ClosingComposition,
} from "@/components/editorial/EditorialLayouts";
import { RESIDENCES } from "@/data/estate";

/**
 * THE CRESTON HILL — Website V4 Architectural Editorial Reference Page (Home)
 * Seven-section monograph sequence using 6 reusable layout primitives and 100% verified project photography.
 */
export default function Home({ preview = false }) {
  useOverlayHeader("dark");
  const { lang, t, to } = useLanguage();
  const isThai = lang === "th";
  const h = t.home;
  const f = t.footer;

  usePageMeta(h.metaTitle, h.metaDesc, { noindex: preview });

  const landSlide = h.folio?.slides?.[0];
  const sanctuarySlide = h.folio?.slides?.[2];

  const residenceItems = RESIDENCES.map((res) => {
    const info = t.residencesData[res.key];
    const storeysLabel = t.common.storeys?.[res.storeys] || "";
    const specs = isThai
      ? `${res.area} ${t.common.sqm} · ${storeysLabel}`
      : `${res.area} ${t.common.sqm} · ${storeysLabel}`;
    // Authentic completed residence front/exterior photography from verified repository assets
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

  const locationFacts = [
    {
      label: isThai ? "จากกรุงเทพมหานคร" : "FROM BANGKOK",
      value: isThai ? "~160 กม. · ~2 ชั่วโมง" : "~160 km · ~120 min",
    },
    {
      label: isThai ? "จากตัวเมืองปากช่อง" : "FROM PAK CHONG",
      value: isThai ? "~20 นาที" : "~20 minutes",
    },
    {
      label: isThai ? "ที่ตั้งโครงการ" : "SETTING",
      value: isThai ? "หมูสี ปากช่อง เขาใหญ่" : "Mu Si, Pak Chong, Khao Yai",
    },
  ];

  const advisoryNote = isThai
    ? "ดูแลโดยทีมที่ปรึกษาของเดอะ เครสตัน ฮิลล์ โดยตรง"
    : "Hosted directly by The Creston Hill advisory team";

  return (
    <div className="bg-[#F7F2EA] text-[#4A3B34]" data-testid="home-page" data-v4-edition="architectural-editorial">
      {/* 01 — HERO · 40/60 Asymmetric Editorial Split (min-height: 100svh) */}
      <AsymmetricEditorialSplit
        eyebrow={isThai ? "01 — เขาใหญ่ · เดอะ เครสตัน ฮิลล์" : "01 — KHAO YAI · THE CRESTON HILL"}
        titleLines={h.hero.lines}
        lead={h.hero.lead}
        primaryCta={{ href: "#vision", label: h.hero.primary }}
        secondaryCta={{ to: to("/enquiry?interest=viewing"), label: h.hero.secondary }}
        imageSrc="/media/hero-valley.jpg?v=5"
        imageAlt={h.photograph.alt}
        imagePosition="50% 42%"
        caption={h.hero.caption}
        isThai={isThai}
        testid="home-hero"
      />

      {/* 02 — THE VISION · Reversed 50/50 Editorial Composition */}
      <ReversedEditorialSplit
        id="vision"
        eyebrow={isThai ? "02 — วิสัยทัศน์" : "02 — THE VISION"}
        heading={h.intro.statement}
        body={
          isThai
            ? `${h.intro.body1} บ้านทุกหลังออกแบบภายใต้ธีมและแนวทางสถาปัตยกรรม American Contemporary เดียวกัน เพื่อรักษาทัศนียภาพและความเป็นส่วนตัวที่ยั่งยืนของทั้งหุบเขา`
            : `${h.intro.body1} Every residence is crafted within one unified American Contemporary architectural theme, protecting the stillness, horizon, and enduring privacy of the valley.`
        }
        quote={h.intro.body2}
        cta={{ to: to("/legacy"), label: h.intro.cta, testid: "home-vision-legacy-link" }}
        secondaryCta={{
          to: to("/masterplan"),
          label: isThai ? "ชมผังแม่บท →" : "VIEW MASTERPLAN →",
          testid: "home-vision-masterplan-link",
        }}
        imageSrc="/assets/project-aerial.webp"
        imageAlt={
          isThai
            ? "ภาพถ่ายทางอากาศของหุบเขาและทะเลสาบกลางโครงการ เดอะ เครสตัน ฮิลล์ เขาใหญ่"
            : "Aerial view of The Creston Hill valley terrain and central lagoon in Khao Yai"
        }
        imagePosition="50% 48%"
        isThai={isThai}
        testid="home-intro"
      />

      {/* 03 — THE LAND · Panoramic Editorial Plate */}
      <PanoramicPhotographyPlate
        id="land"
        eyebrow={isThai ? "03 — ผืนดิน" : "03 — THE LAND"}
        heading={isThai ? "ผืนดินมาก่อน บ้านจึงตามมา" : "Land First. Then the Home."}
        stats={isThai ? "57 แปลง · 8 โซน · ปากช่อง เขาใหญ่" : "57 PRIVATE PLOTS · 8 ZONES · KHAO YAI"}
        imageSrc="/assets/estate-lake.webp"
        imageAlt={
          isThai
            ? "ผืนน้ำทะเลสาบและทิวเขาหมอกยามเช้าภายในโครงการ เดอะ เครสตัน ฮิลล์"
            : "Morning mist over the valley lagoon and natural terrain of The Creston Hill"
        }
        imagePosition="50% 52%"
        caption={
          isThai
            ? "ภูมิประเทศมาก่อน สถาปัตยกรรมตาม — คอลเลกชันที่ดินส่วนบุคคลในหุบเขาเขาใหญ่"
            : "Terrain first. Architecture follows. — Private Valley Land Collection, Khao Yai"
        }
        body={
          landSlide?.body ||
          (isThai
            ? "เริ่มต้นจากผืนดิน แปลงที่ดินในหุบเขาส่วนตัวที่คุมแนวทางสถาปัตยกรรมเดียวกันทั้งโครงการ เพื่อให้บ้านทุกหลังกลมกลืนเป็นภาพเดียวกับภูมิทัศน์เขาใหญ่"
            : "Begin with the land. Private valley plots governed by a single architectural theme so every residence belongs harmoniously to the Khao Yai landscape.")
        }
        cta={{
          to: to("/collections/land"),
          label: isThai ? "สำรวจคอลเลกชันที่ดิน →" : "DISCOVER THE LAND →",
          variant: "primary",
          testid: "home-land-cta",
        }}
        secondaryCta={{
          to: to("/masterplan"),
          label: isThai ? "ดูผังแม่บท →" : "EXPLORE MASTERPLAN →",
          testid: "home-land-masterplan-cta",
        }}
        surface="pearl"
        isThai={isThai}
        testid="home-land"
      />

      {/* 04 — ARCHITECTURAL REFERENCES · Two-Column Architectural Index (Creston I–IV) */}
      <ArchitecturalReferenceIndex
        id="architectural-references"
        eyebrow={isThai ? "04 — แบบอ้างอิงทางสถาปัตยกรรม" : "04 — ARCHITECTURAL REFERENCES"}
        heading={isThai ? "ความเป็นไปได้ ที่ถูกสร้างขึ้นจริง" : "Possibilities, Built in Place."}
        body={
          isThai
            ? "บ้านอ้างอิงที่สร้างเสร็จจริงทั้ง 4 หลัง (Creston I–IV) ไม่ใช่บ้านมาตรฐานสำหรับเลือกซื้อ แต่เป็นบทพิสูจน์ว่าสถาปัตยกรรม American Contemporary กลมกลืนกับภูมิประเทศเขาใหญ่ได้อย่างไร"
            : "Four completed architectural references (Creston I–IV) — built not as catalogue homes, but to show how American Contemporary architecture belongs to the valley."
        }
        items={residenceItems}
        note={isThai ? "ภูมิประเทศมาก่อน สถาปัตยกรรมตาม" : "Terrain first. Architecture follows."}
        cta={{
          to: to("/collections"),
          label: isThai ? "ดูแบบอ้างอิงทั้งหมด →" : "VIEW ALL REFERENCES →",
          testid: "home-references-cta",
        }}
        isThai={isThai}
        testid="home-architectural-references"
      />

      {/* MASTER 05 · EDITORIAL STATEMENT INTERLUDE (Dark Walnut #4A3B34 tonal rhythm pause) */}
      <StatementPage
        eyebrow={isThai ? "เดอะ เครสตัน ฮิลล์ · เขาใหญ่" : "THE CRESTON HILL · KHAO YAI"}
        statement={
          isThai
            ? "ที่ซึ่งธรรมชาติ หล่อหลอมชีวิตที่งดงามกว่า"
            : "Where Nature Shapes a Finer Life."
        }
        subline={
          isThai
            ? "หุบเขาอันงดงามไม่ได้เรียกร้องการครอบครอง หากแต่รอคอยความเข้าใจ ความเคารพ และการใช้ชีวิตอย่างละเมียดละไม"
            : "A rare valley does not ask to be mastered — only to be understood, respected, and lived in well."
        }
        cta={{
          to: to("/legacy"),
          label: isThai ? "อ่านปรัชญาโครงการ →" : "READ ESTATE PHILOSOPHY →",
          testid: "home-statement-legacy-cta",
        }}
        isThai={isThai}
        testid="home-editorial-statement"
      />

      {/* 05 — THE WIDER VALLEY · Panoramic Landscape & Lifestyle Composition */}
      <PanoramicPhotographyPlate
        id="valley"
        eyebrow={isThai ? "05 — หุบเขาและวิถีชีวิต" : "05 — THE WIDER VALLEY"}
        heading={isThai ? "ชีวิตที่จัดวางอย่างลงตัว" : "A Life Well Composed."}
        stats={isThai ? "วิถีชีวิต · ธรรมชาติ · ฤดูกาล" : "SANCTUARY · STILLNESS · SEASONS"}
        imageSrc="/assets/legacy-lakeside.jpg"
        imageAlt={
          isThai
            ? "บ้านพักริมทะเลสาบท่ามกลางสายหมอกและทิวเขาเขาใหญ่ ยามเช้า"
            : "Completed residences beside the still valley lake framed by misty Khao Yai ridges"
        }
        imagePosition="50% 45%"
        caption={h.photograph.quote}
        body={
          sanctuarySlide?.body ||
          (isThai
            ? "เช้าที่ห่มด้วยสายหมอกและบ่ายอันยาวนานบนระเบียงรับแสง ห่างไกลจากความเร่งรีบของเมืองใหญ่"
            : "Mornings touched by highland mist and long afternoons on sunlit terraces, removed from the urgency of the city.")
        }
        cta={{
          to: to("/lifestyles"),
          label: isThai ? "สำรวจชีวิตและแกลเลอรี →" : "EXPLORE LIFE & GALLERY →",
          testid: "home-valley-lifestyles-cta",
        }}
        surface="warm"
        isThai={isThai}
        testid="home-wider-valley"
      />

      {/* 06 — LOCATION · The Foothills of Khao Yai */}
      <TypographicStatement
        id="location"
        eyebrow={isThai ? "06 — ทำเลที่ตั้ง" : "06 — LOCATION"}
        heading={isThai ? "เชิงเขาใหญ่" : "The Foothills of Khao Yai."}
        body={
          isThai
            ? "ภูเขา ผืนดิน และวิถีชีวิต ที่ยังดำเนินไปในจังหวะเดียวกัน ห่างจากกรุงเทพมหานครเพียงราวสองชั่วโมงในหุบเขาส่วนตัวตำบลหมูสี อำเภอปากช่อง"
            : "Mountains, land, and daily rhythm moving at one measured pace — set within a secluded valley in Mu Si, Pak Chong, approximately two hours from Bangkok."
        }
        facts={locationFacts}
        imageSrc="/assets/estate-lakeside.webp"
        imageAlt={
          isThai
            ? "แนวสันเขาเขาใหญ่และทะเลสาบส่วนตัวของโครงการ เดอะ เครสตัน ฮิลล์"
            : "Wooded Khao Yai mountain ridges overlooking the valley lagoon at The Creston Hill"
        }
        cta={{
          to: to("/location"),
          label: h.location.cta,
          testid: "home-location-link",
        }}
        isThai={isThai}
        testid="home-location"
      />

      {/* 07 — PRIVATE VIEWING · Image-Led Closing Composition → Dark Walnut Corporate Footer */}
      <ClosingComposition
        id="private-viewing"
        eyebrow={isThai ? "07 — นัดหมายเข้าชมส่วนตัว" : "07 — PRIVATE VIEWING"}
        heading={isThai ? "บางสถานที่ ต้องสัมผัสด้วยตนเอง" : "Some Things Must Be Seen in Person."}
        body={
          isThai
            ? `${f.appointment.line1}${f.appointment.line2 ? ` ${f.appointment.line2}` : ""}`
            : `${f.appointment.line1}${f.appointment.line2 ? ` ${f.appointment.line2}` : ""}`
        }
        advisoryNote={advisoryNote}
        cta={{
          to: to("/enquiry?interest=viewing"),
          label: isThai ? "นัดหมายเข้าชมส่วนตัว →" : "PRIVATE VIEWING →",
          testid: "home-private-viewing-cta",
        }}
        imageSrc="/assets/footer-private-viewing.jpg"
        imageAlt={f.appointment.alt}
        isThai={isThai}
        testid="home-private-viewing"
      />
    </div>
  );
}
