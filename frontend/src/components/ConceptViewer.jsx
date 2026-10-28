import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { VIEWS } from "@/lib/conceptScene";

/**
 * The 3D concept scene, opened only after the visitor has read the disclosure.
 * Only Creston A has a scene; B–D show an honest "not available" state.
 */
export default function ConceptViewer({ residenceKey, name }) {
  const { t } = useLanguage();
  const c = t.experience.concept;
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState("idle"); // idle | loading | ready | failed
  const [view, setView] = useState("living");
  const canvas = useRef(null);
  const stage = useRef(null);
  const api = useRef(null);
  const available = residenceKey === "a";

  // Close the scene when the visitor switches to another reference.
  useEffect(() => setOpen(false), [residenceKey]);

  useEffect(() => {
    if (!open) return undefined;
    let cancelled = false;
    setStatus("loading");
    import("@/lib/conceptScene")
      .then(({ mountConceptScene }) => mountConceptScene(canvas.current, stage.current, { onView: setView }))
      .then((scene) => {
        if (cancelled) return scene.dispose();
        api.current = scene;
        setStatus("ready");
      })
      .catch(() => !cancelled && setStatus("failed"));
    return () => {
      cancelled = true;
      api.current?.dispose();
      api.current = null;
    };
  }, [open]);

  if (!available) {
    return (
      <div className="flex aspect-[16/9] flex-col items-center justify-center border border-dashed border-walnut/25 bg-porcelain px-6 text-center" data-testid="concept-unavailable">
        <p className="eyebrow">{c.unavailableEyebrow}</p>
        <p className="mt-4 max-w-md font-display text-2xl font-light">
          {c.unavailableTitle} {name}
        </p>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-walnut-soft">{c.unavailableText}</p>
      </div>
    );
  }

  if (!open) {
    return (
      <div className="border border-walnut/15 bg-porcelain p-8 sm:p-12" data-testid="concept-disclosure">
        <p className="eyebrow">{c.disclosureEyebrow}</p>
        <h3 className="mt-5 max-w-2xl font-display text-[30px] font-light leading-tight">{c.disclosureTitle}</h3>
        <ul className="mt-6 max-w-2xl space-y-2 text-[15px] leading-relaxed text-walnut-soft">
          {c.disclosure.map((line) => (
            <li key={line} className="flex gap-3">
              <span aria-hidden="true" className="mt-[11px] h-px w-3 shrink-0 bg-bronze" />
              {line}
            </li>
          ))}
        </ul>
        <button type="button" onClick={() => setOpen(true)} className="btn-solid mt-10" data-testid="concept-open">
          {c.open}
        </button>
      </div>
    );
  }

  return (
    <div data-testid="concept-viewer">
      <div
        ref={stage}
        tabIndex={0}
        role="application"
        aria-roledescription={c.roledescription}
        aria-label={`${c.badge} — ${c.views[view]}`}
        className="relative aspect-[4/3] touch-pan-y overflow-hidden bg-limestone sm:aspect-[16/9]"
      >
        <canvas ref={canvas} className="block h-full w-full cursor-grab touch-none active:cursor-grabbing" />
        <span className="absolute left-3 top-3 bg-porcelain/90 px-2.5 py-1 text-[10px] uppercase tracking-[0.2em] text-walnut-soft">{c.badge}</span>
        {status === "loading" && <p className="absolute inset-0 flex items-center justify-center text-sm text-walnut-soft">{c.loading}</p>}
        {status === "failed" && (
          <p className="absolute inset-0 flex items-center justify-center bg-limestone px-8 text-center text-sm text-walnut-soft" data-testid="concept-failed">
            {c.failed}
          </p>
        )}
        {status === "ready" && (
          <div className="absolute bottom-3 right-3 flex border border-walnut/20 bg-porcelain/90">
            <button type="button" onClick={() => api.current?.zoom(-6)} aria-label={t.masterplan.explorer.zoomIn} className="flex h-11 w-11 items-center justify-center hover:bg-limestone">
              +
            </button>
            <button type="button" onClick={() => api.current?.zoom(6)} aria-label={t.masterplan.explorer.zoomOut} className="flex h-11 w-11 items-center justify-center border-l border-walnut/20 hover:bg-limestone">
              −
            </button>
            <button type="button" onClick={() => api.current?.reset()} aria-label={t.masterplan.explorer.reset} className="flex h-11 w-11 items-center justify-center border-l border-walnut/20 hover:bg-limestone">
              ↺
            </button>
          </div>
        )}
      </div>
      <p className="caption mt-3">{c.hint}</p>
      <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label={c.viewpoints}>
        {Object.keys(VIEWS).map((id) => (
          <button
            key={id}
            type="button"
            disabled={status !== "ready"}
            onClick={() => api.current?.goto(id)}
            aria-pressed={view === id}
            className={`min-h-[40px] border px-4 text-xs uppercase tracking-[0.14em] transition-colors disabled:opacity-40 ${
              view === id ? "border-walnut bg-walnut text-porcelain" : "border-walnut/20 text-walnut-soft hover:border-walnut"
            }`}
            data-testid={`concept-view-${id}`}
          >
            {c.views[id]}
          </button>
        ))}
      </div>
    </div>
  );
}
