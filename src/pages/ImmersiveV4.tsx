import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties, FC, MouseEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useReducedMotion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import { PrimaryLogo } from "@/components/Logo";
import { EgretGuide } from "@/components/immersive/EgretGuide";
import { ValleySoundEngine } from "@/components/immersive/valleySoundEngine";
import styles from "./ImmersiveV4.module.css";

const MEDIA = {
  valleySunset: "/assets/estate-valley-sunset.jpg",
  aerial: "/assets/project-aerial.webp",
  lake: "/assets/estate-lake.webp",
  crestonI: "/assets/creston-i-dusk.jpg",
  crestonII: "/assets/creston-ii-exterior.jpg",
  crestonIII: "/assets/creston-iii-exterior.jpg",
  crestonIV: "/assets/creston-iv-exterior.jpg",
  timber: "/assets/tch-material-02-timber-joinery.webp",
  stone: "/assets/tch-material-01-craftsmanship.webp",
  woodwork: "/assets/tch-material-03-stone-woodwork.webp",
} as const;

const RESIDENCES = [
  {
    index: "01",
    key: "creston-i",
    name: "Creston I",
    enSubtitle: "Dusk Pavilion · Ridge Horizon",
    thSubtitle: "ศาลาแห่งแสงเย็น · แนวสันเขา",
    enDesc:
      "Anchored along the gentle slope with broad timber eaves, warm stone masonry, and an unobstructed view across the dusk valley.",
    thDesc:
      "วางตัวตามแนวลาดเนินอย่างสงบด้วยชายคาไม้กว้าง ผนังหินธรรมชาติ และมุมมองเปิดรับทิวเขาเขาใหญ่ยามเย็น",
    img: MEDIA.crestonI,
    href: "/collections/creston-i",
  },
  {
    index: "02",
    key: "creston-ii",
    name: "Creston II",
    enSubtitle: "Courtyard Residence · Garden Lawn",
    thSubtitle: "บ้านลานสวน · สนามหญ้าเปิดกว้าง",
    enDesc:
      "Balanced American Contemporary proportions framed by mature Khao Yai trees, sunlit arrival courts, and calm indoor-outdoor flow.",
    thDesc:
      "สัดส่วนสถาปัตยกรรมอเมริกัน คอนเทมโพรารีที่สมดุล โอบล้อมด้วยแมกไม้เขาใหญ่ ลานต้อนรับรับแสงธรรมชาติ และความต่อเนื่องสู่สวน",
    img: MEDIA.crestonII,
    href: "/collections/creston-ii",
  },
  {
    index: "03",
    key: "creston-iii",
    name: "Creston III",
    enSubtitle: "Elevated Villa · Valley Overlook",
    thSubtitle: "วิลล่ายกระดับ · มุมมองเหนือหุบเขา",
    enDesc:
      "Generous stone-and-timber volumes designed to catch valley breezes and frame sweeping mountain silhouettes from every principal room.",
    thDesc:
      "องค์ประกอบหินและไม้ที่โปร่งโล่ง ออกแบบเพื่อรับสายลมแห่งหุบเขาและเปิดมุมมองทิวเขาได้จากทุกพื้นที่สำคัญของบ้าน",
    img: MEDIA.crestonIII,
    href: "/collections/creston-iii",
  },
  {
    index: "04",
    key: "creston-iv",
    name: "Creston IV",
    enSubtitle: "Sanctuary Estate · Lakefront Edge",
    thSubtitle: "อาณาจักรส่วนตัว · ริมผืนน้ำ",
    enDesc:
      "An expansive private residence where architectural craft, quiet lawns, and still lake reflections meet in enduring harmony.",
    thDesc:
      "บ้านพักอาศัยส่วนตัวขนาดกว้างขวางที่ผสานงานช่างสถาปัตยกรรม สนามหญ้าอันเงียบสงบ และผืนน้ำสะท้อนทิวเขาไว้อย่างกลมกลืน",
    img: MEDIA.crestonIV,
    href: "/collections/creston-iv",
  },
] as const;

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
  { id: 2, label: "02", anchorProgress: 0.26 },
  { id: 3, label: "03", anchorProgress: 0.44 },
  { id: 4, label: "04", anchorProgress: 0.78 },
  { id: 5, label: "05", anchorProgress: 0.96 },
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
      ? "เดอะ เครสตัน ฮิลล์ | การเดินทางผ่านหุบเขาเขาใหญ่ (Immersive V4)"
      : "The Creston Hill | A Flight Through the Valley (Immersive V4)",
    isThai
      ? "ประสบการณ์เชิงพื้นที่แห่งหุบเขาเขาใหญ่ นำทางโดยนกยางขาวผ่านผืนดินและสถาปัตยกรรม Creston I–IV"
      : "A spatial storytelling journey through Khao Yai guided by the White Egret across private valley land and Creston I–IV architecture.",
  );

  const trackRef = useRef<HTMLDivElement | null>(null);
  const soundRef = useRef<ValleySoundEngine | null>(null);

  const [progress, setProgress] = useState(0);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [soundOn, setSoundOn] = useState(false);
  const [transitioning, setTransitioning] = useState(false);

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
        setProgress(clamp01(-rect.top / scrollable));
      });
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (soundRef.current) {
        soundRef.current.dispose();
        soundRef.current = null;
      }
    };
  }, []);

  const handleStageMouseMove = useCallback((e: MouseEvent<HTMLDivElement>) => {
    const nx = (e.clientX / window.innerWidth - 0.5) * 2;
    const ny = (e.clientY / window.innerHeight - 0.5) * 2;
    setPointer({ x: nx, y: ny });
  }, []);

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

  // Chapter state
  const activeChapter =
    progress < 0.19 ? 1 : progress < 0.36 ? 2 : progress < 0.72 ? 3 : progress < 0.87 ? 4 : 5;

  // Sequential Residence Index inside Act 03 (0.36 -> 0.72) — ONE residence at a time
  const act3Local = clamp01((progress - 0.36) / (0.70 - 0.36));
  const activeResidenceIdx = Math.min(3, Math.floor(act3Local * 4));
  const activeRes = RESIDENCES[activeResidenceIdx];

  // Smooth 5-Act Opacity Curves
  const act1Out = smoothstep(0.14, 0.21, progress);
  const act1Opacity = 1 - act1Out;

  const act2In = smoothstep(0.16, 0.23, progress);
  const act2Out = smoothstep(0.32, 0.38, progress);
  const act2Opacity = act2In * (1 - act2Out);

  const act3In = smoothstep(0.34, 0.40, progress);
  const act3Out = smoothstep(0.68, 0.74, progress);
  const act3Opacity = act3In * (1 - act3Out);

  const act4In = smoothstep(0.70, 0.76, progress);
  const act4Out = smoothstep(0.84, 0.89, progress);
  const act4Opacity = act4In * (1 - act4Out);

  const act5In = smoothstep(0.86, 0.92, progress);
  const act5Opacity = act5In;

  // 3-Plane Spatial Parallax
  const bgTranslateY = lerp(0, -64, progress);
  const bgTranslateX = pointer.x * -10;
  const fgShiftY = lerp(0, -160, progress);
  const fgPartX = lerp(0, 52, smoothstep(0, 0.45, progress));
  const fgPointerX = pointer.x * 16;
  const fgPointerY = pointer.y * 10;

  const altLangPath = isThai ? "/immersive" : "/th/immersive";

  return (
    <div
      className={styles.root}
      data-immersive-version="v4"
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
          <header className={styles.whisperBar} aria-label="Immersive navigation">
            <div className={styles.whisperLeft}>
              <button
                type="button"
                className={styles.whisperBtn}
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
                className={styles.whisperLink}
                onClick={navigateWithMist(to("/"))}
                data-testid="v4-close"
              >
                {isThai ? "ปิด" : "CLOSE"}
              </a>
            </div>
          </header>

          {/* Background Plane (0.42x): Topographic Contours */}
          <div
            className={styles.bgPlane}
            style={{
              transform: `translate3d(${bgTranslateX.toFixed(1)}px, ${bgTranslateY.toFixed(1)}px, 0)`,
            }}
            aria-hidden="true"
          >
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

          {/* Foreground Plane (1.45x): Translucent Authentic Foliage Edges */}
          <div
            className={styles.fgFoliageLeft}
            style={{
              transform: `translate3d(${(-fgPartX + fgPointerX).toFixed(1)}px, ${(fgShiftY + fgPointerY).toFixed(1)}px, 0)`,
              opacity: lerp(1, 0.4, progress),
            }}
            aria-hidden="true"
          >
            <img src={MEDIA.lake} alt="" className={styles.fgFoliageImg} />
          </div>
          <div
            className={styles.fgFoliageRight}
            style={{
              transform: `translate3d(${(fgPartX + fgPointerX).toFixed(1)}px, ${(fgShiftY * 0.9 + fgPointerY).toFixed(1)}px, 0)`,
              opacity: lerp(1, 0.4, progress),
            }}
            aria-hidden="true"
          >
            <img src={MEDIA.lake} alt="" className={styles.fgFoliageImg} />
          </div>

          {/* Sculptural White Egret Spatial Guide (Continuous Across All 5 Acts) */}
          <EgretGuide
            progress={progress}
            pointerX={pointer.x}
            pointerY={pointer.y}
            reducedMotion={reduce}
          />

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
            className={styles.actLayer}
            style={{
              padding: 0,
              opacity: act1Opacity,
              transform: `translate3d(0, ${lerp(0, -24, act1Out).toFixed(1)}px, 0)`,
              pointerEvents: act1Opacity > 0.2 ? "auto" : "none",
            }}
            aria-hidden={act1Opacity < 0.05}
          >
            <div className={styles.act01Canvas}>
              <div className={styles.act01HeadlineBlock}>
                <p
                  className={`font-editorial-sans text-[11px] font-medium text-[#7D746D] ${
                    isThai ? "tracking-normal" : "uppercase tracking-[0.24em]"
                  }`}
                >
                  {isThai ? "เดอะ เครสตัน ฮิลล์ · เขาใหญ่" : "THE CRESTON HILL · KHAO YAI"}
                </p>
                <h1
                  className={`mt-3 font-display font-medium text-[#3B322C] ${
                    isThai
                      ? "text-[clamp(36px,4.5vw,60px)] leading-[1.25]"
                      : "text-[clamp(46px,5.4vw,76px)] leading-[1.03] tracking-[-0.015em]"
                  }`}
                >
                  {isThai ? (
                    <>
                      หยั่งรากในธรรมชาติ
                      <br />
                      <em className="font-normal italic text-[#6B5B4E]">นิยามด้วยงานออกแบบ</em>
                    </>
                  ) : (
                    <>
                      Rooted in Nature.
                      <br />
                      <em className="font-normal italic text-[#6B5B4E]">Defined by Design.</em>
                    </>
                  )}
                </h1>
                <p className="mt-4 font-display text-[clamp(18px,1.5vw,22px)] text-[#4A3B34]">
                  {isThai
                    ? "เลือกที่ดินสำหรับบ้านที่อยากสร้าง พร้อมชมแนวทางสถาปัตยกรรมของโครงการ"
                    : "Land for your own home. Architecture to inspire it."}
                </p>
              </div>

              {/* Layered Sculptural Khao Yai Mountain Horizon */}
              <div
                className={styles.act01MountainHorizon}
                style={{
                  transform: `translate3d(${(pointer.x * -8).toFixed(1)}px, ${lerp(0, 26, act1Out).toFixed(1)}px, 0)`,
                }}
                aria-hidden="true"
              >
                <svg
                  viewBox="0 0 1440 460"
                  preserveAspectRatio="none"
                  className="block h-full w-full"
                >
                  <path
                    d="M0 460 L260 220 L460 315 L720 115 L990 295 L1210 195 L1440 330 L1440 460 Z"
                    fill="#EFE9DF"
                  />
                  <path
                    d="M0 460 L230 250 L435 340 L720 175 L965 325 L1185 215 L1440 365 L1440 460 Z"
                    fill="#E7DFD3"
                    opacity="0.85"
                  />
                </svg>
              </div>

              {/* Centered Perspective Valley Pathway Portal */}
              <div
                className={styles.act01PathwayWrap}
                style={{
                  transform: `translateX(-50%) scale(${lerp(1, 1.38, smoothstep(0, 0.2, progress)).toFixed(3)})`,
                }}
              >
                <div className={styles.act01PathwayClip}>
                  <RevealPlate
                    src={MEDIA.valleySunset}
                    alt={isThai ? "ทิวทัศน์หุบเขาเดอะ เครสตัน ฮิลล์ ยามเย็น" : "The Creston Hill Khao Yai valley at sunset"}
                    style={{ width: "100%", height: "100%" }}
                  />
                  <div className={styles.act01PathwayVeil} aria-hidden="true" />
                </div>
              </div>

              <div className={styles.act01ScrollPrompt}>
                <span className="font-editorial-sans text-[10px] font-medium uppercase tracking-[0.24em] text-[#4A3B34]">
                  {isThai ? "เลื่อนลงเพื่อเริ่มต้นการเดินทาง" : "SCROLL TO EXPLORE"}
                </span>
                <span className="font-display text-base leading-none text-[#4A3B34]" aria-hidden="true">
                  ↓
                </span>
              </div>

              {/* Floating Bottom-Right Editorial Aside */}
              <aside className={styles.act01Aside}>
                <p className="mb-3 font-display text-[clamp(22px,1.9vw,28px)] font-medium leading-[1.2] text-[#3B322C]">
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
                  className="border-b border-[#4A3B34]/40 pb-0.5 font-display text-[17px] text-[#4A3B34] transition-colors hover:border-[#6B5B4E] hover:text-[#6B5B4E]"
                >
                  {isThai ? "สำรวจที่ดินในหุบเขา" : "Discover the land."}
                </a>
              </aside>
            </div>
          </section>

          {/* ACT 02 · THE VALLEY — TAKE FLIGHT */}
          <section
            className={styles.actLayer}
            style={{
              opacity: act2Opacity,
              transform: `translate3d(0, ${lerp(28, -24, smoothstep(0.16, 0.38, progress)).toFixed(1)}px, 0)`,
              pointerEvents: act2Opacity > 0.2 ? "auto" : "none",
            }}
            aria-hidden={act2Opacity < 0.05}
          >
            <div className={styles.act02Grid}>
              <div className="pr-3 text-left">
                <p className="mb-3.5 font-editorial-sans text-[11px] font-medium uppercase tracking-[0.24em] text-[#7D746D]">
                  {isThai ? "บทที่ 02 · สู่หุบเขาเขาใหญ่" : "CHAPTER 02 · TAKE FLIGHT"}
                </p>
                <h2 className="mb-6 font-display text-[clamp(34px,3.5vw,52px)] font-normal leading-[1.12] text-[#3B322C]">
                  {isThai ? (
                    <>
                      ที่ซึ่งความสูงสงบนิ่ง
                      <br />
                      <em className="italic text-[#6B5B4E]">บรรจบผืนน้ำ</em>
                    </>
                  ) : (
                    <>
                      Where Elevation Meets{" "}
                      <em className="italic text-[#6B5B4E]">Stillness.</em>
                    </>
                  )}
                </h2>
                <p className="mb-5 font-display text-[clamp(19px,1.55vw,23px)] leading-[1.68] text-[#4A3B34]">
                  {!isThai && (
                    <span className="float-left pr-3 pt-1 font-display text-[64px] leading-[0.82] text-[#6B5B4E]">
                      T
                    </span>
                  )}
                  {isThai
                    ? "หุบเขาค่อย ๆ เปิดมุมมองออกทีละชั้น — ที่ดินส่วนบุคคลที่วางผังตามแนวเนินเขาและสายลมธรรมชาติ เผยให้เห็นแนวทิวเขาและผืนน้ำอันเงียบสงบในทุกฤดูกาล"
                    : "he valley unfolds in quiet layers — private land plots oriented toward Khao Yai’s forested ridgelines, where morning mist drifts softly across still water and open lawns."}
                </p>
                <p className="max-w-md font-editorial-sans text-[12.5px] leading-[1.75] text-[#7D746D]">
                  {isThai
                    ? "ผังแม่บทความหนาแน่นต่ำรักษาเส้นขอบฟ้าที่โปร่งโล่งและสัดส่วนธรรมชาติไว้อย่างยั่งยืน"
                    : "Low-density masterplanning preserves unobstructed horizon lines, natural breezes, and a lasting architectural harmony across every season."}
                </p>
              </div>

              <div className={styles.depthPlatesWrap}>
                <div
                  className={styles.plateAerial}
                  style={{
                    transform: `translate3d(${(pointer.x * -6).toFixed(1)}px, ${lerp(18, -18, smoothstep(0.16, 0.38, progress)).toFixed(1)}px, 0)`,
                  }}
                >
                  <div className="mb-2 font-editorial-sans text-[10px] uppercase tracking-[0.2em] text-[#7D746D]">
                    {isThai ? "มุมมองทางอากาศ · หุบเขาเขาใหญ่" : "ELEVATION · KHAO YAI VALLEY"}
                  </div>
                  <RevealPlate
                    src={MEDIA.aerial}
                    alt={isThai ? "ภาพมุมสูงโครงการเดอะ เครสตัน ฮิลล์" : "Aerial view of The Creston Hill valley"}
                    style={{ width: "100%", height: "100%" }}
                  />
                </div>

                <div
                  className={styles.plateLake}
                  style={{
                    transform: `translate3d(${(pointer.x * 10).toFixed(1)}px, ${lerp(34, -26, smoothstep(0.16, 0.38, progress)).toFixed(1)}px, 0)`,
                  }}
                >
                  <RevealPlate
                    src={MEDIA.lake}
                    alt={isThai ? "ทะเลสาบและพื้นที่สีเขียวภายในโครงการ" : "Still lake and greenery at The Creston Hill"}
                    style={{ width: "100%", height: "100%" }}
                  />
                  <div className="mt-2 font-editorial-sans text-[10px] uppercase tracking-[0.2em] text-[#7D746D]">
                    {isThai ? "ผืนน้ำสงบ · ทะเลสาบโครงการ" : "STILL WATER · ESTATE LAKE"}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ACT 03 · ARCHITECTURE — SEQUENTIAL DISCOVERY (CRESTON I -> IV ONE BY ONE) */}
          <section
            className={styles.actLayer}
            style={{
              opacity: act3Opacity,
              transform: `translate3d(0, ${lerp(24, -18, smoothstep(0.34, 0.74, progress)).toFixed(1)}px, 0)`,
              pointerEvents: act3Opacity > 0.2 ? "auto" : "none",
            }}
            aria-hidden={act3Opacity < 0.05}
          >
            <div className={styles.act03Stage}>
              <div className={styles.residenceFrame} data-testid="v4-sequential-residence">
                {RESIDENCES.map((res, idx) => {
                  const isCurrent = idx === activeResidenceIdx;
                  return (
                    <div
                      key={res.key}
                      className={styles.residenceSlide}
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
                <p className="font-editorial-sans text-[11px] font-medium uppercase tracking-[0.24em] text-[#7D746D]">
                  {isThai
                    ? `บทที่ 03 · สถาปัตยกรรม · ${activeRes.index} / 04`
                    : `CHAPTER 03 · DISCOVERY · ${activeRes.index} / 04`}
                </p>
                <h2 className="mt-3 font-display text-[clamp(38px,4vw,58px)] font-normal leading-[1.08] text-[#3B322C]">
                  {activeRes.name}
                </h2>
                <p className="mt-2 font-display text-[20px] italic text-[#6B5B4E]">
                  {isThai ? activeRes.thSubtitle : activeRes.enSubtitle}
                </p>
                <p className="mt-5 font-editorial-sans text-[14px] leading-[1.8] text-[#4A3B34]/90">
                  {isThai ? activeRes.thDesc : activeRes.enDesc}
                </p>

                <div className="mt-7">
                  <a
                    href={to(activeRes.href)}
                    onClick={navigateWithMist(to(activeRes.href))}
                    className="inline-flex items-center gap-2 border-b border-[#4A3B34] pb-1 font-editorial-sans text-[11.5px] font-medium uppercase tracking-[0.2em] text-[#4A3B34] transition-colors hover:border-[#6B5B4E] hover:text-[#6B5B4E]"
                  >
                    <span>{isThai ? `ชมรายละเอียด ${activeRes.name}` : `EXPLORE ${activeRes.name.toUpperCase()}`}</span>
                    <span aria-hidden="true">→</span>
                  </a>
                </div>

                {/* Interactive Sequential Selector */}
                <div className={styles.residenceSelectorRow} role="group" aria-label="Creston I to IV">
                  {RESIDENCES.map((res, idx) => (
                    <button
                      key={res.key}
                      type="button"
                      onClick={() => jumpToProgress(0.39 + idx * 0.085)}
                      className={`${styles.residencePill} ${idx === activeResidenceIdx ? styles.residencePillActive : ""}`}
                    >
                      {res.index}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* ACT 04 · MATERIALITY — A CLOSER LOOK (EGRET EXITS FRAME) */}
          <section
            className={styles.actLayer}
            style={{
              opacity: act4Opacity,
              transform: `translate3d(0, ${lerp(28, -20, smoothstep(0.70, 0.89, progress)).toFixed(1)}px, 0)`,
              pointerEvents: act4Opacity > 0.2 ? "auto" : "none",
            }}
            aria-hidden={act4Opacity < 0.05}
          >
            <div className="flex w-full max-w-[1120px] flex-col items-center">
              <p className="font-editorial-sans text-[11px] font-medium uppercase tracking-[0.24em] text-[#7D746D]">
                {isThai ? "บทที่ 04 · วัสดุและงานช่าง" : "CHAPTER 04 · A CLOSER LOOK"}
              </p>
              <h2 className="mt-3 text-center font-display text-[clamp(34px,3.6vw,50px)] font-normal leading-[1.12] text-[#3B322C]">
                {isThai ? (
                  <>
                    รายละเอียดที่ <em className="italic text-[#6B5B4E]">ยืนยาวข้ามกาลเวลา</em>
                  </>
                ) : (
                  <>
                    Crafted for <em className="italic text-[#6B5B4E]">Generations.</em>
                  </>
                )}
              </h2>
              <p className="mt-3 max-w-[600px] text-center font-display text-[clamp(18px,1.5vw,22px)] text-[#4A3B34]">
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
                      <span className="font-display text-[21px] text-[#3B322C]">
                        {isThai ? mat.thLabel : mat.enLabel}
                      </span>
                      <span className="font-editorial-sans text-[10px] tracking-[0.2em] text-[#7D746D]">
                        {mat.num}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ACT 05 · YOUR PLACE IN THE VALLEY */}
          <section
            className={styles.actLayer}
            style={{
              opacity: act5Opacity,
              transform: `translate3d(0, ${lerp(24, 0, act5In).toFixed(1)}px, 0)`,
              pointerEvents: act5Opacity > 0.2 ? "auto" : "none",
            }}
            aria-hidden={act5Opacity < 0.05}
          >
            <div className="flex max-w-[780px] flex-col items-center text-center">
              <p className="font-editorial-sans text-[11px] font-medium uppercase tracking-[0.24em] text-[#7D746D]">
                {isThai ? "บทที่ 05 · พื้นที่ของคุณในหุบเขา" : "CHAPTER 05 · YOUR PLACE IN THE VALLEY"}
              </p>
              <h2 className="mt-4 font-display text-[clamp(42px,5vw,68px)] font-normal leading-[1.06] text-[#3B322C]">
                {isThai ? (
                  <>
                    พื้นที่ของคุณใน <em className="italic text-[#6B5B4E]">หุบเขาเขาใหญ่</em>
                  </>
                ) : (
                  <>
                    Your Place in <em className="italic text-[#6B5B4E]">the Valley.</em>
                  </>
                )}
              </h2>
              <p className="mt-4 font-display text-[22px] italic text-[#6B5B4E]">
                Where Nature Shapes a Finer Life.
              </p>
              <p className="mt-3 font-editorial-sans text-[12px] uppercase tracking-[0.16em] text-[#7D746D]">
                {isThai
                  ? "เดอะ เครสตัน ฮิลล์ เซลส์แกลเลอรี · เขาใหญ่ · เปิดบริการทุกวัน 09:00 – 18:00 น."
                  : "THE CRESTON HILL SALES GALLERY · KHAO YAI · DAILY 09:00 – 18:00"}
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <a
                  href={to("/collections/land")}
                  onClick={navigateWithMist(to("/collections/land"))}
                  className="bg-[#4A3B34] px-8 py-4 font-editorial-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#F7F2EA] transition-colors hover:bg-[#3B322C]"
                >
                  {isThai ? "สำรวจที่ดินในหุบเขา →" : "EXPLORE THE LAND →"}
                </a>
                <a
                  href={to("/masterplan")}
                  onClick={navigateWithMist(to("/masterplan"))}
                  className="border border-[#C4AD8A] px-7 py-3.5 font-editorial-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#4A3B34] transition-colors hover:border-[#4A3B34]"
                >
                  {isThai ? "ผังแม่บทอินเทอร์แอกทีฟ →" : "INTERACTIVE MASTERPLAN →"}
                </a>
                <a
                  href={to("/enquiry?interest=viewing")}
                  onClick={navigateWithMist(to("/enquiry?interest=viewing"))}
                  className="border border-[#D8D0C5] px-7 py-3.5 font-editorial-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#4A3B34] transition-colors hover:border-[#4A3B34]"
                >
                  {isThai ? "นัดหมายเข้าชมส่วนตัว →" : "PRIVATE VIEWING →"}
                </a>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* MOBILE & REDUCED-MOTION EDITORIAL FLOW */}
      <div className={styles.mobileFlow}>
        <header className={styles.mobileWhisperBar} aria-label="Immersive navigation">
          <div className={styles.whisperLeft}>
            <button
              type="button"
              className={styles.whisperBtn}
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
            <a href={to("/")} className={styles.whisperLink} onClick={navigateWithMist(to("/"))}>
              {isThai ? "ปิด" : "CLOSE"}
            </a>
          </div>
        </header>

        <section className="flex flex-col items-center gap-6 px-5 py-12 text-center">
          <p className="font-editorial-sans text-[11px] uppercase tracking-[0.22em] text-[#7D746D]">
            {isThai ? "เดอะ เครสตัน ฮิลล์ · เขาใหญ่" : "THE CRESTON HILL · KHAO YAI"}
          </p>
          <h1 className="font-display text-[38px] font-medium leading-[1.1] text-[#3B322C]">
            {isThai ? (
              <>
                หยั่งรากในธรรมชาติ
                <br />
                <em className="italic text-[#6B5B4E]">นิยามด้วยงานออกแบบ</em>
              </>
            ) : (
              <>
                Rooted in Nature.
                <br />
                <em className="italic text-[#6B5B4E]">Defined by Design.</em>
              </>
            )}
          </h1>
          <p className="font-display text-[19px] text-[#4A3B34]">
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
          <p className="font-editorial-sans text-[11px] uppercase tracking-[0.22em] text-[#7D746D]">
            {isThai ? "บทที่ 02 · สู่หุบเขาเขาใหญ่" : "CHAPTER 02 · TAKE FLIGHT"}
          </p>
          <h2 className="font-display text-[32px] leading-[1.15] text-[#3B322C]">
            {isThai ? "ที่ซึ่งความสูงสงบนิ่งบรรจบผืนน้ำ" : "Where Elevation Meets Stillness."}
          </h2>
          <RevealPlate src={MEDIA.aerial} alt="Aerial valley view" className="aspect-[16/10] w-full" />
          <RevealPlate src={MEDIA.lake} alt="Estate lake" className="aspect-[16/10] w-full" />
        </section>

        <section className="flex flex-col gap-8 px-5 py-10">
          <p className="font-editorial-sans text-[11px] uppercase tracking-[0.22em] text-[#7D746D]">
            {isThai ? "บทที่ 03 · สถาปัตยกรรม CRESTON I–IV" : "CHAPTER 03 · CRESTON I–IV"}
          </p>
          {RESIDENCES.map((res) => (
            <a
              key={res.key}
              href={to(res.href)}
              onClick={navigateWithMist(to(res.href))}
              className="flex flex-col gap-3"
            >
              <RevealPlate src={res.img} alt={res.name} className="aspect-[4/3] w-full" />
              <span className="font-editorial-sans text-[10px] tracking-[0.2em] text-[#7D746D]">
                {res.index} / 04
              </span>
              <span className="font-display text-[26px] text-[#3B322C]">{res.name}</span>
              <span className="font-editorial-sans text-[13px] text-[#7D746D]">
                {isThai ? res.thSubtitle : res.enSubtitle}
              </span>
            </a>
          ))}
        </section>

        <section className="flex flex-col gap-6 px-5 py-10">
          <p className="font-editorial-sans text-[11px] uppercase tracking-[0.22em] text-[#7D746D]">
            {isThai ? "บทที่ 04 · วัสดุและงานช่าง" : "CHAPTER 04 · MATERIALITY"}
          </p>
          {MATERIALS.map((mat) => (
            <div key={mat.num} className="flex flex-col gap-2">
              <RevealPlate src={mat.img} alt={isThai ? mat.thLabel : mat.enLabel} className="aspect-[3/4] w-full" />
              <div className="flex justify-between border-t border-[#D8D0C5] pt-2">
                <span className="font-display text-[20px] text-[#3B322C]">
                  {isThai ? mat.thLabel : mat.enLabel}
                </span>
                <span className="font-editorial-sans text-[10px] tracking-[0.2em] text-[#7D746D]">
                  {mat.num}
                </span>
              </div>
            </div>
          ))}
        </section>

        <section className="flex flex-col items-center gap-5 px-5 py-14 text-center">
          <h2 className="font-display text-[34px] leading-[1.15] text-[#3B322C]">
            {isThai ? "พื้นที่ของคุณในหุบเขาเขาใหญ่" : "Your Place in the Valley."}
          </h2>
          <p className="font-display text-[19px] italic text-[#6B5B4E]">
            Where Nature Shapes a Finer Life.
          </p>
          <a
            href={to("/collections/land")}
            onClick={navigateWithMist(to("/collections/land"))}
            className="w-full bg-[#4A3B34] px-6 py-4 font-editorial-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#F7F2EA]"
          >
            {isThai ? "สำรวจที่ดินในหุบเขา →" : "EXPLORE THE LAND →"}
          </a>
        </section>
      </div>
    </div>
  );
}
