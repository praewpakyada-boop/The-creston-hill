import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import { PARCEL_ZONES } from "@/data/parcelPlan";
import styles from "./ParcelPlan.module.css";

const FULL_VIEW = { x: 420, y: 35, w: 1116, h: 1190 };
const ALL_PLOTS = PARCEL_ZONES.flatMap((zone) =>
  zone.plots.map((plot) => ({ ...plot, zone: zone.key, zoneLabel: zone.label, colour: zone.colour })),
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
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    reset: "Reset view",
    help: "Select a zone or click any plot on the plan. Drag to pan or use +/- controls to zoom.",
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
    zoomIn: "ซูมเข้า",
    zoomOut: "ซูมออก",
    reset: "คืนค่ามุมมอง",
    help: "เลือกโซนหรือคลิกเลขแปลงบนผัง ลากเพื่อเลื่อนดู หรือกด + / − เพื่อขยาย",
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

export default function ParcelPlan() {
  const { lang, to } = useLanguage();
  const isThai = lang === "th";
  const c = copy[isThai ? "th" : "en"];
  const [zoneKey, setZoneKey] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);
  const [view, setView] = useState(FULL_VIEW);
  const drag = useRef(null);

  const zone = PARCEL_ZONES.find((item) => item.key === zoneKey);
  const selected = ALL_PLOTS.find((item) => item.id === selectedId);
  const hovered = ALL_PLOTS.find((item) => item.id === hoveredId);
  const zoomPercent = Math.round((FULL_VIEW.w / view.w) * 100);

  function selectZone(item) {
    setZoneKey(item?.key || null);
    setSelectedId(null);
    setView(item ? fitPlots(item.plots, 80) : FULL_VIEW);
  }

  function selectPlot(plot) {
    setZoneKey(plot.zone || zoneKey);
    setSelectedId(plot.id);
    setView(fitPlots([plot], 125));
  }

  function zoom(factor) {
    setView((current) => {
      const w = Math.min(FULL_VIEW.w, Math.max(180, current.w * factor));
      const h = Math.min(FULL_VIEW.h, Math.max(180, current.h * factor));
      return bounded({ x: current.x + (current.w - w) / 2, y: current.y + (current.h - h) / 2, w, h });
    });
  }

  function startDrag(event) {
    if (event.button !== 0) return;
    const svg = event.currentTarget;
    const matrix = svg.getScreenCTM();
    if (!matrix) return;
    const inverse = matrix.inverse();
    drag.current = { view, inverse, point: pointInSvg(svg, event.clientX, event.clientY, inverse) };
    svg.setPointerCapture(event.pointerId);
  }

  function moveDrag(event) {
    if (!drag.current) return;
    const { view: start, inverse, point } = drag.current;
    const next = pointInSvg(event.currentTarget, event.clientX, event.clientY, inverse);
    setView(bounded({ ...start, x: start.x + point.x - next.x, y: start.y + point.y - next.y }));
  }

  function endDrag() {
    drag.current = null;
  }

  return (
    <section id="parcel-plan" className={styles.section} aria-labelledby="parcel-plan-title" data-testid="masterplan-spatial-atlas">
      <div className="container-x">
        <div className={styles.layout}>
          <aside className={styles.sidebar}>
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
                      <span className={styles.swatch} style={{ backgroundColor: item.colour }} aria-hidden="true" />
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
                      onClick={() => selectPlot({ ...plot, zone: zone.key, zoneLabel: zone.label, colour: zone.colour })}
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

          <div className={styles.mapColumn}>
            <div className={styles.stage}>
              <span className={styles.mapTag}>{c.map}</span>

              {/* Architectural North Compass */}
              <div className={styles.compass} aria-hidden="true">
                <span className={styles.compassN}>N</span>
                <span className={styles.compassNeedle} />
              </div>

              {/* Live Hover / Selection Floating Status Badge */}
              {(hovered || selected) && (
                <div className={styles.hoverBadge} aria-hidden="true">
                  <span
                    className={styles.miniSwatch}
                    style={{ backgroundColor: (hovered || selected).colour }}
                  />
                  <span>
                    {(hovered || selected).id} · {c.zone} {(hovered || selected).zoneLabel}
                  </span>
                </div>
              )}

              <svg
                className={styles.map}
                viewBox={[view.x, view.y, view.w, view.h].join(" ")}
                role="img"
                aria-label={c.map}
                onPointerDown={startDrag}
                onPointerMove={moveDrag}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                onLostPointerCapture={endDrag}
              >
                <image href="/assets/creston-parcel-plan.webp" width="1536" height="1330" />

                {/* Active Zone Highlight Rings */}
                {zone &&
                  zone.plots.map((plot) => (
                    <circle
                      key={`zone-ring-${plot.id}`}
                      cx={plot.x}
                      cy={plot.y}
                      r={Math.max(14, view.w / 62)}
                      className={styles.zoneHighlight}
                      vectorEffect="non-scaling-stroke"
                    />
                  ))}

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

                {/* Selected Plot Architectural Marker & Crosshair */}
                {selected && (
                  <g className={styles.markerGroup} pointerEvents="none">
                    <circle
                      cx={selected.x}
                      cy={selected.y}
                      r={Math.max(22, view.w / 34)}
                      className={styles.markerHalo}
                      vectorEffect="non-scaling-stroke"
                    />
                    <circle
                      cx={selected.x}
                      cy={selected.y}
                      r={Math.max(12, view.w / 56)}
                      className={styles.marker}
                      vectorEffect="non-scaling-stroke"
                    />
                  </g>
                )}
              </svg>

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
            </div>
            <p className={styles.help}>{c.help}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
