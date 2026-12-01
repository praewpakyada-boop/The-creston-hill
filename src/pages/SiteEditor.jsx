import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Cloud,
  CloudOff,
  Crosshair,
  Download,
  ExternalLink,
  Film,
  History,
  Image as ImageIcon,
  Layers,
  Link2,
  Loader2,
  Lock,
  LogOut,
  Monitor,
  MousePointerClick,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Send,
  ShieldCheck,
  Smartphone,
  Table2,
  Tablet,
  Trash2,
  Type,
  Upload,
  UploadCloud,
} from "lucide-react";
import { CONTENT } from "@/content";
import { PrimaryLogo } from "@/components/Logo";
import { GALLERIES_BY_ID, MEDIA_GALLERIES, MEDIA_SLOTS } from "@/data/mediaSlots";
import {
  buildCopyCsv,
  clearAllGalleryOverrides,
  clearAllMediaOverrides,
  clearAllTextOverrides,
  clearGalleryOverride,
  clearMediaOverride,
  clearTextOverride,
  deleteCloudAsset,
  exportOverridesBundle,
  fetchAdminEditorState,
  fetchCloudEditorState,
  flattenContentStrings,
  importOverridesBundle,
  normalizeGoogleSheetCsvUrl,
  parseCsvTable,
  publishCloudSnapshot,
  readGalleryOverrides,
  readMediaOverrides,
  readTextOverrides,
  resolveAllMediaBlobUrls,
  rollbackCloudRevision,
  saveCloudDraft,
  saveMediaBlob,
  setGalleryOverride,
  setMediaOverride,
  setTextOverride,
  subscribeOverridesChanged,
  uploadFileToCloud,
  writeGalleryOverrides,
  writeMediaOverrides,
  writeTextOverrides,
} from "@/lib/siteOverrides";

