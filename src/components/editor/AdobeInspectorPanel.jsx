import { useRef } from "react";
import { Link } from "react-router-dom";
import {
  Crosshair,
  ExternalLink,
  Gauge,
  Link2,
  Loader2,
  RotateCcw,
  Sliders,
  Sparkles,
  UploadCloud,
} from "lucide-react";

const LIGHTROOM_PRESETS = [
  {
    id: "original",
    label: "Original",
    grade: { brightness: 100, contrast: 100, saturate: 100, sepia: 0, grayscale: 0 },
  },
  {
    id: "creston-warm",
    label: "Creston Warm",
    grade: { brightness: 99, contrast: 103, saturate: 92, sepia: 10, grayscale: 0 },
  },
  {
    id: "golden-hour",
    label: "Golden Hour",
    grade: { brightness: 104, contrast: 105, saturate: 112, sepia: 14, grayscale: 0 },
  },
  {
    id: "arch-crisp",
    label: "Arch Crisp",
    grade: { brightness: 102, contrast: 112, saturate: 96, sepia: 0, grayscale: 0 },
  },
  {
    id: "muted-film",
    label: "Muted Film",
    grade: { brightness: 97, contrast: 96, saturate: 82, sepia: 8, grayscale: 0 },
  },
  {
    id: "monochrome",
    label: "Monochrome",
    grade: { brightness: 102, contrast: 112, saturate: 100, sepia: 0, grayscale: 100 },
  },
];

const DEFAULT_GRADE = { brightness: 100, contrast: 100, saturate: 100, sepia: 0, grayscale: 0 };

/**
 * Adobe Creative Cloud-inspired dark Properties Inspector (Lightroom grading + Premiere speed + Transform + Replace).
 */
