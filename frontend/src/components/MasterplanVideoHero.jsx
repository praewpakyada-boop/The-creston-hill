import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { useOverlayHeader } from "@/components/HeaderTone";
import { Lines } from "@/components/motion";

const POSTER = "/assets/masterplan-hero-owner-selected-poster.jpg";
const VIDEO = "/media/masterplan-hero-owner-selected.mp4";

export default function MasterplanVideoHero({ eyebrow, lines, lead }) {
  const { lang } = useLanguage();
  const reduced = useReducedMotion();
  const section = useRef(null);
  const video = useRef(null);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [manual, setManual] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const enabled = !failed && (!reduced || manual);
  useOverlayHeader(true);

  useEffect(() => {
    const node = section.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return undefined;
    }
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.05 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    if (visible && enabled && !paused) {
      el.play().catch(() => setPlaying(false));
    } else {
      el.pause();
    }
  }, [visible, enabled, paused]);

  function toggle() {
    if (playing) {
      setPaused(true);
      video.current?.pause();
    } else {
      setManual(true);
      setPaused(false);
      if (enabled) video.current?.play().catch(() => setPlaying(false));
    }
  }

  const thai = lang === "th";
  return (
    <section ref={section} className="relative flex min-h-[88svh] items-end overflow-hidden bg-walnut md:min-h-[92svh]" data-testid="masterplan-hero">
      <img src={POSTER} alt="" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" />
      <video ref={video} src={visible && enabled ? VIDEO : undefined} poster={POSTER}
        muted loop playsInline preload="none" aria-hidden="true"
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onError={() => { setFailed(true); setPlaying(false); }}
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${playing ? "opacity-100" : "opacity-0"}`} />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-walnut/80 via-walnut/25 to-walnut/10" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-walnut/40 via-transparent to-transparent" />
      <div className="container-x relative pb-14 pt-40 text-porcelain md:pb-20">
        <p className="eyebrow !text-porcelain/80">{eyebrow}</p>
        <h1 className="display-xl mt-6 max-w-5xl"><Lines lines={lines} delay={0.3} /></h1>
        {lead && <p className="mt-7 max-w-xl text-[15px] leading-[1.75] text-porcelain/85 md:text-[17px]">{lead}</p>}
        <a href="#parcel-plan" className="btn-line mt-8 !border-porcelain/60 !text-porcelain">{thai ? "สำรวจแปลงที่ดิน" : "Explore the parcel plan"} <span aria-hidden="true">→</span></a>
      </div>
      {!failed && <button type="button" onClick={toggle}
        className="absolute right-5 top-28 border border-porcelain/60 bg-walnut/50 px-4 py-2 text-xs text-porcelain focus-visible:outline focus-visible:outline-2 md:right-10"
        aria-label={playing ? (thai ? "หยุดวิดีโอชั่วคราว" : "Pause video") : (thai ? "เล่นวิดีโอ" : "Play video")}>
        {playing ? (thai ? "หยุดชั่วคราว" : "Pause") : (thai ? "เล่นวิดีโอ" : "Play")}
      </button>}
    </section>
  );
}
