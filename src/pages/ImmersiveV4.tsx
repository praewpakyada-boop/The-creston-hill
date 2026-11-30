import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
import { RESIDENCES as ESTATE_RESIDENCES } from "@/data/estate";
import styles from "./ImmersiveV4.module.css";

const MEDIA = {
  valleySunset: "/assets/estate-valley-sunset.jpg",
  aerial: "/assets/project-aerial.webp",
  lake: "/assets/estate-lake.webp",
  gatehouse: "/assets/gatehouse-arrival.webp",
  timber: "/assets/tch-material-02-timber-joinery.webp",
  stone: "/assets/tch-material-01-craftsmanship.webp",
  woodwork: "/assets/tch-material-03-stone-woodwork.webp",
} as const;

const MATERIALS = [
  {
    num: "01",
    enLabel: "Timber Joinery",
    thLabel: "งานไม้และโครงสร้าง",
    img: MEDIA.timber,
  },
  {
    num: "02",
    enLabel: "Natural Stone",
    thLabel: "พื้นผิวหินธรรมชาติ",
    img: MEDIA.stone,
  },
  {
    num: "03",
    enLabel: "Architectural Woodwork",
    thLabel: "รายละเอียดงานไม้",
    img: MEDIA.woodwork,
  },
] as const;

const CHAPTERS = [
  { id: 1, label: "01", anchorProgress: 0.0 },
  { id: 2, label: "02", anchorProgress: 0.22 },
  { id: 3, label: "03", anchorProgress: 0.44 },
  { id: 4, label: "04", anchorProgress: 0.58 },
  { id: 5, label: "05", anchorProgress: 0.82 },
  { id: 6, label: "06", anchorProgress: 0.96 },
] as const;

type ResidenceContentMap = Record<
  string,
  {
    eyebrow?: string;
    type?: string;
    subtitle?: string;
    desc?: string;
    body?: string;
  }
