import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import { PARCEL_ZONES } from "@/data/parcelPlan";
import styles from "./ParcelPlan.module.css";

const FULL_VIEW = { x: 425, y: 18, w: 1110, h: 1218 };

/** Refined Khao Yai Botanical Estate palette harmonised with Nine Architectural Neutrals. */
const ZONE_MINERAL_TONE = {
  a: "#C6C193",
  b: "#A3BCC0",
  c: "#C9C2AE",
  d: "#B0BC95",
  e1: "#C0B774",
  e2: "#C8C287",
  f: "#D7D1C5",
  g: "#BAC4AA",
};

const ALL_PLOTS = PARCEL_ZONES.flatMap((zone) =>
  zone.plots.map((plot) => ({
    ...plot,
    zone: zone.key,
    zoneLabel: zone.label,
    colour: ZONE_MINERAL_TONE[zone.key] || zone.colour,
  })),
);

const copy = {
  en: {
    eyebrow: "Masterplan · Spatial Atlas",
    title: "Find your place within the valley.",
    lead: "Explore 57 numbered land plots across eight valley zones. Select any zone or plot marker to inspect its setting.",
    key: "Valley Zones (57 Plots)",
    all: "All zones",
    zone: "Zone",
    plots: "Plot index",
    plotsUnit: "plots",
    selected: "Selected land plot",
    map: "Illustrative spatial atlas · Not to scale",
    modeCad: "Spatial CAD",
    modePaper: "Estate Atlas",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    reset: "Reset view",
    telemetry: "57 Plots · 8 Zones · Khao Yai Valley",
    help: "Select a zone or click any plot beacon on the atlas. Drag to pan or use + / − to zoom.",
    note: "The plan is illustrative. Confirm parcel boundaries, dimensions and official specifications through our advisory team.",
    enquire: "Enquire about Plot",
    crestonIvNote: "Plot A1 is the setting of Creston IV, a completed architectural reference (interior viewing by confirmed appointment).",
    crestonIvLink: "View Creston IV reference",
  },
  th: {
    eyebrow: "ผังแม่บท · แผนที่เชิงพื้นที่",
    title: "สำรวจผืนดินในหุบเขา",
    lead: "เลือกชมแปลงที่ดินทั้ง 57 แปลง ครอบคลุม 8 โซนตามแนวลาดธรรมชาติของหุบเขาเขาใหญ่",
    key: "โซนในหุบเขา (57 แปลง)",
    all: "ทุกโซน",
    zone: "โซน",
    plots: "เลขแปลง",
    plotsUnit: "แปลง",
    selected: "แปลงที่ดินที่เลือก",
    map: "ผังแม่บทเพื่อการอ้างอิง · ไม่ได้ยึดตามมาตราส่วนจริง",
    modeCad: "Spatial CAD",
    modePaper: "ผังโครงการ",
    zoomIn: "ซูมเข้า",
    zoomOut: "ซูมออก",
    reset: "คืนค่ามุมมอง",
    telemetry: "57 แปลง · 8 โซน · หุบเขาเขาใหญ่",
    help: "เลือกโซนหรือคลิกจุดพิกัดแปลงบนแผนที่ ลากเพื่อเลื่อนดู หรือกด + / − เพื่อขยาย",
    note: "ผังนี้ใช้เพื่อการอ้างอิง โปรดยืนยันขอบเขต ขนาด และรายละเอียดแปลงที่ดินจากเอกสารทางการของโครงการ",
    enquire: "สอบถามข้อมูลแปลง",
    crestonIvNote: "แปลง A1 เป็นที่ตั้งของแบบอ้างอิงทางสถาปัตยกรรมที่สร้างจริง Creston IV (เปิดให้ชมภายในโดยการนัดหมายล่วงหน้า)",
    crestonIvLink: "ชมแบบอ้างอิง Creston IV",
  },
};

function bounded(view) {
  const w = Math.min(FULL_VIEW.w, Math.max(180, view.w));
  const h = Math.min(FULL_VIEW.h, Math.max(180, view.h));
  return {
    x: Math.max(FULL_VIEW.x, Math.min(FULL_VIEW.x + FULL_VIEW.w - w, view.x)),
    y: Math.max(FULL_VIEW.y, Math.min(FULL_VIEW.y + FULL_VIEW.h - h, view.y)),
    w,
    h,
  };
}

