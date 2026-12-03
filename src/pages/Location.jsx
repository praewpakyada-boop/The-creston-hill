import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import ChapterRail from "@/components/ChapterRail";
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
        { place: "Pak Chong town", value: "~20 min" },
        { place: "Bangkok Hospital Pak Chong", value: "25 min" },
        { place: "HomePro Khao Yai", value: "20 min" },
      ];

  const addressText = isThai
    ? "555 หมู่ 3 ต.หมูสี อ.ปากช่อง จ.นครราชสีมา 30450"
    : "555 Moo 3, Mu Si, Pak Chong, Nakhon Ratchasima 30450";

  const visitPolicy = isThai ? "ยินดีต้อนรับการเยี่ยมชม การพาชมโดยทีมงานกรุณานัดหมายล่วงหน้า" : "Visits welcome. Guided viewings by confirmed appointment.";

  const railChapters = isThai
    ? [
        { id: "location-top", label: "ทำเลที่ตั้ง" },
        { id: "getting-here", label: "การเดินทาง" },
      ]
    : [
        { id: "location-top", label: "Location" },
        { id: "getting-here", label: "Getting Here" },
      ];

  return (
    <div id="location-top" className="bg-[#F7F2EA] text-[#4A3B34]" data-testid="location-page">
      <ChapterRail side="left" chapters={railChapters} />
      {/* Full-Bleed Landscape Hero */}
      <FullBleedPhotoHero
        slotId="location.hero"
        image="/assets/estate-valley-sunset.jpg"
        alt={isThai ? "ทิวทัศน์เชิงเขาใหญ่ ณ เดอะ เครสตัน ฮิลล์" : "Misty Khao Yai foothills around The Creston Hill"}
        objectPosition="50% 42%"
        eyebrow={isThai ? "ทำเลที่ตั้ง" : "LOCATION"}
        lines={isThai ? ["หุบเขาส่วนตัว", "แห่งเขาใหญ่"] : ["IN THE FOOTHILLS", "OF KHAO YAI."]}
        bottomScrollCue={{
          label: isThai ? "การเดินทาง" : "GETTING HERE",
          href: "#getting-here",
          testid: "location-hero-directions",
        }}
        headerTone="light"
        testid="location-hero"
      />

      {/* Horizontal Editorial Descriptor Strip */}
      <DescriptorStrip />

      {/* Velaa-Inspired Travelling to The Creston Hill: Monochrome Warm-Stone Map (Left) + 1px Divided Routes (Right) */}
      <section
        id="getting-here"
        className="container-x py-24 md:py-32 lg:py-36"
        data-testid="location-getting-here"
      >
        <div className="grid grid-cols-1 items-start gap-14 lg:grid-cols-12 lg:gap-20">
          {/* Left: Monochromatic Warm-Stone Interactive Estate Map */}
          <Reveal className="lg:col-span-6">
            <div className="border border-[#D8D0C5] bg-[#EFE7DC]" data-motion-exclude="true">
              <EstateGoogleMap className="mt-0" heightClass="h-[440px] sm:h-[520px] lg:h-[580px]" />
            </div>
            <p className="mt-3.5 text-left font-editorial-sans text-[12px] leading-relaxed text-[#625D58]">
              {isThai
                ? "แผนที่แสดงตำแหน่งโดยสังเขป — ไม่ได้ยึดตามมาตราส่วนจริง กรุณาใช้ Google Maps สำหรับการนำทางแบบเลี้ยวต่อเลี้ยว"
                : "Illustrative regional map — not to scale. Use Google Maps for turn-by-turn navigation."}
            </p>
          </Reveal>

          {/* Right: Travelling to The Creston Hill + 1px Hairline Travel Blocks */}
          <Reveal delay={0.08} className="text-left lg:col-span-6">
            <p
              className={`eyebrow !text-[#625D58] ${isThai ? "!tracking-normal" : ""}`}
            >
              {isThai ? "การเดินทาง" : "GETTING HERE"}
            </p>

            <h2
              className={`mt-4 font-display font-light text-[#4A3B34] ${
                isThai
                  ? "text-[clamp(32px,3.6vw,46px)] leading-[1.35] tracking-normal"
                  : "text-[clamp(38px,4.4vw,58px)] leading-[1.06] tracking-[-0.01em]"
              }`}
            >
              {isThai ? "การเดินทางสู่ เดอะ เครสตัน ฮิลล์" : <>Travelling to <em className="italic">The Creston Hill</em></>}
            </h2>

            {/* Structured Travel Notes separated by 1px Architectural Hairlines */}
            <div className="mt-10 divide-y divide-[#D8D0C5] border-y border-[#D8D0C5]">
              <div className="py-6">
                <h3 className="font-display text-[24px] font-normal text-[#4A3B34]">
                  {isThai ? "จากกรุงเทพฯ และสนามบิน" : "From Bangkok & Airports"}
                </h3>
                <p className="mt-2.5 max-w-[50ch] font-editorial-sans text-[14.5px] leading-[1.8] text-[#625D58]">
                  {isThai
                    ? "เดินทางจากกรุงเทพฯ ราว 2 ชั่วโมง — ห่างจากท่าอากาศยานดอนเมือง 155 กม. และท่าอากาศยานสุวรรณภูมิ 179 กม."
                    : "Accessible north-east from Bangkok — 155 km from Don Mueang International Airport and 179 km from Suvarnabhumi International Airport."}
                </p>
              </div>

              <div className="py-6">
                <h3 className="font-display text-[24px] font-normal text-[#4A3B34]">
                  {isThai ? "ปากช่อง และเชิงเขาใหญ่" : "Pak Chong & Khao Yai Foothills"}
                </h3>
                <p className="mt-2.5 max-w-[50ch] font-editorial-sans text-[14.5px] leading-[1.8] text-[#625D58]">
                  {isThai
                    ? "ตั้งอยู่ในตำบลหมูสี ใกล้อุทยานแห่งชาติเขาใหญ่ ขับรถเข้าตัวเมืองปากช่องหรือโฮมโปร เขาใหญ่ ราว 20 นาที และโรงพยาบาลกรุงเทพปากช่อง 25 นาที"
                    : "Situated in Mu Si near Khao Yai National Park, within ~20 minutes of Pak Chong town, 20 minutes of HomePro Khao Yai, and 25 minutes of Bangkok Hospital Pak Chong."}
                </p>
              </div>
            </div>

            {/* Verified Travel Distances Table */}
            <dl className="mt-8 divide-y divide-[#D8D0C5] border-b border-[#D8D0C5]" data-testid="location-distances-table">
              {distances.map((row) => (
                <div key={row.place} className="flex items-baseline justify-between gap-4 py-3.5">
                  <dt className="font-editorial-sans text-[14.5px] font-normal text-[#4A3B34]">
                    {row.place}
                  </dt>
                  <dd className="shrink-0 font-display text-[19px] font-normal text-[#4A3B34] tabular-nums">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>

            {/* Address & Authorised Opening Hours */}
            <dl className="mt-6 divide-y divide-[#D8D0C5] border-b border-[#D8D0C5]">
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
                  {isThai ? "การเยี่ยมชม" : "VISITS"}
                </dt>
                <dd className="font-editorial-sans text-[14.5px] text-[#4A3B34] tabular-nums sm:col-span-9">
                  {visitPolicy}
                </dd>
              </div>
            </dl>

            <div className="mt-8">
              <a
                href={CONTACT.googleMaps}
                target="_blank"
                rel="noopener noreferrer"
                className="link-line inline-flex items-center gap-2"
                data-testid="location-open-google-maps"
              >
                <span>{isThai ? "เปิดใน Google Maps ↗" : "OPEN IN GOOGLE MAPS ↗"}</span>
              </a>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
