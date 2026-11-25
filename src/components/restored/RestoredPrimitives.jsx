import { Link } from "react-router-dom";
import { useReducedMotion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { useMedia } from "@/context/MediaContext";
import { useOverlayHeader } from "@/components/HeaderTone";
import { VisualSlotBadge, buildCropStyle } from "@/components/media/EditableMedia";
import Img from "@/components/Img";
import { Reveal } from "@/components/motion";

/**
 * Full-width horizontal estate descriptor strip placed directly below restored full-bleed heroes.
 * Matches the authoritative original references (EN 06, EN 09, EN 10, EN 11).
 */
export function DescriptorStrip({ items = null, className = "" }) {
  const { lang } = useLanguage();
  const isThai = lang === "th";
  const labels =
    items ||
    (isThai
      ? ["เขาใหญ่", "หุบเขาส่วนตัวอันเงียบสงบ", "ผืนดิน", "ข้อกำหนดการออกแบบ", "อิสระ"]
      : ["KHAO YAI", "A QUIET VALLEY ESTATE", "LAND", "GUIDELINES", "FREEDOM"]);

  return (
    <div
      className={`w-full border-b border-[#D8D0C5] bg-[#F7F2EA] ${className}`}
      data-testid="descriptor-strip"
    >
      <div className="container-x flex flex-wrap items-center justify-center gap-x-6 gap-y-2 py-5 text-center sm:gap-x-8">
        {labels.map((label, idx) => (
          <div key={label} className="inline-flex items-center gap-6 sm:gap-8">
            <span
              className={`font-editorial-sans text-[#625D58] ${
                isThai
                  ? "text-[13px] font-normal tracking-normal"
                  : "text-[11px] font-normal uppercase tracking-[0.22em]"
              }`}
            >
              {label}
            </span>
            {idx < labels.length - 1 && (
              <span aria-hidden="true" className="text-[10px] text-[#C4AD8A]">
                ·
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Fine architectural hairline section header matching original references:
 * "MATERIALS ——————————————————————————————"
 */
export function EditorialDividerHeader({ label, className = "" }) {
  const { lang } = useLanguage();
  const isThai = lang === "th";
  return (
    <div className={`flex items-center gap-5 ${className}`}>
      <p
        className={`shrink-0 font-editorial-sans text-[#625D58] ${
          isThai
            ? "text-[13.5px] font-normal tracking-normal"
            : "text-[11px] font-normal uppercase tracking-[0.22em]"
        }`}
      >
        {label}
      </p>
      <span aria-hidden="true" className="h-px flex-1 bg-[#D8D0C5]" />
    </div>
  );
}

/**
 * Restored Full-Width Photographic Hero (EN 06, EN 09, EN 10, EN 11, TH 02).
 * Keeps the top 76px header band 100% clear of any scrim/blur/background while
 * applying a restrained lower-left readability gradient strictly behind left-aligned hero typography.
 */
export function FullBleedPhotoHero({
  slotId = null,
  image,
  alt,
  objectPosition = "50% 45%",
  eyebrow,
  lines = [],
  lead,
  primaryCta = null, // { label, to?, href?, onClick?, variant?: 'solid' | 'outline' }
  secondaryCta = null,
  minHeight = "min-h-[580px] md:min-h-[650px] lg:min-h-[680px]",
  headerTone = "light",
  testid = "restored-hero",
}) {
  useOverlayHeader(headerTone);
  const { lang, to } = useLanguage();
  const { resolveSlot } = useMedia();
  const reduce = useReducedMotion();
  const isThai = lang === "th";

  const resolved = slotId
    ? resolveSlot(slotId, lang, { src: image, alt, objectPosition })
    : { empty: false, kind: "image", src: image, alt, objectPosition, crop: null, poster: null };
  const hasMedia = !resolved.empty && Boolean(resolved.src);
  const mediaStyle = buildCropStyle(resolved);

  const renderBtn = (cta, defaultVariant = "outline", keyName = "primary") => {
    if (!cta) return null;
    const variant = cta.variant || defaultVariant;
    const baseCls =
      variant === "solid"
        ? "inline-flex min-h-[46px] items-center justify-center border border-[#4A3B34] bg-[#4A3B34] px-7 py-3 font-editorial-sans text-[11.5px] font-medium text-[#F7F2EA] transition-colors duration-200 hover:border-[#5D4B43] hover:bg-[#5D4B43] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F7F2EA] focus-visible:outline-offset-4"
        : "inline-flex min-h-[46px] items-center justify-center border border-[#F7F2EA]/75 bg-[#4A3B34]/28 px-7 py-3 font-editorial-sans text-[11.5px] font-medium text-[#F7F2EA] transition-colors duration-200 hover:border-[#F7F2EA] hover:bg-[#4A3B34]/75 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F7F2EA] focus-visible:outline-offset-4";
    const trackCls = isThai ? "text-[14px] tracking-normal" : "uppercase tracking-[0.18em]";
    const cls = `${baseCls} ${trackCls}`;

    if (cta.href) {
      return (
        <a key={keyName} href={cta.href} className={cls} data-testid={cta.testid}>
          {cta.label}
        </a>
      );
    }
    if (cta.onClick) {
      return (
        <button key={keyName} type="button" onClick={cta.onClick} className={cls} data-testid={cta.testid}>
          {cta.label}
        </button>
      );
    }
    return (
      <Link key={keyName} to={to(cta.to || "/enquiry")} className={cls} data-testid={cta.testid}>
        {cta.label}
      </Link>
    );
  };

  return (
    <section
      className={`relative flex ${minHeight} w-full items-center overflow-hidden bg-[#4A3B34] pt-[var(--header-h,85px)]`}
      data-cursor-theme="dark"
      data-testid={testid}
      data-media-slot={slotId || undefined}
    >
      {hasMedia && (
        resolved.kind === "video" ? (
          reduce && resolved.poster ? (
            <img
              src={resolved.poster}
              alt={resolved.alt || alt}
              style={mediaStyle}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <video
              key={resolved.src}
              autoPlay={!reduce}
              muted
              loop
              playsInline
              preload="metadata"
              poster={resolved.poster || undefined}
              aria-label={resolved.alt || alt}
              style={mediaStyle}
              className="absolute inset-0 h-full w-full object-cover"
            >
              <source src={resolved.src} type={resolved.mime || "video/mp4"} />
            </video>
          )
        ) : (
          <Img
            src={resolved.src}
            alt={resolved.alt || alt}
            priority
            sizes="100vw"
            style={mediaStyle}
            className="absolute inset-0 h-full w-full object-cover"
          />
        )
      )}
      {slotId && <VisualSlotBadge slotId={slotId} empty={!hasMedia} position="bottom-right" />}
      {/* Left-focused readability scrim scoped below the transparent header band */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 68% 72% at 6% 62%, rgba(42,32,26,0.72) 0%, rgba(42,32,26,0.42) 48%, rgba(42,32,26,0) 78%), linear-gradient(180deg, rgba(42,32,26,0) 42%, rgba(42,32,26,0.42) 100%)",
        }}
      />

      <div className="container-x relative z-10 py-16 text-left md:py-24">
        <Reveal className="max-w-[660px] text-[#F7F2EA]">
          {eyebrow && (
            <div className="flex items-center gap-3.5">
              <span aria-hidden="true" className="block h-px w-8 shrink-0 bg-[#C4AD8A]" />
              <p
                className={`font-editorial-sans text-[#F7F2EA]/95 ${
                  isThai
                    ? "text-[14px] font-normal tracking-normal"
                    : "text-[11px] font-normal uppercase tracking-[0.24em]"
                }`}
                style={{ textShadow: "0 1px 10px rgba(0,0,0,0.28)" }}
              >
                {eyebrow}
              </p>
            </div>
          )}

          <h1
            className={`mt-5 font-display font-light text-[#F7F2EA] ${
              isThai
                ? "text-[clamp(36px,4.4vw,56px)] leading-[1.32] tracking-normal"
                : "text-[clamp(42px,4.8vw,64px)] uppercase leading-[1.06] tracking-[0.03em]"
            }`}
            style={{ textShadow: "0 2px 16px rgba(0,0,0,0.3)" }}
          >
            {lines.map((line, i) => (
              <span key={i} className="block">
                {line}
              </span>
            ))}
          </h1>

          {lead && (
            <p
              className={`mt-5 max-w-[44ch] text-[#F7F2EA]/95 ${
                isThai
                  ? "font-editorial-sans text-[17px] font-light leading-[1.72] tracking-normal"
                  : "font-display text-[21px] italic leading-[1.48] sm:text-[23px]"
              }`}
              style={{ textShadow: "0 1px 12px rgba(0,0,0,0.3)" }}
            >
              {lead}
            </p>
          )}

          {(primaryCta || secondaryCta) && (
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              {renderBtn(primaryCta, "outline", "primary")}
              {renderBtn(secondaryCta, "outline", "secondary")}
            </div>
          )}
        </Reveal>
      </div>
    </section>
  );
}
