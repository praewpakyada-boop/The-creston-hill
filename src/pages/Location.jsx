import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import { Reveal } from "@/components/motion";
import { DescriptorStrip, FullBleedPhotoHero } from "@/components/restored/RestoredPrimitives";
import EstateGoogleMap from "@/components/EstateGoogleMap";
import { CONTACT, IMG } from "@/data/estate";

export default function Location() {
  const { lang, t } = useLanguage();
  const isThai = lang === "th";
  const l = t.location;

  usePageMeta(l.metaTitle, l.metaDesc, { image: IMG.lake });

  // Verified project distances (matched against src/content/en.js connectivity & gettingHere records)
  const distances = isThai
    ? [
        { place: "ท่าอากาศยานดอนเมือง", value: "155 กม." },
        { place: "ท่าอากาศยานสุวรรณภูมิ", value: "179 กม." },
        { place: "ตัวเมืองปากช่อง", value: "~20 นาที" },
        { place: "โรงพยาบาลกรุงเทพปากช่อง", value: "25 นาที" },
        { place: "โฮมโปร เขาใหญ่", value: "20 นาที" },
      ]
    : [
        { place: "Don Mueang Airport", value: "155 km" },
        { place: "Suvarnabhumi Airport", value: "179 km" },
        { place: "Pak Chong shopping", value: "~20 min" },
        { place: "Bangkok Hospital Pak Chong", value: "25 min" },
        { place: "HomePro Khao Yai", value: "20 min" },
      ];

  const addressText = isThai
    ? "555 หมู่ 3 ต.หมูสี อ.ปากช่อง จ.นครราชสีมา 30450"
    : "555 Moo 3, Mu Si, Pak Chong, Nakhon Ratchasima 30450";

  const hoursText =
    t.common.hours?.confirmed === true && t.common.hours?.value
      ? t.common.hours.value
      : isThai
        ? "ทุกวัน 09.00–18.00 น."
        : "Daily, 09:00–18:00";

  return (
    <div className="bg-[#F7F2EA] text-[#4A3B34]" data-testid="location-page">
      {/* Restored Full-Width Landscape Hero matching EN 11 · Location@1x.png */}
      <FullBleedPhotoHero
        slotId="location.hero"
        image="/assets/estate-valley-sunset.jpg"
        alt={isThai ? "ทิวทัศน์เชิงเขาใหญ่ ณ เดอะ เครสตัน ฮิลล์ หมูสี ปากช่อง" : "Misty Khao Yai foothills around The Creston Hill in Mu Si, Pak Chong"}
        objectPosition="50% 42%"
        eyebrow={isThai ? "ทำเลที่ตั้ง" : "LOCATION"}
        lines={isThai ? ["เชิงเขาใหญ่", "หุบเขาส่วนตัวแห่งหมูสี"] : ["IN THE FOOTHILLS", "OF KHAO YAI."]}
        lead={
          isThai
            ? "หมูสี ปากช่อง ใกล้ผืนป่าเขาใหญ่ และเดินทางสะดวกทั้งจากตัวเมืองปากช่องและกรุงเทพฯ"
            : "Mu Si, Pak Chong: close to Khao Yai’s forests, and within easy reach of Pak Chong town and Bangkok."
        }
        primaryCta={{
          label: isThai ? "นัดหมายเข้าชมส่วนตัว" : "ARRANGE A PRIVATE VISIT",
          to: "/enquiry?interest=viewing",
          variant: "outline",
          testid: "location-hero-directions",
        }}
        headerTone="light"
        testid="location-hero"
      />

      {/* Restored Horizontal Editorial Descriptor Strip */}
      <DescriptorStrip />

      {/* Restored Two-Column Location Composition: Architectural Map (Left) + Distances & Address (Right) */}
      <section
        id="getting-here"
        className="container-x py-20 md:py-28 lg:py-32"
        data-testid="location-getting-here"
      >
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left: Interactive Muted Topographic Estate Map */}
          <Reveal className="lg:col-span-6">
            <EstateGoogleMap className="mt-0" heightClass="h-[420px] sm:h-[500px] lg:h-[540px]" />
            <p className="mt-3 text-left font-editorial-sans text-[12px] leading-relaxed text-[#625D58]">
              {isThai
                ? "แผนที่แสดงตำแหน่งโดยสังเขป — ไม่ได้ยึดตามมาตราส่วนจริง กรุณาใช้ Google Maps สำหรับการนำทางแบบเลี้ยวต่อเลี้ยว"
                : "Illustrative regional map — not to scale. Use Google Maps for turn-by-turn navigation."}
            </p>
          </Reveal>

          {/* Right: Getting Here + Travel Distances + Address + Hours + Google Maps */}
          <Reveal delay={0.08} className="text-left lg:col-span-6">
            <div className="flex items-center gap-3.5">
              <span aria-hidden="true" className="block h-px w-8 shrink-0 bg-[#C4AD8A]" />
              <p
                className={`font-editorial-sans text-[#625D58] ${
                  isThai ? "text-[13.5px] tracking-normal" : "text-[11px] uppercase tracking-[0.22em]"
                }`}
              >
                {isThai ? "การเดินทาง" : "GETTING HERE"}
              </p>
            </div>

            <h2
              className={`mt-5 font-display font-light text-[#4A3B34] ${
                isThai
                  ? "text-[clamp(30px,3.2vw,42px)] leading-[1.35] tracking-normal"
                  : "text-[clamp(34px,3.6vw,46px)] leading-[1.12] tracking-[-0.01em]"
              }`}
            >
              {isThai ? "สงบเป็นส่วนตัว แต่ไม่ไกลเกินเอื้อม" : "Quiet, Yet Within Reach."}
            </h2>

            {/* Fine-lined Travel Distances List */}
            <dl className="mt-8 divide-y divide-[#D8D0C5] border-y border-[#D8D0C5]" data-testid="location-distances-table">
              {distances.map((row) => (
                <div key={row.place} className="flex items-baseline justify-between gap-4 py-4">
                  <dt className="font-editorial-sans text-[15px] font-normal text-[#4A3B34]">
                    {row.place}
                  </dt>
                  <dd className="shrink-0 font-display text-[19px] font-normal text-[#4A3B34] tabular-nums">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>

            {/* Address & Authorised Opening Hours */}
            <dl className="mt-8 divide-y divide-[#D8D0C5] border-b border-[#D8D0C5]">
              <div className="grid grid-cols-1 gap-1.5 py-4 sm:grid-cols-12 sm:items-baseline">
                <dt
                  className={`font-editorial-sans text-[#625D58] sm:col-span-3 ${
                    isThai ? "text-[13px] tracking-normal" : "text-[10.5px] uppercase tracking-[0.2em]"
                  }`}
                >
                  {isThai ? "ที่อยู่" : "ADDRESS"}
                </dt>
                <dd className="font-editorial-sans text-[14.5px] text-[#4A3B34] sm:col-span-9">
                  {addressText}
                </dd>
              </div>
              <div className="grid grid-cols-1 gap-1.5 py-4 sm:grid-cols-12 sm:items-baseline">
                <dt
                  className={`font-editorial-sans text-[#625D58] sm:col-span-3 ${
                    isThai ? "text-[13px] tracking-normal" : "text-[10.5px] uppercase tracking-[0.2em]"
                  }`}
                >
                  {isThai ? "เวลาทำการ" : "HOURS"}
                </dt>
                <dd className="font-editorial-sans text-[14.5px] text-[#4A3B34] tabular-nums sm:col-span-9">
                  {hoursText}
                </dd>
              </div>
            </dl>

            <div className="mt-8">
              <a
                href={CONTACT.googleMaps}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex min-h-[46px] items-center justify-center gap-2 border border-[#D8D0C5] bg-transparent px-7 py-3 font-editorial-sans text-[#4A3B34] transition-colors duration-200 hover:border-[#4A3B34] hover:bg-[#4A3B34] hover:text-[#F7F2EA] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4A3B34] focus-visible:outline-offset-4 ${
                  isThai ? "text-[14px] tracking-normal" : "text-[11px] uppercase tracking-[0.18em]"
                }`}
                data-testid="location-google-maps-cta"
              >
                <span>{isThai ? "เปิดใน Google Maps" : "OPEN IN GOOGLE MAPS"}</span>
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