>;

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
  const { lang, t, to } = useLanguage() as unknown as {
    lang: string;
    t: { residencesData?: ResidenceContentMap };
    to: (path: string) => string;
  };
  const isThai = lang === "th";
  const navigate = useNavigate();
  const reduce = useReducedMotion() ?? false;

  usePageMeta(
    isThai
      ? "เดอะ เครสตัน ฮิลล์ | การเดินทางผ่านหุบเขาเขาใหญ่ (Immersive V4.2)"
      : "The Creston Hill | A Flight Through the Valley (Immersive V4.2)",
    isThai
      ? "ประสบการณ์เชิงพื้นที่แห่งหุบเขาเขาใหญ่ นำทางโดยนกยางขาวผ่านผืนดินและสถาปัตยกรรม Creston I–IV"
      : "A spatial storytelling journey through Khao Yai guided by the White Egret across private valley land and Creston I–IV architecture.",
  );

  // Official verified Creston I-IV data from @/data/estate + official EN/TH copy deck
  const residences = useMemo(() => {
    const dict = t?.residencesData ?? {};
    return ESTATE_RESIDENCES.map((r, idx) => {
      const copy = dict[r.key] ?? {};
      return {
        index: String(idx + 1).padStart(2, "0"),
        key: r.slug,
        name: copy.type || `Creston ${r.roman}`,
        eyebrow: copy.eyebrow || `ARCHITECTURAL REFERENCE · ${r.roman}`,
        subtitle: copy.subtitle || "",
        desc: copy.desc || copy.body || "",
        area: r.area,
        storeys: r.storeys,
        img: r.key === "a" ? "/assets/creston-i-dusk.jpg" : r.exterior,
        href: `/collections/${r.slug}`,
      };
    });
  }, [t]);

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
  const actRefs = useRef<Array<HTMLElement | null>>([null, null, null, null, null, null]);

  // Discrete UI state ONLY (changes at most ~10 times across entire page scroll)
  const [activeChapter, setActiveChapter] = useState<1 | 2 | 3 | 4 | 5 | 6>(1);
  const [activeResidenceIdx, setActiveResidenceIdx] = useState(0);
  const [soundOn, setSoundOn] = useState(false);
  const [transitioning, setTransitioning] = useState(false);

  const chapterRef = useRef<1 | 2 | 3 | 4 | 5 | 6>(1);
  const residenceRef = useRef(0);

  const applyFrameToDom = useCallback(() => {
    const { progress, pointerX, pointerY } = motionRef.current;

    // 6-Act Opacity & Y Curves (Act 03 = Real 3D Immersive Gatehouse Landing!)
    const act1Out = smoothstep(0.11, 0.17, progress);
    const act1Opacity = 1 - act1Out;

    const act2In = smoothstep(0.13, 0.19, progress);
    const act2Out = smoothstep(0.28, 0.34, progress);
    const act2Opacity = act2In * (1 - act2Out);

    // Act 03: Real 3D Immersive Gatehouse Landing (0.32 -> 0.52)
    const act3In = smoothstep(0.29, 0.34, progress);
    const act3Out = smoothstep(0.49, 0.54, progress);
    const act3Opacity = act3In * (1 - act3Out);

    // Act 04: Creston I-IV Sequential Discovery (0.52 -> 0.76)
    const act4In = smoothstep(0.51, 0.56, progress);
    const act4Out = smoothstep(0.74, 0.79, progress);
    const act4Opacity = act4In * (1 - act4Out);

    // Act 05: Materiality (0.76 -> 0.89)
    const act5In = smoothstep(0.76, 0.81, progress);
    const act5Out = smoothstep(0.87, 0.91, progress);
    const act5Opacity = act5In * (1 - act5Out);

    // Act 06: Your Place in the Valley (0.89 -> 1.00)
    const act6In = smoothstep(0.89, 0.94, progress);
    const act6Opacity = act6In;

    const opacities = [act1Opacity, act2Opacity, act3Opacity, act4Opacity, act5Opacity, act6Opacity];
    const yOffsets = [
      lerp(0, -24, act1Out),
      lerp(24, -20, smoothstep(0.13, 0.34, progress)),
      0, // Keep 3D WebGL Gatehouse scene pinned at full viewport with zero vertical seam
      lerp(24, -18, smoothstep(0.51, 0.79, progress)),
      lerp(28, -20, smoothstep(0.76, 0.91, progress)),
      lerp(24, 0, act6In),
    ];

    for (let i = 0; i < 6; i++) {
      const el = actRefs.current[i];
      if (!el) continue;
      const op = opacities[i];
      el.style.opacity = op.toFixed(3);
      el.style.transform = `translate3d(0, ${yOffsets[i].toFixed(1)}px, 0)`;
      el.style.pointerEvents = op > 0.2 ? "auto" : "none";
      // Accessibility: prevent keyboard focus from ever entering hidden acts
      const hidden = op < 0.2;
      el.setAttribute("aria-hidden", hidden ? "true" : "false");
      if (hidden) {
        el.setAttribute("inert", "");
      } else {
        el.removeAttribute("inert");
      }
    }

    // 3-Plane Spatial Parallax
    const bgY = lerp(0, -64, progress);
    const bgX = pointerX * -10;
    if (bgPlaneRef.current) {
      bgPlaneRef.current.style.transform = `translate3d(${bgX.toFixed(1)}px, ${bgY.toFixed(1)}px, 0)`;
    }

    const fgShiftY = lerp(0, -160, progress);
    const fgPartX = lerp(0, 52, smoothstep(0, 0.45, progress));
    const fgPx = pointerX * 16;
    const fgPy = pointerY * 10;
    // Fade foreground botanical silhouettes cleanly away during the full-frame 3D Gatehouse Landing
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
      // Smoothly expand trapezoid portal all the way to FULL-FRAME 100vw x 100vh atmosphere!
      const expand = smoothstep(0.02, 0.16, progress);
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
      const t2 = smoothstep(0.13, 0.34, progress);
      const scale = lerp(1.0, 1.09, t2);
      aerialRef.current.style.transform = `translate3d(${(pointerX * -14).toFixed(1)}px, ${(pointerY * -10).toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
    }
    if (lakeRef.current) {
      const lakeFade = smoothstep(0.22, 0.30, progress);
      const scale = lerp(1.04, 1.11, lakeFade);
      lakeRef.current.style.opacity = lakeFade.toFixed(3);
      lakeRef.current.style.transform = `translate3d(${(pointerX * -18).toFixed(1)}px, ${(pointerY * -12).toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
    }

    // Discrete state transitions only (+ gentle acoustic chapter chime when sound is ON)
    const nextChapter: 1 | 2 | 3 | 4 | 5 | 6 =
      progress < 0.16
        ? 1
        : progress < 0.32
          ? 2
          : progress < 0.52
            ? 3
            : progress < 0.76
              ? 4
              : progress < 0.89
                ? 5
                : 6;
    if (nextChapter !== chapterRef.current) {
      chapterRef.current = nextChapter;
      setActiveChapter(nextChapter);
      soundRef.current?.playChapterChime();
    }

    const act4Local = clamp01((progress - 0.53) / (0.75 - 0.53));
    const nextResIdx = Math.min(residences.length - 1, Math.floor(act4Local * residences.length));
    if (nextResIdx !== residenceRef.current) {
      residenceRef.current = nextResIdx;
      setActiveResidenceIdx(nextResIdx);
    }
  }, [residences.length]);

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

  const activeRes = residences[activeResidenceIdx] ?? residences[0];
  const altLangPath = isThai ? "/immersive" : "/th/immersive";

  return (
    <div
      className={styles.root}
      data-immersive-version="v4.2"
      data-testid="immersive-v4-page"
    >
      <div
        className={`${styles.mistOverlay} ${transitioning ? styles.mistOverlayActive : ""}`}
        aria-hidden="true"
      />

      {/* DESKTOP 5-ACT SPATIAL FLIGHT EXPERIENCE */}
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

          {/* Foreground Plane (1.45x): Sculptural CI-Neutral Botanical Vignettes (Zero Duplicate Lake Photo) */}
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

          {/* Sculptural / Three.js GLB White Egret Spatial Guide */}
          <EgretGuide motionRef={motionRef} mode="desktop" reducedMotion={reduce} />

          {/* Right-Edge Chapter Rail */}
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

              {/* Layered Sculptural Khao Yai Mountain Horizon (Strictly CI Neutrals) */}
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

              {/* Floating Bottom-Right Editorial Aside */}
              <aside className={styles.act01Aside}>
                <p
                  className={`mb-3 text-[#4A3B34] ${
                    isThai
                      ? "font-thai text-[21px] font-normal leading-[1.4] tracking-normal"
                      : "font-display text-[clamp(22px,1.9vw,28px)] font-medium leading-[1.2]"
                  }`}
                >
                  {isThai ? (
                    <>
                      ภูมิทัศน์กำหนด
                      <br />
                      จังหวะแห่งการอยู่อาศัย
                    </>
                  ) : (
                    <>
                      The landscape
                      <br />
                      sets the rhythm.
                    </>
                  )}
                </p>
                <a
                  href={to("/collections/land")}
                  onClick={navigateWithMist(to("/collections/land"))}
                  className={`border-b border-[#4A3B34]/40 pb-0.5 text-[#4A3B34] transition-colors hover:border-[#5D4B43] hover:text-[#5D4B43] ${
                    isThai ? "font-thai text-[15px]" : "font-display text-[17px]"
                  }`}
                >
                  {isThai ? "สำรวจที่ดินในหุบเขา" : "Discover the land."}
                </a>
              </aside>
            </div>
          </section>

          {/* ACT 02 · FULL-FRAME 3D VALLEY ATMOSPHERE + EDITORIAL NARRATION PANEL */}
          <section ref={(el) => { actRefs.current[1] = el; }} className={styles.actLayer} style={{ padding: 0 }}>
            <div className={styles.act02FullFrame}>
              {/* Full-Frame 3D Parallax Aerial Khao Yai Backdrop */}
              <div ref={aerialRef} className={styles.act02BackdropLayer}>
                <img
                  src={MEDIA.aerial}
                  alt={isThai ? "ภาพมุมสูงโครงการเดอะ เครสตัน ฮิลล์" : "Aerial view of The Creston Hill valley"}
                  className={styles.act02BackdropImg}
                />
              </div>

              {/* Full-Frame Cross-Dissolve Estate Lake Backdrop */}
              <div ref={lakeRef} className={styles.act02BackdropLayer} style={{ opacity: 0 }}>
                <img
                  src={MEDIA.lake}
                  alt={isThai ? "ทะเลสาบและพื้นที่สีเขียวภายในโครงการ" : "Still lake and greenery at The Creston Hill"}
                  className={styles.act02BackdropImg}
                />
              </div>

              {/* Floating Pearl Ivory Editorial Narration Box ("แบบช่องนี้") */}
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

          {/* ACT 03 · THE ARRIVAL GATE — REAL 3D IMMERSIVE GATEHOUSE LANDING (หน้าป้อมโครงการ) */}
          <section ref={(el) => { actRefs.current[2] = el; }} className={styles.actLayer} style={{ padding: 0 }}>
            <div className={styles.act02FullFrame}>
              <GatehouseLandingScene
                motionRef={motionRef}
                startProgress={0.32}
                endProgress={0.52}
                reducedMotion={reduce}
                isThai={isThai}
              />

              {/* Floating Pearl Ivory Editorial Narration Box ("แบบช่องนี้") */}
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

              <div className={styles.act02AtmoBadge}>
                {isThai ? "หน้าป้อมทางเข้าโครงการ · ประสบการณ์ 3 มิติ" : "THE GATEHOUSE · 3D IMMERSIVE LANDING"}
              </div>
            </div>
          </section>

          {/* ACT 04 · ARCHITECTURE — SEQUENTIAL DISCOVERY (OFFICIAL PROJECT DATA) */}
          <section ref={(el) => { actRefs.current[3] = el; }} className={styles.actLayer}>
            <div className={styles.act03Stage}>
              <div className={styles.residenceFrame} data-testid="v4-sequential-residence">
                {residences.map((res, idx) => {
                  const isCurrent = idx === activeResidenceIdx;
                  return (
                    <div
                      key={res.key}
                      className={styles.residenceSlide}
                      aria-hidden={!isCurrent}
                      style={{
                        opacity: isCurrent ? 1 : 0,
                        transform: isCurrent ? "scale(1)" : "scale(1.04)",
                        pointerEvents: isCurrent ? "auto" : "none",
                      }}
                    >
                      <RevealPlate
                        src={res.img}
                        alt={`${res.name} residence at The Creston Hill`}
                        style={{ width: "100%", height: "100%" }}
                      />
                    </div>
                  );
                })}
              </div>

              <div className="text-left">
                <p
                  className={`font-editorial-sans text-[11px] font-medium text-[#81736A] ${
                    isThai ? "font-thai text-[13px] tracking-normal" : "uppercase tracking-[0.24em]"
                  }`}
                >
                  {activeRes.eyebrow} · {activeRes.index} / 04
                </p>
                <h2 className="mt-3 font-display text-[clamp(38px,4vw,58px)] font-normal leading-[1.08] text-[#4A3B34]">
                  {activeRes.name}
                </h2>
                <p
                  className={`mt-2 text-[#5D4B43] ${
                    isThai
                      ? "font-thai text-[18px] not-italic tracking-normal"
                      : "font-display text-[20px] italic"
                  }`}
                >
                  {activeRes.subtitle}
                </p>
                <p
                  className={`mt-2 font-editorial-sans text-[11px] text-[#81736A] ${
                    isThai ? "font-thai text-[13px] tracking-normal" : "uppercase tracking-[0.18em]"
                  }`}
                >
                  {isThai
                    ? `พื้นที่ใช้สอย ${activeRes.area} ตร.ม. · ${activeRes.storeys} ชั้น`
                    : `${activeRes.area} SQ.M. · ${activeRes.storeys} ${activeRes.storeys === 1 ? "STOREY" : "STOREYS"}`}
                </p>
                <p
                  className={`mt-4 text-[#625D58] ${
                    isThai
                      ? "font-thai text-[15px] leading-[1.85] tracking-normal"
                      : "font-editorial-sans text-[14px] leading-[1.8]"
                  }`}
                >
                  {activeRes.desc}
                </p>

                <div className="mt-7">
                  <a
                    href={to(activeRes.href)}
                    onClick={navigateWithMist(to(activeRes.href))}
                    className={`inline-flex items-center gap-2 border-b border-[#4A3B34] pb-1 font-editorial-sans text-[11.5px] font-medium text-[#4A3B34] transition-colors hover:border-[#5D4B43] hover:text-[#5D4B43] ${
                      isThai ? "font-thai text-[14px] tracking-normal" : "uppercase tracking-[0.2em]"
                    }`}
                  >
                    <span>
                      {isThai ? `ชมรายละเอียด ${activeRes.name}` : `EXPLORE ${activeRes.name.toUpperCase()}`}
                    </span>
                    <span aria-hidden="true">→</span>
                  </a>
                </div>

                {/* Interactive Sequential Selector */}
                <div className={styles.residenceSelectorRow} role="group" aria-label="Creston I to IV">
                  {residences.map((res, idx) => (
                    <button
                      key={res.key}
                      type="button"
                      onClick={() => jumpToProgress(0.55 + idx * 0.055)}
                      className={`${styles.residencePill} ${idx === activeResidenceIdx ? styles.residencePillActive : ""}`}
                    >
                      {res.index}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* ACT 05 · MATERIALITY — A CLOSER LOOK */}
          <section ref={(el) => { actRefs.current[4] = el; }} className={styles.actLayer}>
            <div className="flex w-full max-w-[1120px] flex-col items-center">
              <p
                className={`font-editorial-sans text-[11px] font-medium text-[#81736A] ${
                  isThai ? "font-thai text-[13px] tracking-normal" : "uppercase tracking-[0.24em]"
                }`}
              >
                {isThai ? "บทที่ 05 · วัสดุและงานช่าง" : "CHAPTER 05 · A CLOSER LOOK"}
              </p>
              <h2
                className={`mt-3 text-center text-[#4A3B34] ${
                  isThai
                    ? "font-thai text-[clamp(30px,3.2vw,46px)] font-light leading-[1.35] tracking-normal not-italic"
                    : "font-display text-[clamp(34px,3.6vw,50px)] font-normal leading-[1.12]"
                }`}
              >
                {isThai ? (
                  <>
                    รายละเอียดที่ <span className="not-italic text-[#5D4B43]">ยืนยาวข้ามกาลเวลา</span>
                  </>
                ) : (
                  <>
                    Crafted for <em className="italic text-[#5D4B43]">Generations.</em>
                  </>
                )}
              </h2>
              <p
                className={`mt-3 max-w-[600px] text-center text-[#625D58] ${
                  isThai
                    ? "font-thai text-[16px] leading-[1.75] tracking-normal"
                    : "font-display text-[clamp(18px,1.5vw,22px)]"
                }`}
              >
                {isThai
                  ? "หินธรรมชาติ ไม้เนื้ออบอุ่น และสัดส่วนที่พอดี — คัดสรรให้กลมกลืนกับทุกฤดูกาลของเขาใหญ่"
                  : "Honest stone, warm timber, and quiet proportion — selected to weather gracefully with the Khao Yai seasons."}
              </p>

              <div className={styles.materialGrid}>
                {MATERIALS.map((mat, idx) => (
                  <div
                    key={mat.num}
                    className={`flex flex-col ${idx === 1 ? styles.materialCardCenter : ""}`}
                  >
                    <RevealPlate
                      src={mat.img}
                      alt={isThai ? mat.thLabel : mat.enLabel}
                      className={styles.materialPlate}
                    />
                    <div className="mt-3.5 flex items-baseline justify-between border-t border-[#D8D0C5] pt-2.5">
                      <span
                        className={`text-[#4A3B34] ${
                          isThai ? "font-thai text-[17px]" : "font-display text-[21px]"
                        }`}
                      >
                        {isThai ? mat.thLabel : mat.enLabel}
                      </span>
                      <span className="font-editorial-sans text-[10px] tracking-[0.2em] text-[#81736A]">
                        {mat.num}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ACT 06 · YOUR PLACE IN THE VALLEY */}
          <section ref={(el) => { actRefs.current[5] = el; }} className={styles.actLayer}>
            <div className="flex max-w-[780px] flex-col items-center text-center">
              <p
                className={`font-editorial-sans text-[11px] font-medium text-[#81736A] ${
                  isThai ? "font-thai text-[13px] tracking-normal" : "uppercase tracking-[0.24em]"
                }`}
              >
                {isThai ? "บทที่ 06 · พื้นที่ของคุณในหุบเขา" : "CHAPTER 06 · YOUR PLACE IN THE VALLEY"}
              </p>
              <h2
                className={`mt-4 text-[#4A3B34] ${
                  isThai
                    ? "font-thai text-[clamp(34px,4.2vw,56px)] font-light leading-[1.3] tracking-normal not-italic"
                    : "font-display text-[clamp(42px,5vw,68px)] font-normal leading-[1.06]"
                }`}
              >
                {isThai ? (
                  <>
                    พื้นที่ของคุณใน <span className="not-italic text-[#5D4B43]">หุบเขาเขาใหญ่</span>
                  </>
                ) : (
                  <>
                    Your Place in <em className="italic text-[#5D4B43]">the Valley.</em>
                  </>
                )}
              </h2>
              <p className="mt-4 font-display text-[22px] italic text-[#5D4B43]">
                Where Nature Shapes a Finer Life.
              </p>
              <p
                className={`mt-3 font-editorial-sans text-[12px] text-[#81736A] ${
                  isThai ? "font-thai text-[13px] tracking-normal" : "uppercase tracking-[0.16em]"
                }`}
              >
                {isThai
                  ? "เดอะ เครสตัน ฮิลล์ เซลส์แกลเลอรี · เขาใหญ่ · เปิดบริการทุกวัน 09:00 – 18:00 น."
                  : "THE CRESTON HILL SALES GALLERY · KHAO YAI · DAILY 09:00 – 18:00"}
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <a
                  href={to("/collections/land")}
                  onClick={navigateWithMist(to("/collections/land"))}
                  className={`bg-[#4A3B34] px-8 py-4 font-editorial-sans text-[11px] font-medium text-[#F7F2EA] transition-colors hover:bg-[#5D4B43] ${
                    isThai ? "font-thai text-[14px] tracking-normal" : "uppercase tracking-[0.2em]"
                  }`}
                >
                  {isThai ? "สำรวจที่ดินในหุบเขา →" : "EXPLORE THE LAND →"}
                </a>
                <a
                  href={to("/masterplan")}
                  onClick={navigateWithMist(to("/masterplan"))}
                  className={`border border-[#C4AD8A] px-7 py-3.5 font-editorial-sans text-[11px] font-medium text-[#4A3B34] transition-colors hover:border-[#4A3B34] ${
                    isThai ? "font-thai text-[14px] tracking-normal" : "uppercase tracking-[0.2em]"
                  }`}
                >
                  {isThai ? "ผังแม่บทอินเทอร์แอกทีฟ →" : "INTERACTIVE MASTERPLAN →"}
                </a>
                <a
                  href={to("/enquiry?interest=viewing")}
                  onClick={navigateWithMist(to("/enquiry?interest=viewing"))}
                  className={`border border-[#D8D0C5] px-7 py-3.5 font-editorial-sans text-[11px] font-medium text-[#4A3B34] transition-colors hover:border-[#4A3B34] ${
                    isThai ? "font-thai text-[14px] tracking-normal" : "uppercase tracking-[0.2em]"
                  }`}
                >
                  {isThai ? "นัดหมายเข้าชมส่วนตัว →" : "PRIVATE VIEWING →"}
                </a>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* MOBILE & REDUCED-MOTION EDITORIAL FLOW (WITH FLOATING WHITE EGRET GUIDE) */}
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
        </section>

        <section className="flex flex-col gap-8 px-5 py-10">
          <p
            className={`font-editorial-sans text-[11px] text-[#81736A] ${
              isThai ? "font-thai text-[13px] tracking-normal" : "uppercase tracking-[0.22em]"
            }`}
          >
            {isThai ? "บทที่ 04 · สถาปัตยกรรม CRESTON I–IV" : "CHAPTER 04 · CRESTON I–IV"}
          </p>
          {residences.map((res) => (
            <a
              key={res.key}
              href={to(res.href)}
              onClick={navigateWithMist(to(res.href))}
              className="flex flex-col gap-2.5"
            >
              <RevealPlate src={res.img} alt={res.name} className="aspect-[4/3] w-full" />
              <span className="font-editorial-sans text-[10px] tracking-[0.2em] text-[#81736A]">
                {res.index} / 04 · {res.area} {isThai ? "ตร.ม." : "SQ.M."}
              </span>
              <span className="font-display text-[26px] text-[#4A3B34]">{res.name}</span>
              <span className={`text-[#625D58] ${isThai ? "font-thai text-[14px]" : "font-editorial-sans text-[13px]"}`}>
                {res.subtitle}
              </span>
            </a>
          ))}
        </section>

        <section className="flex flex-col gap-6 px-5 py-10">
          <p
            className={`font-editorial-sans text-[11px] text-[#81736A] ${
              isThai ? "font-thai text-[13px] tracking-normal" : "uppercase tracking-[0.22em]"
            }`}
          >
            {isThai ? "บทที่ 05 · วัสดุและงานช่าง" : "CHAPTER 05 · MATERIALITY"}
          </p>
          {MATERIALS.map((mat) => (
            <div key={mat.num} className="flex flex-col gap-2">
              <RevealPlate src={mat.img} alt={isThai ? mat.thLabel : mat.enLabel} className="aspect-[3/4] w-full" />
              <div className="flex justify-between border-t border-[#D8D0C5] pt-2">
                <span className={`text-[#4A3B34] ${isThai ? "font-thai text-[17px]" : "font-display text-[20px]"}`}>
                  {isThai ? mat.thLabel : mat.enLabel}
                </span>
                <span className="font-editorial-sans text-[10px] tracking-[0.2em] text-[#81736A]">
                  {mat.num}
                </span>
              </div>
            </div>
          ))}
        </section>

        <section className="flex flex-col items-center gap-5 px-5 py-14 text-center">
          <h2
            className={`text-[#4A3B34] ${
              isThai
                ? "font-thai text-[30px] font-light leading-[1.3] not-italic"
                : "font-display text-[34px] leading-[1.15]"
            }`}
          >
            {isThai ? "พื้นที่ของคุณในหุบเขาเขาใหญ่" : "Your Place in the Valley."}
          </h2>
          <p className="font-display text-[19px] italic text-[#5D4B43]">
            Where Nature Shapes a Finer Life.
          </p>
          <a
            href={to("/collections/land")}
            onClick={navigateWithMist(to("/collections/land"))}
            className={`w-full bg-[#4A3B34] px-6 py-4 font-editorial-sans text-[11px] font-medium text-[#F7F2EA] ${
              isThai ? "font-thai text-[14px] tracking-normal" : "uppercase tracking-[0.2em]"
            }`}
          >
            {isThai ? "สำรวจที่ดินในหุบเขา →" : "EXPLORE THE LAND →"}
          </a>
        </section>
      </div>
    </div>
  );
}
