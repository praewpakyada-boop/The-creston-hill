import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { useMedia } from "@/context/MediaContext";
import { useOverlayHeader } from "@/components/HeaderTone";
import { VisualSlotBadge, buildCropStyle } from "@/components/media/EditableMedia";
import Img from "@/components/Img";
import { Lines, RollingText } from "@/components/motion";
import { EDITORIAL_EASE, EDITORIAL_VIEWPORT } from "@/lib/editorialMotion";

/**
 * Full-width horizontal estate descriptor strip placed directly below restored full-bleed heroes.
 * Matches the authoritative original references (EN 06, EN 09, EN 10, EN 11).
 */
export function DescriptorStrip({ items = null, className = "" }) {
  const { lang } = useLanguage();
  const reduce = useReducedMotion();
  const isThai = lang === "th";
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const rawShift = useTransform(scrollVelocity, [-2400, 2400], [22, -22]);
  const velocityShift = useSpring(rawShift, { stiffness: 180, damping: 28, mass: 0.4 });
  const labels =
    items ||
    (isThai
      ? ["เขาใหญ่", "หุบเขาส่วนตัวอันเงียบสงบ", "ผืนดิน", "ข้อกำหนดการออกแบบ", "AMERICAN CONTEMPORARY"]
      : ["KHAO YAI", "A QUIET VALLEY ESTATE", "LAND", "GUIDELINES", "AMERICAN CONTEMPORARY"]);

  const renderGroup = (groupKey, hidden = false) => (
    <div
      key={groupKey}
      aria-hidden={hidden || undefined}
      className="flex shrink-0 items-center gap-8 pr-8 sm:gap-10 sm:pr-10"
    >
      {labels.map((label) => (
        <div key={`${groupKey}-${label}`} className="inline-flex shrink-0 items-center gap-8 sm:gap-10">
          <span
            className={`whitespace-nowrap font-editorial-sans text-[#625D58] ${
              isThai && !/^[A-Z0-9\s·-]+$/.test(label)
                ? "text-[13px] font-normal tracking-normal"
                : "text-[11px] font-normal uppercase tracking-[0.22em]"
            }`}
          >
            {label}
          </span>
          <span aria-hidden="true" className="text-[10px] text-[#C4AD8A]">
            ·
          </span>
        </div>
      ))}
    </div>
  );

  return (
    <div
      className={`w-full overflow-hidden border-b border-[#D8D0C5] bg-[#F7F2EA] ${className}`}
      data-testid="descriptor-strip"
    >
      {reduce ? (
        <div className="container-x flex flex-wrap items-center justify-center gap-x-6 gap-y-2 py-5 text-center sm:gap-x-8">
          {labels.map((label, idx) => (
            <div key={label} className="inline-flex items-center gap-6 sm:gap-8">
              <span
                className={`font-editorial-sans text-[#625D58] ${
                  isThai && !/^[A-Z0-9\s·-]+$/.test(label)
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
      ) : (
        <div
          className="relative w-full py-5"
          style={{
            WebkitMaskImage:
              "linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%)",
            maskImage:
              "linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%)",
          }}
        >
          <motion.div style={{ x: velocityShift }} className="will-change-transform">
            <div className="estate-marquee-track hover:[animation-play-state:paused]">
              <div className="flex shrink-0 items-center">
                {renderGroup("a1", false)}
                {renderGroup("a2", true)}
              </div>
              <div className="flex shrink-0 items-center" aria-hidden="true">
                {renderGroup("b1", true)}
                {renderGroup("b2", true)}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

/**
 * Fine architectural hairline section header matching original references:
 * "MATERIALS ——————————————————————————————"
 * Hairline draws smoothly left-to-right on scroll arrival.
 */
export function EditorialDividerHeader({ label, className = "" }) {
  const { lang } = useLanguage();
  const reduce = useReducedMotion();
  const isThai = lang === "th";
  return (
    <div className={`flex items-center gap-5 ${className}`}>
      <motion.p
        initial={reduce ? false : { opacity: 0, x: -10 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={EDITORIAL_VIEWPORT}
        transition={reduce ? { duration: 0 } : { duration: 0.85, ease: EDITORIAL_EASE }}
        className={`shrink-0 font-editorial-sans text-[#625D58] ${
          isThai
            ? "text-[13.5px] font-normal tracking-normal"
            : "text-[11px] font-normal uppercase tracking-[0.22em]"
        }`}
      >
        {label}
      </motion.p>
      <motion.span
        aria-hidden="true"
        initial={reduce ? false : { scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={EDITORIAL_VIEWPORT}
        transition={reduce ? { duration: 0 } : { duration: 1.15, ease: EDITORIAL_EASE, delay: 0.08 }}
        className="h-px flex-1 origin-left bg-[#D8D0C5]"
      />
    </div>
  );
}

/**
 * Restored Full-Width Photographic Hero (EN 06, EN 09, EN 10, EN 11, TH 02).
 * Keeps the top 76px header band 100% clear of any scrim/blur/background while
 * applying Bvlgari-inspired scroll-away depth parallax and masked typography rise.
 */
export function FullBleedPhotoHero({
  slotId = null,
  image,
  video = null,
  poster = null,
  alt,
  objectPosition = "50% 45%",
  eyebrow,
  lines = [],
  lead,
  primaryCta = null, // { label, to?, href?, onClick?, variant?: 'solid' | 'outline' }
  secondaryCta = null,
  bottomScrollCue = null,
  align = "bottom-left",
  compactHeadline = true,
  italicSecondLine = true,
  headlineTestId = undefined,
  minHeight = "min-h-[100svh]",
  headerTone = "light",
  videoPlaybackRate = 1,
  videoLoopMaxRatio = 1,
  testid = "restored-hero",
}) {
  useOverlayHeader(headerTone);
  const { lang, to } = useLanguage();
  const { resolveSlot } = useMedia();
  const reduce = useReducedMotion();
  const isThai = lang === "th";
  const heroRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const mediaY = useTransform(scrollYProgress, [0, 1], ["0%", "4%"]);
  const mediaScale = useTransform(scrollYProgress, [0, 1], [1, 1.03]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -34]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.22]);

  const resolved = slotId
    ? resolveSlot(slotId, lang, {
        kind: video ? "video" : undefined,
        src: video || image,
        poster: poster || (video ? image : null),
        alt,
        objectPosition,
      })
    : {
        empty: false,
        kind: video ? "video" : "image",
        src: video || image,
        alt,
        objectPosition,
        crop: null,
        poster: poster || (video ? image : null),
      };
  const hasMedia = !resolved.empty && Boolean(resolved.src);
  const mediaStyle = buildCropStyle(resolved);
  const effectivePlaybackRate =
    typeof resolved.playbackRate === "number" ? resolved.playbackRate : videoPlaybackRate;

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

  const isBottomLeft = align === "bottom-left";

  return (
    <section
      ref={heroRef}
      className={`relative flex ${minHeight} w-full ${
        isBottomLeft ? "items-end" : "items-center"
      } overflow-hidden bg-[#4A3B34] pt-[var(--header-h,85px)]`}
      data-cursor-theme="dark"
      data-testid={testid}
      data-media-slot={slotId || undefined}
    >
      {hasMedia && (
        <motion.div
          className="pointer-events-none absolute inset-0 h-full w-full will-change-transform"
          style={reduce ? undefined : { y: mediaY, scale: mediaScale }}
        >
          {resolved.kind === "video" ? (
            reduce && resolved.poster ? (
              <img
                src={resolved.poster}
                alt={resolved.alt || alt}
                style={mediaStyle}
                className="h-full w-full object-cover"
              />
            ) : (
              <video
                key={resolved.src}
                src={resolved.src}
                autoPlay={!reduce}
                muted
                loop
                playsInline
                preload="auto"
                poster={resolved.poster || undefined}
                aria-label={resolved.alt || alt}
                onLoadedMetadata={(e) => {
                  e.currentTarget.playbackRate = effectivePlaybackRate;
                }}
                onCanPlay={(e) => {
                  const v = e.currentTarget;
                  v.playbackRate = effectivePlaybackRate;
                  if (!reduce && v.paused) {
                    v.muted = true;
                    v.play().catch(() => {});
                  }
                }}
                onPlay={(e) => {
                  e.currentTarget.playbackRate = effectivePlaybackRate;
                }}
                onTimeUpdate={(e) => {
                  if (videoLoopMaxRatio < 1) {
                    const v = e.currentTarget;
                    if (v.duration && Number.isFinite(v.duration) && v.currentTime >= v.duration * videoLoopMaxRatio) {
                      v.currentTime = 0;
                    }
                  }
                }}
                style={mediaStyle}
                className="h-full w-full object-cover"
              />
            )
          ) : (
            <Img
              src={resolved.src}
              alt={resolved.alt || alt}
              priority
              sizes="100vw"
              style={mediaStyle}
              className="h-full w-full object-cover"
            />
          )}
        </motion.div>
      )}
      {hasMedia && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{
            background:
              "linear-gradient(90deg, rgba(42,32,27,0.48) 0%, rgba(42,32,27,0.20) 46%, rgba(42,32,27,0.03) 100%), linear-gradient(180deg, rgba(42,32,27,0.30) 0%, rgba(42,32,27,0) 22%)",
          }}
        />
      )}
      {slotId && <VisualSlotBadge slotId={slotId} empty={!hasMedia} position="bottom-right" />}

      <motion.div
        className={`container-x relative z-10 text-left ${
          isBottomLeft ? "pb-24 pt-12 md:pb-16 md:pt-16" : "py-16 md:py-24"
        }`}
        style={reduce ? undefined : { y: copyY, opacity: copyOpacity }}
      >
        <div className="max-w-[660px] text-[#F7F2EA]" style={{ textShadow: "0 2px 16px rgba(24,18,14,0.42)" }}>
          {eyebrow && (
            <motion.div
              className="flex items-center gap-3.5"
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={reduce ? { duration: 0 } : { duration: 0.9, ease: EDITORIAL_EASE, delay: 0.08 }}
            >
              <motion.span
                aria-hidden="true"
                initial={reduce ? false : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={reduce ? { duration: 0 } : { duration: 0.9, ease: EDITORIAL_EASE, delay: 0.1 }}
                className="block h-px w-8 shrink-0 origin-left bg-[#C4AD8A]"
              />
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
            </motion.div>
          )}

          <h1
            data-testid={headlineTestId}
            className={`${compactHeadline ? "mt-3.5" : "mt-5"} font-display font-light text-[#F7F2EA] ${
              compactHeadline
                ? isThai
                  ? "text-[clamp(22px,2.4vw,32px)] leading-[1.36] tracking-normal"
                  : "text-[clamp(20px,2.2vw,30px)] uppercase leading-[1.24] tracking-[0.08em]"
                : isThai
                  ? "text-[clamp(36px,4.4vw,56px)] leading-[1.32] tracking-normal"
                  : "text-[clamp(42px,4.8vw,64px)] uppercase leading-[1.06] tracking-[0.03em]"
            }`}
            style={{ textShadow: "0 2px 16px rgba(0,0,0,0.34)" }}
          >
            {italicSecondLine ? (
              lines.map((line, i) => (
                <motion.span
                  key={line}
                  initial={reduce ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={
                    reduce ? { duration: 0 } : { duration: 0.95, ease: EDITORIAL_EASE, delay: 0.14 + i * 0.1 }
                  }
                  className={`block ${i === 1 ? "italic font-normal" : ""}`}
                >
                  {line}
                </motion.span>
              ))
            ) : (
              <Lines lines={lines} delay={0.14} />
            )}
          </h1>

          {lead && (
            <motion.p
              initial={reduce ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={reduce ? { duration: 0 } : { duration: 1.0, ease: EDITORIAL_EASE, delay: 0.34 }}
              className={`mt-5 max-w-[44ch] text-[#F7F2EA]/95 ${
                isThai
                  ? "font-editorial-sans text-[17px] font-light leading-[1.72] tracking-normal"
                  : "font-display text-[21px] italic leading-[1.48] sm:text-[23px]"
              }`}
              style={{ textShadow: "0 1px 12px rgba(0,0,0,0.3)" }}
            >
              {lead}
            </motion.p>
          )}

          {(primaryCta || secondaryCta) && (
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={reduce ? { duration: 0 } : { duration: 0.95, ease: EDITORIAL_EASE, delay: 0.46 }}
              className="mt-8 flex flex-wrap items-center gap-3.5"
            >
              {renderBtn(primaryCta, "outline", "primary")}
              {renderBtn(secondaryCta, "outline", "secondary")}
            </motion.div>
          )}
        </div>
      </motion.div>

      {/* Borderless Bottom-Center Animated Scroll Cue (e.g. OUR ROLE + animated downward arrow) */}
      {bottomScrollCue && (
        <motion.a
          href={bottomScrollCue.href}
          data-testid={bottomScrollCue.testid}
          initial={reduce ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={reduce ? { duration: 0 } : { duration: 1.0, ease: EDITORIAL_EASE, delay: 0.4 }}
          className="group absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-2 text-[#F7F2EA]/90 transition-colors hover:text-[#F7F2EA] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F7F2EA] focus-visible:outline-offset-4 md:bottom-8"
          style={{ textShadow: "0 1px 12px rgba(0,0,0,0.45)" }}
        >
          <RollingText
            className={`font-editorial-sans ${
              isThai ? "text-[12.5px] tracking-normal" : "text-[10.5px] uppercase tracking-[0.26em]"
            }`}
          >
            {bottomScrollCue.label}
          </RollingText>
          <motion.svg
            width="16"
            height="24"
            viewBox="0 0 16 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            animate={reduce ? undefined : { y: [0, 6, 0], opacity: [0.6, 1, 0.6] }}
            transition={reduce ? undefined : { duration: 2.0, repeat: Infinity, ease: "easeInOut" }}
          >
            <line x1="8" y1="2" x2="8" y2="20" />
            <polyline points="3,15 8,21 13,15" />
          </motion.svg>
        </motion.a>
      )}
    </section>
  );
}
