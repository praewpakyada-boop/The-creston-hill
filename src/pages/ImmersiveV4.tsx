import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties, FC, MouseEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useReducedMotion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import { PrimaryLogo } from "@/components/Logo";
import { EgretGuide } from "@/components/immersive/EgretGuide";
import type { EgretMotionState } from "@/components/immersive/EgretGuide";
import { GatehouseLandingScene } from "@/components/immersive/GatehouseLandingScene";
import { ValleySoundEngine } from "@/components/immersive/valleySoundEngine";
import styles from "./ImmersiveV4.module.css";

const MEDIA = {
  valleySunset: "/assets/estate-valley-sunset.jpg",
  aerial: "/assets/project-aerial.webp",
  lake: "/assets/estate-lake.webp",
  gatehouse: "/assets/gatehouse-arrival.webp",
} as const;

const CHAPTERS = [
  { id: 1, label: "01", anchorProgress: 0.0 },
  { id: 2, label: "02", anchorProgress: 0.4 },
  { id: 3, label: "03", anchorProgress: 0.88 },
] as const;

function clamp01(v: number) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

type RevealPlateProps = {
  src: string;
  alt: string;
  className?: string;
  style?: CSSProperties;
};

const RevealPlate: FC<RevealPlateProps> = ({ src, alt, className, style }) => {
  const plateRef = useRef<HTMLDivElement | null>(null);

  const handleMove = useCallback((e: MouseEvent<HTMLDivElement>) => {
    const el = plateRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    el.style.setProperty("--rx", `${x.toFixed(1)}%`);
    el.style.setProperty("--ry", `${y.toFixed(1)}%`);
  }, []);

  const handleLeave = useCallback(() => {
    const el = plateRef.current;
    if (!el) return;
    el.style.setProperty("--rx", "50%");
    el.style.setProperty("--ry", "50%");
  }, []);

  return (
    <div
      ref={plateRef}
      className={`${styles.revealPlate} ${className ?? ""}`}
      style={style}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
    >
      <img src={src} alt={alt} className={styles.plateBaseImg} loading="eager" />
      <img src={src} alt="" aria-hidden="true" className={styles.plateColorImg} loading="eager" />
    </div>
  );
};

