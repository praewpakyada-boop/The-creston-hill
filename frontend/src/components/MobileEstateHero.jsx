import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import Img from "@/components/Img";

// Mobile-only editorial opening. Uses a completed-residence photograph already
// held in the approved estate image library, not a generated architectural scene.
// Keep the existing desktop PageHero and its media behaviour untouched.
export default function MobileEstateHero() {
  const { t, to, lang } = useLanguage();
  const h = t.home.hero;

  return (
    <section className="pt-[72px] md:hidden" data-testid="home-hero-mobile">
      <figure className="relative h-[70svh] min-h-[420px] max-h-[760px] overflow-hidden bg-limestone">
        <Img
          src="/assets/type-d-photo-exterior.webp"
          alt={lang === "th" ? "ภาพถ่ายบ้านที่สร้างแล้วในเดอะ เครสตัน ฮิลล์" : "Photograph of a completed residence at The Creston Hill"}
          priority
          sizes="100vw"
          className="h-full w-full object-cover object-center"
        />
      </figure>

      <div className="bg-[#351812] px-6 py-16 text-center text-[#FAF9F6] sm:px-10 sm:py-20">
        <p className={lang === "th" ? "text-xs tracking-[0.04em] text-[#FAF9F6]/75" : "text-[11px] uppercase tracking-[0.24em] text-[#FAF9F6]/75"}>
          {h.eyebrow}
        </p>
        <h1 className={lang === "th"
          ? "mx-auto mt-7 max-w-[650px] font-['Noto_Sans_Thai'] text-[28px] font-semibold leading-[1.42] tracking-normal sm:text-[32px]"
          : "mx-auto mt-7 max-w-[650px] font-display text-[clamp(42px,10.2vw,54px)] font-light leading-[1.02] tracking-[-0.012em]"}>
          {h.lines.map((line, index) => (
            <span key={index} className="block">{line}</span>
          ))}
        </h1>
        {h.lead && <p className="mx-auto mt-7 max-w-md text-[15px] leading-[1.8] text-[#FAF9F6]/83">{h.lead}</p>}
        <div className="mt-9 flex flex-col items-center justify-center gap-5 sm:flex-row sm:gap-8">
          <Link
            to={to("/legacy")}
            className="inline-flex min-h-[48px] items-center justify-center border border-[#FAF9F6]/65 px-7 text-[12px] font-medium tracking-[0.12em] text-[#FAF9F6] transition-colors hover:bg-[#FAF9F6] hover:text-[#351812] focus-visible:outline-offset-4"
            data-testid="home-mobile-hero-primary"
          >
            {h.primary}
          </Link>
          <Link
            to={to("/enquiry")}
            className="inline-flex min-h-[44px] items-center justify-center border-b border-[#FAF9F6]/55 px-1 text-[12px] tracking-[0.1em] text-[#FAF9F6] hover:border-[#FAF9F6]"
            data-testid="home-mobile-hero-secondary"
          >
            {h.secondary}
          </Link>
        </div>
      </div>
    </section>
  );
}
