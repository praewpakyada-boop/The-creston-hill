import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Check,
  Crosshair,
  Download,
  ExternalLink,
  Film,
  Image as ImageIcon,
  Monitor,
  RefreshCw,
  RotateCcw,
  Search,
  Smartphone,
  Type,
  Upload,
  UploadCloud,
} from "lucide-react";
import { CONTENT } from "@/content";
import { PrimaryLogo } from "@/components/Logo";
import { MEDIA_SLOTS } from "@/data/mediaSlots";
import {
  clearAllMediaOverrides,
  clearAllTextOverrides,
  clearMediaOverride,
  clearTextOverride,
  exportOverridesBundle,
  flattenContentStrings,
  importOverridesBundle,
  readMediaOverrides,
  readTextOverrides,
  resolveAllMediaBlobUrls,
  saveMediaBlob,
  setMediaOverride,
  setTextOverride,
  subscribeOverridesChanged,
} from "@/lib/siteOverrides";

const EDITOR_PAGES = [
  {
    id: "home",
    label: "Homepage",
    labelTh: "หน้าแรก",
    route: "/home",
    contentKeys: ["home", "estate"],
    mediaPages: ["home"],
  },
  {
    id: "philosophy",
    label: "Philosophy",
    labelTh: "ปรัชญา",
    route: "/legacy",
    contentKeys: ["legacy"],
    mediaPages: ["philosophy"],
  },
  {
    id: "masterplan",
    label: "Masterplan",
    labelTh: "ผังแม่บท",
    route: "/masterplan",
    contentKeys: ["masterplan"],
    mediaPages: ["masterplan"],
  },
  {
    id: "collections",
    label: "Collections",
    labelTh: "คอลเลกชัน",
    route: "/collections",
    contentKeys: ["residences", "residence"],
    mediaPages: ["collections"],
  },
  {
    id: "creston-i",
    label: "Creston I",
    labelTh: "Creston I",
    route: "/collections/creston-i",
    contentKeys: ["residencesData"],
    mediaPages: ["creston-i"],
  },
  {
    id: "creston-ii",
    label: "Creston II",
    labelTh: "Creston II",
    route: "/collections/creston-ii",
    contentKeys: ["residencesData"],
    mediaPages: ["creston-ii"],
  },
  {
    id: "creston-iii",
    label: "Creston III",
    labelTh: "Creston III",
    route: "/collections/creston-iii",
    contentKeys: ["residencesData"],
    mediaPages: ["creston-iii"],
  },
  {
    id: "creston-iv",
    label: "Creston IV",
    labelTh: "Creston IV",
    route: "/collections/creston-iv",
    contentKeys: ["residencesData"],
    mediaPages: ["creston-iv"],
  },
  {
    id: "land",
    label: "Land Collection",
    labelTh: "ที่ดินในโครงการ",
    route: "/collections/land",
    contentKeys: ["land"],
    mediaPages: ["land"],
  },
  {
    id: "architectural-language",
    label: "Architectural Language",
    labelTh: "ภาษาสถาปัตยกรรม",
    route: "/collections/architectural-language",
    contentKeys: ["residences"],
    mediaPages: ["architectural-language"],
  },
  {
    id: "lifestyles",
    label: "Lifestyle & Gallery",
    labelTh: "ไลฟ์สไตล์และแกลเลอรี",
    route: "/lifestyles",
    contentKeys: ["amenities", "experience"],
    mediaPages: ["lifestyles"],
  },
  {
    id: "location",
    label: "Location",
    labelTh: "ทำเลที่ตั้ง",
    route: "/location",
    contentKeys: ["location"],
    mediaPages: ["location"],
  },
  {
    id: "journal",
    label: "Journal",
    labelTh: "บันทึกและบทความ",
    route: "/journal",
    contentKeys: ["journal"],
    mediaPages: ["journal"],
  },
  {
    id: "enquiry",
    label: "Enquiry / Contact",
    labelTh: "ติดต่อและนัดหมาย",
    route: "/enquiry",
    contentKeys: ["contact"],
    mediaPages: ["enquiry"],
  },
  {
    id: "global",
    label: "Header, Navigation & Footer",
    labelTh: "เมนูและส่วนท้ายเว็บ",
    route: "/home",
    contentKeys: ["nav", "cta", "footer", "common"],
    mediaPages: ["banners"],
  },
];

function formatFieldLabel(dotPath) {
  return dotPath
    .split(".")
    .map((part) => {
      if (/^\d+$/.test(part)) return `#${Number(part) + 1}`;
      return part
        .replace(/([a-z])([A-Z])/g, "$1 $2")
        .replace(/[-_]/g, " ")
        .replace(/\b\w/g, (ch) => ch.toUpperCase());
    })
    .join(" · ");
}

