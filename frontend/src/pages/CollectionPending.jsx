import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import PageHero from "@/components/PageHero";
import { IMG } from "@/data/estate";

// Roman-numeral collections are not yet mapped to the verified archive's Type A-D.
// Do NOT alias the types, images, specifications, availability or areas by guesswork.
const REFERENCES = Object.freeze({
  "creston-i": "CRESTON I",
  "creston-ii": "CRESTON II",
  "creston-iii": "CRESTON III",
  "creston-iv": "CRESTON IV",
});

// The routes are fixed paths (no URL parameter), so App.js passes the reference in.
export default function CollectionPending({ reference: key }) {
  const { lang, to } = useLanguage();
  const title = REFERENCES[key];
  // App.jsx only creates the four explicit routes. No unknown keys are accepted.
  usePageMeta(
    title ? `${title} — The Creston Hill` : "The Creston Hill",
    lang === "th" ? "ข้อมูลคอลเลกชันรอการตรวจสอบ" : "Collection information is undergoing source verification.",
    { noindex: true, image: IMG.lakeside }
  );
  if (!title) return null;
  return (
    <div data-testid={`collection-review-${key}`}>
      <PageHero
        image={IMG.lakeside}
        eyebrow="THE COLLECTIONS"
        lines={[title]}
        lead={lang === "th" ? "รายละเอียดและภาพเฉพาะคอลเลกชันรอการยืนยันจากข้อมูลโครงการ" : "Collection-specific information and photography are pending source verification."}
        testid="collection-review-hero"
      />
      <section className="container-x border-b border-walnut/12 py-20 md:py-28">
        <p className="max-w-2xl text-[15px] leading-[1.8] text-walnut-soft">
          {lang === "th"
            ? "ยังไม่มีการยืนยันการจับคู่ CRESTON I–IV กับแบบ Type A–D จึงไม่แสดงรายละเอียดขนาดพื้นที่ สิ่งอำนวยความสะดวก หรือภาพอาคารที่อาจคลาดเคลื่อน"
            : "The CRESTON I–IV naming has not yet been reconciled with the archived Type A–D references. Areas, specifications and collection-specific images are intentionally withheld."}
        </p>
        <Link to={to("/collections")} className="link-line mt-10">
          {lang === "th" ? "กลับไปยัง THE COLLECTIONS" : "BACK TO THE COLLECTIONS"}
        </Link>
      </section>
    </div>
  );
}
