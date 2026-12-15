import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import { PARCEL_ZONES } from "@/data/parcelPlan";
import styles from "./ParcelPlan.module.css";

const FULL_VIEW = { x: 420, y: 35, w: 1116, h: 1190 };
const ALL_PLOTS = PARCEL_ZONES.flatMap((zone) => zone.plots.map((plot) => ({ ...plot, zone: zone.key })));
const copy = {
  en: {
    eyebrow: "Masterplan / Parcel Index", title: "Find your place within the valley.",
    lead: "Explore the numbered plots by zone. Use the colour key to read the plan at a glance.",
    key: "Zone colour key", all: "All zones", zone: "Zone", plots: "Plot labels",
    selected: "Selected plot", map: "Illustrative parcel plan", zoomIn: "Zoom in", zoomOut: "Zoom out",
    reset: "Reset view", help: "Select a zone or a numbered plot. Drag the plan to move around.",
    note: "The plan is illustrative. Confirm boundaries, dimensions and availability through official estate documentation.",
    enquire: "Enquire about land",
  },
  th: {
    eyebrow: "ผังแม่บท / ดัชนีแปลงที่ดิน", title: "สำรวจที่ดินในหุบเขา",
    lead: "เลือกดูเลขแปลงตามโซนและใช้สีอ้างอิงตำแหน่งบนผัง",
    key: "สีประจำโซน", all: "ทุกโซน", zone: "โซน", plots: "เลขแปลง",
    selected: "แปลงที่เลือก", map: "ผังแปลงเพื่อการอ้างอิง", zoomIn: "ซูมเข้า", zoomOut: "ซูมออก",
    reset: "คืนค่ามุมมอง", help: "เลือกโซนหรือเลขแปลง ลากผังเพื่อเลื่อนดู",
    note: "ผังนี้ใช้เพื่อการอ้างอิง โปรดยืนยันขอบเขต ขนาด และสถานะกับเอกสารทางการของโครงการ",
    enquire: "สอบถามข้อมูลที่ดิน",
  },
};

function bounded(view) {
  const w = Math.min(FULL_VIEW.w, Math.max(180, view.w));
  const h = Math.min(FULL_VIEW.h, Math.max(180, view.h));
  return {
    x: Math.max(FULL_VIEW.x, Math.min(FULL_VIEW.x + FULL_VIEW.w - w, view.x)),
    y: Math.max(FULL_VIEW.y, Math.min(FULL_VIEW.y + FULL_VIEW.h - h, view.y)),
    w, h,
  };
}

function fitPlots(plots, padding) {
  const xs = plots.map((p) => p.x);
  const ys = plots.map((p) => p.y);
  const left = Math.min(...xs), right = Math.max(...xs);
  const top = Math.min(...ys), bottom = Math.max(...ys);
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
  const c = copy[lang === "th" ? "th" : "en"];
  const [zoneKey, setZoneKey] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [view, setView] = useState(FULL_VIEW);
  const drag = useRef(null);
  const zone = PARCEL_ZONES.find((item) => item.key === zoneKey);
  const selected = ALL_PLOTS.find((item) => item.id === selectedId);

  function selectZone(item) {
    setZoneKey(item?.key || null);
    setSelectedId(null);
    setView(item ? fitPlots(item.plots, 75) : FULL_VIEW);
  }

  function selectPlot(plot) {
    setZoneKey(plot.zone || zoneKey);
    setSelectedId(plot.id);
    setView(fitPlots([plot], 110));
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

  function endDrag() { drag.current = null; }

  return (
    <section id="parcel-plan" className={styles.section} aria-labelledby="parcel-plan-title">
      <div className="container-x">
        <div className={styles.layout}>
          <aside className={styles.sidebar}>
            <p className={styles.eyebrow}>{c.eyebrow}</p>
            <h2 id="parcel-plan-title" className={styles.title}>{c.title}</h2>
            <p className={styles.lead}>{c.lead}</p>
            <div className={styles.key}>
              <p className={styles.keyTitle}>{c.key}</p>
              <button type="button" className={styles.zoneButton} aria-pressed={!zone} onClick={() => selectZone(null)}>
                <span className={styles.allSwatch} aria-hidden="true" />{c.all}
              </button>
              {PARCEL_ZONES.map((item) => (
                <button key={item.key} type="button" className={styles.zoneButton}
                  aria-pressed={zoneKey === item.key} onClick={() => selectZone(item)}>
                  <span className={styles.swatch} style={{ backgroundColor: item.colour }} aria-hidden="true" />
                  {c.zone} {item.label}
                </button>
              ))}
            </div>
            {zone && (
              <div className={styles.plotList}>
                <p className={styles.keyTitle}>{c.plots} · {c.zone} {zone.label}</p>
                <div className={styles.chips}>
                  {zone.plots.map((plot) => (
                    <button type="button" key={plot.id} aria-pressed={selectedId === plot.id}
                      onClick={() => selectPlot(plot)}>{plot.id}</button>
                  ))}
                </div>
              </div>
            )}
            {selected && (
              <div className={styles.selection} aria-live="polite">
                <p className={styles.keyTitle}>{c.selected}</p>
                <strong>{selected.id}</strong>
                <Link to={to("/enquiry?interest=land")}>{c.enquire} <span aria-hidden="true">→</span></Link>
              </div>
            )}
            <p className={styles.note}>{c.note}</p>
          </aside>
          <div className={styles.mapColumn}>
            <div className={styles.stage}>
              <span className={styles.mapTag}>{c.map}</span>
              <svg className={styles.map} viewBox={[view.x, view.y, view.w, view.h].join(" ")}
                role="img" aria-label={c.map} onPointerDown={startDrag} onPointerMove={moveDrag}
                onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag}>
                <image href="/assets/creston-parcel-plan.webp" width="1536" height="1330" />
                {ALL_PLOTS.map((plot) => (
                  <circle key={plot.id} cx={plot.x} cy={plot.y} r="22" className={styles.hit}
                    onPointerDown={(event) => event.stopPropagation()}
                    onClick={() => selectPlot(plot)} aria-hidden="true">
                    <title>{plot.id}</title>
                  </circle>
                ))}
                {selected && (
                  <circle cx={selected.x} cy={selected.y} r={Math.max(12, view.w / 55)}
                    className={styles.marker} vectorEffect="non-scaling-stroke" />
                )}
              </svg>
              <div className={styles.controls}>
                <button type="button" aria-label={c.zoomIn} onClick={() => zoom(0.75)}>+</button>
                <button type="button" aria-label={c.zoomOut} onClick={() => zoom(1.33)}>−</button>
                <button type="button" className={styles.reset} onClick={() => selectZone(null)}>{c.reset}</button>
              </div>
            </div>
            <p className={styles.help}>{c.help}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
