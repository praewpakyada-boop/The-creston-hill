import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { useMedia } from "@/context/MediaContext";
import { useOverlayHeader } from "@/components/HeaderTone";
import { VisualSlotBadge, buildCropStyle } from "@/components/media/EditableMedia";
import { EDITORIAL_EASE } from "@/lib/editorialMotion";

const HERO_POSTER = "/media/hero-valley.jpg?v=5";
const HERO_VIDEO_MP4 = "/media/hero-valley.mp4?v=5";
const LOOP_CROSSFADE_THRESHOLD_SECONDS = 0.6;
const FADE_IN_MS = 400;
const FADE_OUT_MS = 600;
const HERO_TEXT_SHADOW = { textShadow: "0 2px 20px rgba(24,16,12,0.34)" };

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
    objectPosition: "50% 42%",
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
  const mediaY = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);
  const mediaScale = useTransform(scrollYProgress, [0, 1], [1, 1.06]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -32]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.22]);

  const [allowVideo, setAllowVideo] = useState(() => detectShouldUseVideo());
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(true);
  const [posterOpaque, setPosterOpaque] = useState(true);
  const [posterDurationMs, setPosterDurationMs] = useState(FADE_OUT_MS);

  useEffect(() => {
    const update = () => {
      const next = detectShouldUseVideo();
      setAllowVideo(next);
      if (!next) setPosterOpaque(true);
    };

    update();
    window.addEventListener("resize", update, { passive: true });
    const mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    if (mq && mq.addEventListener) mq.addEventListener("change", update);

    return () => {
      window.removeEventListener("resize", update);
      if (mq && mq.removeEventListener) mq.removeEventListener("change", update);
      if (loopTimerRef.current) window.clearTimeout(loopTimerRef.current);
    };
  }, []);

  const triggerSeamlessRestart = useCallback(() => {
    const video = videoRef.current;
    if (!video || loopingRef.current) return;
    loopingRef.current = true;
    setPosterDurationMs(FADE_IN_MS);
    setPosterOpaque(true);

    if (loopTimerRef.current) window.clearTimeout(loopTimerRef.current);

    loopTimerRef.current = window.setTimeout(() => {
      const el = videoRef.current;
      if (!el) {
        loopingRef.current = false;
        return;
      }
      try {
        el.currentTime = 0;
      } catch {
        // Ignore seek errors while resetting metadata.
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
      className="relative flex min-h-[max(680px,100svh)] w-full flex-col justify-between overflow-hidden bg-[#4A3B34] pt-[calc(var(--header-h,85px)+24px)]"
      data-cursor-theme="dark"
      data-testid="home-hero"
    >
      {/* Full-Bleed Architectural Valley Film & Poster with subtle depth parallax */}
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

      {/* Lighter Editorial Readability Scrim (Candidate C.2 R07 — preserves valley light) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(42,31,26,0.28) 0%, rgba(42,31,26,0.10) 45%, rgba(42,31,26,0.56) 100%), radial-gradient(ellipse 56% 52% at 14% 34%, rgba(42,31,26,0.30) 0%, rgba(42,31,26,0) 70%)",
        }}
      />

      {/* Top-Left Editorial Display Headline (Roman + Italic Serif) + Restrained Text Links */}
      <motion.div
        style={reduce ? undefined : { y: copyY, opacity: copyOpacity }}
        className="relative z-10 mx-auto w-full max-w-[1440px] px-6 pt-6 will-change-transform sm:px-8 md:pt-12 lg:px-10 xl:px-12"
      >
        <div className="max-w-[760px] text-left">
          <motion.div
            className="flex items-center gap-3.5"
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={reduce ? { duration: 0 } : { duration: 0.55, ease: EDITORIAL_EASE, delay: 0.06 }}
          >
            <span aria-hidden="true" className="block h-px w-8 shrink-0 bg-[#C4AD8A]" />
            <p
              style={HERO_TEXT_SHADOW}
              className={`font-editorial-sans text-[11px] font-medium text-[#F7F3E8] ${
                isThai ? "leading-[1.6] tracking-normal" : "uppercase tracking-[0.24em]"
              }`}
              data-testid="home-hero-eyebrow"
            >
              {isThai ? "เดอะ เครสตัน ฮิลล์ · เขาใหญ่" : "THE CRESTON HILL · KHAO YAI"}
            </p>
          </motion.div>

          <motion.h1
            initial={reduce ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={reduce ? { duration: 0 } : { duration: 0.6, ease: EDITORIAL_EASE, delay: 0.14 }}
            style={HERO_TEXT_SHADOW}
            className={`mt-5 font-display font-light text-[#F7F3E8] ${
              isThai
                ? "text-[clamp(34px,4.8vw,64px)] leading-[1.32] tracking-normal"
                : "text-[clamp(48px,7vw,104px)] leading-[0.98] tracking-[-0.015em]"
            }`}
            data-testid="home-hero-heading"
          >
            {isThai ? (
              <>
                <span className="block">หยั่งรากในธรรมชาติ</span>
                <span className="block text-[#EFE7DC]">นิยามด้วยงานออกแบบ</span>
              </>
            ) : (
              <>
                <span className="block">Rooted in Nature.</span>
                <em className="block font-light italic">Defined by Design.</em>
              </>
            )}
          </motion.h1>

          {/* STILL / FORM Restrained Underlined Text CTAs */}
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={reduce ? { duration: 0 } : { duration: 0.55, ease: EDITORIAL_EASE, delay: 0.28 }}
            className="mt-8 flex flex-wrap items-center gap-x-9 gap-y-4"
          >
            <Link
              to={to("/collections/land")}
              className={`group inline-flex min-h-[44px] items-center gap-2.5 border-b border-[#F7F3E8]/75 pb-1.5 font-editorial-sans text-[11.5px] font-medium text-[#F7F3E8] transition-all duration-200 hover:border-[#F7F3E8] hover:text-[#EFE7DC] focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#F7F3E8] focus-visible:outline-offset-4 ${
                isThai ? "text-[14px] tracking-normal" : "uppercase tracking-[0.2em]"
              }`}
              data-testid="home-hero-primary"
            >
              <span>{isThai ? "ดูรายละเอียดที่ดิน" : "EXPLORE THE LAND"}</span>
              <span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-1">→</span>
            </Link>
            <Link
              to={to("/immersive")}
              className={`group inline-flex min-h-[44px] items-center gap-2.5 border-b border-[#C4AD8A]/80 pb-1.5 font-editorial-sans text-[11.5px] font-medium text-[#F7F3E8]/95 transition-all duration-200 hover:border-[#F7F3E8] hover:text-[#F7F3E8] focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#F7F3E8] focus-visible:outline-offset-4 ${
                isThai ? "text-[14px] tracking-normal" : "uppercase tracking-[0.2em]"
              }`}
              data-testid="home-hero-immersive"
            >
              <span>{isThai ? "การเดินทางผ่านหุบเขา (V4)" : "A FLIGHT THROUGH THE VALLEY"}</span>
              <span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-1">→</span>
            </Link>
            <Link
              to={to("/enquiry?interest=viewing")}
              className={`group inline-flex min-h-[44px] items-center gap-2.5 border-b border-[#F7F3E8]/45 pb-1.5 font-editorial-sans text-[11.5px] font-medium text-[#F7F3E8]/90 transition-all duration-200 hover:border-[#F7F3E8] hover:text-[#F7F3E8] focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#F7F3E8] focus-visible:outline-offset-4 ${
                isThai ? "text-[14px] tracking-normal" : "uppercase tracking-[0.2em]"
              }`}
              data-testid="home-hero-secondary"
            >
              <span>{isThai ? "นัดหมายเข้าชมส่วนตัว" : "ARRANGE A PRIVATE VIEWING"}</span>
              <span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-1">→</span>
            </Link>
          </motion.div>
        </div>
      </motion.div>

      {/* Bottom Composition: STILL/FORM Horizon Metadata Bar + Hero Lead + Azimute Controls */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 pb-[max(1.75rem,env(safe-area-inset-bottom))] pt-10 sm:px-8 lg:px-10 xl:px-12">
        <div
          className={`hidden grid-cols-4 border-y border-[#F7F3E8]/25 py-3.5 font-editorial-sans text-[10.5px] font-medium text-[#F7F3E8]/90 md:grid ${
            isThai ? "text-[12.5px] tracking-normal" : "uppercase tracking-[0.22em]"
          }`}
        >
          <span>{isThai ? "หุบเขาเขาใหญ่" : "KHAO YAI VALLEY"}</span>
          <span className="text-center">{isThai ? "ที่ดินส่วนบุคคล" : "LAND COLLECTION"}</span>
          <span className="text-center">AMERICAN CONTEMPORARY</span>
          <span className="text-right">{isThai ? "นัดหมายส่วนตัว" : "BY APPOINTMENT"}</span>
        </div>

        <div className="mt-6 grid grid-cols-1 items-end gap-5 md:grid-cols-12">
          <p
            style={HERO_TEXT_SHADOW}
            className={`font-editorial-sans text-[14.5px] leading-[1.7] text-[#F7F3E8]/92 md:col-span-6 md:col-start-4 md:text-center ${
              isThai ? "tracking-normal" : ""
            }`}
            data-testid="home-hero-lead"
          >
            {isThai
              ? "เลือกที่ดินสำหรับบ้านที่อยากสร้าง พร้อมชมแนวทางสถาปัตยกรรมของโครงการ"
              : "Land for your own home. Architecture to inspire it."}
          </p>

          <div className="flex items-center gap-2.5 md:col-span-3 md:justify-end">
            <a
              href="#vision"
              aria-label={isThai ? "เลื่อนลงเพื่อดูเนื้อหา" : "Scroll to explore"}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#F7F3E8]/45 bg-[#1E1612]/25 text-[#F7F3E8] backdrop-blur-[8px] transition-colors duration-200 hover:bg-[#F7F3E8] hover:text-[#4A3B34]"
            >
              <ArrowDown className="h-4 w-4" strokeWidth={1.4} aria-hidden="true" />
            </a>

            {allowVideo && (
              <div
                role="group"
                aria-label={isThai ? "ควบคุมวิดีโอ" : "Video controls"}
                className="inline-flex items-center gap-1 border border-[#F7F3E8]/40 bg-[#1E1612]/30 p-1 text-[#F7F3E8] backdrop-blur-[8px]"
              >
                <button
                  type="button"
                  onClick={togglePlayback}
                  aria-label={paused ? (isThai ? "เล่นวิดีโอ" : "Play background video") : (isThai ? "หยุดวิดีโอ" : "Pause background video")}
                  aria-pressed={paused}
                  data-testid="hero-video-toggle"
                  className="inline-flex h-8 items-center gap-1.5 px-2.5 font-editorial-sans text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#F7F3E8] transition-colors duration-200 hover:bg-[#F7F3E8]/15"
                >
                  {paused ? <Play className="h-3 w-3" aria-hidden="true" /> : <Pause className="h-3 w-3" aria-hidden="true" />}
                  <span className={isThai ? "normal-case tracking-normal" : ""}>{paused ? (isThai ? "เล่น" : "PLAY") : isThai ? "หยุด" : "PAUSE"}</span>
                </button>
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={muted ? (isThai ? "เสียง — เปิดเสียงวิดีโอพื้นหลัง" : "Sound — unmute background video") : (isThai ? "ปิดเสียง — ปิดเสียงวิดีโอพื้นหลัง" : "Mute — mute background video")}
                  aria-pressed={!muted}
                  data-testid="hero-video-mute"
                  className="inline-flex h-8 items-center gap-1.5 px-2.5 font-editorial-sans text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#F7F3E8] transition-colors duration-200 hover:bg-[#F7F3E8]/15"
                >
                  {muted ? <VolumeX className="h-3 w-3" aria-hidden="true" /> : <Volume2 className="h-3 w-3" aria-hidden="true" />}
                  <span className={isThai ? "normal-case tracking-normal" : ""}>{muted ? (isThai ? "เสียง" : "SOUND") : isThai ? "ปิดเสียง" : "MUTE"}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
