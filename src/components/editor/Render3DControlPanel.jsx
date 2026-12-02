import {
  Box,
  Camera,
  Download,
  Loader2,
  Palette,
  Sparkles,
  Sun,
  Video,
} from "lucide-react";
import {
  CAMERA_PRESETS,
  LIGHTING_PRESETS,
  MATERIAL_FINISHES,
  RENDER3D_SCENES,
} from "./render3dPresets";

/**
 * Left Drawer controls for the real-time WebGL Immersive 3D Architectural Render Studio.
 */
export default function Render3DControlPanel({
  config,
  onConfigChange,
  activeSlot,
  renderBusy,
  recordingProgress,
  onApplyStill,
  onDownload4K,
  onApplyVideo,
  onDownloadVideo,
}) {
  const applyMood = (preset) => {
    onConfigChange((prev) => ({
      ...prev,
      mood: preset.id,
      sunElevation: preset.sunElevation,
      sunAzimuth: preset.sunAzimuth,
      fogDensity: preset.fogDensity,
      exposure: preset.exposure,
    }));
  };

  return (
    <div className="space-y-4">
      {/* Target Slot Banner */}
      <div className="border border-[#4A3B34] bg-[#4A3B34] p-3 text-[#F7F2EA]">
        <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-[#C4AD8A]">
          <Box className="h-3.5 w-3.5" />
          <span>Immersive 3D Architectural Engine</span>
        </div>
        <p className="mt-1 font-display text-[19px] leading-tight">WebGL 3D Render Studio</p>
        <p className="mt-1 text-[11px] text-[#E5DDD2]/85">
          Target slot:{" "}
          <strong className="text-white">{activeSlot ? activeSlot.label : "No media slot selected"}</strong>
        </p>
      </div>

      {/* 1. 3D Scene Selector */}
      <div>
        <p className="mb-2 font-editorial-sans text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#4A3B34]">
          1. Architectural Scene
        </p>
        <div className="grid grid-cols-2 gap-1.5">
          {RENDER3D_SCENES.map((sc) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => onConfigChange((prev) => ({ ...prev, scene: sc.id }))}
              className={`border p-2 text-left transition-colors ${
                config.scene === sc.id
                  ? "border-[#4A3B34] bg-[#EFE7DC]"
                  : "border-[#D8D0C5] bg-white hover:border-[#4A3B34]/60"
              }`}
            >
              <p className="font-editorial-sans text-[11px] font-semibold text-[#4A3B34]">{sc.label}</p>
              <p className="truncate font-thai text-[10px] text-[#625D58]">{sc.labelTh}</p>
            </button>
          ))}
        </div>
      </div>

      {/* 2. Lighting & Atmosphere */}
      <div className="border-t border-[#D8D0C5] pt-3">
        <p className="mb-2 flex items-center gap-1.5 font-editorial-sans text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#4A3B34]">
          <Sun className="h-3.5 w-3.5 text-[#81736A]" />
          2. Sky & Sun Lighting
        </p>

        <div className="mb-3 grid grid-cols-2 gap-1.5">
          {LIGHTING_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyMood(preset)}
              className={`border px-2 py-1.5 text-[10.5px] transition-colors ${
                config.mood === preset.id
                  ? "border-[#4A3B34] bg-[#4A3B34] font-medium text-[#F7F2EA]"
                  : "border-[#D8D0C5] bg-white text-[#4A3B34] hover:border-[#4A3B34]"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="space-y-2 text-[10.5px]">
          {[
            { key: "sunElevation", label: "Sun Elevation", min: 2, max: 78, step: 1, fmt: (v) => `${v}°` },
            { key: "sunAzimuth", label: "Sun Azimuth", min: 0, max: 360, step: 2, fmt: (v) => `${v}°` },
            {
              key: "fogDensity",
              label: "Valley Mist",
              min: 0,
              max: 0.024,
              step: 0.0005,
              fmt: (v) => `${Math.round((v / 0.024) * 100)}%`,
            },
            { key: "exposure", label: "Exposure", min: 0.7, max: 1.5, step: 0.02, fmt: (v) => v.toFixed(2) },
            {
              key: "orbitSpeed",
              label: "Orbit Speed",
              min: 0,
              max: 1.5,
              step: 0.05,
              fmt: (v) => `${v.toFixed(2)}x`,
            },
          ].map((ctrl) => (
            <div key={ctrl.key}>
              <div className="flex justify-between text-[#625D58]">
                <span>{ctrl.label}</span>
                <span className="font-mono font-medium text-[#4A3B34]">{ctrl.fmt(config[ctrl.key])}</span>
              </div>
              <input
                type="range"
                min={ctrl.min}
                max={ctrl.max}
                step={ctrl.step}
                value={config[ctrl.key]}
                onChange={(e) =>
                  onConfigChange((prev) => ({ ...prev, [ctrl.key]: Number(e.target.value) }))
                }
                className="w-full accent-[#4A3B34]"
              />
            </div>
          ))}

          <label className="mt-1 inline-flex cursor-pointer items-center gap-2 text-[11px] text-[#4A3B34]">
            <input
              type="checkbox"
              checked={Boolean(config.autoOrbit)}
              onChange={(e) => onConfigChange((prev) => ({ ...prev, autoOrbit: e.target.checked }))}
              className="accent-[#4A3B34]"
            />
            <span>Smooth Cinematic Auto-Orbit</span>
          </label>
        </div>
      </div>

      {/* 3. Architectural Material Finish */}
      <div className="border-t border-[#D8D0C5] pt-3">
        <p className="mb-2 flex items-center gap-1.5 font-editorial-sans text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#4A3B34]">
          <Palette className="h-3.5 w-3.5 text-[#81736A]" />
          3. Material Palette
        </p>
        <div className="grid grid-cols-2 gap-1.5">
          {MATERIAL_FINISHES.map((fin) => (
            <button
              key={fin.id}
              type="button"
              onClick={() => onConfigChange((prev) => ({ ...prev, materialFinish: fin.id }))}
              className={`flex items-center gap-2 border p-1.5 text-left text-[10.5px] ${
                config.materialFinish === fin.id
                  ? "border-[#4A3B34] bg-[#EFE7DC] font-semibold text-[#4A3B34]"
                  : "border-[#D8D0C5] bg-white text-[#4A3B34] hover:border-[#4A3B34]/60"
              }`}
            >
              <span
                className="h-4 w-4 shrink-0 border border-[#D8D0C5]"
                style={{ background: `linear-gradient(135deg, ${fin.stone} 50%, ${fin.timber} 50%)` }}
              />
              <span className="truncate">{fin.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 4. Camera Angles */}
      <div className="border-t border-[#D8D0C5] pt-3">
        <p className="mb-2 flex items-center gap-1.5 font-editorial-sans text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#4A3B34]">
          <Camera className="h-3.5 w-3.5 text-[#81736A]" />
          4. Camera Angle
        </p>
        <div className="grid grid-cols-2 gap-1.5">
          {CAMERA_PRESETS.map((cam) => (
            <button
              key={cam.id}
              type="button"
              onClick={() => onConfigChange((prev) => ({ ...prev, cameraPreset: cam.id }))}
              className={`border px-2 py-1 text-[10.5px] ${
                config.cameraPreset === cam.id
                  ? "border-[#4A3B34] bg-[#4A3B34] font-medium text-[#F7F2EA]"
                  : "border-[#D8D0C5] bg-white text-[#4A3B34] hover:border-[#4A3B34]"
              }`}
            >
              {cam.label}
            </button>
          ))}
        </div>
      </div>

      {/* 5. Render & Apply to Live Site */}
      <div className="space-y-2 border-t border-[#D8D0C5] pt-3">
        <p className="flex items-center gap-1.5 font-editorial-sans text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#4A3B34]">
          <Sparkles className="h-3.5 w-3.5 text-[#81736A]" />
          5. Render & Export
        </p>

        <button
          type="button"
          disabled={Boolean(renderBusy) || !activeSlot}
          onClick={onApplyStill}
          className="inline-flex w-full items-center justify-center gap-2 bg-[#4A3B34] px-3 py-2 font-editorial-sans text-[11px] font-medium uppercase tracking-[0.1em] text-[#F7F2EA] hover:bg-[#5D4B43] disabled:opacity-50"
          data-testid="render3d-apply-still"
        >
          {renderBusy === "apply-still" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Camera className="h-3.5 w-3.5" />}
          <span>Apply 2.5K 3D Render → Active Slot</span>
        </button>

        <button
          type="button"
          disabled={Boolean(renderBusy)}
          onClick={onDownload4K}
          className="inline-flex w-full items-center justify-center gap-2 border border-[#4A3B34] bg-white px-3 py-1.5 font-editorial-sans text-[10.5px] font-medium uppercase tracking-[0.08em] text-[#4A3B34] hover:bg-[#EFE7DC] disabled:opacity-50"
          data-testid="render3d-download-4k"
        >
          {renderBusy === "download-4k" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
          <span>Download 4K Ultra-HD Still (3840×2160)</span>
        </button>

        <button
          type="button"
          disabled={Boolean(renderBusy) || !activeSlot}
          onClick={onApplyVideo}
          className="inline-flex w-full items-center justify-center gap-2 bg-[#C4AD8A] px-3 py-2 font-editorial-sans text-[11px] font-semibold uppercase tracking-[0.08em] text-[#161518] hover:bg-[#D5C2A3] disabled:opacity-50"
          data-testid="render3d-apply-video"
        >
          {renderBusy === "apply-video" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Video className="h-3.5 w-3.5" />}
          <span>
            {renderBusy === "apply-video" && recordingProgress > 0
              ? `Recording Flythrough ${recordingProgress}%`
              : "Record 6s 3D Flythrough → Active Slot"}
          </span>
        </button>

        <button
          type="button"
          disabled={Boolean(renderBusy)}
          onClick={onDownloadVideo}
          className="inline-flex w-full items-center justify-center gap-2 border border-[#D8D0C5] bg-white px-3 py-1.5 font-editorial-sans text-[10.5px] font-medium uppercase tracking-[0.08em] text-[#4A3B34] hover:border-[#4A3B34] disabled:opacity-50"
          data-testid="render3d-download-video"
        >
          {renderBusy === "download-video" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
          <span>
            {renderBusy === "download-video" && recordingProgress > 0
              ? `Recording Video ${recordingProgress}%`
              : "Record & Download 6s 3D Video"}
          </span>
        </button>
      </div>
    </div>
  );
}