function buildPreviewUrl(route, lang) {
  const clean = route.startsWith("/") ? route : `/${route}`;
  if (lang === "th") {
    return clean === "/" ? "/th" : `/th${clean}`;
  }
  return clean;
}

export default function SiteEditor() {
  const [mode, setMode] = useState("media"); // "text" | "media"
  const [pageId, setPageId] = useState("collections");
  const [previewLang, setPreviewLang] = useState("en");
  const [viewport, setViewport] = useState("desktop"); // "desktop" | "mobile"
  const [search, setSearch] = useState("");
  const [onlyModified, setOnlyModified] = useState(false);
  const [showAllPagesMedia, setShowAllPagesMedia] = useState(false);
  const [selectedSlotId, setSelectedSlotId] = useState(null);
  const [urlInput, setUrlInput] = useState("");
  const [urlKind, setUrlKind] = useState("image");
  const [notice, setNotice] = useState(null);
  const [iframeKey, setIframeKey] = useState(0);

  const [textOverrides, setTextOverrides] = useState(() => readTextOverrides());
  const [mediaOverrides, setMediaOverrides] = useState(() => readMediaOverrides());
  const [blobUrls, setBlobUrls] = useState({});

  const fileInputRef = useRef(null);
  const importInputRef = useRef(null);

  const showToast = useCallback((text, tone = "ok") => {
    setNotice({ text, tone });
    window.clearTimeout(window.__chSiteEditorToast);
    window.__chSiteEditorToast = window.setTimeout(() => setNotice(null), 4000);
  }, []);

  // Ensure robots noindex + clear page title
  useEffect(() => {
    document.title = "Site Editor — The Creston Hill";
    let meta = document.querySelector('meta[name="robots"]');
    const prevContent = meta?.getAttribute("content") || null;
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "robots");
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", "noindex, nofollow, noarchive");
    return () => {
      if (prevContent) meta.setAttribute("content", prevContent);
    };
  }, []);

  const refreshState = useCallback(() => {
    const nextText = readTextOverrides();
    const nextMedia = readMediaOverrides();
    setTextOverrides(nextText);
    setMediaOverrides(nextMedia);
    resolveAllMediaBlobUrls(nextMedia).then(setBlobUrls);
  }, []);

  useEffect(() => {
    refreshState();
    return subscribeOverridesChanged(() => {
      refreshState();
    });
  }, [refreshState]);

  const activePage = useMemo(
    () => EDITOR_PAGES.find((p) => p.id === pageId) || EDITOR_PAGES[0],
    [pageId],
  );

  // Build editable copy rows for active page
  const copyRows = useMemo(() => {
    const rows = [];
    for (const rootKey of activePage.contentKeys) {
      const enBranch = CONTENT.en?.[rootKey];
      const thBranch = CONTENT.th?.[rootKey];
      const enFlat = flattenContentStrings(enBranch, rootKey);
      const thMap = new Map(flattenContentStrings(thBranch, rootKey).map((item) => [item.path, item.value]));

      for (const item of enFlat) {
        const defaultEn = item.value;
        const defaultTh = thMap.get(item.path) ?? "";
        const currentEn = textOverrides.en?.[item.path] ?? defaultEn;
        const currentTh = textOverrides.th?.[item.path] ?? defaultTh;
        const isModified =
          item.path in (textOverrides.en || {}) || item.path in (textOverrides.th || {});
        rows.push({
          path: item.path,
          label: formatFieldLabel(item.path),
          defaultEn,
          defaultTh,
          currentEn,
          currentTh,
          isModified,
        });
      }
    }
    const q = search.trim().toLowerCase();
    return rows.filter((row) => {
      if (onlyModified && !row.isModified) return false;
      if (!q) return true;
      return (
        row.label.toLowerCase().includes(q) ||
        row.path.toLowerCase().includes(q) ||
        row.currentEn.toLowerCase().includes(q) ||
        row.currentTh.toLowerCase().includes(q)
      );
    });
  }, [activePage, textOverrides, search, onlyModified]);

  // Build media slot list for active page (or all pages)
  const visibleSlots = useMemo(() => {
    const q = search.trim().toLowerCase();
    return MEDIA_SLOTS.filter((slot) => {
      if (!showAllPagesMedia && !activePage.mediaPages.includes(slot.page)) {
        return false;
      }
      const isMod = Boolean(mediaOverrides[slot.id]);
      if (onlyModified && !isMod) return false;
      if (!q) return true;
      return (
        slot.id.toLowerCase().includes(q) ||
        slot.label.toLowerCase().includes(q) ||
        (slot.labelTh || "").toLowerCase().includes(q)
      );
    });
  }, [activePage, mediaOverrides, search, onlyModified, showAllPagesMedia]);

  // Keep selectedSlotId valid when page changes
  useEffect(() => {
    if (visibleSlots.length === 0) {
      setSelectedSlotId(null);
      return;
    }
    if (!selectedSlotId || !visibleSlots.some((s) => s.id === selectedSlotId)) {
      setSelectedSlotId(visibleSlots[0].id);
    }
  }, [visibleSlots, selectedSlotId]);

  const activeSlot = useMemo(
    () => MEDIA_SLOTS.find((s) => s.id === selectedSlotId) || null,
    [selectedSlotId],
  );

  const activeSlotOverride = activeSlot ? mediaOverrides[activeSlot.id] || null : null;

  useEffect(() => {
    if (!activeSlot) return;
    const ov = mediaOverrides[activeSlot.id];
    setUrlInput(ov?.src || "");
    setUrlKind(ov?.kind || activeSlot.defaultKind || "image");
  }, [activeSlot, mediaOverrides]);

  const totalTextEdits =
    Object.keys(textOverrides.en || {}).length + Object.keys(textOverrides.th || {}).length;
  const totalMediaEdits = Object.keys(mediaOverrides || {}).length;
  const totalEdits = totalTextEdits + totalMediaEdits;

  const handleFileUpload = async (file) => {
    if (!file || !activeSlot) return;
    const isVideo = file.type.startsWith("video/") || /\.(mp4|webm|mov|m4v)$/i.test(file.name);
    const isImage = file.type.startsWith("image/") || /\.(jpe?g|png|webp|avif|gif)$/i.test(file.name);
    if (!isVideo && !isImage) {
      showToast("Please upload a valid photo (JPG/PNG/WebP) or video (MP4/WebM/MOV).", "err");
      return;
    }
    try {
      const blobKey = `slot_${activeSlot.id}_${Date.now()}`;
      await saveMediaBlob(blobKey, file);
      const prev = mediaOverrides[activeSlot.id] || {};
      setMediaOverride(activeSlot.id, {
        kind: isVideo ? "video" : "image",
        blobKey,
        src: null,
        mime: file.type || (isVideo ? "video/mp4" : "image/jpeg"),
        fileName: file.name,
        focal: prev.focal || activeSlot.defaultFocal || { x: 50, y: 50 },
        zoom: prev.zoom || 1,
        alt: prev.alt || activeSlot.defaultAlt || { en: "", th: "" },
      });
      showToast(`Replaced "${activeSlot.label}" with ${file.name}`);
    } catch (err) {
      showToast(err?.message || "Failed to save uploaded media.", "err");
    }
  };

  const handleApplyUrl = () => {
    if (!activeSlot || !urlInput.trim()) return;
    const trimmed = urlInput.trim();
    const inferredVideo =
      urlKind === "video" || /\.(mp4|webm|mov|m4v)(\?|$)/i.test(trimmed);
    const prev = mediaOverrides[activeSlot.id] || {};
    setMediaOverride(activeSlot.id, {
      kind: inferredVideo ? "video" : "image",
      blobKey: null,
      src: trimmed,
      mime: inferredVideo ? "video/mp4" : undefined,
      fileName: trimmed.split("/").pop()?.split("?")[0] || "External URL",
      focal: prev.focal || activeSlot.defaultFocal || { x: 50, y: 50 },
      zoom: prev.zoom || 1,
      alt: prev.alt || activeSlot.defaultAlt || { en: "", th: "" },
    });
    showToast(`Updated "${activeSlot.label}" URL`);
  };

  const handleUpdateSlotMeta = (patch) => {
    if (!activeSlot) return;
    const prev = mediaOverrides[activeSlot.id];
    const base = prev || {
      kind: activeSlot.defaultKind || "image",
      blobKey: null,
      src: activeSlot.defaultSrc,
      focal: activeSlot.defaultFocal || { x: 50, y: 50 },
      zoom: 1,
      alt: activeSlot.defaultAlt || { en: "", th: "" },
    };
    setMediaOverride(activeSlot.id, { ...base, ...patch });
  };

  const handleFocalClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = Math.max(0, Math.min(100, Math.round(((e.clientX - rect.left) / rect.width) * 100)));
    const y = Math.max(0, Math.min(100, Math.round(((e.clientY - rect.top) / rect.height) * 100)));
    handleUpdateSlotMeta({ focal: { x, y } });
  };

  const handleExport = () => {
    const bundle = exportOverridesBundle();
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `creston-hill-edits-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Exported backup JSON file.");
  };

  const handleImport = async (file) => {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      importOverridesBundle(parsed);
      showToast("Imported edits from backup JSON.");
    } catch {
      showToast("Could not read backup JSON file.", "err");
    }
  };

  const handleResetAll = async () => {
    if (!window.confirm("Reset ALL text rewrites and photo/video replacements back to defaults?")) {
      return;
    }
    clearAllTextOverrides();
    await clearAllMediaOverrides();
    showToast("Reset all edits back to default website content.");
  };

  const resolvePreviewMedia = (slot) => {
    const ov = mediaOverrides[slot.id];
    if (ov) {
      const src = ov.blobKey ? blobUrls[slot.id] : ov.src;
      return {
        kind: ov.kind || slot.defaultKind || "image",
        src: src || slot.defaultSrc,
        focal: ov.focal || slot.defaultFocal || { x: 50, y: 50 },
        zoom: Number(ov.zoom || 1),
        alt: ov.alt || slot.defaultAlt || { en: "", th: "" },
        isCustom: true,
        fileName: ov.fileName,
      };
    }
    return {
      kind: slot.defaultKind || "image",
      src: slot.defaultSrc,
      focal: slot.defaultFocal || { x: 50, y: 50 },
      zoom: 1,
      alt: slot.defaultAlt || { en: "", th: "" },
      isCustom: false,
      fileName: null,
    };
  };

  const previewUrl = buildPreviewUrl(activePage.route, previewLang);
  const activePreview = activeSlot ? resolvePreviewMedia(activeSlot) : null;

  return (
    <div
      className="flex h-dvh w-full flex-col overflow-hidden bg-[#F7F2EA] text-[#4A3B34]"
      data-testid="site-editor-page"
    >
      {/* Top Studio Bar */}
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[#5D4B43] bg-[#4A3B34] px-4 py-2.5 text-[#F7F2EA]">
        <div className="flex items-center gap-4">
          <Link to="/home" className="flex items-center gap-3 hover:opacity-85">
            <PrimaryLogo dark className="h-8 w-auto" />
            <div className="border-l border-[#F7F2EA]/25 pl-3">
              <p className="font-editorial-sans text-[10px] uppercase tracking-[0.22em] text-[#C4AD8A]">
                Site Editor
              </p>
              <p className="font-editorial-sans text-[12px] text-[#F7F2EA]/90">
                Rewrite Copy · Replace Photo &amp; Video
              </p>
            </div>
          </Link>

          {/* Mode Tabs */}
          <div className="ml-2 flex items-center rounded-sm border border-[#F7F2EA]/20 bg-[#3B2E28] p-0.5">
            <button
              type="button"
              onClick={() => setMode("media")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 font-editorial-sans text-[11px] uppercase tracking-[0.14em] transition-colors ${
                mode === "media"
                  ? "bg-[#F7F2EA] font-medium text-[#4A3B34]"
                  : "text-[#F7F2EA]/80 hover:text-[#F7F2EA]"
              }`}
              data-testid="editor-tab-media"
            >
              <ImageIcon className="h-3.5 w-3.5" />
              <span>Photo &amp; Video</span>
              {totalMediaEdits > 0 && (
                <span className="ml-1 rounded-full bg-[#C4AD8A] px-1.5 text-[10px] font-semibold text-[#4A3B34]">
                  {totalMediaEdits}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setMode("text")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 font-editorial-sans text-[11px] uppercase tracking-[0.14em] transition-colors ${
                mode === "text"
                  ? "bg-[#F7F2EA] font-medium text-[#4A3B34]"
                  : "text-[#F7F2EA]/80 hover:text-[#F7F2EA]"
              }`}
              data-testid="editor-tab-text"
            >
              <Type className="h-3.5 w-3.5" />
              <span>Rewrite Copy (EN / TH)</span>
              {totalTextEdits > 0 && (
                <span className="ml-1 rounded-full bg-[#C4AD8A] px-1.5 text-[10px] font-semibold text-[#4A3B34]">
                  {totalTextEdits}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Right Utility Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Page Picker */}
          <select
            aria-label="Select page to edit"
            value={pageId}
            onChange={(e) => setPageId(e.target.value)}
            className="h-8 border border-[#F7F2EA]/25 bg-[#3B2E28] px-2.5 font-editorial-sans text-[12px] text-[#F7F2EA] outline-none focus:border-[#C4AD8A]"
            data-testid="editor-page-select"
          >
            {EDITOR_PAGES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label} ({p.labelTh})
              </option>
            ))}
          </select>

          {/* Language Toggle */}
          <div className="flex h-8 items-center border border-[#F7F2EA]/25 bg-[#3B2E28]">
            {["en", "th"].map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setPreviewLang(l)}
                className={`h-full px-2.5 font-editorial-sans text-[11px] uppercase tracking-[0.12em] ${
                  previewLang === l ? "bg-[#C4AD8A] font-semibold text-[#4A3B34]" : "text-[#F7F2EA]/80"
                }`}
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>

          {/* Export / Import / Reset */}
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex h-8 items-center gap-1.5 border border-[#F7F2EA]/25 px-2.5 font-editorial-sans text-[11px] text-[#F7F2EA] hover:border-[#C4AD8A]"
            title="Export JSON backup"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Export</span>
          </button>
          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="inline-flex h-8 items-center gap-1.5 border border-[#F7F2EA]/25 px-2.5 font-editorial-sans text-[11px] text-[#F7F2EA] hover:border-[#C4AD8A]"
            title="Import JSON backup"
          >
            <Upload className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Import</span>
          </button>
          <input
            ref={importInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              handleImport(e.target.files?.[0]);
              e.target.value = "";
            }}
          />

          {totalEdits > 0 && (
            <button
              type="button"
              onClick={handleResetAll}
              className="inline-flex h-8 items-center gap-1.5 border border-[#C4AD8A]/50 px-2.5 font-editorial-sans text-[11px] text-[#F7F2EA] hover:bg-[#5D4B43]"
              title="Reset all edits"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Reset ({totalEdits})</span>
            </button>
          )}

          <a
            href={previewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-8 items-center gap-1.5 bg-[#F7F2EA] px-3 font-editorial-sans text-[11px] font-medium uppercase tracking-[0.12em] text-[#4A3B34] hover:bg-[#EFE7DC]"
          >
            <span>Open Live</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </header>

      {/* Toast Feedback */}
      {notice && (
        <div
          className={`flex shrink-0 items-center justify-between px-4 py-2 font-editorial-sans text-[12px] ${
            notice.tone === "err"
              ? "bg-[#7A2E22] text-[#F7F2EA]"
              : "bg-[#EFE7DC] text-[#4A3B34] border-b border-[#D8D0C5]"
          }`}
        >
          <span className="flex items-center gap-2">
            <Check className="h-3.5 w-3.5" />
            {notice.text}
          </span>
        </div>
      )}

      {/* Main Split Workspace */}
      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-12">
        {/* LEFT PANE: Editor Controls */}
        <aside className="flex min-h-0 flex-col border-r border-[#D8D0C5] bg-[#F7F2EA] lg:col-span-5 xl:col-span-5">
          {/* Filter Bar */}
          <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-[#D8D0C5] bg-[#EFE7DC]/70 px-4 py-3">
            <div className="relative min-w-[180px] flex-1">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#625D58]" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  mode === "text"
                    ? "Search English or Thai text..."
                    : "Search photo or video slot..."
                }
                className="h-8 w-full border border-[#D8D0C5] bg-[#F7F2EA] pl-8 pr-3 font-editorial-sans text-[12.5px] text-[#4A3B34] outline-none focus:border-[#4A3B34]"
              />
            </div>

            {mode === "media" && (
              <label className="inline-flex cursor-pointer items-center gap-1.5 font-editorial-sans text-[11.5px] text-[#625D58]">
                <input
                  type="checkbox"
                  checked={showAllPagesMedia}
                  onChange={(e) => setShowAllPagesMedia(e.target.checked)}
                  className="accent-[#4A3B34]"
                />
                <span>All pages</span>
              </label>
            )}

            <label className="inline-flex cursor-pointer items-center gap-1.5 font-editorial-sans text-[11.5px] text-[#625D58]">
              <input
                type="checkbox"
                checked={onlyModified}
                onChange={(e) => setOnlyModified(e.target.checked)}
                className="accent-[#4A3B34]"
              />
              <span>Edited only</span>
            </label>
          </div>

          {/* Editor Scroll Area */}
          <div className="min-h-0 flex-1 overflow-y-auto p-4">
            {mode === "text" ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-[11.5px] text-[#625D58]">
                  <span>
                    Editing copy for <strong className="text-[#4A3B34]">{activePage.label}</strong> ({copyRows.length} fields)
                  </span>
                  <span>Changes apply live immediately</span>
                </div>

                {copyRows.length === 0 ? (
                  <div className="border border-dashed border-[#D8D0C5] bg-[#EFE7DC]/40 p-8 text-center font-editorial-sans text-[13px] text-[#625D58]">
                    No matching copy fields found.
                  </div>
                ) : (
                  copyRows.map((row) => {
                    const isLong = row.defaultEn.length > 75 || row.defaultTh.length > 75;
                    return (
                      <div
                        key={row.path}
                        className={`border p-3.5 transition-colors ${
                          row.isModified
                            ? "border-[#4A3B34] bg-[#EFE7DC]/60"
                            : "border-[#D8D0C5] bg-[#F7F2EA]"
                        }`}
                      >
                        <div className="mb-2.5 flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate font-editorial-sans text-[11px] font-medium uppercase tracking-[0.14em] text-[#4A3B34]">
                              {row.label}
                            </p>
                            <p className="truncate font-mono text-[10px] text-[#625D58]">
                              {row.path}
                            </p>
                          </div>
                          {row.isModified && (
                            <button
                              type="button"
                              onClick={() => {
                                clearTextOverride("en", row.path);
                                clearTextOverride("th", row.path);
                              }}
                              className="inline-flex shrink-0 items-center gap-1 border border-[#D8D0C5] bg-[#F7F2EA] px-2 py-1 font-editorial-sans text-[10.5px] text-[#4A3B34] hover:border-[#4A3B34]"
                            >
                              <RotateCcw className="h-3 w-3" />
                              Reset
                            </button>
                          )}
                        </div>

                        <div className="space-y-2.5">
                          <div>
                            <label className="mb-1 block font-editorial-sans text-[10.5px] uppercase tracking-[0.14em] text-[#625D58]">
                              English (EN)
                            </label>
                            {isLong ? (
                              <textarea
                                rows={3}
                                value={row.currentEn}
                                onChange={(e) =>
                                  setTextOverride("en", row.path, e.target.value, row.defaultEn)
                                }
                                className="w-full border border-[#D8D0C5] bg-white px-2.5 py-2 font-editorial-sans text-[13px] leading-relaxed text-[#4A3B34] outline-none focus:border-[#4A3B34]"
                              />
                            ) : (
                              <input
                                type="text"
                                value={row.currentEn}
                                onChange={(e) =>
                                  setTextOverride("en", row.path, e.target.value, row.defaultEn)
                                }
                                className="w-full border border-[#D8D0C5] bg-white px-2.5 py-1.5 font-editorial-sans text-[13px] text-[#4A3B34] outline-none focus:border-[#4A3B34]"
                              />
                            )}
                          </div>

                          <div>
                            <label className="mb-1 block font-editorial-sans text-[10.5px] uppercase tracking-[0.14em] text-[#625D58]">
                              ภาษาไทย (TH)
                            </label>
                            {isLong ? (
                              <textarea
                                rows={3}
                                value={row.currentTh}
                                onChange={(e) =>
                                  setTextOverride("th", row.path, e.target.value, row.defaultTh)
                                }
                                className="w-full border border-[#D8D0C5] bg-white px-2.5 py-2 font-editorial-sans text-[13px] leading-relaxed text-[#4A3B34] outline-none focus:border-[#4A3B34]"
                              />
                            ) : (
                              <input
                                type="text"
                                value={row.currentTh}
                                onChange={(e) =>
                                  setTextOverride("th", row.path, e.target.value, row.defaultTh)
                                }
                                className="w-full border border-[#D8D0C5] bg-white px-2.5 py-1.5 font-editorial-sans text-[13px] text-[#4A3B34] outline-none focus:border-[#4A3B34]"
                              />
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {/* Slot Selector List */}
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {visibleSlots.map((slot) => {
                    const preview = resolvePreviewMedia(slot);
                    const isSelected = slot.id === selectedSlotId;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => setSelectedSlotId(slot.id)}
                        className={`flex items-center gap-3 border p-2 text-left transition-colors ${
                          isSelected
                            ? "border-[#4A3B34] bg-[#EFE7DC]"
                            : "border-[#D8D0C5] bg-[#F7F2EA] hover:border-[#4A3B34]/60"
                        }`}
                      >
                        <div className="relative h-12 w-16 shrink-0 overflow-hidden bg-[#4A3B34]">
                          {preview.kind === "video" ? (
                            <video
                              src={preview.src}
                              muted
                              playsInline
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <img
                              src={preview.src}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          )}
                          <span className="absolute bottom-0.5 right-0.5 bg-[#4A3B34]/85 px-1 py-0.5 text-[9px] uppercase text-[#F7F2EA]">
                            {preview.kind === "video" ? "VID" : "IMG"}
                          </span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-editorial-sans text-[12px] font-medium text-[#4A3B34]">
                            {slot.label}
                          </p>
                          <p className="truncate font-editorial-sans text-[11px] text-[#625D58]">
                            {slot.labelTh}
                          </p>
                          {preview.isCustom && (
                            <span className="mt-0.5 inline-block bg-[#4A3B34] px-1.5 py-0.5 text-[9px] uppercase tracking-[0.12em] text-[#F7F2EA]">
                              Replaced
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Active Slot Inspector */}
                {activeSlot && activePreview && (
                  <div className="border border-[#4A3B34] bg-white p-4">
                    <div className="flex items-start justify-between gap-3 border-b border-[#D8D0C5] pb-3">
                      <div>
                        <p className="font-editorial-sans text-[10.5px] uppercase tracking-[0.18em] text-[#625D58]">
                          {activeSlot.id} · {activeSlot.acceptedKinds.join(" / ").toUpperCase()}
                        </p>
                        <h2 className="mt-0.5 font-display text-[22px] font-normal text-[#4A3B34]">
                          {activeSlot.label}
                        </h2>
                        <p className="font-editorial-sans text-[12px] text-[#625D58]">
                          {activeSlot.labelTh}
                        </p>
                      </div>
                      {activeSlotOverride && (
                        <button
                          type="button"
                          onClick={async () => {
                            await clearMediaOverride(activeSlot.id);
                            showToast(`Restored default media for "${activeSlot.label}"`);
                          }}
                          className="inline-flex shrink-0 items-center gap-1 border border-[#D8D0C5] px-2.5 py-1.5 font-editorial-sans text-[11px] text-[#4A3B34] hover:border-[#4A3B34]"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Reset
                        </button>
                      )}
                    </div>

                    {/* Interactive Focal Point Preview */}
                    <div className="mt-4">
                      <div className="mb-1.5 flex items-center justify-between text-[11px] text-[#625D58]">
                        <span className="inline-flex items-center gap-1">
                          <Crosshair className="h-3.5 w-3.5" />
                          Click photo/video to set focal point
                        </span>
                        <span className="font-mono">
                          {activePreview.focal.x}% / {activePreview.focal.y}% · {activePreview.zoom.toFixed(2)}×
                        </span>
                      </div>
                      <div
                        onClick={handleFocalClick}
                        className="relative aspect-[16/9] w-full cursor-crosshair overflow-hidden border border-[#D8D0C5] bg-[#4A3B34]"
                      >
                        {activePreview.kind === "video" ? (
                          <video
                            key={activePreview.src}
                            src={activePreview.src}
                            autoPlay
                            muted
                            loop
                            playsInline
                            style={{
                              objectPosition: `${activePreview.focal.x}% ${activePreview.focal.y}%`,
                              transform:
                                activePreview.zoom !== 1 ? `scale(${activePreview.zoom})` : undefined,
                            }}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <img
                            src={activePreview.src}
                            alt={activePreview.alt?.en || activeSlot.label}
                            style={{
                              objectPosition: `${activePreview.focal.x}% ${activePreview.focal.y}%`,
                              transform:
                                activePreview.zoom !== 1 ? `scale(${activePreview.zoom})` : undefined,
                            }}
                            className="h-full w-full object-cover"
                          />
                        )}
                        <span
                          aria-hidden="true"
                          style={{
                            left: `${activePreview.focal.x}%`,
                            top: `${activePreview.focal.y}%`,
                          }}
                          className="pointer-events-none absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#F7F2EA] bg-[#4A3B34]/60 shadow"
                        />
                      </div>
                    </div>

                    {/* Upload Dropzone */}
                    <div
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        const f = e.dataTransfer.files?.[0];
                        if (f) handleFileUpload(f);
                      }}
                      className="mt-4 flex flex-col items-center justify-center border border-dashed border-[#4A3B34]/50 bg-[#F7F2EA] px-4 py-5 text-center"
                    >
                      <UploadCloud className="h-6 w-6 text-[#4A3B34]" />
                      <p className="mt-2 font-editorial-sans text-[12.5px] font-medium text-[#4A3B34]">
                        Drag &amp; drop a new Photo or Video here
                      </p>
                      <p className="mt-0.5 font-editorial-sans text-[11px] text-[#625D58]">
                        Supports JPG, PNG, WebP, MP4, WebM, MOV (stored locally in browser for instant preview)
                      </p>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="mt-3 inline-flex items-center gap-2 bg-[#4A3B34] px-4 py-2 font-editorial-sans text-[11px] uppercase tracking-[0.16em] text-[#F7F2EA] hover:bg-[#5D4B43]"
                        data-testid="editor-upload-media-btn"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        Choose Photo or Video
                      </button>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*,video/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleFileUpload(f);
                          e.target.value = "";
                        }}
                      />
                    </div>

                    {/* Or Paste URL */}
                    <div className="mt-4 border-t border-[#D8D0C5] pt-3.5">
                      <label className="mb-1.5 block font-editorial-sans text-[10.5px] uppercase tracking-[0.16em] text-[#625D58]">
                        Or Replace with Photo / Video URL
                      </label>
                      <div className="flex gap-2">
                        <select
                          aria-label="Media type"
                          value={urlKind}
                          onChange={(e) => setUrlKind(e.target.value)}
                          className="h-9 border border-[#D8D0C5] bg-[#F7F2EA] px-2 font-editorial-sans text-[12px] text-[#4A3B34]"
                        >
                          <option value="image">Photo</option>
                          <option value="video">Video</option>
                        </select>
                        <input
                          type="text"
                          value={urlInput}
                          onChange={(e) => setUrlInput(e.target.value)}
                          placeholder="/assets/... or https://..."
                          className="h-9 min-w-0 flex-1 border border-[#D8D0C5] bg-white px-2.5 font-editorial-sans text-[12.5px] text-[#4A3B34] outline-none focus:border-[#4A3B34]"
                        />
                        <button
                          type="button"
                          onClick={handleApplyUrl}
                          className="h-9 bg-[#4A3B34] px-3.5 font-editorial-sans text-[11px] uppercase tracking-[0.14em] text-[#F7F2EA] hover:bg-[#5D4B43]"
                        >
                          Apply
                        </button>
                      </div>
                    </div>

                    {/* Zoom & Alt Text */}
                    <div className="mt-4 space-y-3 border-t border-[#D8D0C5] pt-3.5">
                      <div>
                        <div className="flex items-center justify-between text-[11px] text-[#625D58]">
                          <span>Crop Zoom</span>
                          <span className="font-mono">{activePreview.zoom.toFixed(2)}×</span>
                        </div>
                        <input
                          type="range"
                          min="1"
                          max="1.6"
                          step="0.02"
                          value={activePreview.zoom}
                          onChange={(e) => handleUpdateSlotMeta({ zoom: Number(e.target.value) })}
                          className="mt-1 w-full accent-[#4A3B34]"
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block font-editorial-sans text-[10.5px] uppercase tracking-[0.14em] text-[#625D58]">
                            Alt Text (EN)
                          </label>
                          <input
                            type="text"
                            value={activePreview.alt?.en || ""}
                            onChange={(e) =>
                              handleUpdateSlotMeta({
                                alt: { ...(activePreview.alt || {}), en: e.target.value },
                              })
                            }
                            className="w-full border border-[#D8D0C5] bg-white px-2.5 py-1.5 font-editorial-sans text-[12.5px] text-[#4A3B34] outline-none focus:border-[#4A3B34]"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block font-editorial-sans text-[10.5px] uppercase tracking-[0.14em] text-[#625D58]">
                            Alt Text (TH)
                          </label>
                          <input
                            type="text"
                            value={activePreview.alt?.th || ""}
                            onChange={(e) =>
                              handleUpdateSlotMeta({
                                alt: { ...(activePreview.alt || {}), th: e.target.value },
                              })
                            }
                            className="w-full border border-[#D8D0C5] bg-white px-2.5 py-1.5 font-editorial-sans text-[12.5px] text-[#4A3B34] outline-none focus:border-[#4A3B34]"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </aside>

        {/* RIGHT PANE: Live Interactive Preview */}
        <section className="hidden min-h-0 flex-col bg-[#E5DDD2] lg:col-span-7 lg:flex xl:col-span-7">
          <div className="flex shrink-0 items-center justify-between border-b border-[#D8D0C5] bg-[#EFE7DC] px-4 py-2">
            <div className="flex items-center gap-2 font-mono text-[11.5px] text-[#625D58]">
              <Film className="h-3.5 w-3.5 text-[#4A3B34]" />
              <span>Live Preview:</span>
              <span className="font-semibold text-[#4A3B34]">{previewUrl}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setViewport("desktop")}
                className={`inline-flex h-7 items-center gap-1 border px-2 text-[11px] ${
                  viewport === "desktop"
                    ? "border-[#4A3B34] bg-[#4A3B34] text-[#F7F2EA]"
                    : "border-[#D8D0C5] bg-[#F7F2EA] text-[#4A3B34]"
                }`}
                title="Desktop viewport"
              >
                <Monitor className="h-3.5 w-3.5" />
                <span>Desktop</span>
              </button>
              <button
                type="button"
                onClick={() => setViewport("mobile")}
                className={`inline-flex h-7 items-center gap-1 border px-2 text-[11px] ${
                  viewport === "mobile"
                    ? "border-[#4A3B34] bg-[#4A3B34] text-[#F7F2EA]"
                    : "border-[#D8D0C5] bg-[#F7F2EA] text-[#4A3B34]"
                }`}
                title="Mobile viewport"
              >
                <Smartphone className="h-3.5 w-3.5" />
                <span>Mobile</span>
              </button>
              <button
                type="button"
                onClick={() => setIframeKey((k) => k + 1)}
                className="inline-flex h-7 items-center gap-1 border border-[#D8D0C5] bg-[#F7F2EA] px-2 text-[11px] text-[#4A3B34] hover:border-[#4A3B34]"
                title="Reload preview"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto p-3">
            <div
              className={`h-full overflow-hidden border border-[#D8D0C5] bg-white shadow-lg transition-all duration-300 ${
                viewport === "mobile" ? "w-[390px] max-w-full" : "w-full"
              }`}
            >
              <iframe
                key={`${previewUrl}-${iframeKey}`}
                src={previewUrl}
                title="Live Site Preview"
                className="h-full w-full border-0"
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
