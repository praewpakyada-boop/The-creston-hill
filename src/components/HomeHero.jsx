import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { useMedia } from "@/context/MediaContext";
import { useOverlayHeader } from "@/components/HeaderTone";
import { VisualSlotBadge, buildCropStyle } from "@/components/media/EditableMedia";
import { Lines } from "@/components/motion";
import { EDITORIAL_EASE } from "@/lib/editorialMotion";

const HERO_POSTER = "/media/hero-valley.jpg?v=5";
const HERO_VIDEO_MP4 = "/media/hero-valley.mp4?v=5";
const LOOP_CROSSFADE_THRESHOLD_SECONDS = 0.6;
const FADE_IN_MS = 400;
const FADE_OUT_MS = 600;
const HERO_TEXT_SHADOW = { textShadow: "0 1px 12px rgba(0,0,0,0.25)" };

function detectShouldUseVideo() {
  if (typeof window === "undefined") return false;
  if (window.innerWidth < 768) return false;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return false;
  }
  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  if (connection && connection.saveData === true) {
    return false;
  }
  return true;
}

export default function HomeHero() {
  useOverlayHeader("dark");
  const { lang, t, to } = useLanguage();
  const { resolveSlot } = useMedia();
  const hero = t.home.hero;
  const isThai = lang === "th";
  const heroMedia = resolveSlot("home.hero.media", lang, {
    kind: "video",
    src: HERO_VIDEO_MP4,
    poster: HERO_POSTER,
    objectPosition: "50% 40%",
  });
  const hasHeroMedia = !heroMedia.empty && Boolean(heroMedia.src);
  const heroIsVideo = hasHeroMedia && heroMedia.kind === "video";
  const heroPosterSrc = heroIsVideo ? (heroMedia.poster || HERO_POSTER) : heroMedia.src;
  const heroMediaStyle = buildCropStyle(heroMedia);

  const heroRef = useRef(null);
  const videoRef = useRef(null);
  const loopingRef = useRef(false);
  const loopTimerRef = useRef(null);
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const mediaY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const mediaScale = useTransform(scrollYProgress, [0, 1], [1, 1.08]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -40]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.18]);

  const [allowVideo, setAllowVideo] = useState(() => detectShouldUseVideo());
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(true);
  const [posterOpaque, setPosterOpaque] = useState(true);
  const [posterDurationMs, setPosterDurationMs] = useState(FADE_OUT_MS);

  useEffect(() => {
    const update = () => {
      const next = detectShouldUseVideo();
      setAllowVideo(next);
      if (!next) {
        setPosterOpaque(true);
      }
    };

    update();
    window.addEventListener("resize", update, { passive: true });
    const mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    if (mq && mq.addEventListener) {
      mq.addEventListener("change", update);
    }

    return () => {
      window.removeEventListener("resize", update);
      if (mq && mq.removeEventListener) {
        mq.removeEventListener("change", update);
      }
      if (loopTimerRef.current) {
        window.clearTimeout(loopTimerRef.current);
      }
    };
  }, []);

  const triggerSeamlessRestart = useCallback(() => {
    const video = videoRef.current;
    if (!video || loopingRef.current) return;
    loopingRef.current = true;

    // Fade overlaid poster to opacity 1 over 400ms to conceal the shot seam.
    setPosterDurationMs(FADE_IN_MS);
    setPosterOpaque(true);

    if (loopTimerRef.current) {
      window.clearTimeout(loopTimerRef.current);
    }

    loopTimerRef.current = window.setTimeout(() => {
      const el = videoRef.current;
      if (!el) {
        loopingRef.current = false;
        return;
      }
      try {
        el.currentTime = 0;
      } catch {
        // Ignore seek errors if metadata is resetting.
      }
      const playResult = el.play();
      const finishFadeOut = () => {
        setPosterDurationMs(FADE_OUT_MS);
        setPosterOpaque(false);
        loopingRef.current = false;
      };
      if (playResult && typeof playResult.then === "function") {
        playResult.then(finishFadeOut).catch(finishFadeOut);
      } else {
        finishFadeOut();
      }
    }, FADE_IN_MS);
  }, []);

  const handleTimeUpdate = useCallback(() => {
    const video = videoRef.current;
    if (!video || paused || loopingRef.current) return;
    if (Number.isFinite(video.duration) && video.duration > 1 && video.currentTime > video.duration - LOOP_CROSSFADE_THRESHOLD_SECONDS) {
      triggerSeamlessRestart();
    }
  }, [paused, triggerSeamlessRestart]);

  const handleVideoReady = useCallback(() => {
    if (!loopingRef.current) {
      setPosterDurationMs(FADE_OUT_MS);
      setPosterOpaque(false);
    }
  }, []);

  const togglePlayback = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().then(() => setPaused(false)).catch(() => {});
    } else {
      video.pause();
      setPaused(true);
    }
  }, []);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
  }, []);

  return (
    <section
      ref={heroRef}
      className="relative flex min-h-[max(680px,100svh)] w-full items-end overflow-hidden bg-[#4A3B34] pt-[var(--header-h,85px)] md:items-center"
      data-cursor-theme="dark"
      data-testid="home-hero"
    >
      {/* Background Video & Poster with Bvlgari-inspired scroll-away depth parallax */}
      <motion.div
        className="pointer-events-none absolute inset-0 h-full w-full will-change-transform"
        style={reduce ? undefined : { y: mediaY, scale: mediaScale }}
      >
        {allowVideo && heroIsVideo && (
          <video
            key={heroMedia.src}
            ref={videoRef}
            autoPlay
            muted={muted}
            playsInline
            preload="metadata"
            poster={heroPosterSrc}
            width={1280}
            height={720}
            onCanPlay={handleVideoReady}
            onPlaying={handleVideoReady}
            onTimeUpdate={handleTimeUpdate}
            onEnded={triggerSeamlessRestart}
            aria-hidden="true"
            data-testid="hero-ambient-video"
            style={heroMediaStyle}
            className="absolute inset-0 h-full w-full object-cover"
          >
            <source src={heroMedia.src} type={heroMedia.mime || "video/mp4"} />
          </video>
        )}

        {/* Overlaid poster image or static hero photograph (falls back gracefully to Dark Walnut text-only hero when empty) */}
        {hasHeroMedia && heroPosterSrc && (
          <img
            src={heroPosterSrc}
            alt={heroMedia.alt || ""}
            width={1280}
            height={720}
            fetchPriority="high"
            decoding="async"
            draggable={false}
            aria-hidden="true"
            data-testid="hero-poster-overlay"
            style={{
              ...heroMediaStyle,
              opacity: allowVideo && heroIsVideo ? (posterOpaque ? 1 : 0) : 1,
              transitionProperty: "opacity",
              transitionDuration: `${posterDurationMs}ms`,
              transitionTimingFunction: "ease-in-out",
            }}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          />
        )}
      </motion.div>
      <VisualSlotBadge slotId="home.hero.media" empty={!hasHeroMedia} position="bottom-right" />

      {/* Independent lower-left headline readability scrim — strictly below the transparent header band */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 68% 68% at 0% 66%, rgba(74,59,52,0.82) 0%, rgba(74,59,52,0.52) 44%, rgba(74,59,52,0) 74%)",
        }}
      />

      {/* Foreground Content aligned strictly to the nav HOME left edge */}
      <motion.div
        style={reduce ? undefined : { y: copyY, opacity: copyOpacity }}
        className="relative z-10 mx-auto w-full max-w-[1440px] pb-[max(6.5rem,13svh)] pl-[max(1.5rem,env(safe-area-inset-left))] pr-[max(1.5rem,env(safe-area-inset-right))] pt-14 will-change-transform sm:px-8 md:pb-20 md:pt-16 lg:px-5 xl:px-12"
      >
        <div className="max-w-[580px] text-left">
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
              style={HERO_TEXT_SHADOW}
              className={`font-editorial-sans text-[11.5px] font-medium text-[#F5F0E3] ${
                isThai ? "leading-[1.6] tracking-normal" : "uppercase tracking-[0.22em]"
              }`}
              data-testid="home-hero-eyebrow"
            >
              {hero.eyebrow}
            </p>
          </motion.div>

          <h1
            style={HERO_TEXT_SHADOW}
            className={`mt-5 font-display font-light text-[#F5F0E3] ${
              isThai
                ? "text-[clamp(28px,3.8vw,50px)] leading-[1.45] tracking-normal"
                : "text-[clamp(34px,4.4vw,62px)] leading-[1.08] tracking-[-0.015em]"
            }`}
            data-testid="home-hero-heading"
          >
            <Lines lines={hero.lines} delay={0.14} />
          </h1>

          <motion.p
            initial={reduce ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={reduce ? { duration: 0 } : { duration: 1.0, ease: EDITORIAL_EASE, delay: 0.34 }}
            style={{ textShadow: "0 1px 14px rgba(18,14,10,0.45)" }}
            className={`mt-6 max-w-[52ch] text-[17px] font-normal leading-[1.72] text-[#FFFFFF] sm:text-[18px] ${
              isThai ? "font-editorial-sans tracking-normal" : "font-editorial-sans"
            }`}
            data-testid="home-hero-lead"
          >
            {hero.lead}
          </motion.p>

          {/* V3 Primary CTA (ดูรายละเอียด → / #vision) + Secondary Button (นัดหมายเข้าชม → /enquiry?interest=viewing) */}
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={reduce ? { duration: 0 } : { duration: 0.95, ease: EDITORIAL_EASE, delay: 0.46 }}
            className="mt-9 flex flex-wrap items-center gap-3.5"
          >
            <a
              href="#vision"
              className={`inline-flex min-h-[50px] min-w-[200px] items-center justify-center border border-[#4A3B34] bg-[#4A3B34] px-9 font-editorial-sans text-[12px] font-medium text-[#F7F2EA] transition-[background-color,border-color,transform] duration-300 ease-estate hover:-translate-y-[1.5px] hover:border-[#5D4B43] hover:bg-[#5D4B43] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F7F2EA] focus-visible:outline-offset-4 ${
                isThai ? "leading-[1.6] tracking-normal" : "uppercase tracking-[0.15em]"
              }`}
              data-testid="home-hero-primary"
            >
              <span>{hero.primary}</span>
            </a>
            <Link
              to={to("/enquiry?interest=viewing")}
              className={`inline-flex min-h-[50px] items-center justify-center border border-[#F5F0E3] bg-transparent px-7 font-editorial-sans text-[12px] font-medium text-[#F5F0E3] transition-all duration-300 ease-estate hover:-translate-y-[1.5px] hover:bg-[#F5F0E3] hover:text-[#4A3B34] ${
                isThai ? "leading-[1.6] tracking-normal" : "uppercase tracking-[0.15em]"
              }`}
              data-testid="home-hero-secondary"
            >
              <span>{hero.secondary}</span>
            </Link>
          </motion.div>
        </div>
      </motion.div>

      {/* Quiet Right-Edge Vertical Hairline Micro-Label (WV Private Monograph Style) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-10 top-1/2 z-10 hidden -translate-y-1/2 items-stretch gap-4 lg:flex xl:right-14"
      >
        <span className="w-px bg-[#F5F0E3]/40" />
        <div
          style={HERO_TEXT_SHADOW}
          className={`flex flex-col justify-center gap-2.5 font-editorial-sans text-[10.5px] font-medium text-[#F5F0E3]/90 ${
            isThai ? "tracking-[0.04em]" : "uppercase tracking-[0.24em]"
          }`}
        >
          <span>{isThai ? "ผืนดิน" : "LAND"}</span>
          <span>{isThai ? "หุบเขา" : "VALLEY"}</span>
          <span>{isThai ? "สถาปัตยกรรม" : "ARCHITECTURE"}</span>
        </div>
      </div>

      {/* Bottom Caption & Translucent Dark Glass Video Control Group */}
      <div className="absolute bottom-[max(1.75rem,env(safe-area-inset-bottom))] left-[max(1.5rem,env(safe-area-inset-left))] z-10 flex flex-col items-start gap-2.5 sm:left-8 md:left-auto md:right-8 md:items-end xl:right-12">
        <p
          className={`hidden border border-[#F5F0E3]/50 bg-[#1E1612]/25 px-3 py-1 font-editorial-sans text-[11px] font-medium text-[#F5F0E3] backdrop-blur-[8px] md:block ${
            isThai ? "leading-[1.6] tracking-normal" : "uppercase tracking-[0.2em]"
          }`}
          data-testid="home-hero-caption"
        >
          {hero.caption}
        </p>

        {allowVideo && (
          <div
            role="group"
            aria-label={isThai ? "ควบคุมวิดีโอ" : "Video controls"}
            className="inline-flex items-center gap-1 border border-[#F5F0E3]/50 bg-[#1E1612]/25 p-1 text-[#F5F0E3] backdrop-blur-[8px]"
          >
            <button
              type="button"
              onClick={togglePlayback}
              aria-label={
                paused
                  ? isThai ? "เล่น — วิดีโอพื้นหลัง" : "Play background video"
                  : isThai ? "หยุด — วิดีโอพื้นหลัง" : "Pause background video"
              }
              aria-pressed={paused}
              data-testid="hero-video-toggle"
              className="inline-flex h-10 items-center gap-2 px-3 font-editorial-sans text-[11px] font-medium uppercase tracking-[0.14em] text-[#F5F0E3] transition-colors duration-300 hover:bg-[#F5F0E3]/15 focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#F5F0E3]"
            >
              {paused ? (
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{paused ? (isThai ? "เล่น" : "PLAY") : isThai ? "หยุด" : "PAUSE"}</span>
            </button>
            <button
              type="button"
              onClick={toggleMute}
              aria-label={
                muted
                  ? isThai ? "เปิดเสียง — วิดีโอพื้นหลัง" : "Unmute background video"
                  : isThai ? "ปิดเสียง — วิดีโอพื้นหลัง" : "Mute background video"
              }
              aria-pressed={!muted}
              data-testid="hero-video-mute"
              className="inline-flex h-10 items-center gap-2 px-3 font-editorial-sans text-[11px] font-medium uppercase tracking-[0.14em] text-[#F5F0E3] transition-colors duration-300 hover:bg-[#F5F0E3]/15 focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#F5F0E3]"
            >
              {muted ? (
                <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{muted ? (isThai ? "เปิดเสียง" : "UNMUTE") : isThai ? "ปิดเสียง" : "MUTE"}</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
