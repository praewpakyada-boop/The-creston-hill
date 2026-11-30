import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { Link } from "react-router-dom";
import { useReducedMotion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { useMedia } from "@/context/MediaContext";
import { useOverlayHeader } from "@/components/HeaderTone";
import { VisualSlotBadge, buildCropStyle } from "@/components/media/EditableMedia";
import { EgretGuide } from "@/components/immersive/EgretGuide";

const HERO_POSTER = "/media/hero-valley.jpg?v=5";
const HERO_VIDEO_MP4 = "/media/hero-valley.mp4?v=5";
const LOOP_CROSSFADE_THRESHOLD_SECONDS = 0.6;
const FADE_IN_MS = 400;
const FADE_OUT_MS = 600;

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
  useOverlayHeader("light");
  const { lang, to } = useLanguage();
  const { resolveSlot } = useMedia();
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

  const videoRef = useRef(null);
  const motionRef = useRef({ progress: 0.2, pointerX: 0, pointerY: 0 });
  const loopingRef = useRef(false);
  const loopTimerRef = useRef(null);
  const reduce = useReducedMotion();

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

  const handleMouseMove = useCallback((e) => {
    motionRef.current.pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
    motionRef.current.pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
  }, []);

  return (
    <section
      onMouseMove={handleMouseMove}
      className="relative h-[100svh] w-full overflow-hidden bg-[#4A3B34] lg:h-screen"
      data-testid="home-hero"
    >
      {/* Full-Frame Valley Film — Opens Immediately at 100vw x 100vh (Zero Minimization) */}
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
            opacity: allowVideo && heroIsVideo ? (posterOpaque ? 1 : 0) : 1,
            transitionProperty: "opacity",
            transitionDuration: `${posterDurationMs}ms`,
            transitionTimingFunction: "ease-in-out",
          }}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        />
      )}

      {/* Living 3D White Egret Gliding Across the Full-Frame Valley Sky */}
      <div className="pointer-events-none absolute inset-0 z-20 hidden lg:block">
        <EgretGuide motionRef={motionRef} mode="homeEntrance" reducedMotion={Boolean(reduce)} />
      </div>

      {/* Subtle Bottom Readability Gradient ONLY */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-44"
        style={{
          background: "linear-gradient(180deg, rgba(74,59,52,0) 0%, rgba(74,59,52,0.52) 100%)",
        }}
      />

      <VisualSlotBadge slotId="home.hero.media" empty={!hasHeroMedia} position="bottom-right" />

      {/* Clean Bottom Horizon Bar + Video Controls */}
      <div className="absolute inset-x-0 bottom-0 z-30 mx-auto w-full max-w-[1440px] px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-8 lg:px-10 xl:px-12">
        <div
          className={`hidden grid-cols-4 border-y border-[#F7F2EA]/30 py-3 font-editorial-sans text-[10.5px] font-medium text-[#F7F2EA]/92 md:grid ${
            isThai ? "font-thai text-[12.5px] tracking-normal" : "uppercase tracking-[0.22em]"
          }`}
        >
          <span>{isThai ? "หุบเขาเขาใหญ่" : "KHAO YAI VALLEY"}</span>
          <span className="text-center">{isThai ? "ที่ดินส่วนบุคคล" : "LAND COLLECTION"}</span>
          <span className="text-center">AMERICAN CONTEMPORARY</span>
          <span className="text-right">{isThai ? "นัดหมายส่วนตัว" : "BY APPOINTMENT"}</span>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-6">
            <Link
              to={to("/collections/land")}
              data-testid="home-hero-primary"
              className={`border-b border-[#F7F2EA]/75 pb-1 font-editorial-sans text-[11px] font-medium text-[#F7F2EA] transition-colors hover:border-[#F7F2EA] ${
                isThai ? "font-thai text-[14px] tracking-normal" : "uppercase tracking-[0.2em]"
              }`}
            >
              {isThai ? "สำรวจที่ดินในหุบเขา →" : "EXPLORE THE LAND →"}
            </Link>
            <Link
              to={to("/immersive")}
              data-testid="home-hero-immersive"
              className={`border-b border-[#C4AD8A]/85 pb-1 font-editorial-sans text-[11px] font-medium text-[#F7F2EA]/92 transition-colors hover:border-[#F7F2EA] ${
                isThai ? "font-thai text-[14px] tracking-normal" : "uppercase tracking-[0.2em]"
              }`}
            >
              {isThai ? "ชมการเดินทาง 3 มิติเหนือหุบเขา →" : "IMMERSIVE FLIGHT EXPERIENCE →"}
            </Link>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href="#vision"
              aria-label={isThai ? "เลื่อนลงเพื่อดูเนื้อหา" : "Scroll to explore"}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#F7F2EA]/45 bg-[#4A3B34]/35 text-[#F7F2EA] backdrop-blur-[8px] transition-colors duration-200 hover:bg-[#F7F2EA] hover:text-[#4A3B34]"
            >
              <ArrowDown className="h-4 w-4" strokeWidth={1.4} aria-hidden="true" />
            </a>

            {allowVideo && (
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
                  className="inline-flex h-8 items-center gap-1.5 px-2.5 font-editorial-sans text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#F7F2EA] transition-colors duration-200 hover:bg-[#F7F2EA]/15"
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
                  className="inline-flex h-8 items-center gap-1.5 px-2.5 font-editorial-sans text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#F7F2EA] transition-colors duration-200 hover:bg-[#F7F2EA]/15"
                >
                  {muted ? <VolumeX className="h-3 w-3" aria-hidden="true" /> : <Volume2 className="h-3 w-3" aria-hidden="true" />}
                  <span className={isThai ? "font-thai normal-case tracking-normal" : ""}>{muted ? (isThai ? "เสียง" : "SOUND") : isThai ? "ปิดเสียง" : "MUTE"}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