const EDITOR_PAGES = [
  {
    id: "home",
    label: "Homepage",
    labelTh: "หน้าแรก",
    route: "/",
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
    label: "Masterplan & Land",
    labelTh: "ผังแม่บทและที่ดิน",
    route: "/masterplan",
    contentKeys: ["masterplan", "land"],
    mediaPages: ["masterplan", "land"],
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
    route: "/",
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

function formatDate(iso) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

function formatBytes(bytes) {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function buildPreviewUrl(route, lang, previewState, clickToEdit = true) {
  const clean = route.startsWith("/") ? route : `/${route}`;
  const localized = lang === "th" ? (clean === "/" ? "/th" : `/th${clean}`) : clean;
  return `${localized}?editorPreview=${previewState}&editorBridge=1&clickToEdit=${clickToEdit ? "1" : "0"}`;
}

export default function SiteEditor() {
  const [mode, setMode] = useState("media"); // "media" | "text" | "sheets" | "galleries" | "revisions"
  const [pageId, setPageId] = useState("collections");
  const [previewLang, setPreviewLang] = useState("en");
  const [previewState, setPreviewState] = useState("draft"); // "draft" | "published"
  const [viewport, setViewport] = useState("desktop"); // "desktop" | "mobile"
  const [clickToEdit, setClickToEdit] = useState(true);
  const [sheetUrl, setSheetUrl] = useState("");
  const [syncingSheet, setSyncingSheet] = useState(false);
  const [search, setSearch] = useState("");
  const [onlyModified, setOnlyModified] = useState(false);
  const [showAllPagesMedia, setShowAllPagesMedia] = useState(false);

  const [selectedSlotId, setSelectedSlotId] = useState(null);
  const [selectedGalleryId, setSelectedGalleryId] = useState(MEDIA_GALLERIES[0]?.id || "lifestyles.gallery");
  const [urlInput, setUrlInput] = useState("");
  const [urlKind, setUrlKind] = useState("image");

  // Cloud CMS state
  const [cloudLoading, setCloudLoading] = useState(true);
  const [cloudEnabled, setCloudEnabled] = useState(false);
  const [productionHold, setProductionHold] = useState(true);
  const [cloudState, setCloudState] = useState(null);
  const [pinRequired, setPinRequired] = useState(true);
  const [editorPin, setEditorPin] = useState(() => {
    try {
      return window.sessionStorage.getItem("ch_editor_pin") || "";
    } catch {
      return "";
    }
  });
  const [adminAuthed, setAdminAuthed] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState("");
  const [publishNote, setPublishNote] = useState("");
  const [showPublishBox, setShowPublishBox] = useState(false);
  const [busyAction, setBusyAction] = useState(""); // "" | "uploading" | "saving" | "publishing" | "rollback"
  const [notice, setNotice] = useState(null);
  const [iframeKey, setIframeKey] = useState(0);

  // Local working draft state
  const [textOverrides, setTextOverrides] = useState(() => readTextOverrides());
  const [mediaOverrides, setMediaOverrides] = useState(() => readMediaOverrides());
  const [galleryOverrides, setGalleryOverrides] = useState(() => readGalleryOverrides());
  const [blobUrls, setBlobUrls] = useState({});

  const fileInputRef = useRef(null);
  const galleryFileInputRef = useRef(null);
  const importInputRef = useRef(null);
  const csvImportInputRef = useRef(null);
  const iframeRef = useRef(null);

  const showToast = useCallback((text, tone = "ok") => {
    setNotice({ text, tone });
    window.clearTimeout(window.__chSiteEditorToast);
    window.__chSiteEditorToast = window.setTimeout(() => setNotice(null), 5000);
  }, []);

  // Ensure robots noindex + clear page title
  useEffect(() => {
    document.title = "Site Editor (Full Operation) — The Creston Hill";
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

  const refreshLocalState = useCallback(() => {
    const nextText = readTextOverrides();
    const nextMedia = readMediaOverrides();
    const nextGalleries = readGalleryOverrides();
    setTextOverrides(nextText);
    setMediaOverrides(nextMedia);
    setGalleryOverrides(nextGalleries);
    resolveAllMediaBlobUrls(nextMedia).then(setBlobUrls);
  }, []);

  const hydrateFromCloudSnapshot = useCallback((data) => {
    const source = data?.draft?.hasUnpublishedChanges ? data.draft : data?.published;
    if (!source) return;
    const localText = readTextOverrides();
    const localMedia = readMediaOverrides();
    const localGalleries = readGalleryOverrides();

    writeTextOverrides({
      en: { ...(source?.text?.en || {}), ...(localText.en || {}) },
      th: { ...(source?.text?.th || {}), ...(localText.th || {}) },
    });
    writeMediaOverrides({ ...(source?.media || {}), ...(localMedia || {}) });
    writeGalleryOverrides({ ...(source?.galleries || {}), ...(localGalleries || {}) });
  }, []);

  const unlockAdminSession = useCallback(
    async (pinToUse, silent = false) => {
      const trimmed = String(pinToUse || "").trim();
      if (!trimmed) {
        if (!silent) setAuthError("Please enter the administrator PIN.");
        return false;
      }
      setAuthBusy(true);
      setAuthError("");
      try {
        const adminData = await fetchAdminEditorState(trimmed);
        setCloudEnabled(Boolean(adminData.cloudEnabled));
        setProductionHold(adminData.productionHold !== false);
        setCloudState(adminData);
        setAdminAuthed(true);
        try {
          window.sessionStorage.setItem("ch_editor_pin", trimmed);
        } catch {
          // ignore
        }
        hydrateFromCloudSnapshot(adminData);
        if (!silent) showToast("Administrator session unlocked. Private Cloud Draft is ready.");
        return true;
      } catch (err) {
        setAdminAuthed(false);
        try {
          window.sessionStorage.removeItem("ch_editor_pin");
        } catch {
          // ignore
        }
        if (!silent) {
          setAuthError(err?.message || "Invalid administrator PIN.");
        }
        return false;
      } finally {
        setAuthBusy(false);
      }
    },
    [hydrateFromCloudSnapshot, showToast],
  );

  const lockAdminSession = useCallback(() => {
    setAdminAuthed(false);
    setEditorPin("");
    setAuthError("");
    try {
      window.sessionStorage.removeItem("ch_editor_pin");
    } catch {
      // ignore
    }
    showToast("Administrator session locked.");
  }, [showToast]);

  // Load public Cloud state on mount; if a session PIN exists, verify against /api/editor?action=admin-state
  const loadCloud = useCallback(async () => {
    setCloudLoading(true);
    try {
      const data = await fetchCloudEditorState(true);
      if (data) {
        setCloudEnabled(Boolean(data.cloudEnabled));
        setPinRequired(data.pinRequired !== false);
        setProductionHold(data.productionHold !== false);
        setCloudState(data);
        if (data.cloudEnabled && editorPin) {
          await unlockAdminSession(editorPin, true);
        }
      }
    } catch {
      setCloudEnabled(false);
    } finally {
      setCloudLoading(false);
    }
  }, [editorPin, unlockAdminSession]);

  useEffect(() => {
    refreshLocalState();
    loadCloud();
    return subscribeOverridesChanged(() => {
      refreshLocalState();
    });
  }, [refreshLocalState, loadCloud]);

  const activePage = useMemo(
    () => EDITOR_PAGES.find((p) => p.id === pageId) || EDITOR_PAGES[0],
    [pageId],
  );

  // Sync Click-to-Edit toggle with live preview iframe
  useEffect(() => {
    try {
      iframeRef.current?.contentWindow?.postMessage(
        { type: "ch-editor:set-click-mode", enabled: clickToEdit },
        window.location.origin,
      );
    } catch {
      // ignore cross-origin or unloaded iframe
    }
  }, [clickToEdit]);

  // Listen for Click-to-Edit selections from SiteEditorBridge inside the preview iframe
  useEffect(() => {
    const onMessage = (e) => {
      if (e.origin !== window.location.origin || e.source !== iframeRef.current?.contentWindow) return;
      const msg = e.data;
      if (!msg || typeof msg !== "object") return;

      if (msg.type === "ch-editor:route-changed" && typeof msg.pathname === "string") {
        const cleanPath = msg.pathname.replace(/^\/th(?=\/|$)/, "") || "/";
        const matchedPage = EDITOR_PAGES.find((p) => p.route === cleanPath);
        if (matchedPage) {
          setPageId((curr) => (matchedPage.id !== curr ? matchedPage.id : curr));
        }
        return;
      }

      if (msg.type === "ch-editor:select-slot" && msg.slotId) {
        const slot = MEDIA_SLOTS.find((s) => s.id === msg.slotId);
        if (slot) {
          setMode("media");
          setShowAllPagesMedia(true);
          setSelectedSlotId(slot.id);
          showToast(`Selected media slot: ${slot.label}`);
        }
        return;
      }

      if (msg.type === "ch-editor:select-media-src" && typeof msg.src === "string" && msg.src.length <= 4096) {
        const cleanSrc = String(msg.src).split("?")[0];
        const match = MEDIA_SLOTS.find((s) => {
          const ov = mediaOverrides[s.id];
          const curSrc = (ov?.src || s.defaultSrc || "").split("?")[0];
          return curSrc && (curSrc === cleanSrc || cleanSrc.endsWith(curSrc));
        });
        if (match) {
          setMode("media");
          setShowAllPagesMedia(true);
          setSelectedSlotId(match.id);
          showToast(`Selected media slot: ${match.label}`);
        } else {
          setMode("media");
          showToast("Switched to Photo & Video editor.");
        }
        return;
      }

      if (msg.type === "ch-editor:select-text" && typeof msg.text === "string" && msg.text.length <= 320) {
        const needle = String(msg.text).trim().toLowerCase();
        if (!needle) return;
        const langKey = msg.lang === "th" ? "th" : "en";

        // Search current page keys first, then all pages
        const orderedPages = [
          activePage,
          ...EDITOR_PAGES.filter((p) => p.id !== activePage.id),
        ];
        for (const page of orderedPages) {
          for (const rootKey of page.contentKeys) {
            const flat = flattenContentStrings(CONTENT[langKey]?.[rootKey], rootKey);
            const ovBucket = textOverrides[langKey] || {};
            const hit = flat.find((item) => {
              const effective = (ovBucket[item.path] ?? item.value).trim().toLowerCase();
              return (
                effective === needle ||
                (needle.length >= 6 && (effective.includes(needle) || needle.includes(effective)))
              );
            });
            if (hit) {
              setPageId(page.id);
              setMode("text");
              setSearch(hit.path);
              showToast(`Editing "${formatFieldLabel(hit.path)}" (${page.label})`);
              return;
            }
          }
        }
        // Fallback: open Copy tab with clicked snippet pre-filled in search
        setMode("text");
        setSearch(String(msg.text).trim().slice(0, 32));
        showToast("Opened Copy Editor — matching text filtered.");
      }
    };

    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [activePage, mediaOverrides, textOverrides, showToast]);

  // Build editable copy rows for active page
  const copyRows = useMemo(() => {
    const rows = [];
    for (const rootKey of activePage.contentKeys) {
      const enBranch = CONTENT.en?.[rootKey];
      const thBranch = CONTENT.th?.[rootKey];
      const enFlat = flattenContentStrings(enBranch, rootKey);
      const thMap = new Map(
        flattenContentStrings(thBranch, rootKey).map((item) => [item.path, item.value]),
      );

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

  // Build media slot list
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
  const totalGalleryEdits = Object.keys(galleryOverrides || {}).length;
  const totalEdits = totalTextEdits + totalMediaEdits + totalGalleryEdits;

  const currentSnapshot = useCallback(
    () => ({
      text: readTextOverrides(),
      media: readMediaOverrides(),
      galleries: readGalleryOverrides(),
    }),
    [],
  );

  // Check if any media slot still uses a local-only IndexedDB blobKey
  const hasLocalOnlyBlobs = useMemo(
    () => Object.values(mediaOverrides || {}).some((item) => Boolean(item?.blobKey && !item?.src)),
    [mediaOverrides],
  );

  // ── CLOUD OPERATIONS ───────────────────────────────────────────────────────

  const handleSaveDraft = async () => {
    if (!cloudEnabled) {
      showToast("Saved locally in browser (Cloud Blob not connected).", "ok");
      return;
    }
    setBusyAction("saving");
    try {
      const updated = await saveCloudDraft(currentSnapshot(), editorPin);
      setCloudState(updated);
      showToast("Draft saved to Vercel Cloud. Preview safely before publishing.");
    } catch (err) {
      showToast(err?.message || "Failed to save draft.", "err");
    } finally {
      setBusyAction("");
    }
  };

  const handlePublishLive = async () => {
    if (!cloudEnabled) {
      showToast("Cloud storage is not connected on this environment.", "err");
      return;
    }
    if (hasLocalOnlyBlobs) {
      showToast(
        "One or more media slots use local-only browser files. Re-upload them while Cloud is connected before publishing.",
        "err",
      );
      return;
    }
    setBusyAction("publishing");
    try {
      const updated = await publishCloudSnapshot(
        currentSnapshot(),
        publishNote.trim() || "Published from Site Editor",
        editorPin,
      );
      setCloudState(updated);
      setPublishNote("");
      setShowPublishBox(false);
      setIframeKey((k) => k + 1);
      showToast("Published LIVE! All visitors across all devices now see your updates.");
    } catch (err) {
      showToast(err?.message || "Failed to publish.", "err");
    } finally {
      setBusyAction("");
    }
  };

  const handleRollback = async (revisionId, label) => {
    if (!cloudEnabled) return;
    if (!window.confirm(`Restore "${label}" as the live published website for all visitors?`)) {
      return;
    }
    setBusyAction("rollback");
    try {
      const updated = await rollbackCloudRevision(revisionId, editorPin);
      setCloudState(updated);
      writeTextOverrides(updated.published?.text || { en: {}, th: {} });
      writeMediaOverrides(updated.published?.media || {});
      writeGalleryOverrides(updated.published?.galleries || {});
      setIframeKey((k) => k + 1);
      showToast(`Restored "${label}" live for all visitors.`);
    } catch (err) {
      showToast(err?.message || "Rollback failed.", "err");
    } finally {
      setBusyAction("");
    }
  };

  // ── PHOTO & VIDEO UPLOAD (Direct to Vercel Blob CDN up to 250MB) ──────────

  const handleFileUpload = async (file) => {
    if (!file || !activeSlot) return;
    const isVideo = file.type.startsWith("video/") || /\.(mp4|webm|mov|m4v)$/i.test(file.name);
    const isImage = file.type.startsWith("image/") || /\.(jpe?g|png|webp|avif|gif)$/i.test(file.name);
    if (!isVideo && !isImage) {
      showToast("Please upload a valid photo (JPG/PNG/WebP) or video (MP4/WebM/MOV).", "err");
      return;
    }

    setBusyAction("uploading");
    try {
      const prev = mediaOverrides[activeSlot.id] || {};
      if (cloudEnabled && adminAuthed) {
        const uploaded = await uploadFileToCloud(file, editorPin);
        setMediaOverride(activeSlot.id, {
          kind: uploaded.kind,
          blobKey: null,
          src: uploaded.url,
          mime: uploaded.mime,
          fileName: uploaded.fileName,
          focal: prev.focal || activeSlot.defaultFocal || { x: 50, y: 50 },
          zoom: prev.zoom || 1,
          alt: prev.alt || activeSlot.defaultAlt || { en: "", th: "" },
        });
        if (uploaded.library) {
          setCloudState((s) => (s ? { ...s, library: uploaded.library } : s));
        }
        showToast(
          `Uploaded "${file.name}" to Vercel Cloud CDN! Click "Publish Live" when ready for all visitors.`,
        );
      } else {
        const blobKey = `slot_${activeSlot.id}_${Date.now()}`;
        await saveMediaBlob(blobKey, file);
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
        showToast(`Replaced "${activeSlot.label}" locally with ${file.name}`);
      }
    } catch (err) {
      showToast(err?.message || "Upload failed.", "err");
    } finally {
      setBusyAction("");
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
      fileName: trimmed.split("/").pop()?.split("?")[0] || "URL Asset",
      focal: prev.focal || activeSlot.defaultFocal || { x: 50, y: 50 },
      zoom: prev.zoom || 1,
      alt: prev.alt || activeSlot.defaultAlt || { en: "", th: "" },
    });
    showToast(`Applied URL to "${activeSlot.label}"`);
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

  // ── GALLERY OPERATIONS ─────────────────────────────────────────────────────

  const activeGalleryDef = GALLERIES_BY_ID[selectedGalleryId] || MEDIA_GALLERIES[0];
  const activeGalleryItems = useMemo(() => {
    const ov = galleryOverrides[selectedGalleryId];
    if (ov && Array.isArray(ov.items)) return ov.items;
    return (activeGalleryDef?.defaultItems || []).map((item) => ({
      ...item,
      src: item.src || item.legacySrc,
      kind: item.kind || "image",
      alt: item.alt || { en: "", th: "" },
      caption: item.caption || { en: "", th: "" },
    }));
  }, [galleryOverrides, selectedGalleryId, activeGalleryDef]);

  const updateGalleryItems = (nextItems) => {
    setGalleryOverride(selectedGalleryId, nextItems);
  };

  const handleGalleryUpload = async (file) => {
    if (!file || !selectedGalleryId) return;
    setBusyAction("uploading");
    try {
      let url;
      const isVideo = file.type.startsWith("video/") || /\.(mp4|webm|mov|m4v)$/i.test(file.name);
      if (cloudEnabled && adminAuthed) {
        const uploaded = await uploadFileToCloud(file, editorPin);
        url = uploaded.url;
        if (uploaded.library) {
          setCloudState((s) => (s ? { ...s, library: uploaded.library } : s));
        }
      } else {
        url = URL.createObjectURL(file);
      }
      const newItem = {
        id: `gal_${Date.now()}`,
        kind: isVideo ? "video" : "image",
        src: url,
        legacySrc: url,
        category: "architecture",
        alt: { en: file.name, th: file.name },
        caption: { en: "", th: "" },
      };
      updateGalleryItems([...activeGalleryItems, newItem]);
      showToast(`Added "${file.name}" to ${activeGalleryDef?.label}`);
    } catch (err) {
      showToast(err?.message || "Gallery upload failed.", "err");
    } finally {
      setBusyAction("");
    }
  };

  const moveGalleryItem = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= activeGalleryItems.length) return;
    const copy = [...activeGalleryItems];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    updateGalleryItems(copy);
  };

  const removeGalleryItem = (index) => {
    const copy = activeGalleryItems.filter((_, i) => i !== index);
    updateGalleryItems(copy);
  };

  // ── BACKUP & RESET ─────────────────────────────────────────────────────────

  const handleExport = () => {
    const bundle = exportOverridesBundle(currentSnapshot());
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `creston-hill-edits-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Exported full backup JSON.");
  };

  const handleImport = async (file) => {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      importOverridesBundle(parsed);
      showToast("Imported backup JSON into Draft. Click Publish Live to deploy to all visitors.");
    } catch {
      showToast("Could not read backup JSON file.", "err");
    }
  };

  // ── SPREADSHEET / CSV / GOOGLE SHEETS OPERATIONS ──────────────────────────

  const handleExportCsv = (allPages = false) => {
    const targetPages = allPages ? EDITOR_PAGES : [activePage];
    const seen = new Set();
    const rows = [];
    for (const page of targetPages) {
      for (const rootKey of page.contentKeys) {
        if (seen.has(rootKey)) continue;
        seen.add(rootKey);
        const enFlat = flattenContentStrings(CONTENT.en?.[rootKey], rootKey);
        const thMap = new Map(
          flattenContentStrings(CONTENT.th?.[rootKey], rootKey).map((item) => [item.path, item.value]),
        );
        for (const item of enFlat) {
          rows.push({
            path: item.path,
            label: formatFieldLabel(item.path),
            currentEn: textOverrides.en?.[item.path] ?? item.value,
            currentTh: textOverrides.th?.[item.path] ?? thMap.get(item.path) ?? "",
          });
        }
      }
    }
    const csv = buildCopyCsv(rows);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `creston-hill-copy-${allPages ? "all-pages" : activePage.id}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${rows.length} EN/TH rows to CSV (ready for Excel & Google Sheets).`);
  };

  const applyCsvTextToDraft = (csvText) => {
    const table = parseCsvTable(csvText);
    if (table.length < 2) {
      throw new Error("CSV must have a header row (path, label, en, th) and at least one data row.");
    }
    const headers = table[0].map((h) => h.trim().toLowerCase());
    const pathIdx = headers.indexOf("path");
    const enIdx = headers.indexOf("en");
    const thIdx = headers.indexOf("th");
    if (pathIdx === -1 || (enIdx === -1 && thIdx === -1)) {
      throw new Error('CSV headers must include "path" and at least "en" or "th".');
    }

    // Build default lookup maps so unchanged rows don't pollute overrides
    const defaultEnMap = new Map(flattenContentStrings(CONTENT.en).map((i) => [i.path, i.value]));
    const defaultThMap = new Map(flattenContentStrings(CONTENT.th).map((i) => [i.path, i.value]));

    const nextText = readTextOverrides();
    let updatedCount = 0;

    for (let i = 1; i < table.length; i += 1) {
      const row = table[i];
      const dotPath = (row[pathIdx] || "").trim();
      if (!dotPath) continue;

      if (enIdx !== -1 && row[enIdx] !== undefined) {
        const val = row[enIdx];
        if (defaultEnMap.has(dotPath)) {
          if (val === defaultEnMap.get(dotPath)) {
            delete nextText.en[dotPath];
          } else {
            nextText.en[dotPath] = val;
            updatedCount += 1;
          }
        }
      }
      if (thIdx !== -1 && row[thIdx] !== undefined) {
        const val = row[thIdx];
        if (defaultThMap.has(dotPath)) {
          if (val === defaultThMap.get(dotPath)) {
            delete nextText.th[dotPath];
          } else {
            nextText.th[dotPath] = val;
            updatedCount += 1;
          }
        }
      }
    }

    writeTextOverrides(nextText);
    return updatedCount;
  };

  const handleImportCsvFile = async (file) => {
    if (!file) return;
    try {
      const text = await file.text();
      const count = applyCsvTextToDraft(text);
      showToast(`Imported CSV into Draft (${count} customized EN/TH fields). Click Publish Live when ready.`);
    } catch (err) {
      showToast(err?.message || "Could not import CSV file.", "err");
    }
  };

  const handleSyncGoogleSheet = async () => {
    const csvUrl = normalizeGoogleSheetCsvUrl(sheetUrl);
    if (!csvUrl) {
      showToast("Paste a published Google Sheet URL or CSV link first.", "err");
      return;
    }
    setSyncingSheet(true);
    try {
      const res = await fetch(csvUrl, { cache: "no-store" });
      if (!res.ok) {
        throw new Error(`Could not fetch sheet (HTTP ${res.status}). Make sure the Google Sheet is shared as "Anyone with link can view".`);
      }
      const csvText = await res.text();
      const count = applyCsvTextToDraft(csvText);
      showToast(`Synced Google Sheet into Draft (${count} customized fields)! Click Publish Live when ready.`);
    } catch (err) {
      showToast(err?.message || "Failed to sync Google Sheet.", "err");
    } finally {
      setSyncingSheet(false);
    }
  };

  const handleResetLocal = async () => {
    if (!window.confirm("Reset all working draft edits back to the original baseline?")) return;
    clearAllTextOverrides();
    await clearAllMediaOverrides();
    clearAllGalleryOverrides();
    showToast("Cleared local draft edits. Click Publish Live if you also want to reset the live cloud site.");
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

  const previewUrl = buildPreviewUrl(
    mode === "galleries" && activeGalleryDef?.page === "lifestyles"
      ? "/lifestyles"
      : activePage.route,
    previewLang,
    previewState,
    clickToEdit,
  );
  const activePreview = activeSlot ? resolvePreviewMedia(activeSlot) : null;
  const cloudLibrary = cloudState?.library || [];
  const cloudRevisions = cloudState?.revisions || [];

  return (
    <div
      className="flex h-dvh w-full flex-col overflow-hidden bg-[#F7F2EA] text-[#4A3B34]"
      data-testid="site-editor-page"
    >
      {/* Top Studio Bar */}
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2.5 border-b border-[#5D4B43] bg-[#4A3B34] px-4 py-2 text-[#F7F2EA]">
        <div className="flex flex-wrap items-center gap-3">
          <Link to="/" className="flex items-center gap-2.5 hover:opacity-85">
            <PrimaryLogo dark className="h-7 w-auto" />
            <div className="border-l border-[#F7F2EA]/25 pl-2.5">
              <div className="flex items-center gap-2">
                <span className="font-editorial-sans text-[10px] uppercase tracking-[0.2em] text-[#C4AD8A]">
                  Site Editor
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[9.5px] font-medium ${
                    cloudLoading
                      ? "bg-[#5D4B43] text-[#F7F2EA]/80"
                      : cloudEnabled
                        ? "bg-[#2C5E3B] text-[#E6F6EC]"
                        : "bg-[#6E4D2E] text-[#F7F2EA]"
                  }`}
                >
                  {cloudEnabled ? <Cloud className="h-2.5 w-2.5" /> : <CloudOff className="h-2.5 w-2.5" />}
                  {cloudLoading ? "Connecting..." : cloudEnabled ? "Cloud Live" : "Local Mode"}
                </span>
              </div>
            </div>
          </Link>

          {/* 5 All-in-One Studio Mode Tabs */}
          <div className="flex items-center border border-[#F7F2EA]/20 bg-[#3B2E28] p-0.5">
            {[
              { id: "media", label: "Photo & Video", icon: ImageIcon, count: totalMediaEdits },
              { id: "text", label: "Copy (EN/TH)", icon: Type, count: totalTextEdits },
              { id: "sheets", label: "Table & Sheets", icon: Table2, count: 0 },
              { id: "galleries", label: "Galleries", icon: Layers, count: totalGalleryEdits },
              { id: "revisions", label: "History & Tools", icon: History, count: cloudRevisions.length },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMode(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 font-editorial-sans text-[10.5px] uppercase tracking-[0.12em] transition-colors ${
                    mode === tab.id
                      ? "bg-[#F7F2EA] font-medium text-[#4A3B34]"
                      : "text-[#F7F2EA]/80 hover:text-[#F7F2EA]"
                  }`}
                  data-testid={`editor-tab-${tab.id}`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden xl:inline">{tab.label}</span>
                  <span className="xl:hidden">{tab.label.split(" ")[0]}</span>
                  {tab.count > 0 && (
                    <span className="rounded-full bg-[#C4AD8A] px-1.5 text-[9.5px] font-semibold text-[#4A3B34]">
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Cloud Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {productionHold && (
            <span
              className="inline-flex h-8 items-center gap-1 border border-[#C4AD8A]/50 bg-[#3B2E28] px-2 font-editorial-sans text-[10px] uppercase tracking-[0.14em] text-[#C4AD8A]"
              title="Server-side Production HOLD is active: live publish, rollback, and asset deletion are locked."
            >
              <Lock className="h-3 w-3" />
              <span>HOLD</span>
            </span>
          )}

          {adminAuthed && (
            <button
              type="button"
              onClick={lockAdminSession}
              className="inline-flex h-8 items-center gap-1 border border-[#2C5E3B] bg-[#2C5E3B]/30 px-2 font-editorial-sans text-[10.5px] text-[#E6F6EC] hover:bg-[#2C5E3B]/50"
              title="Lock administrator session"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <LogOut className="h-3 w-3" />
            </button>
          )}

          <select
            aria-label="Select page"
            value={pageId}
            onChange={(e) => setPageId(e.target.value)}
            className="h-8 border border-[#F7F2EA]/25 bg-[#3B2E28] px-2 font-editorial-sans text-[11.5px] text-[#F7F2EA] outline-none focus:border-[#C4AD8A]"
            data-testid="editor-page-select"
          >
            {EDITOR_PAGES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label} ({p.labelTh})
              </option>
            ))}
          </select>

          <div className="flex h-8 items-center border border-[#F7F2EA]/25 bg-[#3B2E28]">
            {["en", "th"].map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setPreviewLang(l)}
                className={`h-full px-2 font-editorial-sans text-[10.5px] uppercase ${
                  previewLang === l ? "bg-[#C4AD8A] font-semibold text-[#4A3B34]" : "text-[#F7F2EA]/80"
                }`}
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={Boolean(busyAction) || (cloudEnabled && !adminAuthed)}
            onClick={handleSaveDraft}
            className="inline-flex h-8 items-center gap-1.5 border border-[#C4AD8A]/60 bg-[#3B2E28] px-2.5 font-editorial-sans text-[11px] uppercase tracking-[0.12em] text-[#F7F2EA] hover:border-[#F7F2EA] disabled:opacity-45"
            title={cloudEnabled && !adminAuthed ? "Unlock with Administrator PIN to save to Private Cloud" : "Save Draft to Private Cloud"}
            data-testid="editor-save-draft"
          >
            {busyAction === "saving" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            <span>Save Draft</span>
          </button>

          <button
            type="button"
            disabled={Boolean(busyAction) || !cloudEnabled || !adminAuthed || productionHold}
            onClick={() => setShowPublishBox((v) => !v)}
            className="inline-flex h-8 items-center gap-1.5 bg-[#C4AD8A] px-3 font-editorial-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-[#4A3B34] hover:bg-[#D5C2A3] disabled:opacity-40"
            title={
              productionHold
                ? "Production HOLD: live publish is locked on the server. Save Draft is available."
                : !adminAuthed
                  ? "Unlock with Administrator PIN first"
                  : "Publish live to all visitors"
            }
            data-testid="editor-publish-toggle"
          >
            {busyAction === "publishing" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Send className="h-3.5 w-3.5" />
            )}
            <span>{productionHold ? "Publish (HOLD)" : "Publish Live"}</span>
          </button>

          <button
            type="button"
            onClick={handleExport}
            className="inline-flex h-8 items-center border border-[#F7F2EA]/25 px-2 text-[#F7F2EA] hover:border-[#C4AD8A]"
            title="Export JSON backup"
          >
            <Download className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="inline-flex h-8 items-center border border-[#F7F2EA]/25 px-2 text-[#F7F2EA] hover:border-[#C4AD8A]"
            title="Import JSON backup"
          >
            <Upload className="h-3.5 w-3.5" />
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

          <a
            href={buildPreviewUrl(activePage.route, previewLang, "published")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-8 items-center gap-1 border border-[#F7F2EA]/30 px-2.5 font-editorial-sans text-[10.5px] uppercase tracking-[0.1em] text-[#F7F2EA] hover:bg-[#5D4B43]"
            title="Open live published website"
          >
            <span>Live</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </header>

      {/* Administrator PIN Unlock Banner (when Private Cloud CMS is configured) */}
      {!cloudLoading && cloudEnabled && !adminAuthed && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            unlockAdminSession(editorPin, false);
          }}
          className="flex shrink-0 flex-wrap items-center justify-between gap-2.5 border-b border-[#C4AD8A] bg-[#EFE7DC] px-4 py-2"
          data-testid="editor-admin-auth-bar"
        >
          <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#4A3B34]">
            <Lock className="h-3.5 w-3.5 text-[#4A3B34]" />
            <span className="font-medium">Private Cloud CMS Locked:</span>
            <span className="text-[#625D58]">
              Enter Administrator PIN to load Private Draft, upload media, and save changes.
            </span>
            {authError && <span className="font-medium text-[#8C2F1B]">({authError})</span>}
          </div>
          <div className="flex items-center gap-2">
            <input
              type="password"
              value={editorPin}
              onChange={(e) => setEditorPin(e.target.value)}
              placeholder="Administrator PIN (24+ chars)"
              className="h-8 w-56 border border-[#D8D0C5] bg-white px-2.5 font-mono text-[11.5px] text-[#4A3B34] outline-none focus:border-[#4A3B34]"
              data-testid="editor-pin-input"
            />
            <button
              type="submit"
              disabled={authBusy}
              className="inline-flex h-8 items-center gap-1.5 bg-[#4A3B34] px-3.5 font-editorial-sans text-[11px] uppercase tracking-[0.12em] text-[#F7F2EA] hover:bg-[#5D4B43] disabled:opacity-50"
              data-testid="editor-pin-submit"
            >
              {authBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ShieldCheck className="h-3.5 w-3.5" />}
              <span>Unlock</span>
            </button>
          </div>
        </form>
      )}

      {/* Configuration Notice when Private Blob Token or 24+ char PIN is not yet set on Vercel */}
      {!cloudLoading && !cloudEnabled && (
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[#D8D0C5] bg-[#EFE7DC]/80 px-4 py-1.5 text-[11.5px] text-[#625D58]">
          <span>
            <strong className="text-[#4A3B34]">Local Preview Mode:</strong> To enable Private Cloud Drafts, set{" "}
            <code className="bg-white px-1 py-0.5 text-[#4A3B34]">SITE_EDITOR_PRIVATE_BLOB_TOKEN</code> and{" "}
            <code className="bg-white px-1 py-0.5 text-[#4A3B34]">SITE_EDITOR_PIN</code> (24+ chars) in Vercel Environment Variables.
          </span>
        </div>
      )}

      {/* Publish Confirmation Drawer */}
      {showPublishBox && (
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[#C4AD8A] bg-[#EFE7DC] px-4 py-2.5">
          <div className="flex flex-1 flex-wrap items-center gap-2.5">
            <span className="font-editorial-sans text-[12px] font-medium text-[#4A3B34]">
              Publish to ALL visitors ({totalEdits} active changes):
            </span>
            <input
              type="text"
              value={publishNote}
              onChange={(e) => setPublishNote(e.target.value)}
              placeholder="Optional release note (e.g. Updated Collections video & Thai copy)..."
              className="h-8 min-w-[240px] flex-1 border border-[#D8D0C5] bg-white px-2.5 font-editorial-sans text-[12.5px] text-[#4A3B34] outline-none focus:border-[#4A3B34]"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPublishBox(false)}
              className="h-8 border border-[#D8D0C5] bg-[#F7F2EA] px-3 font-editorial-sans text-[11px] uppercase tracking-[0.12em] text-[#4A3B34]"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={busyAction === "publishing"}
              onClick={handlePublishLive}
              className="inline-flex h-8 items-center gap-1.5 bg-[#4A3B34] px-4 font-editorial-sans text-[11px] font-medium uppercase tracking-[0.14em] text-[#F7F2EA] hover:bg-[#5D4B43]"
              data-testid="editor-publish-confirm"
            >
              {busyAction === "publishing" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Check className="h-3.5 w-3.5" />
              )}
              <span>Confirm Publish Live</span>
            </button>
          </div>
        </div>
      )}

      {/* Toast Feedback */}
      {notice && (
        <div
          className={`flex shrink-0 items-center justify-between px-4 py-2 font-editorial-sans text-[12px] ${
            notice.tone === "err"
              ? "bg-[#7A2E22] text-[#F7F2EA]"
              : "border-b border-[#D8D0C5] bg-[#EFE7DC] text-[#4A3B34]"
          }`}
        >
          <span className="flex items-center gap-2">
            <Check className="h-3.5 w-3.5" />
            {notice.text}
          </span>
          {totalEdits > 0 && (
            <button
              type="button"
              onClick={handleResetLocal}
              className="text-[11px] underline opacity-80 hover:opacity-100"
            >
              Reset all draft edits
            </button>
          )}
        </div>
      )}

      {/* Main Split Workspace */}
      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-12">
        {/* LEFT PANE */}
        <aside className="flex min-h-0 flex-col border-r border-[#D8D0C5] bg-[#F7F2EA] lg:col-span-5">
          {/* Search / Filter Bar for Media & Text */}
          {(mode === "media" || mode === "text") && (
            <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-[#D8D0C5] bg-[#EFE7DC]/70 px-4 py-2.5">
              <div className="relative min-w-[160px] flex-1">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#625D58]" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={
                    mode === "text" ? "Search English or Thai text..." : "Search photo or video slot..."
                  }
                  className="h-8 w-full border border-[#D8D0C5] bg-[#F7F2EA] pl-8 pr-3 font-editorial-sans text-[12px] text-[#4A3B34] outline-none focus:border-[#4A3B34]"
                />
              </div>

              {mode === "media" && (
                <label className="inline-flex cursor-pointer items-center gap-1 font-editorial-sans text-[11px] text-[#625D58]">
                  <input
                    type="checkbox"
                    checked={showAllPagesMedia}
                    onChange={(e) => setShowAllPagesMedia(e.target.checked)}
                    className="accent-[#4A3B34]"
                  />
                  <span>All pages</span>
                </label>
              )}

              <label className="inline-flex cursor-pointer items-center gap-1 font-editorial-sans text-[11px] text-[#625D58]">
                <input
                  type="checkbox"
                  checked={onlyModified}
                  onChange={(e) => setOnlyModified(e.target.checked)}
                  className="accent-[#4A3B34]"
                />
                <span>Edited only</span>
              </label>
            </div>
          )}

          {/* Scrollable Editor Body */}
          <div className="min-h-0 flex-1 overflow-y-auto p-4">
            {/* ── TAB 1: REWRITE COPY (EN / TH) ── */}
            {mode === "text" && (
              <div className="space-y-3.5">
                <div className="flex items-center justify-between text-[11px] text-[#625D58]">
                  <span>
                    <strong className="text-[#4A3B34]">{activePage.label}</strong> ({copyRows.length} fields)
                  </span>
                  <span>Live preview updates as you type</span>
                </div>

                {copyRows.map((row) => {
                  const isLong = row.defaultEn.length > 75 || row.defaultTh.length > 75;
                  return (
                    <div
                      key={row.path}
                      className={`border p-3 ${
                        row.isModified
                          ? "border-[#4A3B34] bg-[#EFE7DC]/60"
                          : "border-[#D8D0C5] bg-[#F7F2EA]"
                      }`}
                    >
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate font-editorial-sans text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#4A3B34]">
                            {row.label}
                          </p>
                          <p className="truncate font-mono text-[9.5px] text-[#625D58]">{row.path}</p>
                        </div>
                        {row.isModified && (
                          <button
                            type="button"
                            onClick={() => {
                              clearTextOverride("en", row.path);
                              clearTextOverride("th", row.path);
                            }}
                            className="inline-flex shrink-0 items-center gap-1 border border-[#D8D0C5] bg-[#F7F2EA] px-2 py-0.5 text-[10px] text-[#4A3B34] hover:border-[#4A3B34]"
                          >
                            <RotateCcw className="h-3 w-3" />
                            Reset
                          </button>
                        )}
                      </div>

                      <div className="space-y-2">
                        <div>
                          <label className="mb-0.5 block font-editorial-sans text-[10px] uppercase tracking-[0.14em] text-[#625D58]">
                            English (EN)
                          </label>
                          {isLong ? (
                            <textarea
                              rows={3}
                              value={row.currentEn}
                              onChange={(e) =>
                                setTextOverride("en", row.path, e.target.value, row.defaultEn)
                              }
                              className="w-full border border-[#D8D0C5] bg-white px-2.5 py-1.5 font-editorial-sans text-[12.5px] leading-relaxed text-[#4A3B34] outline-none focus:border-[#4A3B34]"
                            />
                          ) : (
                            <input
                              type="text"
                              value={row.currentEn}
                              onChange={(e) =>
                                setTextOverride("en", row.path, e.target.value, row.defaultEn)
                              }
                              className="w-full border border-[#D8D0C5] bg-white px-2.5 py-1.5 font-editorial-sans text-[12.5px] text-[#4A3B34] outline-none focus:border-[#4A3B34]"
                            />
                          )}
                        </div>
                        <div>
                          <label className="mb-0.5 block font-editorial-sans text-[10px] uppercase tracking-[0.14em] text-[#625D58]">
                            ภาษาไทย (TH)
                          </label>
                          {isLong ? (
                            <textarea
                              rows={3}
                              value={row.currentTh}
                              onChange={(e) =>
                                setTextOverride("th", row.path, e.target.value, row.defaultTh)
                              }
                              className="w-full border border-[#D8D0C5] bg-white px-2.5 py-1.5 font-editorial-sans text-[12.5px] leading-relaxed text-[#4A3B34] outline-none focus:border-[#4A3B34]"
                            />
                          ) : (
                            <input
                              type="text"
                              value={row.currentTh}
                              onChange={(e) =>
                                setTextOverride("th", row.path, e.target.value, row.defaultTh)
                              }
                              className="w-full border border-[#D8D0C5] bg-white px-2.5 py-1.5 font-editorial-sans text-[12.5px] text-[#4A3B34] outline-none focus:border-[#4A3B34]"
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* ── TAB 2: PHOTO & VIDEO REPLACER ── */}
            {mode === "media" && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {visibleSlots.map((slot) => {
                    const preview = resolvePreviewMedia(slot);
                    const isSelected = slot.id === selectedSlotId;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => setSelectedSlotId(slot.id)}
                        className={`flex items-center gap-2.5 border p-2 text-left transition-colors ${
                          isSelected
                            ? "border-[#4A3B34] bg-[#EFE7DC]"
                            : "border-[#D8D0C5] bg-[#F7F2EA] hover:border-[#4A3B34]/60"
                        }`}
                      >
                        <div className="relative h-11 w-14 shrink-0 overflow-hidden bg-[#4A3B34]">
                          {preview.kind === "video" ? (
                            <video src={preview.src} muted playsInline className="h-full w-full object-cover" />
                          ) : (
                            <img src={preview.src} alt="" className="h-full w-full object-cover" />
                          )}
                          <span className="absolute bottom-0.5 right-0.5 bg-[#4A3B34]/85 px-1 text-[8.5px] uppercase text-[#F7F2EA]">
                            {preview.kind === "video" ? "VID" : "IMG"}
                          </span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-editorial-sans text-[11.5px] font-medium text-[#4A3B34]">
                            {slot.label}
                          </p>
                          <p className="truncate font-editorial-sans text-[10.5px] text-[#625D58]">
                            {slot.labelTh}
                          </p>
                          {preview.isCustom && (
                            <span className="mt-0.5 inline-block bg-[#4A3B34] px-1.5 text-[8.5px] uppercase tracking-[0.12em] text-[#F7F2EA]">
                              Replaced
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {activeSlot && activePreview && (
                  <div className="border border-[#4A3B34] bg-white p-4">
                    <div className="flex items-start justify-between gap-2 border-b border-[#D8D0C5] pb-2.5">
                      <div>
                        <p className="font-editorial-sans text-[10px] uppercase tracking-[0.18em] text-[#625D58]">
                          {activeSlot.id} · {activeSlot.acceptedKinds.join(" / ").toUpperCase()}
                        </p>
                        <h2 className="mt-0.5 font-display text-[21px] font-normal text-[#4A3B34]">
                          {activeSlot.label}
                        </h2>
                        <p className="font-editorial-sans text-[11.5px] text-[#625D58]">{activeSlot.labelTh}</p>
                      </div>
                      {activeSlotOverride && (
                        <button
                          type="button"
                          onClick={async () => {
                            await clearMediaOverride(activeSlot.id);
                            showToast(`Restored default media for "${activeSlot.label}"`);
                          }}
                          className="inline-flex shrink-0 items-center gap-1 border border-[#D8D0C5] px-2 py-1 text-[10.5px] text-[#4A3B34] hover:border-[#4A3B34]"
                        >
                          <RotateCcw className="h-3 w-3" />
                          Reset
                        </button>
                      )}
                    </div>

                    {/* Focal Point Preview */}
                    <div className="mt-3.5">
                      <div className="mb-1 flex items-center justify-between text-[10.5px] text-[#625D58]">
                        <span className="inline-flex items-center gap-1">
                          <Crosshair className="h-3 w-3" />
                          Click preview to set focal point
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
                              transform: activePreview.zoom !== 1 ? `scale(${activePreview.zoom})` : undefined,
                            }}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <img
                            src={activePreview.src}
                            alt={activePreview.alt?.en || activeSlot.label}
                            style={{
                              objectPosition: `${activePreview.focal.x}% ${activePreview.focal.y}%`,
                              transform: activePreview.zoom !== 1 ? `scale(${activePreview.zoom})` : undefined,
                            }}
                            className="h-full w-full object-cover"
                          />
                        )}
                        <span
                          aria-hidden="true"
                          style={{ left: `${activePreview.focal.x}%`, top: `${activePreview.focal.y}%` }}
                          className="pointer-events-none absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#F7F2EA] bg-[#4A3B34]/60 shadow"
                        />
                      </div>
                    </div>

                    {/* Cloud Upload Dropzone */}
                    <div
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        const f = e.dataTransfer.files?.[0];
                        if (f) handleFileUpload(f);
                      }}
                      className="mt-3.5 flex flex-col items-center justify-center border border-dashed border-[#4A3B34]/50 bg-[#F7F2EA] px-4 py-4 text-center"
                    >
                      {busyAction === "uploading" ? (
                        <Loader2 className="h-6 w-6 animate-spin text-[#4A3B34]" />
                      ) : (
                        <UploadCloud className="h-6 w-6 text-[#4A3B34]" />
                      )}
                      <p className="mt-1.5 font-editorial-sans text-[12px] font-medium text-[#4A3B34]">
                        {busyAction === "uploading"
                          ? "Uploading to Vercel Cloud CDN..."
                          : "Drag & drop a Photo or Video (up to 250MB)"}
                      </p>
                      <p className="mt-0.5 font-editorial-sans text-[10.5px] text-[#625D58]">
                        {cloudEnabled
                          ? "Direct Vercel Blob CDN upload — works across all devices when published"
                          : "JPG, PNG, WebP, MP4, WebM, MOV"}
                      </p>
                      <button
                        type="button"
                        disabled={busyAction === "uploading"}
                        onClick={() => fileInputRef.current?.click()}
                        className="mt-2.5 inline-flex items-center gap-1.5 bg-[#4A3B34] px-4 py-2 font-editorial-sans text-[10.5px] uppercase tracking-[0.16em] text-[#F7F2EA] hover:bg-[#5D4B43] disabled:opacity-50"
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
                    <div className="mt-3.5 border-t border-[#D8D0C5] pt-3">
                      <label className="mb-1 block font-editorial-sans text-[10px] uppercase tracking-[0.14em] text-[#625D58]">
                        Or Paste Photo / Video URL
                      </label>
                      <div className="flex gap-1.5">
                        <select
                          aria-label="Media type"
                          value={urlKind}
                          onChange={(e) => setUrlKind(e.target.value)}
                          className="h-8 border border-[#D8D0C5] bg-[#F7F2EA] px-2 text-[11.5px] text-[#4A3B34]"
                        >
                          <option value="image">Photo</option>
                          <option value="video">Video</option>
                        </select>
                        <input
                          type="text"
                          value={urlInput}
                          onChange={(e) => setUrlInput(e.target.value)}
                          placeholder="/assets/... or https://..."
                          className="h-8 min-w-0 flex-1 border border-[#D8D0C5] bg-white px-2 text-[12px] text-[#4A3B34] outline-none focus:border-[#4A3B34]"
                        />
                        <button
                          type="button"
                          onClick={handleApplyUrl}
                          className="h-8 bg-[#4A3B34] px-3 text-[10.5px] uppercase tracking-[0.12em] text-[#F7F2EA]"
                        >
                          Apply
                        </button>
                      </div>
                    </div>

                    {/* Zoom & Alt Text */}
                    <div className="mt-3.5 space-y-2.5 border-t border-[#D8D0C5] pt-3">
                      <div>
                        <div className="flex items-center justify-between text-[10.5px] text-[#625D58]">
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
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <div>
                          <label className="mb-0.5 block text-[10px] uppercase tracking-[0.12em] text-[#625D58]">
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
                            className="w-full border border-[#D8D0C5] bg-white px-2 py-1 text-[12px] text-[#4A3B34]"
                          />
                        </div>
                        <div>
                          <label className="mb-0.5 block text-[10px] uppercase tracking-[0.12em] text-[#625D58]">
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
                            className="w-full border border-[#D8D0C5] bg-white px-2 py-1 text-[12px] text-[#4A3B34]"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ── TAB 2B: TABLE & GOOGLE SHEETS BULK EDITOR ── */}
            {mode === "sheets" && (
              <div className="space-y-4">
                {/* Google Sheets & CSV Sync Card */}
                <div className="border border-[#4A3B34] bg-white p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-editorial-sans text-[10px] uppercase tracking-[0.18em] text-[#625D58]">
                        Google Sheets · Excel · Notion CSV Sync
                      </p>
                      <h3 className="mt-0.5 font-display text-[20px] font-normal text-[#4A3B34]">
                        Bulk Spreadsheet Editor
                      </h3>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleExportCsv(false)}
                        className="inline-flex h-8 items-center gap-1 border border-[#D8D0C5] bg-[#F7F2EA] px-2.5 text-[10.5px] uppercase tracking-[0.1em] text-[#4A3B34] hover:border-[#4A3B34]"
                      >
                        <Download className="h-3 w-3" />
                        CSV (Page)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleExportCsv(true)}
                        className="inline-flex h-8 items-center gap-1 border border-[#4A3B34] bg-[#4A3B34] px-2.5 text-[10.5px] uppercase tracking-[0.1em] text-[#F7F2EA] hover:bg-[#5D4B43]"
                      >
                        <Download className="h-3 w-3" />
                        CSV (All Pages)
                      </button>
                      <button
                        type="button"
                        onClick={() => csvImportInputRef.current?.click()}
                        className="inline-flex h-8 items-center gap-1 border border-[#4A3B34] bg-white px-2.5 text-[10.5px] uppercase tracking-[0.1em] text-[#4A3B34] hover:bg-[#EFE7DC]"
                      >
                        <Upload className="h-3 w-3" />
                        Import CSV
                      </button>
                      <input
                        ref={csvImportInputRef}
                        type="file"
                        accept=".csv,text/csv"
                        className="hidden"
                        onChange={(e) => {
                          handleImportCsvFile(e.target.files?.[0]);
                          e.target.value = "";
                        }}
                      />
                    </div>
                  </div>

                  {/* Live Google Sheet URL Sync */}
                  <div className="mt-3 border-t border-[#D8D0C5] pt-3">
                    <label className="mb-1 block font-editorial-sans text-[10px] uppercase tracking-[0.14em] text-[#625D58]">
                      Connect Google Sheet URL (Share: &ldquo;Anyone with link can view&rdquo;)
                    </label>
                    <div className="flex gap-1.5">
                      <input
                        type="url"
                        value={sheetUrl}
                        onChange={(e) => setSheetUrl(e.target.value)}
                        placeholder="https://docs.google.com/spreadsheets/d/..."
                        className="h-8 min-w-0 flex-1 border border-[#D8D0C5] bg-[#F7F2EA] px-2.5 text-[12px] text-[#4A3B34] outline-none focus:border-[#4A3B34]"
                      />
                      <button
                        type="button"
                        disabled={syncingSheet}
                        onClick={handleSyncGoogleSheet}
                        className="inline-flex h-8 items-center gap-1.5 bg-[#4A3B34] px-3 text-[10.5px] uppercase tracking-[0.12em] text-[#F7F2EA] hover:bg-[#5D4B43] disabled:opacity-50"
                      >
                        {syncingSheet ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Link2 className="h-3.5 w-3.5" />}
                        <span>Sync Sheet</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Inline Rapid Spreadsheet Table */}
                <div className="overflow-x-auto border border-[#D8D0C5] bg-white">
                  <table className="w-full border-collapse text-left font-editorial-sans text-[12px]">
                    <thead>
                      <tr className="border-b border-[#D8D0C5] bg-[#EFE7DC] text-[10px] uppercase tracking-[0.14em] text-[#4A3B34]">
                        <th className="w-1/4 px-2.5 py-2">Field</th>
                        <th className="w-[37.5%] px-2.5 py-2">English (EN)</th>
                        <th className="w-[37.5%] px-2.5 py-2">ภาษาไทย (TH)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {copyRows.map((row) => (
                        <tr
                          key={row.path}
                          className={`border-b border-[#D8D0C5]/60 align-top ${
                            row.isModified ? "bg-[#EFE7DC]/45" : ""
                          }`}
                        >
                          <td className="px-2.5 py-2">
                            <p className="text-[10.5px] font-medium text-[#4A3B34]">{row.label}</p>
                            <p className="font-mono text-[9px] text-[#625D58]">{row.path}</p>
                          </td>
                          <td className="p-1.5">
                            <textarea
                              rows={2}
                              value={row.currentEn}
                              onChange={(e) =>
                                setTextOverride("en", row.path, e.target.value, row.defaultEn)
                              }
                              className="w-full border border-transparent bg-transparent p-1 text-[12px] text-[#4A3B34] outline-none focus:border-[#4A3B34] focus:bg-white"
                            />
                          </td>
                          <td className="p-1.5">
                            <textarea
                              rows={2}
                              value={row.currentTh}
                              onChange={(e) =>
                                setTextOverride("th", row.path, e.target.value, row.defaultTh)
                              }
                              className="w-full border border-transparent bg-transparent p-1 text-[12px] text-[#4A3B34] outline-none focus:border-[#4A3B34] focus:bg-white"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ── TAB 3: GALLERIES MANAGER ── */}
            {mode === "galleries" && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <select
                    value={selectedGalleryId}
                    onChange={(e) => setSelectedGalleryId(e.target.value)}
                    className="h-9 flex-1 border border-[#4A3B34] bg-white px-2.5 font-editorial-sans text-[12.5px] text-[#4A3B34]"
                  >
                    {MEDIA_GALLERIES.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.label} ({g.labelTh})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={busyAction === "uploading"}
                    onClick={() => galleryFileInputRef.current?.click()}
                    className="inline-flex h-9 items-center gap-1.5 bg-[#4A3B34] px-3 font-editorial-sans text-[11px] uppercase tracking-[0.14em] text-[#F7F2EA] hover:bg-[#5D4B43]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Photo/Video
                  </button>
                  <input
                    ref={galleryFileInputRef}
                    type="file"
                    accept="image/*,video/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleGalleryUpload(f);
                      e.target.value = "";
                    }}
                  />
                  {galleryOverrides[selectedGalleryId] && (
                    <button
                      type="button"
                      onClick={() => {
                        clearGalleryOverride(selectedGalleryId);
                        showToast(`Reset "${activeGalleryDef?.label}" to default items.`);
                      }}
                      className="inline-flex h-9 items-center gap-1 border border-[#D8D0C5] bg-white px-2.5 text-[11px] text-[#4A3B34]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset
                    </button>
                  )}
                </div>

                <div className="space-y-2.5">
                  {activeGalleryItems.map((item, idx) => (
                    <div
                      key={item.id || `${item.src}-${idx}`}
                      className="flex items-start gap-3 border border-[#D8D0C5] bg-white p-2.5"
                    >
                      <div className="h-16 w-24 shrink-0 overflow-hidden bg-[#4A3B34]">
                        {item.kind === "video" ? (
                          <video src={item.src} muted playsInline className="h-full w-full object-cover" />
                        ) : (
                          <img src={item.src} alt="" className="h-full w-full object-cover" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <input
                          type="text"
                          value={item.caption?.en || ""}
                          placeholder="Caption (EN)"
                          onChange={(e) => {
                            const next = [...activeGalleryItems];
                            next[idx] = {
                              ...item,
                              caption: { ...(item.caption || {}), en: e.target.value },
                            };
                            updateGalleryItems(next);
                          }}
                          className="w-full border border-[#D8D0C5] px-2 py-1 text-[11.5px] text-[#4A3B34]"
                        />
                        <input
                          type="text"
                          value={item.caption?.th || ""}
                          placeholder="คำบรรยาย (TH)"
                          onChange={(e) => {
                            const next = [...activeGalleryItems];
                            next[idx] = {
                              ...item,
                              caption: { ...(item.caption || {}), th: e.target.value },
                            };
                            updateGalleryItems(next);
                          }}
                          className="w-full border border-[#D8D0C5] px-2 py-1 text-[11.5px] text-[#4A3B34]"
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <button
                          type="button"
                          onClick={() => moveGalleryItem(idx, -1)}
                          disabled={idx === 0}
                          className="border border-[#D8D0C5] p-1 text-[#4A3B34] hover:bg-[#EFE7DC] disabled:opacity-30"
                          title="Move up"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveGalleryItem(idx, 1)}
                          disabled={idx === activeGalleryItems.length - 1}
                          className="border border-[#D8D0C5] p-1 text-[#4A3B34] hover:bg-[#EFE7DC] disabled:opacity-30"
                          title="Move down"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeGalleryItem(idx)}
                          className="border border-[#D8D0C5] p-1 text-[#7A2E22] hover:bg-[#FCECE8]"
                          title="Remove from gallery"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── TAB 4: REVISIONS & CLOUD MEDIA LIBRARY ── */}
            {mode === "revisions" && (
              <div className="space-y-6">
                {/* Published Revisions */}
                <div>
                  <div className="mb-2.5 flex items-center justify-between">
                    <h3 className="font-editorial-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-[#4A3B34]">
                      Published Revisions ({cloudRevisions.length})
                    </h3>
                    <button
                      type="button"
                      disabled={!cloudEnabled || !adminAuthed || productionHold || Boolean(busyAction)}
                      onClick={() => handleRollback("baseline", "Original Baseline Website")}
                      className="inline-flex items-center gap-1 border border-[#D8D0C5] bg-white px-2.5 py-1 text-[10.5px] text-[#4A3B34] hover:border-[#4A3B34] disabled:opacity-40"
                    >
                      <RotateCcw className="h-3 w-3" />
                      {productionHold ? "Restore Locked (HOLD)" : "Restore Original Baseline"}
                    </button>
                  </div>

                  {cloudRevisions.length === 0 ? (
                    <div className="border border-dashed border-[#D8D0C5] bg-white p-5 text-center text-[12px] text-[#625D58]">
                      No published revisions yet. Make edits and click <strong>Publish Live</strong> to create your first cloud revision.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {cloudRevisions.map((rev, i) => (
                        <div
                          key={rev.revisionId}
                          className="flex items-center justify-between gap-3 border border-[#D8D0C5] bg-white p-3"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="truncate font-editorial-sans text-[12.5px] font-medium text-[#4A3B34]">
                                {rev.note}
                              </p>
                              {i === 0 && (
                                <span className="bg-[#2C5E3B] px-1.5 py-0.5 text-[9px] uppercase tracking-[0.12em] text-white">
                                  Live
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 font-mono text-[10.5px] text-[#625D58]">
                              {formatDate(rev.createdAt)} · {rev.revisionId}
                            </p>
                          </div>
                          {i > 0 && !productionHold && (
                            <button
                              type="button"
                              disabled={Boolean(busyAction) || !adminAuthed}
                              onClick={() => handleRollback(rev.revisionId, rev.note)}
                              className="inline-flex shrink-0 items-center gap-1 border border-[#4A3B34] px-2.5 py-1 text-[10.5px] uppercase tracking-[0.12em] text-[#4A3B34] hover:bg-[#4A3B34] hover:text-[#F7F2EA] disabled:opacity-40"
                            >
                              <RotateCcw className="h-3 w-3" />
                              Rollback
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Cloud Media Library */}
                <div className="border-t border-[#D8D0C5] pt-5">
                  <h3 className="mb-2.5 font-editorial-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-[#4A3B34]">
                    Cloud Media Library ({cloudLibrary.length} uploaded assets)
                  </h3>
                  {cloudLibrary.length === 0 ? (
                    <div className="border border-dashed border-[#D8D0C5] bg-white p-5 text-center text-[12px] text-[#625D58]">
                      Uploaded photos and videos will appear here for one-click reuse across any page.
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2.5">
                      {cloudLibrary.map((asset) => (
                        <div key={asset.id} className="border border-[#D8D0C5] bg-white p-2">
                          <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#4A3B34]">
                            {asset.kind === "video" ? (
                              <video src={asset.url} muted playsInline className="h-full w-full object-cover" />
                            ) : (
                              <img src={asset.url} alt={asset.fileName} className="h-full w-full object-cover" />
                            )}
                            <span className="absolute bottom-1 right-1 bg-[#4A3B34]/85 px-1.5 py-0.5 text-[9px] uppercase text-[#F7F2EA]">
                              {asset.kind} {formatBytes(asset.size)}
                            </span>
                          </div>
                          <p className="mt-1.5 truncate text-[11px] font-medium text-[#4A3B34]">
                            {asset.fileName}
                          </p>
                          <div className="mt-1.5 flex items-center justify-between gap-1">
                            {activeSlot && (
                              <button
                                type="button"
                                onClick={() => {
                                  const prev = mediaOverrides[activeSlot.id] || {};
                                  setMediaOverride(activeSlot.id, {
                                    kind: asset.kind,
                                    blobKey: null,
                                    src: asset.url,
                                    mime: asset.mime,
                                    fileName: asset.fileName,
                                    focal: prev.focal || activeSlot.defaultFocal || { x: 50, y: 50 },
                                    zoom: prev.zoom || 1,
                                    alt: prev.alt || activeSlot.defaultAlt || { en: "", th: "" },
                                  });
                                  setMode("media");
                                  showToast(`Assigned "${asset.fileName}" to ${activeSlot.label}`);
                                }}
                                className="flex-1 bg-[#4A3B34] px-2 py-1 text-[10px] uppercase tracking-[0.1em] text-[#F7F2EA]"
                              >
                                Use in Slot
                              </button>
                            )}
                            {!productionHold && adminAuthed && (
                              <button
                                type="button"
                                onClick={async () => {
                                  if (!window.confirm(`Delete "${asset.fileName}" from Cloud Library?`)) return;
                                  try {
                                    const res = await deleteCloudAsset(asset.url, editorPin);
                                    if (res?.library) {
                                      setCloudState((s) => (s ? { ...s, library: res.library } : s));
                                    }
                                    showToast(`Deleted "${asset.fileName}" from Cloud.`);
                                  } catch (err) {
                                    showToast(err?.message || "Delete failed.", "err");
                                  }
                                }}
                                className="border border-[#D8D0C5] p-1 text-[#7A2E22] hover:bg-[#FCECE8]"
                                title="Delete from Cloud"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                {/* External Editing Tools & Headless Integrations */}
                <div className="border-t border-[#D8D0C5] pt-5">
                  <h3 className="mb-2.5 font-editorial-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-[#4A3B34]">
                    Connected Tools &amp; Headless CMS Feed
                  </h3>
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-3 border border-[#D8D0C5] bg-white p-3">
                      <div>
                        <p className="font-editorial-sans text-[12.5px] font-medium text-[#4A3B34]">
                          Wix Studio Editor (My Site 10)
                        </p>
                        <p className="text-[11px] text-[#625D58]">
                          Drag-and-drop alternative workspace (unpublished draft)
                        </p>
                      </div>
                      <a
                        href="https://manage.wix.com/dashboard/34d83d6f-d41c-492b-a5d9-0f5bf4461542/home"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex shrink-0 items-center gap-1 border border-[#4A3B34] px-2.5 py-1.5 text-[10.5px] uppercase tracking-[0.12em] text-[#4A3B34] hover:bg-[#4A3B34] hover:text-[#F7F2EA]"
                      >
                        <span>Open Wix</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>

                    <div className="flex items-center justify-between gap-3 border border-[#D8D0C5] bg-white p-3">
                      <div className="min-w-0">
                        <p className="font-editorial-sans text-[12.5px] font-medium text-[#4A3B34]">
                          Cloud CMS JSON API (Storyblok / Sanity / Webhook Ready)
                        </p>
                        <p className="truncate font-mono text-[10.5px] text-[#625D58]">
                          {typeof window !== "undefined" ? `${window.location.origin}/api/editor?action=state` : "/api/editor?action=state"}
                        </p>
                      </div>
                      <a
                        href="/api/editor?action=state"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex shrink-0 items-center gap-1 border border-[#D8D0C5] px-2.5 py-1.5 text-[10.5px] uppercase tracking-[0.12em] text-[#4A3B34] hover:border-[#4A3B34]"
                      >
                        <span>Inspect JSON</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* RIGHT PANE: Live Interactive Preview */}
        <section className="hidden min-h-0 flex-col bg-[#E5DDD2] lg:col-span-7 lg:flex">
          <div className="flex shrink-0 items-center justify-between border-b border-[#D8D0C5] bg-[#EFE7DC] px-4 py-2">
            <div className="flex items-center gap-2 font-mono text-[11px] text-[#625D58]">
              <Film className="h-3.5 w-3.5 text-[#4A3B34]" />
              <span className="font-semibold text-[#4A3B34]">{previewUrl}</span>
            </div>

            <div className="flex items-center gap-1.5">
              {/* Click-to-Edit Visual Mode Toggle */}
              <button
                type="button"
                onClick={() => setClickToEdit((v) => !v)}
                className={`inline-flex h-7 items-center gap-1 border px-2.5 text-[10.5px] uppercase tracking-[0.1em] transition-colors ${
                  clickToEdit
                    ? "border-[#4A3B34] bg-[#C4AD8A] font-semibold text-[#4A3B34]"
                    : "border-[#D8D0C5] bg-[#F7F2EA] text-[#625D58]"
                }`}
                title="Click directly on any text, photo, or video in the preview to edit it"
                data-testid="editor-click-to-edit-toggle"
              >
                <MousePointerClick className="h-3.5 w-3.5" />
                <span>{clickToEdit ? "Click-to-Edit ON" : "Browse Mode"}</span>
              </button>

              {/* Draft vs Published Preview Switch */}
              <div className="flex border border-[#D8D0C5] bg-[#F7F2EA]">
                {[
                  { id: "draft", label: "Draft" },
                  { id: "published", label: "Published" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPreviewState(opt.id)}
                    className={`h-7 px-2.5 text-[10.5px] uppercase tracking-[0.1em] ${
                      previewState === opt.id
                        ? "bg-[#4A3B34] font-medium text-[#F7F2EA]"
                        : "text-[#625D58]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setViewport("desktop")}
                className={`inline-flex h-7 items-center gap-1 border px-2 text-[11px] ${
                  viewport === "desktop"
                    ? "border-[#4A3B34] bg-[#4A3B34] text-[#F7F2EA]"
                    : "border-[#D8D0C5] bg-[#F7F2EA] text-[#4A3B34]"
                }`}
                title="Desktop viewport (100%)"
              >
                <Monitor className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewport("tablet")}
                className={`inline-flex h-7 items-center gap-1 border px-2 text-[11px] ${
                  viewport === "tablet"
                    ? "border-[#4A3B34] bg-[#4A3B34] text-[#F7F2EA]"
                    : "border-[#D8D0C5] bg-[#F7F2EA] text-[#4A3B34]"
                }`}
                title="Tablet viewport (768px)"
              >
                <Tablet className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewport("mobile")}
                className={`inline-flex h-7 items-center gap-1 border px-2 text-[11px] ${
                  viewport === "mobile"
                    ? "border-[#4A3B34] bg-[#4A3B34] text-[#F7F2EA]"
                    : "border-[#D8D0C5] bg-[#F7F2EA] text-[#4A3B34]"
                }`}
                title="Mobile viewport (390px)"
              >
                <Smartphone className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIframeKey((k) => k + 1)}
                className="inline-flex h-7 items-center border border-[#D8D0C5] bg-[#F7F2EA] px-2 text-[#4A3B34] hover:border-[#4A3B34]"
                title="Reload preview"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto p-3">
            <div
              className={`h-full overflow-hidden border border-[#D8D0C5] bg-white shadow-lg transition-all duration-300 ${
                viewport === "mobile"
                  ? "w-[390px] max-w-full"
                  : viewport === "tablet"
                    ? "w-[768px] max-w-full"
                    : "w-full"
              }`}
            >
              <iframe
                ref={iframeRef}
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
