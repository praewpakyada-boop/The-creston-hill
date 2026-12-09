import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useMedia } from "@/context/MediaContext";
import { useOverlayHeader } from "@/components/HeaderTone";
import Img from "@/components/Img";
import { VisualSlotBadge, buildCropStyle } from "@/components/media/EditableMedia";
import { EDITORIAL_EASE } from "@/lib/editorialMotion";

const HERO_POSTER = "/assets/project-aerial.webp";
const HERO_POSTER = "/media/hero-valley.jpg?v=6";
const HERO_VIDEO_MP4 = "/media/hero-valley.mp4?v=7";
const LOOP_CROSSFADE_THRESHOLD_SECONDS = 0.6;
const FADE_IN_MS = 400;
const FADE_OUT_MS = 600;

function detectShouldUseVideo() {
  if (typeof window === "undefined") return false;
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
  useOverlayHeader("light");
  const { lang, t } = useLanguage();
  const copy = t.home.edition.hero;
  const { lang, t, to } = useLanguage();
  const { resolveSlot } = useMedia();
  const isThai = lang === "th";

  const heroMedia = resolveSlot("home.hero.media", lang, {
    kind: "image",
    src: HERO_POSTER,
    kind: "video",
    src: HERO_VIDEO_MP4,
    poster: HERO_POSTER,
    objectPosition: "50% 42%",
  });
  const hasHeroMedia = !heroMedia.empty && Boolean(heroMedia.src);
  const heroIsVideo = hasHeroMedia && heroMedia.kind === "video";
  const heroPosterSrc = heroIsVideo ? (heroMedia.poster || HERO_POSTER) : heroMedia.src;
  const heroMediaStyle = buildCropStyle(heroMedia);
  const effectivePlaybackRate = typeof heroMedia.playbackRate === "number" ? heroMedia.playbackRate : 1;

  const heroRef = useRef(null);
  const videoRef = useRef(null);
  const loopingRef = useRef(false);
  const loopTimerRef = useRef(null);
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const mediaY = useTransform(scrollYProgress, [0, 1], ["0%", "4%"]);
  const mediaScale = useTransform(scrollYProgress, [0, 1], [1, 1.04]);
  const barY = useTransform(scrollYProgress, [0, 0.7], [0, -18]);
  const barOpacity = useTransform(scrollYProgress, [0, 0.65], [1, 0.15]);

  const [allowVideo, setAllowVideo] = useState(() => detectShouldUseVideo());
  const [videoFailed, setVideoFailed] = useState(false);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(true);
  const [posterOpaque, setPosterOpaque] = useState(true);
  const [posterDurationMs, setPosterDurationMs] = useState(FADE_OUT_MS);

  useEffect(() => {
    setVideoFailed(false);
  }, [heroMedia.src]);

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
      el.playbackRate = effectivePlaybackRate;
      const playResult = el.play();
      const finishFadeOut = () => {
        setPosterDurationMs(FADE_OUT_MS);
        setPosterOpaque(false);
        loopingRef.current = false;
      };
      if (playResult && typeof playResult.then === "function") {
        playResult.then(finishFadeOut).catch(() => { loopingRef.current = false; setPaused(true); setPosterOpaque(true); });
      } else {
        finishFadeOut();
      }
    }, FADE_IN_MS);
  }, [effectivePlaybackRate]);

  const handleTimeUpdate = useCallback(() => {
    const video = videoRef.current;
    if (!video || paused || loopingRef.current) return;
    if (
      Number.isFinite(video.duration) &&
      video.duration > 1 &&
      video.currentTime > video.duration - LOOP_CROSSFADE_THRESHOLD_SECONDS
    ) {
      triggerSeamlessRestart();
    }
  }, [paused, triggerSeamlessRestart]);

  const handleVideoReady = useCallback(() => {
    if (!loopingRef.current) {
      setPosterDurationMs(FADE_OUT_MS);
      setPosterOpaque(false);
    }
  }, []);

  useEffect(() => {
    if (!allowVideo || !heroIsVideo || videoFailed) return;
    const el = videoRef.current;
    if (!el) return;
    el.defaultMuted = true;
    el.muted = muted;
    el.playbackRate = effectivePlaybackRate;
    if (el.readyState >= 2) {
      handleVideoReady();
    }
    const playPromise = el.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          setPaused(false);
          setPosterOpaque(false);
        })
        .catch(() => {
          setPaused(true);
        });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allowVideo, heroIsVideo, videoFailed, heroMedia.src, effectivePlaybackRate, handleVideoReady]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = effectivePlaybackRate;
    }
  }, [effectivePlaybackRate]);

  const togglePlayback = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().then(() => setPaused(false)).catch(() => {});
    } else {
      if (loopTimerRef.current) window.clearTimeout(loopTimerRef.current);
      loopingRef.current = false;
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
      className="relative h-[100svh] w-full overflow-hidden bg-[#4A3B34] lg:h-screen"
      data-testid="home-hero"
      data-media-slot="home.hero.media"
    >
      <h1 className="sr-only">
        {isThai
          ? "เดอะ เครสตัน ฮิลล์ เขาใหญ่ — ที่ดินส่วนบุคคลและสถาปัตยกรรม American Contemporary"
          : "The Creston Hill, Khao Yai — Private Valley Land & American Contemporary Architecture"}
      </h1>
      {/* Full-Frame Valley Film with Restrained 4% Cinematic Scroll Depth */}
      <motion.div
        className="pointer-events-none absolute inset-0 h-full w-full will-change-transform"
        style={reduce ? undefined : { y: mediaY, scale: mediaScale }}
      >
        {allowVideo && heroIsVideo && !videoFailed && (
          <video
            key={heroMedia.src}
            ref={videoRef}
            src={heroMedia.src}
            autoPlay
            muted={muted}
            playsInline
            preload="metadata"
            preload="auto"
            poster={heroPosterSrc}
            width={1280}
            height={720}
            onLoadedMetadata={(e) => {
              e.currentTarget.playbackRate = effectivePlaybackRate;
            }}
            onLoadedData={handleVideoReady}
            onCanPlay={handleVideoReady}
            onPlaying={(e) => {
              e.currentTarget.playbackRate = effectivePlaybackRate;
              handleVideoReady();
            }}
            onPlay={(e) => {
              e.currentTarget.playbackRate = effectivePlaybackRate;
              handleVideoReady();
            }}
            onTimeUpdate={handleTimeUpdate}
            onEnded={triggerSeamlessRestart}
            onError={() => {
              setVideoFailed(true);
              setPosterOpaque(true);
            }}
            aria-hidden="true"
            data-testid="hero-ambient-video"
            style={heroMediaStyle}
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}

        {hasHeroMedia && heroPosterSrc && (
          <Img
            priority
            sizes="100vw"
          <img
            src={heroPosterSrc}
            alt={heroMedia.alt || "The Creston Hill Khao Yai valley"}
            width={1280}
            height={720}
            fetchPriority="high"
            decoding="async"
            draggable={false}
            aria-hidden="true"
            data-testid="hero-poster-overlay"
            style={{
              ...heroMediaStyle,
              opacity: allowVideo && heroIsVideo && !videoFailed ? (posterOpaque ? 1 : 0) : 1,
              transitionProperty: "opacity",
              transitionDuration: `${posterDurationMs}ms`,
              transitionTimingFunction: "ease-in-out",
            }}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          />
        )}
      </motion.div>

      <div className="monograph-hero-shade" aria-hidden="true" />
      <div className="monograph-hero-copy" data-motion-exclude="true">
        <p className="monograph-eyebrow" data-editorial-reveal>{copy.eyebrow}</p>
        <h1 className="monograph-display" data-editorial-reveal>{copy.title}</h1>
        <p className="monograph-tagline" data-editorial-reveal>{copy.tagline}</p>
        <p className="monograph-hero-note" data-editorial-reveal>{copy.note}</p>
      </div>

      <VisualSlotBadge slotId="home.hero.media" empty={!hasHeroMedia} position="bottom-right" />

      <a href={to("/enquiry")} className="absolute bottom-56 left-6 z-30 sm:bottom-28 border border-[#F7F2EA] bg-[#4A3B34] px-6 py-3 text-[#F7F2EA]" data-testid="home-enquire-cta">{t.nav.enquire}</a>
      <VisualSlotBadge slotId="home.hero.media" empty={!hasHeroMedia} position="bottom-right" />

      {/* Centered Scroll-to-Explore Cue + Bottom-Right Video Controls */}
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={reduce ? { duration: 0 } : { duration: 0.9, ease: EDITORIAL_EASE, delay: 0.2 }}
        style={reduce ? undefined : { y: barY, opacity: barOpacity }}
        className="absolute inset-x-0 bottom-0 z-30 mx-auto w-full max-w-[1440px] px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-8 lg:px-10 xl:px-12"
      >
        <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-[1fr_auto_1fr]">
          <div aria-hidden="true" className="hidden sm:block" />

          <div className="flex justify-center">
            <a
              href="#prologue"
              href="#vision"
              data-testid="home-hero-primary"
              aria-label={isThai ? "สัมผัสประสบการณ์" : "Scroll to explore"}
              className="group inline-flex min-h-11 flex-col items-center gap-2 px-4 py-1 text-[#F7F2EA] drop-shadow-[0_1px_10px_rgba(74,59,52,0.45)] transition-opacity duration-300 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F7F2EA]"
            >
              <span
                className={`font-editorial-sans font-medium text-[#F7F2EA] ${
                  isThai ? "font-thai text-[14px] tracking-normal" : "text-[11px] uppercase tracking-[0.26em]"
                }`}
              >
                {copy.explore}
                {isThai ? "สัมผัสประสบการณ์" : "SCROLL TO EXPLORE"}
              </span>
              <motion.span
                aria-hidden="true"
                animate={reduce ? undefined : { y: [0, 6, 0], opacity: [0.55, 1, 0.55] }}
                transition={
                  reduce
                    ? undefined
                    : { duration: 2.1, repeat: Infinity, ease: "easeInOut" }
                }
                className="inline-flex flex-col items-center text-[#F7F2EA]"
              >
                <span className="block h-3.5 w-px bg-[#F7F2EA]/70 transition-colors duration-300 group-hover:bg-[#F7F2EA]" />
                <ArrowDown className="-mt-1 h-3.5 w-3.5" strokeWidth={1.35} />
              </motion.span>
            </a>
          </div>

          <div className="flex items-center justify-center sm:justify-end">
            {allowVideo && heroIsVideo && !videoFailed && (
              <div
                role="group"
                aria-label={isThai ? "ควบคุมวิดีโอ" : "Video controls"}
                className="inline-flex items-center gap-1 border border-[#F7F2EA]/40 bg-[#4A3B34]/40 p-1 text-[#F7F2EA] backdrop-blur-[8px]"
              >
                <button
                  type="button"
                  onClick={togglePlayback}
                  aria-label={paused ? (isThai ? "เล่นวิดีโอ" : "Play background video") : (isThai ? "หยุดวิดีโอ" : "Pause background video")}
                  aria-pressed={paused}
                  data-testid="hero-video-toggle"
                  className="inline-flex min-h-11 items-center gap-1.5 px-2.5 font-editorial-sans text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#F7F2EA] transition-colors duration-200 hover:bg-[#F7F2EA]/15"
                >
                  {paused ? <Play className="h-3 w-3" aria-hidden="true" /> : <Pause className="h-3 w-3" aria-hidden="true" />}
                  <span className={isThai ? "font-thai normal-case tracking-normal" : ""}>{paused ? (isThai ? "เล่น" : "PLAY") : isThai ? "หยุด" : "PAUSE"}</span>
                </button>
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={muted ? (isThai ? "เสียง — เปิดเสียงวิดีโอพื้นหลัง" : "Sound — unmute background video") : (isThai ? "ปิดเสียง — ปิดเสียงวิดีโอพื้นหลัง" : "Mute — mute background video")}
                  aria-pressed={!muted}
                  data-testid="hero-video-mute"
                  className="inline-flex min-h-11 items-center gap-1.5 px-2.5 font-editorial-sans text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#F7F2EA] transition-colors duration-200 hover:bg-[#F7F2EA]/15"
                >
                  {muted ? <VolumeX className="h-3 w-3" aria-hidden="true" /> : <Volume2 className="h-3 w-3" aria-hidden="true" />}
                  <span className={isThai ? "font-thai normal-case tracking-normal" : ""}>{muted ? (isThai ? "เสียง" : "SOUND") : isThai ? "ปิดเสียง" : "MUTE"}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
