import { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import Img from "@/components/Img";

/**
 * Shared ambient HTML5 video frame with poster fallback, reduced-motion guard,
 * and unobtrusive Dark Walnut Mute/Unmute + Play/Pause controls.
 */
export default function AmbientVideoFrame({
  src,
  poster,
  alt,
  aspectClassName = "aspect-[16/10]",
  objectPosition = "50% 50%",
  sizes = "(min-width: 1024px) 50vw, 100vw",
  hoverScale = false,
  testidPrefix = "ambient-video",
  children,
}) {
  const { lang } = useLanguage();
  const isThai = lang === "th";
  const reduceMotion = useReducedMotion();
  const videoRef = useRef(null);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    if (reduceMotion) return;
    const el = videoRef.current;
    if (!el) return;
    el.defaultMuted = true;
    el.muted = muted;
    el.play().then(() => setPaused(false)).catch(() => setPaused(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, reduceMotion]);

  const togglePlayback = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().then(() => setPaused(false)).catch(() => {});
    } else {
      el.pause();
      setPaused(true);
    }
  };

  const toggleMute = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const el = videoRef.current;
    if (!el) return;
    const nextMuted = !el.muted;
    el.muted = nextMuted;
    if (!nextMuted) {
      el.volume = 1;
      if (el.paused) {
        el.play().then(() => setPaused(false)).catch(() => {});
      }
    }
    setMuted(el.muted);
  };

  const scaleClass = hoverScale
    ? "transition-transform duration-[1600ms] ease-estate group-hover:scale-[1.02]"
    : "";

  return (
    <div className={`relative ${aspectClassName} overflow-hidden bg-[#4A3B34]`}>
      {reduceMotion ? (
        <Img
          src={poster}
          alt={alt}
          sizes={sizes}
          style={{ objectPosition }}
          className={`h-full w-full object-cover ${hoverScale ? "transition-transform duration-[1600ms] ease-estate group-hover:scale-[1.03]" : ""}`}
        />
      ) : (
        <video
          ref={videoRef}
          src={src}
          autoPlay
          muted={muted}
          loop
          playsInline
          preload="auto"
          poster={poster}
          aria-label={alt}
          onPlay={() => setPaused(false)}
          onPause={() => setPaused(true)}
          onCanPlay={(e) => {
            const v = e.currentTarget;
            if (!paused && v.paused) {
              v.muted = muted;
              v.play().then(() => setPaused(false)).catch(() => {});
            }
          }}
          style={{ objectPosition }}
          data-testid={testidPrefix}
          className={`h-full w-full object-cover ${scaleClass}`}
        />
      )}

      {children}

      {!reduceMotion && (
        <div className="absolute bottom-3 right-3 z-10 flex items-center gap-2">
          <button
            type="button"
            onClick={toggleMute}
            aria-label={
              muted
                ? isThai ? "เปิดเสียงวิดีโอ" : "Unmute video"
                : isThai ? "ปิดเสียงวิดีโอ" : "Mute video"
            }
            aria-pressed={!muted}
            data-testid={`${testidPrefix}-mute`}
            className="inline-flex h-10 w-10 items-center justify-center border border-[#F7F2EA]/40 bg-[#4A3B34]/70 text-[#F7F2EA] backdrop-blur-sm transition-colors duration-300 hover:border-[#F7F2EA] hover:bg-[#F7F2EA] hover:text-[#4A3B34]"
          >
            {muted ? (
              <VolumeX className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <Volume2 className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={togglePlayback}
            aria-label={
              paused
                ? isThai ? "เล่นวิดีโอ" : "Play video"
                : isThai ? "หยุดวิดีโอชั่วคราว" : "Pause video"
            }
            aria-pressed={paused}
            data-testid={`${testidPrefix}-toggle`}
            className="inline-flex h-10 w-10 items-center justify-center border border-[#F7F2EA]/40 bg-[#4A3B34]/70 text-[#F7F2EA] backdrop-blur-sm transition-colors duration-300 hover:border-[#F7F2EA] hover:bg-[#F7F2EA] hover:text-[#4A3B34]"
          >
            {paused ? (
              <Play className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <Pause className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            )}
          </button>
        </div>
      )}
    </div>
  );
}
