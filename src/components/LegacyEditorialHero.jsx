import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { useMedia } from "@/context/MediaContext";
import { useOverlayHeader } from "@/components/HeaderTone";
import { VisualSlotBadge } from "@/components/media/EditableMedia";

const EDITORIAL_EASE = [0.22, 1, 0.36, 1];

const DEFAULT_VIDEO = "/media/philosophy-hero-pavilion.mp4?v=1";
const DEFAULT_POSTER = "/assets/philosophy-hero-pavilion.jpg";

function isConstrainedConnection() {
  if (typeof navigator === "undefined") return false;
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  if (!conn) return false;
  if (conn.saveData) return true;
  return conn.effectiveType === "slow-2g" || conn.effectiveType === "2g";
}

function isVideoAsset(src) {
  return Boolean(src) && /\.(mp4|mov|webm|m4v)(\?.*)?$/i.test(src);
}

/**
 * THE CRESTON HILL — THE LEGACY
 * Full-viewport cinematic editorial hero (Contemporary British Vogue Editorial × Architectural Luxury).
 * - Full-bleed genuine estate footage (100svh on desktop), zero playback controls, natural daylight colour.
 * - Subtle left-to-right charcoal gradient solely for typography contrast; natural landscape stays dominant.
 * - Cormorant Garamond (400) display headline + Cormorant Garamond Italic supporting copy + Inter eyebrow (EN);
 *   Noto Sans Thai (loopless, 0 tracking, independent line breaks) on Thai routes.
 * - Respects prefers-reduced-motion, Save-Data/2G connections, and video playback failure with a source-frame poster fallback.
 */
