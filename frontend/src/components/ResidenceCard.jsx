import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import Img from "@/components/Img";
import { coverOf } from "@/data/estate";

// A residence type as an editorial entry: photograph (or labelled rendering), name, area, storeys.
export default function ResidenceCard({ residence, aspect = "aspect-[3/4]", sizes = "(min-width: 1024px) 25vw, 80vw" }) {
  const { t, to } = useLanguage();
  const data = t.residencesData[residence.key];
  const cover = coverOf(residence);

  return (
    <Link to={to(`/collections/${residence.key}`)} className="group block" data-testid={`residence-card-${residence.key}`}>
      <div className={`relative overflow-hidden bg-limestone ${aspect}`}>
        <Img
          src={cover.src}
          alt={`${data.type} — ${cover.rendering ? t.common.renderingShort : t.residence.photoCaps.front}`}
          sizes={sizes}
          className="h-full w-full object-cover transition-transform duration-[1600ms] ease-estate group-hover:scale-[1.04]"
        />
        {cover.rendering && (
          <span className="absolute left-3 top-3 bg-porcelain/90 px-2.5 py-1 text-[10px] uppercase tracking-[0.2em] text-walnut-soft">
            {t.common.renderingShort}
          </span>
        )}
      </div>
      <div className="mt-5 flex items-baseline justify-between gap-4 border-b border-walnut/12 pb-4">
        <h3 className="font-display text-[28px] font-light leading-none text-walnut transition-colors duration-500 group-hover:text-bronze">
          {data.type}
        </h3>
        <p className="text-sm text-walnut-soft">
          {residence.area} {t.common.sqm}
        </p>
      </div>
      <p className="caption mt-3">
        {t.common.storeys[residence.storeys]} · {t.common.ref} {residence.code}
      </p>
    </Link>
  );
}
