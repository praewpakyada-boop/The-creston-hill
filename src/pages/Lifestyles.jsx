import { useMemo, useRef, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import Img from "@/components/Img";
import LightboxGallery from "@/components/LightboxGallery";
import { Reveal } from "@/components/motion";
import {
  DescriptorStrip,
  EditorialDividerHeader,
  FullBleedPhotoHero,
} from "@/components/restored/RestoredPrimitives";

// 100% Verified Creston Hill Project Photography (replaces temporary AI images from EN 10 reference)
const GALLERY_ROWS = [
  // Row 1: Wide (8 cols) + Square (4 cols)
  {
    src: "/assets/estate-lakeside.webp",
    span: "md:col-span-8",
    aspect: "aspect-[16/10] md:aspect-auto md:h-[420px]",
    category: "landscape",
    enCap: "Forested foothills and quiet lakeside meadow at The Creston Hill",
    thCap: "แนวสันเขาและภูมิทัศน์ผืนน้ำอันเงียบสงบ ณ เดอะ เครสตัน ฮิลล์",
  },
  {
    src: "/assets/type-a-photo-pool.webp",
    span: "md:col-span-4",
    aspect: "aspect-[4/3] md:aspect-auto md:h-[420px]",
    category: "architecture",
    enCap: "Sunlit pool terrace framed by natural stone and valley canopy",
    thCap: "ระเบียงสระว่ายน้ำรับแสงธรรมชาติท่ามกลางแนวไม้เขาใหญ่",
  },
  // Row 2: Two balanced plates (4 cols + 4 cols matching EN 10 asymmetric open margin on right)
  {
    src: "/assets/creston-iv-veranda.jpg",
    span: "md:col-span-4",
    aspect: "aspect-[4/4]",
    category: "architecture",
    enCap: "Sheltered timber veranda opening toward the morning ridge",
    thCap: "เฉลียงไม้ใต้ชายคากว้างเปิดรับวิวทิวเขา",
  },
  {
    src: "/assets/estate-valley-sunset.jpg",
    span: "md:col-span-4",
    aspect: "aspect-[4/4]",
    category: "landscape",
    enCap: "Highland light drifting across the Khao Yai valley hills",
    thCap: "แสงยามเย็นเหนือทิวเขาและหุบเขาเขาใหญ่",
  },
  // Row 3: Wide (8 cols) + Square (4 cols)
  {
    src: "/assets/lifestyle-waterfall.jpg",
    span: "md:col-span-8",
    aspect: "aspect-[16/10] md:aspect-auto md:h-[420px]",
    category: "landscape",
    enCap: "Natural limestone garden terrace and dappled afternoon shade",
    thCap: "ลานหินธรรมชาติและเงาไม้ยามบ่ายภายในโครงการ",
  },
  {
    src: "/assets/lifestyle-private-dining.webp",
    span: "md:col-span-4",
    aspect: "aspect-[4/3] md:aspect-auto md:h-[420px]",
    category: "lifestyle",
    enCap: "Warm family dining table framed by natural light",
    thCap: "โต๊ะอาหารและช่วงเวลาอันอบอุ่นของครอบครัว",
  },
  // Row 4: Wide (8 cols) + Square (4 cols)
  {
    src: "/assets/creston-iv-living-dining.jpg",
    span: "md:col-span-8",
    aspect: "aspect-[16/10] md:aspect-auto md:h-[420px]",
    category: "lifestyle",
    enCap: "Living and dining pavilion opening onto the valley garden",
    thCap: "โถงนั่งเล่นและรับประทานอาหารที่เชื่อมสู่สวนและหุบเขา",
  },
  {
    src: "/assets/type-a-photo-pavilion.webp",
    span: "md:col-span-4",
    aspect: "aspect-[4/3] md:aspect-auto md:h-[420px]",
    category: "architecture",
    enCap: "Garden pavilion and lawn at golden hour",
    thCap: "ศาลาพักผ่อนในสวนยามแสงเย็น",
  },
];

const FILTER_TABS = [
  { id: "all", en: "ALL", th: "ทั้งหมด" },
  { id: "landscape", en: "LANDSCAPE", th: "ภูมิทัศน์" },
  { id: "architecture", en: "ARCHITECTURE", th: "สถาปัตยกรรม" },
  { id: "lifestyle", en: "LIFESTYLE", th: "วิถีชีวิต" },
];

export default function Lifestyles() {
  const { lang, t } = useLanguage();
  const isThai = lang === "th";
  const a = t.amenities;
  const lb = t.lightbox;

  const [activeCategory, setActiveCategory] = useState("all");
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const triggerRefs = useRef([]);

  usePageMeta(a.metaTitle, a.metaDesc, { image: "/assets/estate-lakeside.webp" });

  // Verified Creston Hill valley triptych (Morning / Afternoon / Evening)
  const triptych = isThai
    ? [
        {
          title: "ยามเช้า",
          text: "แสงแรกค่อยๆ เคลื่อนผ่านม่านหมอกและแนวสันเขาทั่วหุบเขา",
          src: "/assets/estate-valley-sunset.jpg",
        },
        {
          title: "ยามบ่าย",
          text: "พื้นที่กว้างสำหรับเดินเล่น อ่านหนังสือ และมองผืนหญ้าเขียวขจี",
          src: "/assets/estate-lake.webp",
        },
        {
          title: "ยามเย็น",
          text: "อากาศเย็นลง แนวสันเขาอ่อนแสง และวันเวลาค่อยๆ ปิดฉากอย่างสงบ",
          src: "/assets/legacy-lakeside.jpg",
        },
      ]
    : [
        {
          title: "MORNING",
          text: "Light arrives slowly across the valley, through the mist and over the ridges.",
          src: "/assets/estate-valley-sunset.jpg",
        },
        {
          title: "AFTERNOON",
          text: "Space to walk, to read and to look out across open green land.",
          src: "/assets/estate-lake.webp",
        },
        {
          title: "EVENING",
          text: "The valley cools, the ridges soften and the day closes quietly.",
          src: "/assets/legacy-lakeside.jpg",
        },
      ];

  const filteredGallery = useMemo(
    () =>
      GALLERY_ROWS.map((item, idx) => ({ ...item, origIdx: idx })).filter(
        (item) => activeCategory === "all" || item.category === activeCategory,
      ),
    [activeCategory],
  );

  const allLightboxImages = useMemo(
    () => [
      ...triptych.map((m) => ({ src: m.src, cap: `${m.title} — ${m.text}` })),
      ...GALLERY_ROWS.map((g) => ({ src: g.src, cap: isThai ? g.thCap : g.enCap })),
    ],
    [triptych, isThai],
  );

  const openLightbox = (idx) => setLightboxIndex(idx);
  const closeLightbox = () => {
    const ret = lightboxIndex;
    setLightboxIndex(null);
    if (ret !== null) {
      window.requestAnimationFrame(() => triggerRefs.current[ret]?.focus());
    }
  };

  return (
    <div className="bg-[#F7F2EA] text-[#4A3B34]" data-testid="lifestyles-page">
      {/* Restored Full-Width Photographic Hero matching EN 10 · Lifestyle & Gallery@1x.png */}
      <FullBleedPhotoHero
        image="/assets/estate-lakeside.webp"
        alt={isThai ? "วิถีชีวิตและแกลเลอรี ณ เดอะ เครสตัน ฮิลล์ เขาใหญ่" : "Lush Khao Yai valley ridges and lakeside grounds at The Creston Hill"}
        objectPosition="50% 35%"
        eyebrow={isThai ? "ไลฟ์สไตล์และแกลเลอรี" : "LIFESTYLE & GALLERY"}
        lines={isThai ? ["วิถีชีวิต", "ที่ร้อยเรียงอย่างลงตัว"] : ["A LIFE", "WELL COMPOSED."]}
        lead={
          isThai
            ? "พื้นที่ว่าง ธรรมชาติอันงดงาม และจังหวะเวลาอันเงียบสงบ ณ เดอะ เครสตัน ฮิลล์"
            : "Space, natural beauty and the quiet luxury of time."
        }
        headerTone="light"
        testid="lifestyles-hero"
      />

      {/* Restored Horizontal Descriptor Strip */}
      <DescriptorStrip />

      {/* Section 1: Morning / Afternoon / Evening Photographic Triptych */}
      <section className="container-x py-20 md:py-24" data-testid="lifestyles-moments">
        <EditorialDividerHeader
          label={isThai ? "วันเวลาที่ดำเนินไปตามแสงของหุบเขา" : "DAYS SET BY THE VALLEY'S LIGHT"}
        />

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3 lg:gap-6">
          {triptych.map((moment, idx) => (
            <Reveal key={moment.title} delay={idx * 0.06}>
              <button
                ref={(el) => {
                  triggerRefs.current[idx] = el;
                }}
                type="button"
                onClick={() => openLightbox(idx)}
                className="group relative block aspect-[3/4] w-full overflow-hidden bg-[#4A3B34] text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4A3B34] focus-visible:outline-offset-4"
                aria-label={`${moment.title} — ${lb.openImage}`}
                data-testid={`lifestyles-moment-${idx}`}
              >
                <Img
                  src={moment.src}
                  alt={moment.title}
                  sizes="(min-width: 768px) 31vw, 100vw"
                  className="h-full w-full object-cover transition-transform duration-500 ease-estate group-hover:scale-[1.02]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(42,32,26,0) 0%, rgba(42,32,26,0.72) 100%)",
                  }}
                />
                <div className="absolute inset-x-0 bottom-0 p-7 text-[#F7F2EA]">
                  <h2
                    className={`font-display font-light text-[#F7F2EA] ${
                      isThai
                        ? "text-[26px] leading-[1.3] tracking-normal"
                        : "text-[26px] uppercase tracking-[0.06em]"
                    }`}
                  >
                    {moment.title}
                  </h2>
                  <p className="mt-2 max-w-[30ch] font-editorial-sans text-[13.5px] leading-[1.6] text-[#F7F2EA]/88">
                    {moment.text}
                  </p>
                </div>
              </button>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Section 2: Gallery Category Filters + Asymmetric Photography Grid + Lightbox */}
      <section id="gallery" className="container-x pb-24 pt-6 md:pb-32" data-testid="lifestyles-gallery">
        <EditorialDividerHeader label={isThai ? "แกลเลอรี" : "GALLERY"} />

        {/* Category Filters */}
        <div
          role="tablist"
          aria-label={isThai ? "หมวดหมู่แกลเลอรี" : "Gallery categories"}
          className="mt-8 flex flex-wrap items-center gap-2.5"
          data-testid="lifestyles-gallery-filters"
        >
          {FILTER_TABS.map((tab) => {
            const active = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(tab.id)}
                className={`min-h-[40px] border px-5 py-2 font-editorial-sans transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4A3B34] focus-visible:outline-offset-2 ${
                  isThai ? "text-[13.5px] tracking-normal" : "text-[10.5px] uppercase tracking-[0.2em]"
                } ${
                  active
                    ? "border-[#4A3B34] bg-[#4A3B34] text-[#F7F2EA]"
                    : "border-[#D8D0C5] bg-transparent text-[#625D58] hover:border-[#4A3B34] hover:text-[#4A3B34]"
                }`}
                data-testid={`gallery-filter-${tab.id}`}
              >
                {isThai ? tab.th : tab.en}
              </button>
            );
          })}
        </div>

        {/* Asymmetric Editorial Photography Grid */}
        <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-12 lg:gap-6">
          {filteredGallery.map((item) => {
            const lbIdx = triptych.length + item.origIdx;
            const cap = isThai ? item.thCap : item.enCap;
            return (
              <figure key={item.src} className={activeCategory === "all" ? item.span : "md:col-span-6"}>
                <button
                  ref={(el) => {
                    triggerRefs.current[lbIdx] = el;
                  }}
                  type="button"
                  onClick={() => openLightbox(lbIdx)}
                  aria-label={`${cap} — ${lb.openImage}`}
                  className="group relative block w-full overflow-hidden bg-[#EFE7DC] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4A3B34] focus-visible:outline-offset-4"
                  data-testid={`gallery-plate-${item.origIdx}`}
                >
                  <Img
                    src={item.src}
                    alt={cap}
                    sizes="(min-width: 768px) 60vw, 100vw"
                    className={`${activeCategory === "all" ? item.aspect : "aspect-[16/10]"} w-full object-cover transition-transform duration-500 ease-estate group-hover:scale-[1.02]`}
                  />
                </button>
              </figure>
            );
          })}
        </div>

        <p className="mt-6 text-left font-editorial-sans text-[12px] text-[#625D58]">
          {isThai
            ? "ภาพถ่ายโครงการจริง ณ เดอะ เครสตัน ฮิลล์ เขาใหญ่"
            : "Verified project photography at The Creston Hill, Khao Yai."}
        </p>
      </section>

      <LightboxGallery
        images={allLightboxImages}
        index={lightboxIndex}
        onClose={closeLightbox}
        onChange={setLightboxIndex}
      />
    </div>
  );
}