export default function LegacyEditorialHero() {
  const { lang } = useLanguage();
  const { resolveSlot } = useMedia();
  const prefersReducedMotion = useReducedMotion();
  const isThai = lang === "th";

  // Keep transparent header in warm ivory over the full-bleed editorial hero
  useOverlayHeader("light");

  const [saveData, setSaveData] = useState(() => isConstrainedConnection());
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const videoRef = useRef(null);

  const fallbackAlt = isThai
    ? "ศาลาริมทะเลสาบ สนามหญ้าสีเขียว และทิวเขาใหญ่ในแสงธรรมชาติ ณ เดอะ เครสตัน ฮิลล์"
    : "Lakeside stone-and-timber pavilion, still estate waters and forested Khao Yai hills at The Creston Hill";

  const resolved = resolveSlot("philosophy.hero", lang, {
    src: DEFAULT_VIDEO,
    poster: DEFAULT_POSTER,
    alt: fallbackAlt,
    objectPosition: "50% 50%",
  });

  const mediaSrc = resolved.src || DEFAULT_VIDEO;
  const posterSrc = resolved.poster || DEFAULT_POSTER;
  const mediaAlt = resolved.alt || fallbackAlt;
  const wantsVideo =
    (resolved.kind === "video" || isVideoAsset(mediaSrc)) &&
    !prefersReducedMotion &&
    !saveData &&
    !videoFailed;

  useEffect(() => {
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (!conn || typeof conn.addEventListener !== "function") return undefined;
    const onChange = () => setSaveData(isConstrainedConnection());
    conn.addEventListener("change", onChange);
    return () => conn.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    setVideoReady(false);
    setVideoFailed(false);
  }, [mediaSrc]);

  useEffect(() => {
    if (!wantsVideo) return;
    const el = videoRef.current;
    if (!el) return;
    el.muted = true;
    const playPromise = el.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        // Autoplay restricted by browser/power mode — fall back cleanly to source-frame poster
        setVideoFailed(true);
      });
    }
  }, [wantsVideo, mediaSrc]);

  const eyebrow = isThai ? "เรื่องราว" : "THE LEGACY";
  const headlineLines = isThai
    ? ["ดินแดนที่ธรรมชาติ", "และกาลเวลาร่วมรังสรรค์"]
    : ["A Place Shaped", "by Nature and Time."];
  const supportingCopy = isThai
    ? "เรื่องราวของเดอะ เครสตัน ฮิลล์ คือความผูกพันระหว่างภูมิทัศน์ มรดกแห่งกาลเวลา และวิสัยทัศน์อันยั่งยืน — อาณาจักรที่ดินส่วนตัว ณ เขาใหญ่ เพื่อคุณค่าแห่งการใช้ชีวิตที่ยืนยาว"
    : "The story of The Creston Hill is one of landscape, heritage and enduring vision — a private estate in Khao Yai for a life of lasting value.";

  const headlineReveal = prefersReducedMotion
    ? { initial: false, animate: { opacity: 1, y: 0 }, transition: { duration: 0 } }
    : {
        initial: { opacity: 0, y: 18 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.82, ease: EDITORIAL_EASE },
      };

  const paragraphReveal = prefersReducedMotion
    ? { initial: false, animate: { opacity: 1, y: 0 }, transition: { duration: 0 } }
    : {
        initial: { opacity: 0, y: 14 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.82, delay: 0.34, ease: EDITORIAL_EASE },
      };

  return (
    <section
      aria-label={isThai ? "เรื่องราว — เดอะ เครสตัน ฮิลล์" : "The Legacy — The Creston Hill"}
      data-testid="legacy-hero"
      data-cursor-theme="dark"
      data-header-stable="light"
      className="relative isolate flex h-[100svh] min-h-[600px] w-full overflow-hidden bg-[#26211D] text-[#F5F1E9] md:min-h-[660px]"
    >
      <VisualSlotBadge slotId="philosophy.hero" position="bottom-right" />

      {/* Background Media Layer — Source-Video Poster Fallback + Full-Bleed Architectural Film */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-[#26211D]">
        <img
          src={posterSrc}
          alt={mediaAlt}
          loading="eager"
          decoding="async"
          fetchPriority="high"
          className="h-full w-full object-cover object-[64%_50%] brightness-[0.98] contrast-[1.02] md:object-center"
        />

        {wantsVideo && (
          <video
            ref={videoRef}
            key={mediaSrc}
            src={mediaSrc}
            poster={posterSrc}
            autoPlay
            muted
            loop
            playsInline
            controls={false}
            disablePictureInPicture
            preload="metadata"
            aria-hidden="true"
            onLoadedData={() => setVideoReady(true)}
            onCanPlay={() => setVideoReady(true)}
            onPlaying={() => setVideoReady(true)}
            onError={() => setVideoFailed(true)}
            className={`absolute inset-0 h-full w-full object-cover object-[64%_50%] brightness-[0.98] contrast-[1.02] transition-opacity duration-700 md:object-center ${
              videoReady ? "opacity-100" : "opacity-0"
            }`}
          />
        )}

        {/* Subtle Top Legibility Veil — Keeps Transparent Navigation Calm & Stable Over Sky/Canopy */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[170px]"
          style={{
            background:
              "linear-gradient(180deg, rgba(24, 21, 18, 0.42) 0%, rgba(24, 21, 18, 0.16) 56%, rgba(24, 21, 18, 0) 100%)",
          }}
        />

        {/* Subtle Left-to-Right Warm Charcoal Gradient — Only Behind Left Editorial Copy */}
        <div
          aria-hidden="true"
          className="absolute inset-0 hidden md:block"
          style={{
            background:
              "linear-gradient(90deg, rgba(24, 21, 18, 0.56) 0%, rgba(24, 21, 18, 0.36) 30%, rgba(24, 21, 18, 0.14) 54%, rgba(24, 21, 18, 0) 76%)",
          }}
        />

        {/* Mobile Bottom-Left Contrast Veil — Preserves Open Landscape Above Stacked Editorial Copy */}
        <div
          aria-hidden="true"
          className="absolute inset-0 md:hidden"
          style={{
            background:
              "linear-gradient(180deg, rgba(24, 21, 18, 0.10) 0%, rgba(24, 21, 18, 0.24) 44%, rgba(24, 21, 18, 0.64) 100%)",
          }}
        />
      </div>

      {/* Left-Aligned Editorial Composition — ~6% From Left Viewport Edge on Desktop */}
      <div className="relative z-10 flex w-full items-end pb-[clamp(3.25rem,9vh,5.5rem)] pl-[max(1.5rem,env(safe-area-inset-left))] pr-[max(1.5rem,env(safe-area-inset-right))] pt-[calc(var(--header-h,85px)+2.5rem)] sm:pl-[6vw] sm:pr-10 md:items-center md:pb-[clamp(3rem,6vh,5rem)] md:pl-[6vw] md:pt-[calc(var(--header-h,85px)+1.5rem)]">
        <div className="w-full max-w-[36rem] lg:max-w-[44rem]">
          {/* Eyebrow + Display Headline */}
          <motion.div
            initial={headlineReveal.initial}
            animate={headlineReveal.animate}
            transition={headlineReveal.transition}
          >
            <p
              className={
                isThai
                  ? "text-[13px] font-normal leading-[1.5] tracking-normal text-[#F5F1E9]/88"
                  : "text-[11px] font-medium uppercase leading-[1.4] tracking-[0.28em] text-[#F5F1E9]/88"
              }
              style={{
                fontFamily: isThai ? '"Noto Sans Thai", sans-serif' : '"Inter", sans-serif',
              }}
              data-testid="legacy-hero-eyebrow"
            >
              {eyebrow}
            </p>

            <h1
              className={
                isThai
                  ? "mt-5 font-light not-italic leading-[1.24] tracking-normal text-[#F5F1E9] text-[clamp(38px,8.5vw,52px)] md:mt-6 md:text-[clamp(46px,5.4vw,62px)] lg:text-[clamp(52px,4.5vw,74px)]"
                  : "mt-5 font-normal not-italic leading-[1.03] tracking-[-0.014em] text-[#F5F1E9] text-[clamp(48px,10vw,68px)] md:mt-6 md:text-[clamp(56px,6.4vw,76px)] lg:text-[clamp(64px,5.6vw,96px)]"
              }
              style={{
                fontFamily: isThai
                  ? '"Noto Sans Thai", sans-serif'
                  : '"Cormorant Garamond", Georgia, serif',
              }}
              data-testid="legacy-hero-title"
            >
              {headlineLines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </h1>
          </motion.div>

          {/* Editorial Supporting Copy — Enters Gracefully After Headline */}
          <motion.p
            initial={paragraphReveal.initial}
            animate={paragraphReveal.animate}
            transition={paragraphReveal.transition}
            className={
              isThai
                ? "mt-6 max-w-[36ch] text-[clamp(17px,4.4vw,20px)] font-light not-italic leading-[1.78] tracking-normal text-[#F5F1E9]/90 md:mt-7 md:text-[20px] lg:text-[22px]"
                : "mt-6 max-w-[34ch] text-[clamp(20px,5.2vw,23px)] font-normal italic leading-[1.46] tracking-[0.005em] text-[#F5F1E9]/92 md:mt-7 md:text-[clamp(22px,2.5vw,26px)] lg:text-[clamp(25px,1.85vw,29px)]"
            }
            style={{
              fontFamily: isThai
                ? '"Noto Sans Thai", sans-serif'
                : '"Cormorant Garamond", Georgia, serif',
            }}
            data-testid="legacy-hero-lead"
          >
            {supportingCopy}
          </motion.p>
        </div>
      </div>
    </section>
  );
}
