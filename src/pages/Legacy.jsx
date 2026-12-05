import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import { useMedia } from "@/context/MediaContext";
import { useLegacyContent } from "@/hooks/useContent";
import usePageMeta from "@/hooks/usePageMeta";
import ChapterRail from "@/components/ChapterRail";
import { ImageReveal, Reveal, SectionReveal } from "@/components/motion";
import ParallaxFrame from "@/components/ParallaxFrame";
import { EditorialDividerHeader } from "@/components/restored/RestoredPrimitives";
import LegacyEditorialHero from "@/components/LegacyEditorialHero";
import { EditableMediaElement } from "@/components/media/EditableMedia";
import { ArchitecturalLanguageSection } from "@/pages/ArchitecturalLanguage";

export default function Legacy() {
  const { lang, t } = useLanguage();
  const { resolveSlot, visualEditMode } = useMedia();
  const { hash } = useLocation();
  const isThai = lang === "th";
  const l = t.legacy;
  const content = useLegacyContent();

  usePageMeta(l.metaTitle, l.metaDesc, { image: content.metaImage });

  useEffect(() => {
    if (!hash) return;
    const id = hash.replace(/^#/, "");
    const el = document.getElementById(id);
    if (el) {
      requestAnimationFrame(() => el.scrollIntoView({ behavior: "smooth", block: "start" }));
    }
  }, [hash]);

  const charterCards = [content.ourRole.estateCard, content.ourRole.ownerCard];

  return (
    <div id="legacy-top" className="bg-[#F7F2EA] text-[#4A3B34]" data-testid="legacy-page">
      <ChapterRail side="left" chapters={content.railChapters} />
      {/* Full-Viewport Cinematic Editorial Hero — THE LEGACY */}
      <LegacyEditorialHero />

      {/* Restored Horizontal Chapter Navigation Bar — Continuous Smooth Marquee */}
      <nav
        aria-label={content.chapterNavAriaLabel}
        className="w-full overflow-hidden border-b border-[#D8D0C5] bg-[#F7F2EA]"
        data-testid="legacy-chapter-nav"
      >
        <div
          className="relative w-full py-5"
          style={{
            WebkitMaskImage:
              "linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%)",
            maskImage:
              "linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%)",
          }}
        >
          <div className="estate-marquee-track flex w-max items-center">
            {[0, 1, 2, 3].map((copyIdx) => (
              <div
                key={`ch-group-${copyIdx}`}
                aria-hidden={copyIdx > 0 || undefined}
                className="flex shrink-0 items-center gap-8 pr-8 sm:gap-10 sm:pr-10"
              >
                {content.chapterNav.map((ch) => (
                  <div key={`${copyIdx}-${ch.id}`} className="inline-flex shrink-0 items-center gap-8 sm:gap-10">
                    <a
                      href={`#${ch.id}`}
                      tabIndex={copyIdx > 0 ? -1 : undefined}
                      className={`whitespace-nowrap font-editorial-sans text-[#625D58] transition-colors hover:text-[#4A3B34] ${
                        isThai ? "text-[13.5px] tracking-normal" : "text-[11px] uppercase tracking-[0.2em]"
                      }`}
                    >
                      {ch.label}
                    </a>
                    <span aria-hidden="true" className="text-[10px] text-[#C4AD8A]">
                      ·
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </nav>

      {/* Centered Monograph Opening Statement before Pillar I (The Land Leads) */}
      <SectionReveal
        className="w-full bg-[#F7F2EA] pt-16 pb-4 md:pt-24 md:pb-6"
        data-testid="legacy-intro-title"
      >
        <Reveal className="container-x text-center">
          <div className="mx-auto mb-5 h-px w-10 bg-[#C4AD8A]" aria-hidden="true" />
          {isThai && (
            <p className="mb-3 font-editorial-sans text-[10.5px] uppercase tracking-[0.26em] text-[#625D58]">
              {content.monographEnEyebrow}
            </p>
          )}
          <h2
            className={`mx-auto font-display font-light text-[#4A3B34] ${
              isThai
                ? "text-[clamp(28px,3.2vw,42px)] leading-[1.36] tracking-normal"
                : "text-[clamp(32px,3.8vw,50px)] leading-[1.12] tracking-[-0.01em]"
            }`}
          >
            {content.monographTitle}
          </h2>
          <div className="mx-auto mt-7 h-16 w-px bg-[#C4AD8A] md:mt-8 md:h-24" aria-hidden="true" />
        </Reveal>
      </SectionReveal>

      {/* Roman Numeral Sections I, II & III — Full-Bleed 50/50 Split Alternating Video & Editorial */}
      <div data-testid="legacy-pillars">
        {content.pillars.map((pillar, idx) => (
          <SectionReveal
            key={pillar.id}
            id={pillar.id}
            className={`grid min-h-[82svh] scroll-mt-[85px] snap-start grid-cols-1 lg:grid-cols-2 ${
              idx < content.pillars.length - 1 ? "border-b border-[#D8D0C5]" : ""
            }`}
            data-testid={`legacy-${pillar.id}`}
          >
            {/* Text Half */}
            <div
              className={`flex flex-col justify-center px-6 py-16 text-left sm:px-12 lg:px-16 xl:px-24 ${
                pillar.imgLeft ? "lg:order-2" : "lg:order-1"
              }`}
            >
              <Reveal className="max-w-[500px]">
                <p className="font-display text-[54px] font-light leading-none text-[#625D58]">
                  {pillar.roman}
                </p>
                <h2
                  className={`mt-5 font-display font-light text-[#4A3B34] ${
                    isThai
                      ? "text-[clamp(30px,3.2vw,42px)] leading-[1.35] tracking-normal"
                      : "text-[clamp(34px,3.6vw,48px)] leading-[1.12]"
                  }`}
                >
                  {pillar.lines.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </h2>
                <p className="mt-5 max-w-[44ch] font-editorial-sans text-[15px] leading-[1.82] text-[#625D58]">
                  {pillar.body}
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#D8D0C5] pt-4">
                  {pillar.tags.map((tag) => (
                    <span
                      key={tag}
                      className={`font-editorial-sans text-[#625D58] ${
                        isThai ? "text-[12.5px] tracking-normal" : "text-[10.5px] uppercase tracking-[0.18em]"
                      }`}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </Reveal>
            </div>

            {/* Full-Bleed Edge-to-Edge Video Half (Right for I & III, Left for II) */}
            {(() => {
              const pMedia = resolveSlot(pillar.slotId, lang, { src: pillar.img, alt: pillar.lines.join(" ") });
              if (pMedia.empty && !visualEditMode) return null;
              return (
                <ImageReveal
                  delay={0.08}
                  className={`relative min-h-[54svh] w-full overflow-hidden bg-[#2E2520] lg:min-h-[82svh] ${
                    pillar.imgLeft ? "lg:order-1" : "lg:order-2"
                  }`}
                >
                  <ParallaxFrame className="h-full w-full" range={6}>
                    <EditableMediaElement
                      slotId={pillar.slotId}
                      fallbackSrc={pillar.img}
                      fallbackPoster={pillar.poster}
                      fallbackAlt={pillar.lines.join(" ")}
                      sizes="(min-width: 1024px) 50vw, 100vw"
                      className={`h-full w-full object-cover ${pillar.filterClassName || ""}`}
                    />
                  </ParallaxFrame>
                </ImageReveal>
              );
            })()}
          </SectionReveal>
        ))}
      </div>

      {/* Sculpted Project vs. Landowner Responsibility Charter — Positioned Directly After Pillar III */}
      <SectionReveal
        id="our-role"
        className="relative flex min-h-[85svh] scroll-mt-24 snap-start flex-col justify-center overflow-hidden border-t border-[#D8D0C5] bg-gradient-to-b from-[#F7F2EA] via-[#F3ECE2] to-[#F7F2EA] py-20 md:py-28"
        data-testid="legacy-our-role"
      >
        {/* Philosophy Signature Motif: Classical Arch & Golden-Ratio Proportion Curves */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 720"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.42]"
        >
          <path d="M 380 720 L 380 340 A 340 340 0 0 1 1060 340 L 1060 720" stroke="#C4AD8A" strokeWidth="0.85" />
          <path d="M 460 720 L 460 340 A 260 260 0 0 1 980 340 L 980 720" stroke="#D8D0C5" strokeWidth="0.75" strokeDasharray="4 7" />
          <line x1="720" y1="0" x2="720" y2="720" stroke="#D8D0C5" strokeWidth="0.65" />
          <circle cx="720" cy="340" r="140" stroke="#D8D0C5" strokeWidth="0.65" />
        </svg>

        <div className="container-x relative">
          <EditorialDividerHeader label={content.ourRole.dividerLabel} />

          <Reveal className="mt-8 text-left">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="block h-px w-7 bg-[#C4AD8A]" />
              <p className={`eyebrow !text-[#625D58] ${isThai ? "!tracking-normal" : ""}`}>
                {content.ourRole.eyebrow}
              </p>
            </div>
            <h2
              className={`mt-4 font-display font-light text-[#4A3B34] ${
                isThai
                  ? "text-[clamp(28px,3.2vw,40px)] leading-[1.35] tracking-normal"
                  : "text-[clamp(32px,3.5vw,46px)] leading-[1.14]"
              }`}
            >
              {content.ourRole.heading}
            </h2>
          </Reveal>

          <div className="mt-12 grid grid-cols-1 gap-7 lg:grid-cols-2 lg:gap-9">
            {charterCards.map((card, cardIdx) => (
              <Reveal
                key={card.id}
                delay={cardIdx * 0.08}
                className="group border border-[#D8D0C5] bg-gradient-to-br from-[#F3ECE2] via-[#EFE7DC] to-[#EAE0D2] p-2 shadow-[0_32px_80px_-42px_rgba(74,59,52,0.26)] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-[#C4AD8A]"
              >
                <div className="flex h-full flex-col border border-[#D8D0C5]/80 bg-[#F7F2EA]/90 p-7 text-left sm:p-9">
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-display text-[36px] font-light leading-none text-[#C4AD8A] transition-colors duration-400 group-hover:text-[#4A3B34]">
                      {card.roman}
                    </span>
                    <span
                      className={`font-editorial-sans text-[#625D58] ${
                        isThai ? "text-[12px] tracking-normal" : "text-[10px] uppercase tracking-[0.22em]"
                      }`}
                    >
                      {card.badge}
                    </span>
                  </div>
                  <span
                    aria-hidden="true"
                    className="mt-4 block h-px w-10 bg-[#C4AD8A] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:w-16"
                  />
                  <h3
                    className={`mt-5 font-display font-light text-[#4A3B34] ${
                      isThai ? "text-[26px] leading-[1.35] tracking-normal" : "text-[30px] leading-[1.2]"
                    }`}
                  >
                    {card.title}
                  </h3>
                  <ul className="mt-6 divide-y divide-[#D8D0C5]/80 border-y border-[#D8D0C5]/80">
                    {card.items.map((item) => (
                      <li key={item} className="flex items-start gap-3 py-4 font-editorial-sans text-[14.5px] leading-[1.7] text-[#4A3B34]/90">
                        <span aria-hidden="true" className="mt-2.5 block h-px w-3 shrink-0 bg-[#C4AD8A]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </SectionReveal>

      {/* Moved Misty Forest Ridgeline Cinema Interlude — Positioned Between Our Role and Architectural Language */}
      <SectionReveal
        y={0}
        className="relative w-full overflow-hidden border-y border-[#D8D0C5] bg-[#2E2520]"
        data-cursor-theme="dark"
        data-testid="legacy-valley-interlude"
      >
        <ImageReveal y={10} scale={1.015} className="relative aspect-[16/9] w-full md:max-h-[82svh]">
          <video
            src={content.valleyInterlude.src}
            poster={content.valleyInterlude.poster}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            ref={(el) => {
              if (el) el.playbackRate = content.valleyInterlude.playbackRate;
            }}
            aria-label={content.valleyInterlude.alt}
            className="h-full w-full object-cover object-center !filter-none"
          />
        </ImageReveal>
      </SectionReveal>

      {/* Section IV: Full Architectural Language (Arch Portal, Materials 3x2 Grid & Four Principles) */}
      <ArchitecturalLanguageSection embedded />
    </div>
  );
}
