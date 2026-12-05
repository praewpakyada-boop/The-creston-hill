import { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX, X } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { lockScroll } from "@/lib/scroll";
import { getFilmModalPlaybackState } from "@/utils/filmModal";

const FILM_SRC = "/media/legacy-valley.mp4";
const FILM_POSTER = "/media/legacy-valley-poster.jpg";

function readReducedMotion() {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export default function FilmDialog({ open, onClose }) {
  const { t } = useLanguage();
  const dialogRef = useRef(null);
  const videoRef = useRef(null);
  const [prefersReduced, setPrefersReduced] = useState(readReducedMotion);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [userRequestedPlay, setUserRequestedPlay] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return undefined;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPrefersReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const playback = getFilmModalPlaybackState({
    open,
    reducedMotion: prefersReduced,
    userRequestedPlay,
  });

  useEffect(() => {
    const dialog = dialogRef.current;
    const video = videoRef.current;
    if (!dialog) return undefined;

    if (open) {
      lockScroll(true);
      if (!dialog.open) dialog.showModal();
      if (video) {
        video.muted = true;
        video.defaultMuted = true;
        video.loop = true;
        video.playsInline = true;
        setMuted(true);
        video.currentTime = 0;

        if (!prefersReduced) {
          const playPromise = video.play();
          if (playPromise && typeof playPromise.then === "function") {
            playPromise.then(() => setPlaying(true)).catch(() => setPlaying(!video.paused));
          }
        } else {
          video.pause();
          setPlaying(false);
        }
      }
    } else {
      if (video) {
        video.pause();
        video.currentTime = 0;
        video.muted = true;
      }
      setPlaying(false);
      setVideoReady(false);
      setUserRequestedPlay(false);
      if (dialog.open) dialog.close();
      lockScroll(false);
    }

    return () => {
      lockScroll(false);
    };
  }, [open, prefersReduced]);

  const handleClose = () => {
    const video = videoRef.current;
    if (video) {
      video.pause();
      video.currentTime = 0;
    }
    setUserRequestedPlay(false);
    onClose();
  };

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      setUserRequestedPlay(true);
      video.play().then(() => setPlaying(true)).catch(() => {});
    } else {
      video.pause();
      setPlaying(false);
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !video.muted;
    video.muted = nextMuted;
    if (!nextMuted) {
      video.volume = 1;
      if (video.paused) {
        video.play().then(() => setPlaying(true)).catch(() => {});
      }
    }
    setMuted(nextMuted);
  };

  return (
    <dialog
      ref={dialogRef}
      id="film-dialog"
      closedby="any"
      aria-labelledby="film-dialog-title"
      onClose={handleClose}
      onClick={(ev) => {
        if (ev.target === dialogRef.current) handleClose();
      }}
      className="estate-dialog estate-dialog-film text-porcelain"
      data-testid="film-dialog"
    >
      <div className="flex max-h-[92dvh] w-full flex-col overflow-hidden border border-champagne/20 bg-[#160f0c] shadow-[0_32px_90px_-20px_rgba(0,0,0,0.78)]">
        {/* Top editorial modal header */}
        <div className="flex items-center justify-between gap-4 border-b border-porcelain/10 px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="min-w-0">
            <p className="eyebrow !text-champagne/90">
              THE CRESTON HILL · KHAO YAI
            </p>
            <h2
              id="film-dialog-title"
              className="mt-1 truncate font-display text-xl font-light tracking-[0.02em] text-porcelain sm:text-2xl"
            >
              {t.home.hero.filmTitle}
            </h2>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={playing ? t.home.hero.filmPause : t.home.hero.filmPlay}
              aria-pressed={playing}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-porcelain/20 bg-espresso/60 text-porcelain/90 transition-[border-color,color,background-color] duration-300 ease-estate hover:border-champagne hover:bg-espresso hover:text-porcelain"
              data-testid="film-dialog-play-toggle"
            >
              {playing ? (
                <Pause className="h-4 w-4" strokeWidth={1.35} aria-hidden="true" />
              ) : (
                <Play className="h-4 w-4" strokeWidth={1.35} aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? t.home.hero.filmUnmute : t.home.hero.filmMute}
              aria-pressed={!muted}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-porcelain/20 bg-espresso/60 text-porcelain/90 transition-[border-color,color,background-color] duration-300 ease-estate hover:border-champagne hover:bg-espresso hover:text-porcelain"
              data-testid="film-dialog-mute-toggle"
            >
              {muted ? (
                <VolumeX className="h-4 w-4" strokeWidth={1.35} aria-hidden="true" />
              ) : (
                <Volume2 className="h-4 w-4" strokeWidth={1.35} aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={handleClose}
              aria-label={t.common.close}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 border border-porcelain/35 bg-espresso/75 px-3 text-[11px] font-medium uppercase tracking-[0.2em] text-porcelain transition-[border-color,color,background-color] duration-300 ease-estate hover:border-champagne hover:bg-porcelain hover:text-walnut sm:px-4"
              data-testid="film-dialog-close"
            >
              <span className="hidden sm:inline">{t.common.close}</span>
              <X className="h-4 w-4 shrink-0" strokeWidth={1.4} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Aspect-ratio-locked 16:9 cinema stage — fits desktop & mobile viewports without distortion */}
        <div className="flex w-full items-center justify-center bg-[#0d0806]">
          <div
            className="relative aspect-video w-full overflow-hidden bg-espresso"
            style={{ maxWidth: "min(100%, calc((92dvh - 8.75rem) * 16 / 9))" }}
            data-testid="film-dialog-stage"
          >
            <video
              ref={videoRef}
              src={playback.attachSource ? FILM_SRC : undefined}
              poster={FILM_POSTER}
              autoPlay={playback.shouldAutoplay}
              muted
              loop
              playsInline
              webkit-playsinline="true"
              preload={playback.preload}
              onLoadedData={() => setVideoReady(true)}
              onCanPlay={() => setVideoReady(true)}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              data-lazy-video="true"
              data-video-loaded={playback.attachSource ? "true" : "false"}
              data-reduced-motion={prefersReduced ? "true" : "false"}
              className={`h-full w-full object-cover object-center transition-opacity duration-500 ${
                videoReady || !playback.attachSource ? "opacity-100" : "opacity-90"
              }`}
              data-testid="film-dialog-video"
            />

            {/* Calm manual-play overlay when prefers-reduced-motion is active */}
            {playback.showManualPlayOverlay && !playing && (
              <div
                className="absolute inset-0 flex flex-col items-center justify-center bg-espresso/45 px-6 text-center backdrop-blur-[2px]"
                data-testid="film-dialog-reduced-motion-overlay"
              >
                <button
                  type="button"
                  onClick={togglePlay}
                  className="inline-flex min-h-[48px] items-center gap-3 border border-porcelain/65 bg-espresso/85 px-6 text-[11px] font-medium uppercase tracking-[0.24em] text-porcelain transition-colors duration-300 hover:border-champagne hover:bg-porcelain hover:text-walnut"
                  data-testid="film-dialog-manual-play"
                >
                  <Play className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                  <span>{t.home.hero.filmPlay}</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Bottom editorial caption strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-porcelain/10 px-4 py-3 sm:px-6 sm:py-3.5">
          <p className="font-editorial-sans text-[13px] tracking-[0.03em] text-porcelain/80">
            {prefersReduced && !playing
              ? t.home.hero.filmReducedMotionNote
              : t.home.hero.filmCaption}
          </p>
          <span className="hidden font-editorial-sans text-[11px] uppercase tracking-[0.2em] text-porcelain/60 md:inline">
            ESC · {t.common.close}
          </span>
        </div>
      </div>
    </dialog>
  );
}
