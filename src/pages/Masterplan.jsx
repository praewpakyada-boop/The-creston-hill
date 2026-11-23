import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useReducedMotion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import { useOverlayHeader } from "@/components/HeaderTone";
import AerialExplorer, { DESTINATIONS } from "@/components/AerialExplorer";
import Img from "@/components/Img";
import { ImageReveal, Reveal } from "@/components/motion";
import { IMG } from "@/data/estate";

const MASTERPLAN_HERO_VIDEO = "/media/masterplan-valley.mp4?v=3";
const MASTERPLAN_HERO_POSTER = "/media/masterplan-valley.jpg?v=3";

export default function Masterplan() {
  const { lang, t, to } = useLanguage();
  const isThai = lang === "th";
  const reduce = useReducedMotion();
  const m = t.masterplan;
  const [params, setParams] = useSearchParams();
  const view = DESTINATIONS.some((d) => d.key === params.get("view")) ? params.get("view") : "overview";

  useOverlayHeader("light");

  const visibleHighlights = (m.highlights || []).filter(
    (item) => item && item.confirmed === true && Boolean(item.title) && Boolean(item.text),
  );
  const highlightsColsClass =
    visibleHighlights.length === 1
      ? "md:grid-cols-1"
      : visibleHighlights.length === 2
        ? "md:grid-cols-2"
        : "md:grid-cols-3";
  usePageMeta(m.metaTitle, m.metaDesc, { image: IMG.estateAerial });

  // Each destination has its own address (?view=creston), so a view can be shared or bookmarked.
  const select = (key) => setParams(key === "overview" ? {} : { view: key }, { replace: true, preventScrollReset: true });

  return (
    <div className="bg-[#F7F2EA]" data-testid="masterplan-page">
      {/* Full-Bleed Valley Masterplan Hero (<= 4 MB muted valley clip + architectural SVG outline draw-on) */}
      <section
        className="relative flex min-h-[88svh] items-end overflow-hidden bg-[#1C1612] text-[#F5F0E3]"
        data-testid="masterplan-hero"
      >
        {!reduce ? (
          <video
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster={MASTERPLAN_HERO_POSTER}
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover object-center"
            data-testid="masterplan-hero-video"
          >
            <source src={MASTERPLAN_HERO_VIDEO} type="video/mp4" />
          </video>
        ) : (
          <img
            src={MASTERPLAN_HERO_POSTER}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        )}

        {/* Overlay: Legibility radial gradient anchored bottom-left */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 65% 78% at 0% 85%, rgba(18,14,10,0.68) 0%, rgba(18,14,10,0.34) 52%, transparent 82%)",
          }}
        />

        {/* Foreground Content: Bottom-Left Editorial Block + Bottom-Right Spatial Caption */}
        <div className="container-x relative z-10 flex w-full flex-col justify-end pb-12 pt-36 lg:pb-16">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            {/* Bottom-Left Block */}
            <div className="max-w-[740px] text-left">
              <p
                className={`font-editorial-sans text-[11px] font-medium text-[#F5F0E3]/90 ${
                  isThai ? "tracking-normal" : "uppercase tracking-[0.22em]"
                }`}
                data-testid="masterplan-map-note"
              >
                {m.hero.eyebrow}
              </p>

              <h1
                className={`mt-4 font-display font-light text-[#F5F0E3] ${
                  isThai
                    ? "text-[clamp(28px,3.8vw,52px)] leading-[1.35] tracking-normal"
                    : "text-[clamp(34px,4.2vw,62px)] leading-[1.08] tracking-[-0.015em]"
                }`}
                style={{ textShadow: "0 1px 14px rgba(18,14,10,0.28)" }}
              >
                {m.hero.lines.map((line, i) => (
                  <span key={i} className="block md:whitespace-nowrap">
                    {line}
                  </span>
                ))}
              </h1>

              <p
                className={`mt-5 max-w-[48ch] font-editorial-sans text-[16px] font-normal leading-[1.65] text-[#F5F0E3]/92 sm:text-[17px] ${
                  isThai ? "tracking-normal" : ""
                }`}
              >
                {m.hero.lead}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-7">
                <a
                  href="#aerial-explorer"
                  className={`inline-flex min-h-[48px] items-center font-editorial-sans text-[11.5px] font-medium text-[#F5F0E3] underline decoration-[#F5F0E3]/45 underline-offset-8 transition-opacity duration-200 hover:opacity-80 ${
                    isThai ? "leading-[1.6] tracking-normal" : "uppercase tracking-[0.2em]"
                  }`}
                >
                  <span>{m.hero.exploreCta}</span>
                </a>

                <Link
                  to={to("/enquiry?interest=land")}
                  className={`inline-flex min-h-[48px] items-center justify-center border-0 bg-[#F5F0E3] px-8 font-editorial-sans text-[11.5px] font-medium text-[#3B2A22] transition-colors duration-200 hover:bg-[#EFE7DC] ${
                    isThai ? "leading-[1.6] tracking-normal" : "uppercase tracking-[0.2em]"
                  }`}
                >
                  <span>{t.cta.enquire}</span>
                </Link>
              </div>
            </div>

            {/* Bottom-Right Spatial Illustration Caption */}
            <p
              className={`max-w-[36ch] font-editorial-sans text-[10.5px] font-normal text-[#F5F0E3]/75 lg:text-right ${
                isThai ? "leading-[1.6] tracking-normal" : "uppercase tracking-[0.16em]"
              }`}
              data-testid="masterplan-hero-caption"
            >
              {m.hero.caption}
            </p>
          </div>
        </div>
      </section>

      {/* Masterplan Principles Band */}
      {visibleHighlights.length > 0 && (
        <section className="border-y border-[#3B2A22]/15 bg-[#EFE8D8]/75 py-20 md:py-24" data-testid="masterplan-highlights">
          <div className="container-x">
            <Reveal className="max-w-2xl text-left">
              <p className={`eyebrow !text-[#7A5E2E] ${isThai ? "!tracking-normal" : ""}`}>{m.highlightsEyebrow}</p>
              <h2 className="display-md mt-4 text-[#3B2A22]">{m.highlightsTitle}</h2>
            </Reveal>
            <ol className={`mt-10 grid grid-cols-1 border-t border-[#3B2A22]/15 ${highlightsColsClass}`}>
              {visibleHighlights.map((item, i) => (
                <Reveal
                  key={item.title}
                  as="li"
                  delay={i * 0.08}
                  className={`border-b border-[#3B2A22]/15 py-8 text-left md:border-b-0 md:px-8 md:py-10 ${
                    i === 0 ? "md:pl-0" : "md:border-l"
                  } ${i === visibleHighlights.length - 1 ? "md:pr-0" : ""}`}
                >
                  <span className="font-display text-sm text-[#7A5E2E]">{["I", "II", "III"][i] || String(i + 1)}</span>
                  <h3 className="mt-4 font-display text-[26px] font-normal leading-snug text-[#3B2A22]">{item.title}</h3>
                  <p className="mt-3 text-[15px] leading-[1.75] text-[#5A4A40]">{item.text}</p>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* The Valley Estate Aerial Explorer */}
      <section id="aerial-explorer" className="container-x py-20 md:py-28" data-testid="masterplan-destination">
        <Reveal className="mb-10 max-w-2xl text-left">
          <p className={`eyebrow !text-[#7A5E2E] ${isThai ? "!tracking-normal" : ""}`}>{m.aerial.eyebrow}</p>
          <h2 className="display-md mt-4 text-[#3B2A22]">{m.aerial.title}</h2>
        </Reveal>
        <Reveal delay={0.08}>
          <AerialExplorer active={view} onSelect={select} />
          <p className="mt-8 max-w-3xl border-t border-[#3B2A22]/15 pt-5 text-left text-sm leading-relaxed text-[#5A4A40]" data-testid="masterplan-aerial-note">
            {m.aerial.note}
          </p>
        </Reveal>
      </section>

      {/* Split Private Consultation Feature */}
      <section className="border-t border-[#3B2A22]/15 bg-[#F7F2EA]" data-testid="masterplan-archive">
        <div className="grid items-stretch lg:grid-cols-2">
          <ImageReveal className="relative min-h-[360px] overflow-hidden bg-[#3B2A22] lg:min-h-[520px]">
            <Img
              src="/assets/creston-i-exterior.jpg"
              alt={m.archive.title}
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
          </ImageReveal>

          <div className="flex items-center px-6 py-16 text-left sm:px-10 lg:px-16 lg:py-24">
            <Reveal className="max-w-md">
              <p className={`eyebrow !text-[#7A5E2E] ${isThai ? "!tracking-normal" : ""}`}>{m.archive.eyebrow}</p>
              <div className="mt-4 h-[1px] w-10 bg-[#96763B]" aria-hidden="true" />
              <h2 className="display-md mt-6 text-[#3B2A22]">{m.archive.title}</h2>
              <p className="lead mt-5 text-[#4A3A31]">{m.archive.text}</p>
              <Link
                to={to("/enquiry?interest=land")}
                className={`mt-9 inline-flex min-h-[48px] items-center justify-center bg-[#81736A] px-8 font-editorial-sans text-[12px] font-medium text-[#F7F2EA] transition-all duration-300 ease-estate hover:-translate-y-[1.5px] hover:bg-[#6E6058] ${
                  isThai ? "leading-[1.6] tracking-normal" : "uppercase tracking-[0.2em]"
                }`}
                data-testid="masterplan-request-link"
              >
                <span>{t.cta.enquire}</span>
              </Link>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
}
