import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import Img from "@/components/Img";
import { Lines, Reveal, EASE } from "@/components/motion";
import { useOverlayHeader } from "@/components/HeaderTone";
import { getVideoLoadingState } from "@/lib/mediaLoading";

/**
 * Page opening. With `image` or `video`: full-bleed media with light type over a walnut
 * shade (the header switches to light). Without: a typographic opening on the white canvas.
 */
function TypographicPageHero({ eyebrow, lines, lead, children, testid }) {
  return (
    <section className="container-x pb-14 pt-[160px] md:pb-20 md:pt-48 lg:pt-56" data-testid={testid}>
      <Reveal>
        <p className="eyebrow">{eyebrow}</p>
      </Reveal>
      <h1 className="display-xl mt-7 max-w-5xl text-walnut">
        <Lines lines={lines} />
      </h1>
      {lead && (
        <Reveal delay={0.35}>
          <p className="lead mt-8 max-w-2xl">{lead}</p>
        </Reveal>
      )}
      {children && <Reveal delay={0.45}>{children}</Reveal>}
    </section>
  );
}

function ImagePageHero({ eyebrow, lines, lead, image, video, caption, children, height, testid }) {
  const ref = useRef(null);
  const videoRef = useRef(null);
  const reduce = useReducedMotion();
  const [paused, setPaused] = useState(Boolean(reduce));
  const [userPaused, setUserPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const [idleReady, setIdleReady] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "14%"]);

  // Observe hero visibility so video is lazy-loaded only when intersecting and paused offscreen.
  useEffect(() => {
    if (!video || reduce) return undefined;
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        setInView(Boolean(entries[0]?.isIntersecting));
      },
      { rootMargin: "120px 0px", threshold: 0.05 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [video, reduce]);

  // Defer ambient video fetch until after initial paint / idle so LCP poster loads uncontested.
  useEffect(() => {
    if (!video || reduce || !inView || idleReady) return undefined;
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(() => setIdleReady(true), { timeout: 1200 });
      return () => window.cancelIdleCallback(id);
    }
    const timer = window.setTimeout(() => setIdleReady(true), 250);
    return () => window.clearTimeout(timer);
  }, [video, reduce, inView, idleReady]);

  const videoConfig =
    typeof video === "string"
      ? { mp4: video, webm: null, width: 1280, height: 720 }
      : video
        ? {
            mp4: video.mp4 || null,
            webm: video.webm || null,
            width: video.width || 1280,
            height: video.height || 720,
          }
        : null;

  const videoState = getVideoLoadingState({
    hasVideo: Boolean(videoConfig),
    reducedMotion: Boolean(reduce),
    shouldLoad: inView && idleReady,
  });

  // Trigger media load when deferred <source> children attach, and pause/resume on viewport visibility.
  useEffect(() => {
    const el = videoRef.current;
    if (!el || !videoState.attachSource) return;
    if (el.readyState === 0) {
      el.load();
    }
    if (!inView) {
      el.pause();
    } else if (!userPaused) {
      el.play().then(() => setPaused(false)).catch(() => {});
    }
  }, [inView, userPaused, videoState.attachSource]);

  const toggleVideo = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      setUserPaused(false);
      el.play().catch(() => {});
      setPaused(false);
    } else {
      setUserPaused(true);
      el.pause();
      setPaused(true);
    }
  };

  return (
    <section
      ref={ref}
      className={`relative flex items-end overflow-clip bg-walnut ${height === "full" ? "min-h-[100dvh]" : "min-h-[88dvh] md:min-h-[92dvh]"}`}
      data-testid={testid}
    >
      <motion.div style={{ y }} className="absolute inset-0 will-change-transform">
        <Img src={image} alt="" priority className="h-full w-full object-cover contrast-[0.97] saturate-[0.96]" />
        {videoConfig && !reduce && (
          <video
            ref={videoRef}
            width={videoConfig.width}
            height={videoConfig.height}
            poster={image}
            autoPlay={videoState.attachSource}
            muted
            loop
            playsInline
            preload={videoState.preload}
            onCanPlay={() => setVideoReady(true)}
            aria-hidden="true"
            data-lazy-video="true"
            data-video-loaded={videoState.attachSource ? "true" : "false"}
            data-testid="hero-ambient-video"
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ease-estate ${videoReady ? "opacity-100" : "opacity-0"}`}
          >
            {videoState.attachSource && videoConfig.webm && (
              <source src={videoConfig.webm} type="video/webm" />
            )}
            {videoState.attachSource && videoConfig.mp4 && (
              <source src={videoConfig.mp4} type="video/mp4" />
            )}
          </video>
        )}
        {/* Directional top (header legibility), left, and bottom canonical Dark Walnut scrim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(var(--dark-walnut-rgb), 0.62) 0%, rgba(var(--dark-walnut-rgb), 0.22) 18%, rgba(var(--dark-walnut-rgb), 0) 34%), linear-gradient(90deg, rgba(var(--dark-walnut-rgb), 0.72) 0%, rgba(var(--dark-walnut-rgb), 0.36) 44%, rgba(var(--dark-walnut-rgb), 0) 76%), linear-gradient(180deg, rgba(var(--dark-walnut-rgb), 0) 34%, rgba(var(--dark-walnut-rgb), 0.82) 100%)",
          }}
        />
      </motion.div>

      <div
        className="container-x relative pb-16 pt-40 text-left text-white md:pb-24"
        style={{ textShadow: "0 2px 16px rgba(16, 11, 8, 0.42)" }}
      >
        <motion.p
          className="eyebrow !text-white/90"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, ease: EASE, delay: 0.15 }}
        >
          {eyebrow}
        </motion.p>
        <h1 className="display-xl mt-6 max-w-5xl text-white">
          <Lines lines={lines} delay={0.3} />
        </h1>
        {lead && (
          <motion.p
            className="lead mt-7 max-w-2xl !text-white/92"
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, ease: EASE, delay: 0.75 }}
          >
            {lead}
          </motion.p>
        )}
        {children && (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, ease: EASE, delay: 0.95 }}
          >
            {children}
          </motion.div>
        )}
        {height === "full" && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-5 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 lg:flex"
          >
            <span className="h-9 w-px overflow-hidden bg-porcelain/20">
              <span className="estate-scroll-line block h-full w-full bg-porcelain/75" />
            </span>
          </div>
        )}
        <div className="absolute bottom-[5.25rem] right-5 flex items-center gap-4 sm:right-8 md:bottom-6 md:right-24">
          {caption && <p className="caption hidden !text-porcelain/70 md:block">{caption}</p>}
          {video && !reduce && (
            <button
              type="button"
              onClick={toggleVideo}
              aria-label={paused ? "Play background video" : "Pause background video"}
              data-testid="hero-video-toggle"
              className="flex h-11 w-11 items-center justify-center border border-porcelain/40 bg-espresso/40 text-porcelain backdrop-blur-sm transition-colors hover:border-porcelain hover:bg-porcelain hover:text-walnut"
            >
              {paused ? <Play className="h-3.5 w-3.5" aria-hidden="true" /> : <Pause className="h-3.5 w-3.5" aria-hidden="true" />}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

export default function PageHero({
  eyebrow,
  lines,
  lead,
  image,
  video,
  caption,
  children,
  height = "tall",
  headerInk = "light",
  testid = "page-hero",
}) {
  useOverlayHeader(image || video ? headerInk : false);

  if (!image && !video) {
    return <TypographicPageHero eyebrow={eyebrow} lines={lines} lead={lead} children={children} testid={testid} />;
  }

  return (
    <ImagePageHero
      eyebrow={eyebrow}
      lines={lines}
      lead={lead}
      image={image}
      video={video}
      caption={caption}
      height={height}
      testid={testid}
    >
      {children}
    </ImagePageHero>
  );
}
