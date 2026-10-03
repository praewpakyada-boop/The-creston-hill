import FastMarquee from "react-fast-marquee";
import { useLanguage } from "@/context/LanguageContext";

export default function EditorialMarquee({ items }) {
  const { lang } = useLanguage();
  return (
    <div className="hairline border-b bg-parch/60 py-6 md:py-8" data-testid="editorial-marquee">
      <FastMarquee speed={28} gradient={false} pauseOnHover>
        {items.map((item, i) => (
          <span key={`${lang}-${i}`} className="mx-8 flex items-center gap-8 md:mx-12 md:gap-12">
            <span className="whitespace-nowrap font-display text-xl font-light italic tracking-wide text-ink/70 md:text-2xl">
              {item}
            </span>
            <svg viewBox="0 0 10 10" className="h-2 w-2 shrink-0 text-gold" aria-hidden="true">
              <path d="M5 0 L10 5 L5 10 L0 5 Z" fill="currentColor" />
            </svg>
          </span>
        ))}
      </FastMarquee>
    </div>
  );
}
