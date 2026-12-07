import { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { m, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowRight, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useMedia } from "@/context/MediaContext";
import { useOverlayHeader } from "@/components/HeaderTone";
import { VisualSlotBadge, buildCropStyle } from "@/components/media/EditableMedia";
import MagneticButton from "@/components/MagneticButton";
import { RollingText } from "@/components/motion";
import { EDITORIAL_EASE } from "@/lib/editorialMotion";
import { highlandAudio } from "@/lib/highlandAudio";

const ValleyAtmosphereCanvas = lazy(() => import("@/components/ValleyAtmosphereCanvas"));

const HERO_POSTER = "/media/home-hero-valley-poster.jpg";
const HERO_VALLEY_POSTER = HERO_POSTER;
const HERO_INTRO_POSTER = "/media/home-hero-intro-poster.jpg";
const HERO_INTRO_VIDEO = "/media/home-hero-intro-6s.mp4";
const HERO_VIDEO_MP4 = "/media/hero-valley.mp4?v=7";
const HERO_LOOP_VIDEO = HERO_VIDEO_MP4;
const INTRO_HANDOFF_LEAD_SECONDS = 0.6;
const CROSSFADE_MS = 600;
const POSTER_FADE_MS = 500;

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
  const { lang, to } = useLanguage();
  const { resolveSlot } = useMedia();
  const isThai = lang === "th";

  const heroMedia = resolveSlot("home.hero.media", lang, {
    kind: "video",
    src: HERO_LOOP_VIDEO,
    poster: HERO_VALLEY_POSTER,
    objectPosition: "50% 50%",
  });
  const hasHeroMedia = !heroMedia.empty && Boolean(heroMedia.src);
  const heroIsVideo = hasHeroMedia && heroMedia.kind === "video";
  const isDefaultTwoStageSequence = heroIsVideo && heroMedia.src === HERO_LOOP_VIDEO;
  const heroPosterSrc = heroIsVideo
    ? isDefaultTwoStageSequence
      ? HERO_VALLEY_POSTER
      : heroMedia.poster || HERO_VALLEY_POSTER
    : heroMedia.src;
  const heroMediaStyle = buildCropStyle({
    ...heroMedia,
    objectPosition: heroMedia.objectPosition || "50% 50%",
  });
  const effectivePlaybackRate = typeof heroMedia.playbackRate === "number" ? heroMedia.playbackRate : 1;

  const heroRef = useRef(null);
  const introVideoRef = useRef(null);
  const loopVideoRef = useRef(null);
  const handoffTriggeredRef = useRef(false);
  const handoffCleanupTimerRef = useRef(null);
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const mediaY = useTransform(scrollYProgress, [0, 1], ["0%", "4%"]);
  const mediaScale = useTransform(scrollYProgress, [0, 1], [1, 1.03]);
  const barY = useTransform(scrollYProgress, [0, 0.7], [0, -18]);
  const barOpacity = useTransform(scrollYProgress, [0, 0.65], [1, 0.15]);

  const [allowVideo, setAllowVideo] = useState(() => detectShouldUseVideo());
  const [videoFailed, setVideoFailed] = useState(false);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(true);
  const [stage, setStage] = useState(() => (isDefaultTwoStageSequence ? "intro" : "loop"));
  const [introActive, setIntroActive] = useState(() => isDefaultTwoStageSequence);
  const [posterOpaque, setPosterOpaque] = useState(true);

  useEffect(() => {
    setVideoFailed(false);
    handoffTriggeredRef.current = false;
    if (handoffCleanupTimerRef.current) {
      window.clearTimeout(handoffCleanupTimerRef.current);
      handoffCleanupTimerRef.current = null;
    }
    setStage(isDefaultTwoStageSequence ? "intro" : "loop");
    setIntroActive(isDefaultTwoStageSequence);
    setPosterOpaque(true);
  }, [heroMedia.src, isDefaultTwoStageSequence]);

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
      if (handoffCleanupTimerRef.current) window.clearTimeout(handoffCleanupTimerRef.current);
    };
  }, []);

  const transitionToLoop = useCallback(() => {
    if (handoffTriggeredRef.current) return;
    handoffTriggeredRef.current = true;
    const loopEl = loopVideoRef.current;
    if (loopEl) {
      try {
        if (loopEl.currentTime > 0.25) loopEl.currentTime = 0;
      } catch {
        // Ignore seek errors before metadata is ready.
      }
      loopEl.defaultMuted = true;
      loopEl.muted = muted;
      loopEl.playbackRate = effectivePlaybackRate;
      const playPromise = loopEl.play();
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
    }
    setStage("loop");
    if (handoffCleanupTimerRef.current) window.clearTimeout(handoffCleanupTimerRef.current);
    handoffCleanupTimerRef.current = window.setTimeout(() => {
      const introEl = introVideoRef.current;
      if (introEl && !introEl.paused) {
        introEl.pause();
      }
      setIntroActive(false);
    }, CROSSFADE_MS + 100);
  }, [effectivePlaybackRate, muted]);

  const handleIntroTimeUpdate = useCallback(() => {
    const introEl = introVideoRef.current;
    if (!introEl || paused || handoffTriggeredRef.current) return;
    if (
      Number.isFinite(introEl.duration) &&
      introEl.duration > 1 &&
      introEl.currentTime >= introEl.duration - INTRO_HANDOFF_LEAD_SECONDS
    ) {
      transitionToLoop();
    }
  }, [paused, transitionToLoop]);

  const handleActiveVideoReady = useCallback(() => {
    setPosterOpaque(false);
  }, []);

  // Kick off initial video playback (6s intro first for default sequence, or custom video directly)
  useEffect(() => {
    if (!allowVideo || !heroIsVideo || videoFailed) return;
    const activeEl = isDefaultTwoStageSequence && stage === "intro" ? introVideoRef.current : loopVideoRef.current;
    if (!activeEl) return;
    activeEl.defaultMuted = true;
    activeEl.muted = muted;
    activeEl.playbackRate = effectivePlaybackRate;
    if (activeEl.readyState >= 2) {
      setPosterOpaque(false);
    }
    const playPromise = activeEl.play();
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
  }, [allowVideo, heroIsVideo, videoFailed, heroMedia.src, isDefaultTwoStageSequence, effectivePlaybackRate]);

  useEffect(() => {
    if (introVideoRef.current) introVideoRef.current.playbackRate = effectivePlaybackRate;
    if (loopVideoRef.current) loopVideoRef.current.playbackRate = effectivePlaybackRate;
  }, [effectivePlaybackRate]);

  const getActiveVideo = useCallback(() => {
    if (isDefaultTwoStageSequence && stage === "intro" && introVideoRef.current) {
      return introVideoRef.current;
    }
    return loopVideoRef.current;
  }, [isDefaultTwoStageSequence, stage]);

  const togglePlayback = useCallback(() => {
    const activeEl = getActiveVideo();
    if (!activeEl) return;
    if (activeEl.paused) {
      activeEl.play().then(() => {
        setPaused(false);
        if (!muted) highlandAudio.setActive(true);
      }).catch(() => {});
    } else {
      activeEl.pause();
      setPaused(true);
      highlandAudio.setActive(false);
    }
  }, [getActiveVideo, muted]);

  const toggleMute = useCallback(() => {
    const nextMuted = !muted;
    [introVideoRef.current, loopVideoRef.current].forEach((el) => {
      if (!el) return;
      el.muted = nextMuted;
      if (!nextMuted) el.volume = 1;
    });
    const activeEl = getActiveVideo();
    if (!nextMuted && activeEl && activeEl.paused) {
      activeEl.play().then(() => setPaused(false)).catch(() => {});
    }
    highlandAudio.setActive(!nextMuted);
    setMuted(nextMuted);
  }, [getActiveVideo, muted]);

  useEffect(() => () => highlandAudio.setActive(false), []);

  // Pause hero video & ambient audio when scrolled completely offscreen to maintain 60fps
  useEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl || typeof window === "undefined" || !("IntersectionObserver" in window)) return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? true;
        const activeEl = getActiveVideo();
        if (!visible) {
          if (activeEl && !activeEl.paused) activeEl.pause();
          highlandAudio.setActive(false);
        } else if (!paused) {
          if (activeEl && activeEl.paused && allowVideo && heroIsVideo && !videoFailed) {
            activeEl.play().catch(() => {});
          }
          if (!muted) highlandAudio.setActive(true);
        }
      },
      { threshold: 0.02 },
    );
    io.observe(heroEl);
    return () => io.disconnect();
  }, [getActiveVideo, paused, muted, allowVideo, heroIsVideo, videoFailed]);

  const activePoster =
    allowVideo && isDefaultTwoStageSequence && stage === "intro" ? HERO_INTRO_POSTER : heroPosterSrc;

  return (
    <section
      ref={heroRef}
      className="relative h-[100svh] w-full overflow-hidden bg-[#2E2520] lg:h-screen"
      data-testid="home-hero"
      data-media-slot="home.hero.media"
      data-hero-stage={stage}
    >
      <h1 className="sr-only">
        {isThai
          ? "เดอะ เครสตัน ฮิลล์ เขาใหญ่ — ที่ดินส่วนบุคคลและสถาปัตยกรรม American Contemporary"
          : "The Creston Hill, Khao Yai — Private Valley Land & American Contemporary Architecture"}
      </h1>

      {/* Full-Frame Native 4K UHD Cinema Stage with 1.04 -> 1.0 Settle & Restrained Scroll Depth */}
      <m.div
        className="pointer-events-none absolute inset-0 h-full w-full will-change-transform"
        initial={reduce ? false : { scale: 1.04 }}
        animate={reduce ? undefined : { scale: 1 }}
        transition={{ duration: 1.6, ease: EDITORIAL_EASE }}
        style={reduce ? undefined : { y: mediaY, scale: mediaScale }}
      >
        {!reduce && (
          <Suspense fallback={null}>
            <ValleyAtmosphereCanvas paused={paused} />
          </Suspense>
        )}
        {/* Stage 2 (Pre-buffered Underneath): Continuous 4K UHD Valley Film Loop */}
        {allowVideo && heroIsVideo && !videoFailed && (
          <video
            key={`loop-${heroMedia.src}`}
            ref={loopVideoRef}
            src={heroMedia.src}
            autoPlay={!isDefaultTwoStageSequence}
            loop
            muted={muted}
            playsInline
            preload="auto"
            poster={HERO_VALLEY_POSTER}
            width={3840}
            height={2160}
            onLoadedMetadata={(e) => {
              e.currentTarget.playbackRate = effectivePlaybackRate;
            }}
            onLoadedData={() => {
              if (stage === "loop") handleActiveVideoReady();
            }}
            onCanPlay={(e) => {
              if (stage === "loop") {
                handleActiveVideoReady();
                const el = e.currentTarget;
                if (!paused && el.paused) {
                  el.muted = muted;
                  el.play().then(() => setPaused(false)).catch(() => {});
                }
              }
            }}
            onPlaying={(e) => {
              e.currentTarget.playbackRate = effectivePlaybackRate;
              if (stage === "loop") {
                setPaused(false);
                handleActiveVideoReady();
              }
            }}
            onError={() => {
              setVideoFailed(true);
              setPosterOpaque(true);
            }}
            aria-hidden="true"
            data-testid="hero-ambient-video"
            style={{
              ...heroMediaStyle,
              opacity: stage === "loop" ? 1 : 0,
              transitionProperty: "opacity",
              transitionDuration: `${CROSSFADE_MS}ms`,
              transitionTimingFunction: "ease-in-out",
            }}
            className="absolute inset-0 h-full w-full object-cover !filter-none"
          />
        )}

        {/* Stage 1 (Top Layer): 6-Second Opening Signature Intro Film */}
        {allowVideo && isDefaultTwoStageSequence && introActive && !videoFailed && (
          <video
            key="intro-6s"
            ref={introVideoRef}
            src={HERO_INTRO_VIDEO}
            autoPlay
            muted={muted}
            playsInline
            preload="auto"
            poster={HERO_INTRO_POSTER}
            width={1920}
            height={1080}
            onLoadedMetadata={(e) => {
              e.currentTarget.playbackRate = effectivePlaybackRate;
            }}
            onLoadedData={handleActiveVideoReady}
            onCanPlay={(e) => {
              handleActiveVideoReady();
              const el = e.currentTarget;
              if (!paused && stage === "intro" && el.paused) {
                el.muted = muted;
                el.play().then(() => setPaused(false)).catch(() => {});
              }
            }}
            onPlaying={(e) => {
              e.currentTarget.playbackRate = effectivePlaybackRate;
              setPaused(false);
              handleActiveVideoReady();
            }}
            onTimeUpdate={handleIntroTimeUpdate}
            onEnded={transitionToLoop}
            onError={transitionToLoop}
            aria-hidden="true"
            data-testid="hero-intro-video"
            style={{
              ...heroMediaStyle,
              opacity: stage === "intro" ? 1 : 0,
              transitionProperty: "opacity",
              transitionDuration: `${CROSSFADE_MS}ms`,
              transitionTimingFunction: "ease-in-out",
            }}
            className="absolute inset-0 h-full w-full object-cover !filter-none"
          />
        )}

        {/* Crisp Photographic Poster Fallback (Initial Load / Reduced Motion / Save-Data) */}
        {hasHeroMedia && activePoster && (
          <img
            src={activePoster}
            alt={heroMedia.alt || "The Creston Hill Khao Yai valley"}
            width={3840}
            height={2160}
            fetchPriority="high"
            decoding="async"
            draggable={false}
            aria-hidden="true"
            data-testid="hero-poster-overlay"
            style={{
              ...heroMediaStyle,
              opacity: allowVideo && heroIsVideo && !videoFailed ? (posterOpaque ? 1 : 0) : 1,
              transitionProperty: "opacity",
              transitionDuration: `${POSTER_FADE_MS}ms`,
              transitionTimingFunction: "ease-in-out",
            }}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover !filter-none"
          />
        )}
      </m.div>

      <VisualSlotBadge slotId="home.hero.media" empty={!hasHeroMedia} position="bottom-right" />

      {/* Subtle Dark Walnut Bottom Scrim for Editorial Title & CTA Legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[56%]"
        style={{
          background:
            "linear-gradient(180deg, rgba(74, 59, 52, 0) 0%, rgba(74, 59, 52, 0.42) 48%, rgba(74, 59, 52, 0.78) 100%)",
        }}
      />

      {/* Monumental Editorial Title Lockup + Dual CTAs + Scroll Cue + Video Controls */}
      <m.div
        initial={reduce ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={reduce ? { duration: 0 } : { duration: 0.9, ease: EDITORIAL_EASE, delay: 0.2 }}
        style={reduce ? undefined : { y: barY, opacity: barOpacity }}
        className="absolute inset-x-0 bottom-0 z-30 mx-auto w-full max-w-[1440px] px-6 pb-[max(1.75rem,env(safe-area-inset-bottom))] sm:px-8 lg:px-10 xl:px-12"
      >
        <div className="mb-8 max-w-2xl text-left sm:mb-10">
          <div className="flex flex-wrap items-center gap-3">
            <span aria-hidden="true" className="block h-px w-8 bg-[#C4AD8A]" />
            <p
              className={`font-editorial-sans font-medium text-[#F7F2EA]/90 ${
                isThai ? "font-thai text-[13px] tracking-normal" : "text-[11px] uppercase tracking-[0.22em]"
              }`}
            >
              {isThai ? "เดอะ เครสตัน ฮิลล์ · เขาใหญ่" : "THE CRESTON HILL · KHAO YAI"}
            </p>
            <span aria-hidden="true" className="hidden h-3 w-px bg-[#C4AD8A]/60 sm:block" />
            <span className="hidden font-editorial-sans text-[10.5px] tracking-[0.2em] text-[#EFE7DC]/80 tabular-nums sm:inline">
              14°32&apos;N · 101°24&apos;E
            </span>
          </div>

          <div className="mt-4 overflow-hidden">
            <m.p
              initial={reduce ? false : { y: "105%" }}
              animate={{ y: "0%" }}
              transition={reduce ? { duration: 0 } : { duration: 1.0, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
              className={`font-display font-light text-[#F7F2EA] ${
                isThai
                  ? "font-thai text-[clamp(32px,4.4vw,54px)] leading-[1.32] tracking-normal"
                  : "text-[clamp(40px,5.6vw,74px)] leading-[1.03] tracking-[-0.02em]"
              }`}
              data-testid="home-hero-headline"
            >
              {isThai ? "สถานที่บางแห่ง ต้องอาศัยเวลา" : "Some Places Take Time."}
            </m.p>
          </div>

          <p
            className={`mt-4 max-w-[46ch] font-editorial-sans text-[#EFE7DC]/92 ${
              isThai ? "font-thai text-[15.5px] leading-[1.78]" : "text-[15.5px] leading-[1.68]"
            }`}
          >
            {isThai
              ? "ภูมิประเทศ กาลเวลา และความสงบเรียบง่าย หล่อหลอมหุบเขาแห่งนี้"
              : "Terrain, time, and quiet restraint shape this valley."}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            <a
              href="#vision"
              className={`inline-flex min-h-[46px] items-center gap-2.5 border border-[#F7F2EA]/80 bg-[#F7F2EA] px-6 font-editorial-sans font-medium text-[#4A3B34] transition-colors duration-200 hover:border-[#EFE7DC] hover:bg-[#EFE7DC] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F7F2EA] ${
                isThai ? "font-thai text-[13.5px] tracking-normal" : "text-[11px] uppercase tracking-[0.2em]"
              }`}
              data-testid="home-hero-explore-cta"
            >
              <span>{isThai ? "สำรวจหุบเขา" : "EXPLORE"}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <Link
              to={to("/enquiry?interest=viewing")}
              className={`inline-flex min-h-[46px] items-center gap-2.5 border border-[#C4AD8A]/75 bg-[#4A3B34]/90 px-6 font-editorial-sans font-medium text-[#F7F2EA] transition-colors duration-200 hover:bg-[#5D4B43] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F7F2EA] ${
                isThai ? "font-thai text-[13.5px] tracking-normal" : "text-[11px] uppercase tracking-[0.2em]"
              }`}
              data-testid="home-hero-viewing-cta"
            >
              <span>{isThai ? "นัดหมายเข้าชมส่วนตัว" : "PRIVATE VIEWING"}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-[1fr_auto_1fr]">
          <div aria-hidden="true" className="hidden sm:block" />

          <div className="flex justify-center">
            <MagneticButton maxOffset={6} strength={0.18}>
              <a
                href="#vision"
                data-testid="home-hero-primary"
                aria-label={isThai ? "สัมผัสประสบการณ์" : "Scroll to explore"}
                className="group inline-flex min-h-11 flex-col items-center gap-2 px-4 py-1 text-[#F7F2EA] transition-opacity duration-300 hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F7F2EA]"
              >
                <span
                  className={`font-editorial-sans font-medium text-[#F7F2EA] ${
                    isThai ? "font-thai text-[14px] tracking-normal" : "text-[11px] uppercase tracking-[0.26em]"
                  }`}
                >
                  <RollingText>{isThai ? "สัมผัสประสบการณ์" : "SCROLL TO EXPLORE"}</RollingText>
                </span>
                <m.span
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
                </m.span>
              </a>
            </MagneticButton>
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
      </m.div>
    </section>
  );
}