export default function ImmersiveV4() {
  const { lang, to } = useLanguage() as unknown as {
    lang: string;
    to: (path: string) => string;
  };
  const isThai = lang === "th";
  const navigate = useNavigate();
  const reduce = useReducedMotion() ?? false;

  usePageMeta(
    isThai
      ? "เดอะ เครสตัน ฮิลล์ | การเดินทางผ่านหุบเขาเขาใหญ่ (Immersive)"
      : "The Creston Hill | A Flight Through the Valley (Immersive)",
    isThai
      ? "ประสบการณ์เชิงพื้นที่แห่งหุบเขาเขาใหญ่ นำทางโดยนกยางขาวร่อนลงสู่หน้าป้อมทางเข้าโครงการเดอะ เครสตัน ฮิลล์"
      : "A spatial storytelling arrival into Khao Yai guided by the White Egret landing before The Creston Hill gatehouse.",
  );

  // Imperative motion refs — ZERO React re-renders on scroll or pointer move
  const trackRef = useRef<HTMLDivElement | null>(null);
  const mobileFlowRef = useRef<HTMLDivElement | null>(null);
  const motionRef = useRef<EgretMotionState>({ progress: 0, pointerX: 0, pointerY: 0 });
  const mobileMotionRef = useRef<EgretMotionState>({ progress: 0, pointerX: 0, pointerY: 0 });
  const soundRef = useRef<ValleySoundEngine | null>(null);

  // DOM refs for 60fps imperative transforms
  const bgPlaneRef = useRef<HTMLDivElement | null>(null);
  const fgLeftRef = useRef<HTMLDivElement | null>(null);
  const fgRightRef = useRef<HTMLDivElement | null>(null);
  const mountainRef = useRef<HTMLDivElement | null>(null);
  const pathwayRef = useRef<HTMLDivElement | null>(null);
  const pathwayVeilRef = useRef<HTMLDivElement | null>(null);
  const aerialRef = useRef<HTMLDivElement | null>(null);
  const lakeRef = useRef<HTMLDivElement | null>(null);
  const discoverBoxRef = useRef<HTMLDivElement | null>(null);
  const actRefs = useRef<Array<HTMLElement | null>>([null, null, null]);

  // Discrete UI state ONLY
  const [activeChapter, setActiveChapter] = useState<1 | 2 | 3>(1);
  const [soundOn, setSoundOn] = useState(false);
  const [transitioning, setTransitioning] = useState(false);

  const chapterRef = useRef<1 | 2 | 3>(1);

  const applyFrameToDom = useCallback(() => {
    const { progress, pointerX, pointerY } = motionRef.current;

    // 3-Act Lobby Opacity & Y Curves:
    // Act 01 (0.00 - 0.28): Arrival Portal Expansion
    // Act 02 (0.28 - 0.56): Full-Frame Valley Flight
    // Act 03 (0.56 - 1.00): Real 3D Gatehouse Landing + Slow-Reveal DISCOVER Box
    const act1Out = smoothstep(0.20, 0.30, progress);
    const act1Opacity = 1 - act1Out;

    const act2In = smoothstep(0.24, 0.33, progress);
    const act2Out = smoothstep(0.50, 0.58, progress);
    const act2Opacity = act2In * (1 - act2Out);

    const act3In = smoothstep(0.52, 0.59, progress);
    const act3Opacity = act3In;

    const opacities = [act1Opacity, act2Opacity, act3Opacity];
    const yOffsets = [
      lerp(0, -24, act1Out),
      lerp(24, -20, smoothstep(0.24, 0.58, progress)),
      0, // Pin 3D WebGL Gatehouse scene cleanly to full viewport
    ];

    for (let i = 0; i < 3; i++) {
      const el = actRefs.current[i];
      if (!el) continue;
      const op = opacities[i];
      el.style.opacity = op.toFixed(3);
      el.style.transform = `translate3d(0, ${yOffsets[i].toFixed(1)}px, 0)`;
      el.style.pointerEvents = op > 0.2 ? "auto" : "none";
      const hidden = op < 0.2;
      el.setAttribute("aria-hidden", hidden ? "true" : "false");
      if (hidden) {
        el.setAttribute("inert", "");
      } else {
        el.removeAttribute("inert");
      }
    }

    // Slow-appearing DISCOVER box right after the White Egret touches down at the Gatehouse
    const discoverReveal = smoothstep(0.84, 0.96, progress);
    if (discoverBoxRef.current) {
      discoverBoxRef.current.style.opacity = discoverReveal.toFixed(3);
      discoverBoxRef.current.style.transform = `translate3d(0, ${lerp(26, 0, discoverReveal).toFixed(1)}px, 0)`;
      discoverBoxRef.current.style.pointerEvents = discoverReveal > 0.25 ? "auto" : "none";
      discoverBoxRef.current.setAttribute("aria-hidden", discoverReveal < 0.25 ? "true" : "false");
    }

    // 3-Plane Spatial Parallax
    const bgY = lerp(0, -64, progress);
    const bgX = pointerX * -10;
    if (bgPlaneRef.current) {
      bgPlaneRef.current.style.transform = `translate3d(${bgX.toFixed(1)}px, ${bgY.toFixed(1)}px, 0)`;
    }

    const fgShiftY = lerp(0, -140, progress);
    const fgPartX = lerp(0, 52, smoothstep(0, 0.5, progress));
    const fgPx = pointerX * 16;
    const fgPy = pointerY * 10;
    const fgGateHide = 1 - act3Opacity;
    const fgOp = (lerp(1, 0.38, progress) * fgGateHide).toFixed(3);

    if (fgLeftRef.current) {
      fgLeftRef.current.style.transform = `translate3d(${(-fgPartX + fgPx).toFixed(1)}px, ${(fgShiftY + fgPy).toFixed(1)}px, 0)`;
      fgLeftRef.current.style.opacity = fgOp;
    }
    if (fgRightRef.current) {
      fgRightRef.current.style.transform = `translate3d(${(fgPartX + fgPx).toFixed(1)}px, ${(fgShiftY * 0.9 + fgPy).toFixed(1)}px, 0)`;
      fgRightRef.current.style.opacity = fgOp;
    }

    if (mountainRef.current) {
      mountainRef.current.style.transform = `translate3d(${(pointerX * -8).toFixed(1)}px, ${lerp(0, 26, act1Out).toFixed(1)}px, 0)`;
    }
    if (pathwayRef.current) {
      const expand = smoothstep(0.02, 0.26, progress);
      const topLeftX = lerp(39, 0, expand);
      const topRightX = lerp(61, 100, expand);
      const topY = lerp(66, 0, expand);
      const botLeftX = lerp(26, 0, expand);
      const botRightX = lerp(74, 100, expand);
      pathwayRef.current.style.clipPath = `polygon(${topLeftX.toFixed(2)}% ${topY.toFixed(2)}%, ${topRightX.toFixed(2)}% ${topY.toFixed(2)}%, ${botRightX.toFixed(2)}% 100%, ${botLeftX.toFixed(2)}% 100%)`;
      if (pathwayVeilRef.current) {
        pathwayVeilRef.current.style.opacity = lerp(0.68, 0.0, expand).toFixed(3);
      }
    }
    if (aerialRef.current) {
      const t2 = smoothstep(0.24, 0.56, progress);
      const scale = lerp(1.0, 1.09, t2);
      aerialRef.current.style.transform = `translate3d(${(pointerX * -14).toFixed(1)}px, ${(pointerY * -10).toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
    }
    if (lakeRef.current) {
      const lakeFade = smoothstep(0.40, 0.52, progress);
      const scale = lerp(1.04, 1.11, lakeFade);
      lakeRef.current.style.opacity = lakeFade.toFixed(3);
      lakeRef.current.style.transform = `translate3d(${(pointerX * -18).toFixed(1)}px, ${(pointerY * -12).toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
    }

    const nextChapter: 1 | 2 | 3 = progress < 0.28 ? 1 : progress < 0.56 ? 2 : 3;
    if (nextChapter !== chapterRef.current) {
      chapterRef.current = nextChapter;
      setActiveChapter(nextChapter);
      soundRef.current?.playChapterChime();
    }
  }, []);

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const desktopEl = trackRef.current;
        if (desktopEl && desktopEl.offsetHeight > 0) {
          const rect = desktopEl.getBoundingClientRect();
          const scrollable = Math.max(1, desktopEl.offsetHeight - window.innerHeight);
          motionRef.current.progress = clamp01(-rect.top / scrollable);
          applyFrameToDom();
        }
        const mobileEl = mobileFlowRef.current;
        if (mobileEl && mobileEl.offsetHeight > 0) {
          const rect = mobileEl.getBoundingClientRect();
          const scrollable = Math.max(1, mobileEl.offsetHeight - window.innerHeight);
          mobileMotionRef.current.progress = clamp01(-rect.top / scrollable);
        }
      });
    };

    applyFrameToDom();
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [applyFrameToDom]);

  useEffect(() => {
    return () => {
      if (soundRef.current) {
        soundRef.current.dispose();
        soundRef.current = null;
      }
    };
  }, []);

  const handleStageMouseMove = useCallback(
    (e: MouseEvent<HTMLDivElement>) => {
      motionRef.current.pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      motionRef.current.pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
      applyFrameToDom();
    },
    [applyFrameToDom],
  );

  const toggleSound = useCallback(() => {
    if (!soundRef.current) {
      soundRef.current = new ValleySoundEngine();
    }
    if (soundOn) {
      soundRef.current.stop();
      setSoundOn(false);
    } else {
      soundRef.current.start();
      setSoundOn(true);
    }
  }, [soundOn]);

  const navigateWithMist = useCallback(
    (path: string) => (e: MouseEvent<HTMLAnchorElement>) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      setTransitioning(true);
      window.setTimeout(() => {
        navigate(path);
        setTransitioning(false);
      }, 320);
    },
    [navigate],
  );

  const jumpToProgress = useCallback((anchorProgress: number) => {
    const el = trackRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: top + scrollable * anchorProgress,
      behavior: "smooth",
    });
  }, []);

  const altLangPath = isThai ? "/immersive" : "/th/immersive";

  return (
    <div
      className={styles.root}
      data-immersive-version="v4.3"
      data-testid="immersive-v4-page"
    >
      <div
        className={`${styles.mistOverlay} ${transitioning ? styles.mistOverlayActive : ""}`}
        aria-hidden="true"
      />

      {/* DESKTOP 3-ACT SPATIAL LOBBY EXPERIENCE */}
      <div ref={trackRef} className={styles.desktopTrack}>
        <div className={styles.stickyStage} onMouseMove={handleStageMouseMove}>
          {/* Minimal Top Whisper Bar */}
          <header className={styles.whisperBar} aria-label={isThai ? "เมนูประสบการณ์เชิงพื้นที่" : "Immersive navigation"}>
            <div className={styles.whisperLeft}>
              <button
                type="button"
                className={`${styles.whisperBtn} ${isThai ? styles.whisperBtnThai : ""}`}
                onClick={toggleSound}
                aria-pressed={soundOn}
                data-testid="v4-sound-toggle"
              >
                <span
                  className={`${styles.soundDot} ${soundOn ? styles.soundDotOn : ""}`}
                  aria-hidden="true"
                />
                <span>
                  {soundOn
                    ? isThai
                      ? "เสียงธรรมชาติ · เปิด"
                      : "SOUND ON"
                    : isThai
                      ? "เสียงธรรมชาติ · ปิด"
                      : "SOUND OFF"}
                </span>
              </button>
            </div>

            <a
              href={to("/")}
              className={styles.whisperCenter}
              onClick={navigateWithMist(to("/"))}
              aria-label="The Creston Hill Home"
            >
              <PrimaryLogo className="h-[54px] w-auto" />
            </a>

            <div className={styles.whisperRight}>
              <a
                href={altLangPath}
                className={styles.whisperLink}
                onClick={navigateWithMist(altLangPath)}
                data-testid="v4-lang-toggle"
              >
                {isThai ? "EN" : "TH"}
              </a>
              <a
                href={to("/")}
                className={`${styles.whisperLink} ${isThai ? styles.whisperLinkThai : ""}`}
                onClick={navigateWithMist(to("/"))}
                data-testid="v4-close"
              >
                {isThai ? "ปิด" : "CLOSE"}
              </a>
            </div>
          </header>

          {/* Background Plane (0.42x): Topographic Contours */}
          <div ref={bgPlaneRef} className={styles.bgPlane} aria-hidden="true">
            <svg viewBox="0 0 1440 900" fill="none" className={styles.contourSvg}>
              <path
                d="M-60 660 C 210 560, 440 610, 720 530 C 980 455, 1210 510, 1500 430"
                stroke="#C4AD8A"
                strokeWidth="1"
              />
              <path
                d="M-60 720 C 250 630, 520 675, 810 595 C 1070 520, 1260 570, 1500 505"
                stroke="#D8D0C5"
                strokeWidth="1"
              />
              <ellipse
                cx="720"
                cy="450"
                rx="540"
                ry="290"
                stroke="#D8D0C5"
                strokeWidth="0.7"
                strokeDasharray="3 8"
              />
            </svg>
          </div>

          {/* Foreground Plane (1.45x): Sculptural CI-Neutral Botanical Vignettes */}
          <div ref={fgLeftRef} className={styles.fgFoliageLeft} aria-hidden="true">
            <svg viewBox="0 0 360 900" fill="none" className="h-full w-full">
              <path
                d="M-20 80 C 120 70, 210 155, 195 270 C 180 375, 95 410, -20 420 Z"
                fill="#EFE7DC"
                opacity="0.78"
              />
              <path
                d="M-30 390 C 135 370, 235 470, 210 600 C 185 715, 90 770, -30 780 Z"
                fill="#EFE7DC"
                opacity="0.64"
              />
              <path
                d="M-10 210 C 95 230, 155 310, 140 430"
                stroke="#D8D0C5"
                strokeWidth="1"
                opacity="0.7"
              />
            </svg>
          </div>
          <div ref={fgRightRef} className={styles.fgFoliageRight} aria-hidden="true">
            <svg viewBox="0 0 360 900" fill="none" className="h-full w-full">
              <path
                d="M380 60 C 240 80, 155 170, 170 285 C 185 385, 265 420, 380 435 Z"
                fill="#EFE7DC"
                opacity="0.78"
              />
              <path
                d="M390 400 C 230 385, 130 485, 155 610 C 178 720, 275 770, 390 785 Z"
                fill="#EFE7DC"
                opacity="0.64"
              />
              <path
                d="M370 220 C 265 245, 205 325, 220 445"
                stroke="#D8D0C5"
                strokeWidth="1"
                opacity="0.7"
              />
            </svg>
          </div>

          {/* Three.js GLB White Egret Spatial Guide (Acts 01 & 02; hands off to GatehouseLandingScene in Act 03) */}
          <EgretGuide motionRef={motionRef} mode="desktop" reducedMotion={reduce} />

          {/* Right-Edge 3-Chapter Rail */}
          <nav className={styles.chapterRail} aria-label={isThai ? "บทการเดินทาง" : "Journey chapters"}>
            {CHAPTERS.map((ch) => (
              <button
                key={ch.id}
                type="button"
                className={`${styles.railItem} ${activeChapter === ch.id ? styles.railItemActive : ""}`}
                onClick={() => jumpToProgress(ch.anchorProgress)}
                aria-current={activeChapter === ch.id ? "step" : undefined}
              >
                <span>{ch.label}</span>
                <span className={styles.railLine} aria-hidden="true" />
              </button>
            ))}
          </nav>

          {/* ACT 01 · ARRIVAL — THE AWAKENING */}
          <section
            ref={(el) => { actRefs.current[0] = el; }}
            className={styles.actLayer}
            style={{ padding: 0 }}
          >
            <div className={styles.act01Canvas}>
              <div className={styles.act01HeadlineBlock}>
                <p
                  className={`font-editorial-sans text-[11px] font-medium text-[#81736A] ${
                    isThai ? "font-thai tracking-normal" : "uppercase tracking-[0.24em]"
                  }`}
                >
                  {isThai ? "เดอะ เครสตัน ฮิลล์ · เขาใหญ่" : "THE CRESTON HILL · KHAO YAI"}
                </p>
                <h1
                  className={`mt-3 text-[#4A3B34] ${
                    isThai
                      ? "font-thai text-[clamp(34px,4.4vw,58px)] font-light leading-[1.3] tracking-normal not-italic"
                      : "font-display text-[clamp(46px,5.4vw,76px)] font-medium leading-[1.03] tracking-[-0.015em]"
                  }`}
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
                  className={`mt-4 text-[#4A3B34] ${
                    isThai
                      ? "font-thai text-[17px] leading-[1.7] tracking-normal"
                      : "font-display text-[clamp(18px,1.5vw,22px)]"
                  }`}
                >
                  {isThai
                    ? "เลือกที่ดินสำหรับบ้านที่อยากสร้าง พร้อมชมแนวทางสถาปัตยกรรมของโครงการ"
                    : "Land for your own home. Architecture to inspire it."}
                </p>
              </div>

              {/* Layered Sculptural Khao Yai Mountain Horizon */}
              <div ref={mountainRef} className={styles.act01MountainHorizon} aria-hidden="true">
                <svg viewBox="0 0 1440 460" preserveAspectRatio="none" className="block h-full w-full">
                  <path
                    d="M0 460 L260 220 L460 315 L720 115 L990 295 L1210 195 L1440 330 L1440 460 Z"
                    fill="#EFE7DC"
                  />
                  <path
                    d="M0 460 L230 250 L435 340 L720 175 L965 325 L1185 215 L1440 365 L1440 460 Z"
                    fill="#D8D0C5"
                    opacity="0.55"
                  />
                </svg>
              </div>

              {/* Centered Perspective Valley Pathway -> Expands to FULL-FRAME 3D Atmosphere */}
              <div
                ref={pathwayRef}
                className={styles.act01PathwayWrap}
                style={{ clipPath: "polygon(39% 66%, 61% 66%, 74% 100%, 26% 100%)" }}
              >
                <div className={styles.act01PathwayClip}>
                  <img
                    src={MEDIA.valleySunset}
                    alt={isThai ? "ทิวทัศน์หุบเขาเดอะ เครสตัน ฮิลล์ ยามเย็น" : "The Creston Hill Khao Yai valley at sunset"}
                    className="h-full w-full object-cover"
                  />
                  <div ref={pathwayVeilRef} className={styles.act01PathwayVeil} aria-hidden="true" />
                </div>
              </div>

              <div className={styles.act01ScrollPrompt}>
                <span
                  className={`font-editorial-sans text-[10px] font-medium text-[#4A3B34] ${
                    isThai ? "font-thai text-[12px] tracking-normal" : "uppercase tracking-[0.24em]"
                  }`}
                >
                  {isThai ? "เลื่อนลงเพื่อเริ่มต้นการเดินทาง" : "SCROLL TO EXPLORE"}
                </span>
                <span className="font-display text-base leading-none text-[#4A3B34]" aria-hidden="true">
                  ↓
                </span>
              </div>
            </div>
          </section>

          {/* ACT 02 · FULL-FRAME 3D VALLEY ATMOSPHERE + EDITORIAL NARRATION PANEL */}
          <section ref={(el) => { actRefs.current[1] = el; }} className={styles.actLayer} style={{ padding: 0 }}>
            <div className={styles.act02FullFrame}>
              <div ref={aerialRef} className={styles.act02BackdropLayer}>
                <img
                  src={MEDIA.aerial}
                  alt={isThai ? "ภาพมุมสูงโครงการเดอะ เครสตัน ฮิลล์" : "Aerial view of The Creston Hill valley"}
                  className={styles.act02BackdropImg}
                />
              </div>

              <div ref={lakeRef} className={styles.act02BackdropLayer} style={{ opacity: 0 }}>
                <img
                  src={MEDIA.lake}
                  alt={isThai ? "ทะเลสาบและพื้นที่สีเขียวภายในโครงการ" : "Still lake and greenery at The Creston Hill"}
                  className={styles.act02BackdropImg}
                />
              </div>

              <div className={styles.act02NarrationBox}>
                <p
                  className={`mb-3 font-editorial-sans text-[11px] font-medium text-[#81736A] ${
                    isThai ? "font-thai text-[13px] tracking-normal" : "uppercase tracking-[0.24em]"
                  }`}
                >
                  {isThai ? "บทที่ 02 · สู่หุบเขาเขาใหญ่" : "CHAPTER 02 · TAKE FLIGHT"}
                </p>
                <h2
                  className={`mb-4 text-[#4A3B34] ${
                    isThai
                      ? "font-thai text-[clamp(26px,2.6vw,38px)] font-light leading-[1.35] tracking-normal not-italic"
                      : "font-display text-[clamp(30px,3vw,42px)] font-normal leading-[1.12]"
                  }`}
                >
                  {isThai ? (
                    <>
                      ที่ซึ่งความสูงสงบนิ่ง
                      <br />
                      <span className="not-italic text-[#5D4B43]">บรรจบผืนน้ำ</span>
                    </>
                  ) : (
                    <>
                      Where Elevation Meets{" "}
                      <em className="italic text-[#5D4B43]">Stillness.</em>
                    </>
                  )}
                </h2>
                <p
                  className={`mb-4 text-[#4A3B34] ${
                    isThai
                      ? "font-thai text-[15.5px] leading-[1.8] tracking-normal"
                      : "font-display text-[19px] leading-[1.6]"
                  }`}
                >
                  {isThai
                    ? "หุบเขาค่อย ๆ เปิดมุมมองออกทีละชั้น — ที่ดินส่วนบุคคลที่วางผังตามแนวเนินเขาและสายลมธรรมชาติ เผยให้เห็นแนวทิวเขาและผืนน้ำอันเงียบสงบในทุกฤดูกาล"
                    : "The valley unfolds in quiet layers — private land plots oriented toward Khao Yai’s forested ridgelines, where morning mist drifts softly across still water and open lawns."}
                </p>
                <p
                  className={`text-[#625D58] ${
                    isThai
                      ? "font-thai text-[13.5px] leading-[1.75] tracking-normal"
                      : "font-editorial-sans text-[12.5px] leading-[1.75]"
                  }`}
                >
                  {isThai
                    ? "ผังแม่บทความหนาแน่นต่ำรักษาเส้นขอบฟ้าที่โปร่งโล่งและสัดส่วนธรรมชาติไว้อย่างยั่งยืน"
                    : "Low-density masterplanning preserves unobstructed horizon lines, natural breezes, and a lasting architectural harmony across every season."}
                </p>
              </div>

              <div className={styles.act02AtmoBadge}>
                {isThai ? "หุบเขาเขาใหญ่ · มุมมอง 3 มิติเต็มเฟรม" : "KHAO YAI VALLEY · FULL-FRAME ATMOSPHERE"}
              </div>
            </div>
          </section>

          {/* ACT 03 · THE ARRIVAL GATE — REAL 3D IMMERSIVE GATEHOUSE LANDING + SLOW-REVEAL DISCOVER BOX */}
          <section ref={(el) => { actRefs.current[2] = el; }} className={styles.actLayer} style={{ padding: 0 }}>
            <div className={styles.act02FullFrame}>
              <GatehouseLandingScene
                motionRef={motionRef}
                startProgress={0.56}
                endProgress={0.90}
                reducedMotion={reduce}
                isThai={isThai}
              />

              {/* Floating Pearl Ivory Editorial Narration Box */}
              <div className={styles.act02NarrationBox}>
                <p
                  className={`mb-3 font-editorial-sans text-[11px] font-medium text-[#81736A] ${
                    isThai ? "font-thai text-[13px] tracking-normal" : "uppercase tracking-[0.24em]"
                  }`}
                >
                  {isThai ? "บทที่ 03 · สู่หน้าป้อมทางเข้าโครงการ" : "CHAPTER 03 · THE ARRIVAL GATE"}
                </p>
                <h2
                  className={`mb-4 text-[#4A3B34] ${
                    isThai
                      ? "font-thai text-[clamp(26px,2.5vw,36px)] font-light leading-[1.35] tracking-normal not-italic"
                      : "font-display text-[clamp(30px,2.9vw,40px)] font-normal leading-[1.12]"
                  }`}
                >
                  {isThai ? (
                    <>
                      ร่อนลงสู่{" "}
                      <span className="not-italic text-[#5D4B43]">ประตูแห่งหุบเขาส่วนตัว</span>
                    </>
                  ) : (
                    <>
                      Touchdown at the{" "}
                      <em className="italic text-[#5D4B43]">Private Threshold.</em>
                    </>
                  )}
                </h2>
                <p
                  className={`mb-4 text-[#4A3B34] ${
                    isThai
                      ? "font-thai text-[15.5px] leading-[1.8] tracking-normal"
                      : "font-display text-[19px] leading-[1.6]"
                  }`}
                >
                  {isThai
                    ? "จากฟากฟ้าเหนือทิวเขาเขาใหญ่ นกยางขาวค่อย ๆ ร่อนลงแตะพื้นหน้าซุ้มประตูไม้สีเข้มสองชั้นและแนวสนฉัตรสูงสง่า — จุดเริ่มต้นของการก้าวเข้าสู่โลกแห่งความสงบของเดอะ เครสตัน ฮิลล์"
                    : "Descending from the mountain ridge, the White Egret flares its wings and settles before the dark-timber gatehouse framed by tall Norfolk pines — the quiet threshold into The Creston Hill."}
                </p>
                <p
                  className={`text-[#625D58] ${
                    isThai
                      ? "font-thai text-[13.5px] leading-[1.75] tracking-normal"
                      : "font-editorial-sans text-[12.5px] leading-[1.75]"
                  }`}
                >
                  {isThai
                    ? "ระบบรักษาความปลอดภัยตลอด 24 ชั่วโมงและสถาปัตยกรรมหน้าโครงการที่กลมกลืนกับภูเขา โอบล้อมความเป็นส่วนตัวตั้งแต่วินาทีแรกที่เดินทางมาถึง"
                    : "24-hour estate security and timber-and-stone arrival architecture establish an immediate sense of sanctuary from the moment you arrive."}
                </p>
              </div>

              {/* Slow-Appearing DISCOVER Box -> Straight Through to Full-Frame Video Homepage */}
              <div
                ref={discoverBoxRef}
                className={styles.discoverBox}
                style={{ opacity: 0, pointerEvents: "none" }}
                aria-hidden="true"
              >
                <p
                  className={`font-editorial-sans text-[10px] font-medium text-[#81736A] ${
                    isThai ? "font-thai text-[12px] tracking-normal" : "uppercase tracking-[0.24em]"
                  }`}
                >
                  {isThai ? "เข้าสู่โลกของเดอะ เครสตัน ฮิลล์" : "ENTER THE CRESTON HILL"}
                </p>
                <p
                  className={`text-[#4A3B34] ${
                    isThai
                      ? "font-thai text-[15px] leading-[1.6]"
                      : "font-display text-[20px] leading-[1.3]"
                  }`}
                >
                  {isThai
                    ? "พร้อมเริ่มต้นการสำรวจหุบเขาและสถาปัตยกรรมส่วนตัว"
                    : "Step through the arrival gate into the estate."}
                </p>
                <a
                  href={to("/")}
                  onClick={navigateWithMist(to("/"))}
                  data-testid="v4-discover-home"
                  className="inline-flex w-full items-center justify-center bg-[#4A3B34] px-8 py-3.5 font-editorial-sans text-[11px] font-medium uppercase tracking-[0.26em] text-[#F7F2EA] transition-colors hover:bg-[#5D4B43]"
                >
                  DISCOVER
                </a>
              </div>

              <div className={styles.act02AtmoBadge}>
                {isThai ? "หน้าป้อมทางเข้าโครงการ · ประสบการณ์ 3 มิติ" : "THE GATEHOUSE · 3D IMMERSIVE LANDING"}
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* MOBILE & REDUCED-MOTION 3-ACT EDITORIAL LOBBY */}
      <div ref={mobileFlowRef} className={styles.mobileFlow}>
        <EgretGuide motionRef={mobileMotionRef} mode="mobile" reducedMotion={reduce} />

        <header className={styles.mobileWhisperBar} aria-label="Immersive navigation">
          <div className={styles.whisperLeft}>
            <button
              type="button"
              className={`${styles.whisperBtn} ${isThai ? styles.whisperBtnThai : ""}`}
              onClick={toggleSound}
              aria-pressed={soundOn}
            >
              <span
                className={`${styles.soundDot} ${soundOn ? styles.soundDotOn : ""}`}
                aria-hidden="true"
              />
              <span>{soundOn ? (isThai ? "เปิดเสียง" : "SOUND ON") : isThai ? "ปิดเสียง" : "SOUND OFF"}</span>
            </button>
          </div>
          <a href={to("/")} className={styles.whisperCenter} onClick={navigateWithMist(to("/"))}>
            <PrimaryLogo className="h-10 w-auto" />
          </a>
          <div className={styles.whisperRight}>
            <a href={altLangPath} className={styles.whisperLink} onClick={navigateWithMist(altLangPath)}>
              {isThai ? "EN" : "TH"}
            </a>
            <a
              href={to("/")}
              className={`${styles.whisperLink} ${isThai ? styles.whisperLinkThai : ""}`}
              onClick={navigateWithMist(to("/"))}
            >
              {isThai ? "ปิด" : "CLOSE"}
            </a>
          </div>
        </header>

        <section className="flex flex-col items-center gap-6 px-5 py-12 text-center">
          <p
            className={`font-editorial-sans text-[11px] text-[#81736A] ${
              isThai ? "font-thai text-[13px] tracking-normal" : "uppercase tracking-[0.22em]"
            }`}
          >
            {isThai ? "เดอะ เครสตัน ฮิลล์ · เขาใหญ่" : "THE CRESTON HILL · KHAO YAI"}
          </p>
          <h1
            className={`text-[#4A3B34] ${
              isThai
                ? "font-thai text-[34px] font-light leading-[1.3] tracking-normal not-italic"
                : "font-display text-[38px] font-medium leading-[1.1]"
            }`}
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
                <em className="italic text-[#5D4B43]">Defined by Design.</em>
              </>
            )}
          </h1>
          <p className={`text-[#4A3B34] ${isThai ? "font-thai text-[16px]" : "font-display text-[19px]"}`}>
            {isThai
              ? "เลือกที่ดินสำหรับบ้านที่อยากสร้าง พร้อมชมแนวทางสถาปัตยกรรมของโครงการ"
              : "Land for your own home. Architecture to inspire it."}
          </p>
          <RevealPlate
            src={MEDIA.valleySunset}
            alt="The Creston Hill Khao Yai valley"
            className="aspect-[16/10] w-full"
          />
        </section>

        <section className="flex flex-col gap-6 px-5 py-10">
          <p
            className={`font-editorial-sans text-[11px] text-[#81736A] ${
              isThai ? "font-thai text-[13px] tracking-normal" : "uppercase tracking-[0.22em]"
            }`}
          >
            {isThai ? "บทที่ 02 · สู่หุบเขาเขาใหญ่" : "CHAPTER 02 · TAKE FLIGHT"}
          </p>
          <h2
            className={`text-[#4A3B34] ${
              isThai
                ? "font-thai text-[28px] font-light leading-[1.35] not-italic"
                : "font-display text-[32px] leading-[1.15]"
            }`}
          >
            {isThai ? "ที่ซึ่งความสูงสงบนิ่งบรรจบผืนน้ำ" : "Where Elevation Meets Stillness."}
          </h2>
          <RevealPlate src={MEDIA.aerial} alt="Aerial valley view" className="aspect-[16/10] w-full" />
          <RevealPlate src={MEDIA.lake} alt="Estate lake" className="aspect-[16/10] w-full" />
        </section>

        <section className="flex flex-col gap-6 px-5 py-10">
          <p
            className={`font-editorial-sans text-[11px] text-[#81736A] ${
              isThai ? "font-thai text-[13px] tracking-normal" : "uppercase tracking-[0.22em]"
            }`}
          >
            {isThai ? "บทที่ 03 · สู่หน้าป้อมทางเข้าโครงการ" : "CHAPTER 03 · THE ARRIVAL GATE"}
          </p>
          <h2
            className={`text-[#4A3B34] ${
              isThai
                ? "font-thai text-[28px] font-light leading-[1.35] not-italic"
                : "font-display text-[32px] leading-[1.15]"
            }`}
          >
            {isThai ? "ร่อนลงสู่ประตูแห่งหุบเขาส่วนตัว" : "Touchdown at the Private Threshold."}
          </h2>
          <RevealPlate
            src={MEDIA.gatehouse}
            alt={isThai ? "หน้าป้อมทางเข้าโครงการเดอะ เครสตัน ฮิลล์" : "The Creston Hill entrance gatehouse"}
            className="aspect-[16/10] w-full"
          />
          <div className="mt-4 flex flex-col items-center gap-4 border border-[#C4AD8A]/50 bg-[#F7F2EA] p-6 text-center">
            <p className={`text-[#4A3B34] ${isThai ? "font-thai text-[15px]" : "font-display text-[20px]"}`}>
              {isThai
                ? "เข้าสู่โลกของเดอะ เครสตัน ฮิลล์"
                : "Step through the arrival gate into the estate."}
            </p>
            <a
              href={to("/")}
              onClick={navigateWithMist(to("/"))}
              data-testid="v4-discover-home-mobile"
              className="w-full max-w-[260px] bg-[#4A3B34] px-8 py-4 font-editorial-sans text-[11px] font-medium uppercase tracking-[0.26em] text-[#F7F2EA] transition-colors hover:bg-[#5D4B43]"
            >
              DISCOVER
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}
