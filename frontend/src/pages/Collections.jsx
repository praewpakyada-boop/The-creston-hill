import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import PageHero from "@/components/PageHero";
import ResidenceCard from "@/components/ResidenceCard";
import { Reveal } from "@/components/motion";
import Img from "@/components/Img";
import { IMG, RESIDENCES } from "@/data/estate";

export default function Collections() {
  const { t, to, lang } = useLanguage();
  const r = t.residences;
  const c = r.compare.cols;
  usePageMeta(r.metaTitle, r.metaDesc, { image: "/assets/type-a-photo-exterior.webp" });

  return (
    <div data-testid="collections-page">
      <PageHero eyebrow={r.hero.eyebrow} lines={r.hero.lines} lead={r.hero.lead} testid="collections-hero" />

      {/* Land is a separate collection, not a fifth residence type */}
      <section className="py-16 md:py-32" data-testid="collections-land">
        <Link to={to("/collections/land")} className="container-x group grid items-center gap-10 lg:grid-cols-12 lg:gap-16" data-testid="collections-land-link">
          <div className="lg:col-span-7">
            <div className="relative aspect-[16/10] overflow-hidden bg-limestone">
              <Img
                src={IMG.lakeside}
                alt={lang === "th" ? "ภาพถ่ายทิวทัศน์ทะเลสาบภายในเดอะ เครสตัน ฮิลล์" : "Authentic estate lakeside landscape; no plot boundaries shown"}
                sizes="(min-width: 1024px) 58vw, 100vw"
                className="h-full w-full object-cover transition-transform duration-700 ease-estate group-hover:scale-[1.02]"
              />

            </div>
            <p className="caption mt-3">{lang === "th" ? "ภาพภูมิทัศน์ของเอสเตท ไม่ใช่แผนผังหรือขอบเขตที่ดิน" : "Estate landscape context — not a plot boundary or inventory map"}</p>
          </div>
          <div className="lg:col-span-5">
            <p className="eyebrow">{r.land.eyebrow}</p>
            <h2 className="display-lg mt-6 transition-colors duration-500 group-hover:text-bronze">{r.land.title}</h2>
            <p className="lead mt-6">{r.land.text}</p>
            <span className="link-line mt-10">{r.land.cta}</span>
          </div>
        </Link>
      </section>

      {/* Approved public collection names; detailed mappings stay fail-closed. */}
      <section className="bg-ivory py-16 md:py-28" data-testid="collections-roman-index">
        <div className="container-x">
          <p className="eyebrow">{lang === "th" ? "คอลเลกชันสถาปัตยกรรม" : "ARCHITECTURAL COLLECTIONS"}</p>
          <h2 className="display-lg mt-5">Creston I–IV</h2>
          <p className="lead mt-6 max-w-2xl">
            {lang === "th"
              ? "ชื่อคอลเลกชันทั้งสี่ได้รับการจัดแสดงแยกจากแบบบ้านในเอกสารเดิม ภาพเฉพาะคอลเลกชันและรายละเอียดเพิ่มเติมจะแสดงเมื่อยืนยันข้อมูลแล้ว"
              : "Four distinct collection references. Collection-specific photography and specifications will appear only after their source mapping is verified."}
          </p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {["I", "II", "III", "IV"].map((numeral) => (
              <Link
                key={numeral}
                to={to(`/collections/creston-${numeral.toLowerCase()}`)}
                className="group flex min-h-[116px] items-center justify-between border border-walnut/15 bg-porcelain px-6 py-7 transition-colors hover:bg-[#FAF9F6] focus-visible:outline-offset-2"
                data-testid={`collection-creston-${numeral.toLowerCase()}-link`}
              >
                <span className="font-display text-[33px] leading-none text-walnut sm:text-[37px]">Creston {numeral}</span>
                <span aria-hidden="true" className="text-xl text-walnut-soft transition-transform group-hover:translate-x-1">→</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x py-16 md:py-28" data-testid="collections-archive">
        <p className="eyebrow">{lang === "th" ? "แบบอ้างอิงในเอกสารเดิม" : "ARCHIVE ARCHITECTURAL REFERENCES"}</p>
        <p className="mt-4 max-w-2xl text-sm leading-[1.75] text-walnut-muted">{lang === "th" ? "ภาพและข้อมูล Creston A–D มาจากเอกสารอ้างอิงเดิม ไม่ใช่การจับคู่ชื่อ Creston I–IV" : "Creston A–D retain their original archive designations. They are not presented as verified equivalents of Creston I–IV."}</p>
        <div className="mt-10 grid gap-y-16 md:gap-y-28">
          {RESIDENCES.map((res, i) => (
            <Reveal key={res.key} delay={(i % 2) * 0.1} className="max-w-5xl">
              <ResidenceCard residence={res} aspect="aspect-[4/5]" sizes="(min-width: 640px) 45vw, 100vw" />
            </Reveal>
          ))}
        </div>
        <p className="mt-14 max-w-2xl text-sm leading-relaxed text-walnut-muted">{r.imageryNote}</p>
      </section>

      {/* The four types side by side — an index read across, not a spreadsheet */}
      <section className="bg-ivory py-24 md:py-32" data-testid="residences-compare">
        <div className="container-x">
          <Reveal>
            <h2 className="display-md">{r.compare.title}</h2>
          </Reveal>
          <div className="mt-12 overflow-x-auto">
            <table className="w-full min-w-[720px] border-t border-walnut/15 text-left">
              <caption className="sr-only">{r.compare.title}</caption>
              <thead>
                <tr className="eyebrow border-b border-walnut/15">
                  {[c.type, c.ref, c.area, c.storeys, c.masters, c.garage, c.staff].map((h) => (
                    <th key={h} scope="col" className="py-4 pr-6 font-medium">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {RESIDENCES.map((res) => (
                  <tr key={res.key} className="border-b border-walnut/15 text-[15px] text-walnut-soft">
                    <th scope="row" className="py-6 pr-6 font-normal">
                      <Link to={to(`/collections/${res.key}`)} className="font-display text-4xl font-light text-walnut transition-colors hover:text-bronze">
                        {res.key.toUpperCase()}
                      </Link>
                    </th>
                    <td className="py-6 pr-6">{res.code}</td>
                    <td className="py-6 pr-6 text-walnut">
                      {res.area} {t.common.sqm}
                    </td>
                    <td className="py-6 pr-6">{t.common.storeys[res.storeys]}</td>
                    <td className="py-6 pr-6">{res.masters}</td>
                    <td className="py-6 pr-6">{res.garage}</td>
                    <td className="py-6 pr-6">{res.staff}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-6 text-xs text-walnut-muted">{t.residence.specNote}</p>
        </div>
      </section>
    </div>
  );
}
