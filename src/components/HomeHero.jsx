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

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(e0, e1, x) {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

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

  const trackRef = useRef(null);
  const videoRef = useRef(null);
  const portalRef = useRef(null);
  const arrivalLayerRef = useRef(null);
  const videoHudRef = useRef(null);
  const motionRef = useRef({ progress: 0, pointerX: 0, pointerY: 0 });
  const loopingRef = useRef(false);
  const loopTimerRef = useRef(null);
  const reduce = useReducedMotion();

  const [allowVideo, setAllowVideo] = useState(() => detectShouldUseVideo());
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(true);
  const [posterOpaque, setPosterOpaque] = useState(true);
  const [posterDurationMs, setPosterDurationMs] = useState(FADE_OUT_MS);

  const applyFlightFrame = useCallback(() => {
    const p = motionRef.current.progress;
    const expand = smoothstep(0.02, 0.72, p);
    const arrivalOut = smoothstep(0.06, 0.45, p);
    const hudIn = smoothstep(0.58, 0.84, p);

    // Smoothly expand trapezoid portal from perspective entrance -> FULL FRAME (100vw x 100vh)
    if (portalRef.current) {
      if (reduce || window.innerWidth < 960) {
        portalRef.current.style.clipPath = "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)";
      } else {
        const topLeftX = lerp(39, 0, expand);
        const topRightX = lerp(61, 100, expand);
        const topY = lerp(65, 0, expand);
        const botLeftX = lerp(26, 0, expand);
        const botRightX = lerp(74, 100, expand);
        portalRef.current.style.clipPath = `polygon(${topLeftX.toFixed(2)}% ${topY.toFixed(2)}%, ${topRightX.toFixed(2)}% ${topY.toFixed(2)}%, ${botRightX.toFixed(2)}% 100%, ${botLeftX.toFixed(2)}% 100%)`;
      }
    }

    if (arrivalLayerRef.current) {
      const op = reduce ? 0 : 1 - arrivalOut;
      arrivalLayerRef.current.style.opacity = op.toFixed(3);
      arrivalLayerRef.current.style.transform = `translate3d(0, ${lerp(0, -32, arrivalOut).toFixed(1)}px, 0)`;
      arrivalLayerRef.current.style.pointerEvents = op > 0.2 ? "auto" : "none";
    }

    if (videoHudRef.current) {
      const op = reduce || window.innerWidth < 960 ? 1 : hudIn;
      videoHudRef.current.style.opacity = op.toFixed(3);
      videoHudRef.current.style.pointerEvents = op > 0.2 ? "auto" : "none";
    }
  }, [reduce]);

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const el = trackRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
        motionRef.current.progress = clamp01(-rect.top / scrollable);
        applyFlightFrame();
      });
    };

    applyFlightFrame();
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [applyFlightFrame]);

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
      ref={trackRef}
      onMouseMove={handleMouseMove}
      className="relative w-full bg-[#F7F2EA] lg:h-[220vh]"
      data-testid="home-hero"
    >
      <div className="relative h-[100svh] w-full overflow-hidden bg-[#F7F2EA] lg:sticky lg:top-0 lg:h-screen">
        {/* Layer 1: Pearl Ivory Arrival Canvas + Sculptural Mountain Horizon (Desktop) */}
        <div
          ref={arrivalLayerRef}
          className="pointer-events-none absolute inset-0 z-20 hidden flex-col items-center justify-start pt-[calc(var(--header-h,85px)+32px)] lg:flex"
        >
          {/* Mountain Horizon Silhouette behind the expanding portal */}
          <svg
            viewBox="0 0 1440 460"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[44vh] w-full"
          >
            <path d="M0 460 L260 220 L460 315 L720 115 L990 295 L1210 195 L1440 330 L1440 460 Z" fill="#EFE7DC" />
            <path d="M0 460 L230 250 L435 340 L720 175 L965 325 L1185 215 L1440 365 L1440 460 Z" fill="#D8D0C5" opacity="0.55" />
          </svg>

          {/* Clean Single Editorial Hero Headline (No duplicate overlay over video!) */}
          <div className="pointer-events-auto relative z-10 max-w-[760px] px-6 text-center">
            <p
              className={`font-editorial-sans text-[11px] font-medium text-[#81736A] ${
                isThai ? "font-thai text-[13px] tracking-normal" : "uppercase tracking-[0.24em]"
              }`}
              data-testid="home-hero-eyebrow"
            >
              {isThai ? "เดอะ เครสตัน ฮิลล์ · เขาใหญ่" : "THE CRESTON HILL · KHAO YAI"}
            </p>
            <h1
              className={`mt-3 text-[#4A3B34] ${
                isThai
                  ? "font-thai text-[clamp(34px,4.2vw,56px)] font-light leading-[1.3] tracking-normal not-italic"
                  : "font-display text-[clamp(44px,5.2vw,74px)] font-medium leading-[1.03] tracking-[-0.015em]"
              }`}
              data-testid="home-hero-heading"
            >
              {isThai ? (
                <>
                  หยั่งรากในธรรมชาติ
                  <br />
                  <span className="not-italic text-[#5D4B43]">นิยามด้วยงานออกแบบ</span>
                </>
              ) : (
                <>
                  Rooted in Nature.
                  <br />
                  <em className="font-normal italic text-[#5D4B43]">Defined by Design.</em>
                </>
              )}
            </h1>
            <p
              className={`mt-3 text-[#4A3B34] ${
                isThai ? "font-thai text-[16px]" : "font-display text-[clamp(18px,1.45vw,21px)]"
              }`}
              data-testid="home-hero-lead"
            >
              {isThai
                ? "เลือกที่ดินสำหรับบ้านที่อยากสร้าง พร้อมชมแนวทางสถาปัตยกรรมของโครงการ"
                : "Land for your own home. Architecture to inspire it."}
            </p>
          </div>

          {/* Floating Bottom-Right Editorial Aside */}
          <aside className="pointer-events-auto absolute bottom-[9vh] right-[9vw] z-20 max-w-[230px] text-left">
            <p className={`mb-2.5 text-[#4A3B34] ${isThai ? "font-thai text-[20px]" : "font-display text-[25px] leading-[1.2]"}`}>
              {isThai ? "ภูมิทัศน์กำหนดจังหวะแห่งการอยู่อาศัย" : "The landscape sets the rhythm."}
            </p>
            <Link
              to={to("/collections/land")}
              data-testid="home-hero-primary"
              className={`border-b border-[#4A3B34]/45 pb-0.5 text-[#4A3B34] transition-colors hover:border-[#5D4B43] hover:text-[#5D4B43] ${
                isThai ? "font-thai text-[15px]" : "font-display text-[17px]"
              }`}
            >
              {isThai ? "สำรวจที่ดินในหุบเขา →" : "Explore the land →"}
            </Link>
          </aside>
        </div>

        {/* Layer 2: Photorealistic 3D White Egret flying directly into the full-frame valley */}
        <div className="pointer-events-none absolute inset-0 z-30 hidden lg:block">
          <EgretGuide motionRef={motionRef} mode="homeEntrance" reducedMotion={Boolean(reduce)} />
        </div>

        {/* Layer 3: Perspective Valley Portal -> Expanding Smoothly to Full-Frame Valley Film */}
        <div
          ref={portalRef}
          className="absolute inset-0 z-25 bg-[#4A3B34] will-change-[clip-path]"
          style={{
            clipPath: "polygon(39% 65%, 61% 65%, 74% 100%, 26% 100%)",
          }}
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

          {/* Subtle bottom readability gradient ONLY (no headline text cluttering the video!) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-44"
            style={{
              background: "linear-gradient(180deg, rgba(74,59,52,0) 0%, rgba(74,59,52,0.52) 100%)",
            }}
          />

          <VisualSlotBadge slotId="home.hero.media" empty={!hasHeroMedia} position="bottom-right" />

          {/* Clean Bottom Horizon Bar + Video Controls (Fades in once full-frame is reached) */}
          <div
            ref={videoHudRef}
            className="absolute inset-x-0 bottom-0 z-20 mx-auto w-full max-w-[1440px] px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-8 lg:px-10 xl:px-12"
          >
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
                  {isThai ? "ชมประสบการณ์ 5 บทเต็มรูปแบบ →" : "FULL 5-ACT IMMERSIVE JOURNEY →"}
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
        </div>
      </div>
    </section>
  );
}