export default function AdobeInspectorPanel({
  activeSlot,
  activePreview,
  activeSlotOverride,
  onUpdateMeta,
  onResetSlot,
  onFocalClick,
  onUploadFile,
  onApplyUrl,
  urlInput,
  setUrlInput,
  urlKind,
  setUrlKind,
  busyAction,
}) {
  const fileInputRef = useRef(null);

  if (!activeSlot || !activePreview) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-6 text-center text-[#A49386]">
        <Sliders className="h-7 w-7 text-[#C4AD8A]" strokeWidth={1.35} />
        <p className="mt-3 font-editorial-sans text-[12px] uppercase tracking-[0.14em] text-[#F7F2EA]">
          Adobe Inspector
        </p>
        <p className="mt-1.5 text-[11.5px] leading-relaxed text-[#A49386]">
          Select any photo or video slot from the left layer drawer or click directly on the canvas to adjust color grading, speed, focal crop, or replace media.
        </p>
      </div>
    );
  }

  const grade = { ...DEFAULT_GRADE, ...(activeSlotOverride?.grade || {}) };
  const playbackRate =
    typeof activeSlotOverride?.playbackRate === "number" ? activeSlotOverride.playbackRate : 1;

  const updateGradeKey = (key, value) => {
    onUpdateMeta({ grade: { ...grade, [key]: Number(value) } });
  };

  return (
    <div
      className="flex h-full flex-col overflow-y-auto bg-[#221D1A] p-3.5 text-[#F7F2EA]"
      data-testid="adobe-inspector-panel"
    >
      {/* Selected Slot Header */}
      <div className="flex items-start justify-between gap-2 border-b border-[#3B332E] pb-3">
        <div className="min-w-0">
          <p className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#C4AD8A]">
            {activeSlot.id} · {activePreview.kind}
          </p>
          <h3 className="mt-0.5 truncate font-display text-[19px] font-light text-[#F7F2EA]">
            {activeSlot.label}
          </h3>
          <p className="truncate text-[10.5px] text-[#A49386]">{activeSlot.labelTh}</p>
        </div>

        {activeSlotOverride && (
          <button
            type="button"
            onClick={() => onResetSlot(activeSlot.id)}
            className="inline-flex shrink-0 items-center gap-1 border border-[#4A3B34] bg-[#2D2622] px-2 py-1 text-[10px] uppercase tracking-[0.08em] text-[#F7F2EA] hover:border-[#C4AD8A]"
            title="Restore original media, tone & framing"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        )}
      </div>

      {/* Section 1: Transform & Focal Framing */}
      <div className="border-b border-[#3B332E] py-3">
        <div className="mb-1.5 flex items-center justify-between text-[10.5px] text-[#A49386]">
          <span className="inline-flex items-center gap-1 uppercase tracking-[0.12em] text-[#C4AD8A]">
            <Crosshair className="h-3 w-3" />
            Framing & Focal Point
          </span>
          <span className="font-mono text-[10px]">
            {activePreview.focal.x}% / {activePreview.focal.y}% · {Number(activePreview.zoom || 1).toFixed(2)}x
          </span>
        </div>

        <div
          role="button"
          tabIndex={0}
          onClick={onFocalClick}
          onKeyDown={(e) => {
            if (e.key === "Enter") onUpdateMeta({ focal: { x: 50, y: 50 } });
          }}
          className="relative aspect-[16/9] w-full cursor-crosshair overflow-hidden border border-[#3B332E] bg-[#161210]"
          title="Click anywhere on preview to reposition focal point"
        >
          {activePreview.kind === "video" ? (
            <video
              key={activePreview.src}
              src={activePreview.src}
              muted
              autoPlay
              loop
              playsInline
              style={{
                objectPosition: `${activePreview.focal.x}% ${activePreview.focal.y}%`,
                transform: `scale(${activePreview.zoom || 1})`,
                transformOrigin: `${activePreview.focal.x}% ${activePreview.focal.y}%`,
                filter: `brightness(${grade.brightness}%) contrast(${grade.contrast}%) saturate(${grade.saturate}%) sepia(${grade.sepia}%) grayscale(${grade.grayscale}%)`,
              }}
              className="h-full w-full object-cover"
            />
          ) : (
            <img
              src={activePreview.src}
              alt={activeSlot.label}
              style={{
                objectPosition: `${activePreview.focal.x}% ${activePreview.focal.y}%`,
                transform: `scale(${activePreview.zoom || 1})`,
                transformOrigin: `${activePreview.focal.x}% ${activePreview.focal.y}%`,
                filter: `brightness(${grade.brightness}%) contrast(${grade.contrast}%) saturate(${grade.saturate}%) sepia(${grade.sepia}%) grayscale(${grade.grayscale}%)`,
              }}
              className="h-full w-full object-cover"
            />
          )}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#C4AD8A] shadow"
            style={{ left: `${activePreview.focal.x}%`, top: `${activePreview.focal.y}%` }}
          />
        </div>

        <div className="mt-2.5">
          <div className="flex items-center justify-between text-[10.5px] text-[#A49386]">
            <span>Crop Zoom</span>
            <span className="font-mono text-[#F7F2EA]">{Number(activePreview.zoom || 1).toFixed(2)}x</span>
          </div>
          <input
            type="range"
            min="1"
            max="2"
            step="0.02"
            value={activePreview.zoom || 1}
            onChange={(e) => onUpdateMeta({ zoom: Number(e.target.value) })}
            className="mt-1 w-full accent-[#C4AD8A]"
          />
        </div>
      </div>

      {/* Section 2: Lightroom Color & Tone (LIVE CSS filter synced to live preview) */}
      <div className="border-b border-[#3B332E] py-3">
        <div className="mb-2 flex items-center justify-between">
          <span className="inline-flex items-center gap-1 text-[10.5px] uppercase tracking-[0.12em] text-[#C4AD8A]">
            <Sparkles className="h-3 w-3" />
            Lightroom Color Grade
          </span>
          <button
            type="button"
            onClick={() => onUpdateMeta({ grade: { ...DEFAULT_GRADE } })}
            className="text-[10px] text-[#A49386] hover:text-[#F7F2EA]"
          >
            Reset Tone
          </button>
        </div>

        <div className="mb-3 grid grid-cols-3 gap-1.5">
          {LIGHTROOM_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onUpdateMeta({ grade: { ...preset.grade } })}
              className="border border-[#3B332E] bg-[#2B2420] px-1.5 py-1 text-[10px] text-[#E5DDD2] transition-colors hover:border-[#C4AD8A] hover:text-white"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="space-y-2 text-[10.5px]">
          {[
            { key: "brightness", label: "Exposure", min: 70, max: 130, suffix: "%" },
            { key: "contrast", label: "Contrast", min: 70, max: 135, suffix: "%" },
            { key: "saturate", label: "Saturation", min: 0, max: 150, suffix: "%" },
            { key: "sepia", label: "Warmth", min: 0, max: 40, suffix: "%" },
            { key: "grayscale", label: "B&W Mix", min: 0, max: 100, suffix: "%" },
          ].map((ctrl) => (
            <div key={ctrl.key}>
              <div className="flex justify-between text-[#A49386]">
                <span>{ctrl.label}</span>
                <span className="font-mono text-[#F7F2EA]">
                  {grade[ctrl.key]}
                  {ctrl.suffix}
                </span>
              </div>
              <input
                type="range"
                min={ctrl.min}
                max={ctrl.max}
                step="1"
                value={grade[ctrl.key]}
                onChange={(e) => updateGradeKey(ctrl.key, e.target.value)}
                className="w-full accent-[#C4AD8A]"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Section 3: Premiere Video Playback Speed */}
      {activePreview.kind === "video" && (
        <div className="border-b border-[#3B332E] py-3">
          <div className="mb-2 flex items-center justify-between text-[10.5px]">
            <span className="inline-flex items-center gap-1 uppercase tracking-[0.12em] text-[#C4AD8A]">
              <Gauge className="h-3 w-3" />
              Video Playback Speed
            </span>
            <span className="font-mono text-[#F7F2EA]">{playbackRate.toFixed(2)}x</span>
          </div>
          <input
            type="range"
            min="0.35"
            max="1.5"
            step="0.05"
            value={playbackRate}
            onChange={(e) => onUpdateMeta({ playbackRate: Number(e.target.value) })}
            className="w-full accent-[#C4AD8A]"
          />
          <div className="mt-2 grid grid-cols-4 gap-1.5">
            {[0.45, 0.6, 1.0, 1.25].map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => onUpdateMeta({ playbackRate: spd })}
                className={`border py-1 font-mono text-[10px] ${
                  Math.abs(playbackRate - spd) < 0.02
                    ? "border-[#C4AD8A] bg-[#C4AD8A] font-semibold text-[#221D1A]"
                    : "border-[#3B332E] bg-[#2B2420] text-[#E5DDD2] hover:border-[#C4AD8A]"
                }`}
              >
                {spd}x
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Section 4: Quick Media Replacement & Metadata */}
      <div className="space-y-3 py-3">
        <button
          type="button"
          disabled={busyAction === "uploading"}
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex w-full items-center justify-center gap-2 bg-[#C4AD8A] px-3 py-2 font-editorial-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-[#221D1A] hover:bg-[#D5C2A3] disabled:opacity-50"
          data-testid="editor-upload-media-btn"
        >
          {busyAction === "uploading" ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <UploadCloud className="h-3.5 w-3.5" />
          )}
          <span>Upload Photo / Video (250MB)</span>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,video/mp4,video/webm,video/quicktime"
          className="hidden"
          onChange={(e) => {
            onUploadFile(e.target.files?.[0]);
            e.target.value = "";
          }}
        />

        <div>
          <label className="mb-1 flex items-center gap-1 text-[10px] uppercase tracking-[0.12em] text-[#A49386]">
            <Link2 className="h-3 w-3" />
            Or Paste URL
          </label>
          <div className="flex gap-1.5">
            <select
              value={urlKind}
              onChange={(e) => setUrlKind(e.target.value)}
              className="h-7 border border-[#3B332E] bg-[#161210] px-1.5 text-[11px] text-[#F7F2EA]"
            >
              <option value="image">Img</option>
              <option value="video">Vid</option>
            </select>
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="/assets/... or https://..."
              className="h-7 min-w-0 flex-1 border border-[#3B332E] bg-[#161210] px-2 text-[11px] text-[#F7F2EA] outline-none focus:border-[#C4AD8A]"
            />
            <button
              type="button"
              onClick={onApplyUrl}
              className="bg-[#3B332E] px-2.5 text-[10px] uppercase tracking-[0.1em] text-[#F7F2EA] hover:bg-[#4A3B34]"
            >
              Set
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2">
          <div>
            <label className="text-[10px] uppercase tracking-[0.1em] text-[#A49386]">Alt Text (EN)</label>
            <input
              type="text"
              value={activePreview.alt?.en || ""}
              onChange={(e) =>
                onUpdateMeta({
                  alt: { ...(activePreview.alt || {}), en: e.target.value },
                })
              }
              className="mt-0.5 h-7 w-full border border-[#3B332E] bg-[#161210] px-2 text-[11px] text-[#F7F2EA] outline-none focus:border-[#C4AD8A]"
            />
          </div>
          <div>
            <label className="text-[10px] uppercase tracking-[0.1em] text-[#A49386]">Alt Text (TH)</label>
            <input
              type="text"
              value={activePreview.alt?.th || ""}
              onChange={(e) =>
                onUpdateMeta({
                  alt: { ...(activePreview.alt || {}), th: e.target.value },
                })
              }
              className="mt-0.5 h-7 w-full border border-[#3B332E] bg-[#161210] px-2 text-[11px] text-[#F7F2EA] outline-none focus:border-[#C4AD8A]"
            />
          </div>
        </div>

        <Link
          to="/studio"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-full items-center justify-center gap-1.5 border border-[#3B332E] bg-[#161210] px-3 py-1.5 text-[10.5px] uppercase tracking-[0.12em] text-[#C4AD8A] hover:border-[#C4AD8A]"
        >
          <span>Adobe Lightroom / Photoshop Studio</span>
          <ExternalLink className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}