function fitPlots(plots, padding) {
  const xs = plots.map((p) => p.x);
  const ys = plots.map((p) => p.y);
  const left = Math.min(...xs);
  const right = Math.max(...xs);
  const top = Math.min(...ys);
  const bottom = Math.max(...ys);
  const w = Math.max(220, right - left + padding * 2);
  const h = Math.max(220, bottom - top + padding * 2);
  return bounded({ x: (left + right - w) / 2, y: (top + bottom - h) / 2, w, h });
}

function pointInSvg(svg, clientX, clientY, inverse) {
  const point = svg.createSVGPoint();
  point.x = clientX;
  point.y = clientY;
  return point.matrixTransform(inverse);
}

const CAD_GRID_XS = [520, 720, 920, 1120, 1320];
const CAD_GRID_YS = [220, 440, 660, 880, 1100];

export default function ParcelPlan() {
  const { lang, to } = useLanguage();
  const isThai = lang === "th";
  const c = copy[isThai ? "th" : "en"];
  const [atlasMode, setAtlasMode] = useState("paper"); // "paper" (Luxury Botanical Estate Atlas) | "cad" (Spatial CAD Dark)
  const [zoneKey, setZoneKey] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);
  const [view, setView] = useState(FULL_VIEW);
  const viewRef = useRef(FULL_VIEW);
  const animRef = useRef(null);
  const drag = useRef(null);

  const isCad = atlasMode === "cad";
  const zone = PARCEL_ZONES.find((item) => item.key === zoneKey);
  const selected = ALL_PLOTS.find((item) => item.id === selectedId);
  const hovered = ALL_PLOTS.find((item) => item.id === hoveredId);
  const zoomPercent = Math.round((FULL_VIEW.w / view.w) * 100);

  useEffect(() => {
    viewRef.current = view;
  }, [view]);

  useEffect(() => {
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, []);

  /** Smooth easeOutExpo camera fly-to animation across the valley. */
  function animateToView(target, duration = 460) {
    if (animRef.current) cancelAnimationFrame(animRef.current);
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (reduced || duration <= 0) {
      viewRef.current = target;
      setView(target);
      return;
    }
    const start = { ...viewRef.current };
    const startTime = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - startTime) / duration);
      const ease = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      const next = {
        x: start.x + (target.x - start.x) * ease,
        y: start.y + (target.y - start.y) * ease,
        w: start.w + (target.w - start.w) * ease,
        h: start.h + (target.h - start.h) * ease,
      };
      viewRef.current = next;
      setView(next);
      if (t < 1) {
        animRef.current = requestAnimationFrame(step);
      } else {
        animRef.current = null;
      }
    };
    animRef.current = requestAnimationFrame(step);
  }

  function selectZone(item) {
    setZoneKey(item?.key || null);
    setSelectedId(null);
    animateToView(item ? fitPlots(item.plots, 95) : FULL_VIEW);
  }

  function selectPlot(plot) {
    setZoneKey(plot.zone || zoneKey);
    setSelectedId(plot.id);
    animateToView(fitPlots([plot], 130));
  }

  function zoom(factor) {
    const current = viewRef.current;
    const w = Math.min(FULL_VIEW.w, Math.max(180, current.w * factor));
    const h = Math.min(FULL_VIEW.h, Math.max(180, current.h * factor));
    animateToView(
      bounded({ x: current.x + (current.w - w) / 2, y: current.y + (current.h - h) / 2, w, h }),
      280,
    );
  }

  function startDrag(event) {
    if (event.button !== 0) return;
    if (animRef.current) {
      cancelAnimationFrame(animRef.current);
      animRef.current = null;
    }
    const svg = event.currentTarget;
    const matrix = svg.getScreenCTM();
    if (!matrix) return;
    const inverse = matrix.inverse();
    drag.current = {
      view: viewRef.current,
      inverse,
      point: pointInSvg(svg, event.clientX, event.clientY, inverse),
    };
    svg.setPointerCapture(event.pointerId);
  }

  function moveDrag(event) {
    if (!drag.current) return;
    const { view: start, inverse, point } = drag.current;
    const next = pointInSvg(event.currentTarget, event.clientX, event.clientY, inverse);
    const updated = bounded({ ...start, x: start.x + point.x - next.x, y: start.y + point.y - next.y });
    viewRef.current = updated;
    setView(updated);
  }

  function endDrag() {
    drag.current = null;
  }

  const activeFocus = hovered || selected;

  return (
    <section
      id="parcel-plan"
      className={`${styles.section} ${isCad ? styles.sectionCad : styles.sectionPaper}`}
      aria-labelledby="parcel-plan-title"
      data-testid="masterplan-spatial-atlas"
      data-atlas-mode={atlasMode}
      data-cursor-theme={isCad ? "dark" : undefined}
    >
      <div className="container-x">
        <div className={styles.layout}>
          {/* Futuristic Architectural Command Sidebar */}
          <aside className={`${styles.sidebar} ${isCad ? styles.sidebarCad : styles.sidebarPaper}`}>
            <div className={styles.eyebrowRow}>
              <span aria-hidden="true" className="block bg-[#C4AD8A] editorial-diamond editorial-diamond--small" />
              <p className={styles.eyebrow}>{c.eyebrow}</p>
            </div>
            <h2 id="parcel-plan-title" className={styles.title}>{c.title}</h2>
            <p className={styles.lead}>{c.lead}</p>

            <div className={styles.key}>
              <p className={styles.keyTitle}>{c.key}</p>
              <button
                type="button"
                className={styles.zoneButton}
                aria-label={c.all}
                aria-pressed={!zone}
                onClick={() => selectZone(null)}
              >
                <span className={styles.zoneLeft}>
                  <span className={styles.allSwatch} aria-hidden="true" />
                  <span>{c.all}</span>
                </span>
                <span className={styles.zoneCount} aria-hidden="true">57</span>
              </button>

              {PARCEL_ZONES.map((item) => {
                const labelText = `${c.zone} ${item.label}`;
                const swatchColor = ZONE_MINERAL_TONE[item.key] || item.colour;
                return (
                  <button
                    key={item.key}
                    type="button"
                    className={styles.zoneButton}
                    aria-label={labelText}
                    aria-pressed={zoneKey === item.key}
                    onClick={() => selectZone(item)}
                  >
                    <span className={styles.zoneLeft}>
                      <span className={styles.swatch} style={{ backgroundColor: swatchColor }} aria-hidden="true" />
                      <span>{labelText}</span>
                    </span>
                    <span className={styles.zoneCount} aria-hidden="true">
                      {item.plots.length}
                    </span>
                  </button>
                );
              })}
            </div>

            {zone && (
              <div className={styles.plotList}>
                <p className={styles.keyTitle}>
                  {c.plots} · {c.zone} {zone.label} ({zone.plots.length} {c.plotsUnit})
                </p>
                <div className={styles.chips}>
                  {zone.plots.map((plot) => (
                    <button
                      type="button"
                      key={plot.id}
                      aria-pressed={selectedId === plot.id}
                      onMouseEnter={() => setHoveredId(plot.id)}
                      onMouseLeave={() => setHoveredId((prev) => (prev === plot.id ? null : prev))}
                      onClick={() =>
                        selectPlot({
                          ...plot,
                          zone: zone.key,
                          zoneLabel: zone.label,
                          colour: ZONE_MINERAL_TONE[zone.key] || zone.colour,
                        })
                      }
                    >
                      {plot.id}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {selected && (
              <div className={styles.selection} aria-live="polite" data-testid="parcel-selection-dossier">
                <div className={styles.selectionHead}>
                  <p className={styles.keyTitle}>{c.selected}</p>
                  <span className={styles.zonePill}>
                    <span className={styles.miniSwatch} style={{ backgroundColor: selected.colour }} aria-hidden="true" />
                    {c.zone} {selected.zoneLabel}
                  </span>
                </div>
                <strong>{selected.id}</strong>
                {selected.id === "A1" && (
                  <p className={styles.refNote}>
                    {c.crestonIvNote}{" "}
                    <Link to={to("/collections/creston-iv")} className={styles.inlineLink}>
                      {c.crestonIvLink} →
                    </Link>
                  </p>
                )}
                <Link
                  to={to(`/enquiry?interest=land&plot=${encodeURIComponent(selected.id)}`)}
                  className={styles.enquireLink}
                >
                  <span>{`${c.enquire} ${selected.id}`}</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            )}

            <p className={styles.note}>{c.note}</p>
          </aside>

          {/* Unobstructed Architectural Atlas Frame — Flush Swiss Height Alignment */}
          <div className={styles.mapColumn}>
            <div className={`${styles.stage} ${isCad ? styles.stageCad : styles.stagePaper}`}>
              {/* Integrated Top Architectural Bar (Zero overlap with ZONE G / ZONE B) */}
              <div className={styles.atlasHeader}>
                <div className={styles.atlasHeaderLeft}>
                  <div className={styles.modeSwitch} role="group" aria-label="Atlas render mode" data-testid="atlas-mode-switch">
                    <button
                      type="button"
                      aria-pressed={!isCad}
                      onClick={() => setAtlasMode("paper")}
                      className={styles.modeButton}
                      data-testid="atlas-mode-paper"
                    >
                      <span className={styles.modeDot} aria-hidden="true" />
                      <span>{c.modePaper}</span>
                    </button>
                    <button
                      type="button"
                      aria-pressed={isCad}
                      onClick={() => setAtlasMode("cad")}
                      className={styles.modeButton}
                      data-testid="atlas-mode-cad"
                    >
                      <span>{c.modeCad}</span>
                    </button>
                  </div>
                  <span className={styles.mapTag}>{c.map}</span>
                </div>

                <div className={styles.atlasHeaderRight}>
                  <div className={styles.controls}>
                    <span className={styles.zoomReadout} aria-hidden="true">
                      {zoomPercent}%
                    </span>
                    <button type="button" aria-label={c.zoomIn} onClick={() => zoom(0.75)}>
                      +
                    </button>
                    <button type="button" aria-label={c.zoomOut} onClick={() => zoom(1.33)}>
                      −
                    </button>
                    <button type="button" className={styles.reset} onClick={() => selectZone(null)}>
                      {c.reset}
                    </button>
                  </div>
                  <div className={styles.compass} aria-hidden="true" title="North">
                    <span className={styles.compassN}>N</span>
                    <span className={styles.compassNeedle} />
                  </div>
                </div>
              </div>

              {/* Pure Unobstructed Interactive Valley Canvas */}
              <div className={styles.canvasWrap}>
                <svg
                  className={styles.map}
                  viewBox={[view.x, view.y, view.w, view.h].join(" ")}
                  preserveAspectRatio="xMidYMid meet"
                  role="img"
                  aria-label={c.map}
                  onPointerDown={startDrag}
                  onPointerMove={moveDrag}
                  onPointerUp={endDrag}
                  onPointerCancel={endDrag}
                  onLostPointerCapture={endDrag}
                >
                  {/* Architectural CAD Coordinate Grid */}
                  <g className={styles.cadGrid} pointerEvents="none" aria-hidden="true">
                    {CAD_GRID_XS.map((gx) => (
                      <line key={`gx-${gx}`} x1={gx} y1="18" x2={gx} y2="1236" vectorEffect="non-scaling-stroke" />
                    ))}
                    {CAD_GRID_YS.map((gy) => (
                      <line key={`gy-${gy}`} x1="425" y1={gy} x2="1535" y2={gy} vectorEffect="non-scaling-stroke" />
                    ))}
                    {CAD_GRID_XS.map((gx) =>
                      CAD_GRID_YS.map((gy) => (
                        <path
                          key={`cross-${gx}-${gy}`}
                          d={`M ${gx - 6} ${gy} L ${gx + 6} ${gy} M ${gx} ${gy - 6} L ${gx} ${gy + 6}`}
                          className={styles.cadCross}
                          vectorEffect="non-scaling-stroke"
                        />
                      )),
                    )}
                  </g>

                  {/* Authentic Masterplan Plate (Rich Botanical Estate Atlas or Spatial CAD Dark) */}
                  <image
                    href={isCad ? "/assets/creston-parcel-plan-dark.webp?v=3" : "/assets/creston-parcel-plan-editorial.webp?v=3"}
                    width="1536"
                    height="1330"
                  />

                  {/* Subtle Spatial Beacon Nodes for all 57 Plots */}
                  {ALL_PLOTS.map((plot) => {
                    const isInActiveZone = !zone || zone.key === plot.zone;
                    const isHovered = hoveredId === plot.id;
                    const isSelected = selectedId === plot.id;
                    return (
                      <g key={`beacon-${plot.id}`} pointerEvents="none">
                        <circle
                          cx={plot.x}
                          cy={plot.y}
                          r={isSelected ? 5 : isHovered ? 6.5 : isInActiveZone && zone ? 4.5 : 3}
                          className={
                            isSelected
                              ? styles.beaconSelected
                              : isHovered
                                ? styles.beaconHover
                                : isInActiveZone && zone
                                  ? styles.beaconZone
                                  : styles.beaconIdle
                          }
                          style={{ fill: isSelected || isHovered ? (isCad ? "#F7F2EA" : "#4A3B34") : plot.colour }}
                        />
                      </g>
                    );
                  })}

                  {/* Active Zone Highlight Rings + Floating Crisp Plot IDs */}
                  {zone &&
                    zone.plots.map((plot) => {
                      const isSel = selectedId === plot.id;
                      return (
                        <g key={`zone-ring-${plot.id}`} pointerEvents="none">
                          <circle
                            cx={plot.x}
                            cy={plot.y}
                            r={Math.max(15, view.w / 60)}
                            className={styles.zoneHighlight}
                            vectorEffect="non-scaling-stroke"
                          />
                          {!isSel && (
                            <text
                              x={plot.x}
                              y={plot.y - Math.max(19, view.w / 48)}
                              textAnchor="middle"
                              className={styles.zonePlotTag}
                              style={{ fontSize: `${Math.max(9.5, view.w / 62)}px` }}
                            >
                              {plot.id}
                            </text>
                          )}
                        </g>
                      );
                    })}

                  {/* Interactive Plot Hit Targets */}
                  {ALL_PLOTS.map((plot) => (
                    <circle
                      key={plot.id}
                      cx={plot.x}
                      cy={plot.y}
                      r="23"
                      className={styles.hit}
                      onPointerDown={(event) => event.stopPropagation()}
                      onPointerEnter={() => setHoveredId(plot.id)}
                      onPointerLeave={() => setHoveredId((prev) => (prev === plot.id ? null : prev))}
                      onClick={() => selectPlot(plot)}
                      aria-hidden="true"
                    >
                      <title>{plot.id}</title>
                    </circle>
                  ))}

                  {/* Animated Architectural Targeting Reticle on Selected Plot */}
                  {selected && (
                    <g className={styles.markerGroup} pointerEvents="none">
                      <circle
                        cx={selected.x}
                        cy={selected.y}
                        r={Math.max(28, view.w / 28)}
                        className={styles.reticleOuter}
                        vectorEffect="non-scaling-stroke"
                      />
                      <circle
                        cx={selected.x}
                        cy={selected.y}
                        r={Math.max(15, view.w / 48)}
                        className={styles.marker}
                        vectorEffect="non-scaling-stroke"
                      />
                      <path
                        d={[
                          `M ${selected.x - Math.max(36, view.w / 22)} ${selected.y} L ${selected.x - Math.max(19, view.w / 40)} ${selected.y}`,
                          `M ${selected.x + Math.max(19, view.w / 40)} ${selected.y} L ${selected.x + Math.max(36, view.w / 22)} ${selected.y}`,
                          `M ${selected.x} ${selected.y - Math.max(36, view.w / 22)} L ${selected.x} ${selected.y - Math.max(19, view.w / 40)}`,
                          `M ${selected.x} ${selected.y + Math.max(19, view.w / 40)} L ${selected.x} ${selected.y + Math.max(36, view.w / 22)}`,
                        ].join(" ")}
                        className={styles.reticleTicks}
                        vectorEffect="non-scaling-stroke"
                      />
                    </g>
                  )}
                </svg>
              </div>

              {/* Integrated Bottom Spatial Telemetry Strip */}
              <div className={styles.atlasFooter}>
                <div className={styles.atlasFooterLeft} aria-hidden="true">
                  {activeFocus ? (
                    <span className={styles.hoverBadge}>
                      <span
                        className={styles.miniSwatch}
                        style={{ backgroundColor: activeFocus.colour }}
                      />
                      <span className={styles.badgePlotId}>{activeFocus.id}</span>
                      <span className={styles.badgeSep}>·</span>
                      <span>
                        {c.zone} {activeFocus.zoneLabel}
                      </span>
                    </span>
                  ) : (
                    <span className={styles.telemetryPill}>
                      <span className={styles.livePulse} />
                      <span>{c.telemetry}</span>
                    </span>
                  )}
                </div>
                <p className={styles.help}>{c.help}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
