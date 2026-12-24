import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDown,
  ArrowUp,
  Box,
  Check,
  Cloud,
  CloudOff,
  Crosshair,
  Download,
  ExternalLink,
  Film,
  Globe,
  Grid3X3,
  History,
  Image as ImageIcon,
  Laptop,
  Layers,
  Link2,
  Loader2,
  Lock,
  LogOut,
  Monitor,
  MousePointerClick,
  Palette,
  PanelLeft,
  PanelRight,
  Plus,
  Redo2,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Send,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Table2,
  Tablet,
  Trash2,
  Type,
  Undo2,
  Upload,
  UploadCloud,
} from "lucide-react";
import { CONTENT } from "@/content";
import { PrimaryLogo } from "@/components/Logo";
import AdobeInspectorPanel from "@/components/editor/AdobeInspectorPanel";
import Base44CommandPanel from "@/components/editor/Base44CommandPanel";
import EditorialRewritePanel from "@/components/editor/EditorialRewritePanel";
import HeritageLayoutPanel from "@/components/editor/HeritageLayoutPanel";
import OwnerLivePanel from "@/components/editor/OwnerLivePanel";
import { isExcludedMediaName, isLockedEditorialKey } from "@/lib/ownerEditorialGuard";
import { readLayoutOverrides, writeLayoutOverrides } from "@/lib/heritageLayoutClient";
import CanvaBrandKitPanel from "@/components/editor/CanvaBrandKitPanel";
import RealMasterplanOverlay from "@/components/editor/RealMasterplanOverlay";
import Render3DControlPanel from "@/components/editor/Render3DControlPanel";
import WebflowPortalPanel from "@/components/editor/WebflowPortalPanel";
import {
  DEFAULT_RENDER3D_CONFIG,
  LIGHTING_PRESETS,
} from "@/components/editor/render3dPresets";
import { GALLERIES_BY_ID, MEDIA_GALLERIES, MEDIA_SLOTS } from "@/data/mediaSlots";

const Immersive3DRenderStudio = lazy(() => import("@/components/editor/Immersive3DRenderStudio"));
const RealAsset3DViewer = lazy(() => import("@/components/editor/RealAsset3DViewer"));
const GoogleEarth3DViewer = lazy(() => import("@/components/editor/GoogleEarth3DViewer"));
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
  restoreCloudDraftRevision,
  rollbackCloudRevision,
  saveCloudDraft,
  saveMediaBlob,
  setCachedCloudState,
  setGalleryOverride,
  setMediaOverride,
  setTextOverride,
  subscribeOverridesChanged,
  updatePreviewWorkflow,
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
    label: "Masterplan (Spatial Atlas)",
    labelTh: "ผังแม่บท",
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
    id: "land",
    label: "Land Collection",
    labelTh: "คอลเลกชันที่ดิน",
    route: "/collections/land",
    contentKeys: ["land", "masterplan"],
    mediaPages: ["land", "masterplan"],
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
    id: "journal-art-1",
    label: "Journal — The Quiet Dialogue",
    labelTh: "บทความ — บทสนทนาอันเงียบสงบ",
    route: "/journal/the-quiet-dialogue-american-contemporary-khao-yai",
    contentKeys: ["journal"],
    mediaPages: ["journal"],
  },
  {
    id: "journal-art-2",
    label: "Journal — Land First",
    labelTh: "บทความ — เริ่มต้นจากที่ดิน",
    route: "/journal/land-first-choosing-a-legacy-plot",
    contentKeys: ["journal"],
    mediaPages: ["journal"],
  },
  {
    id: "journal-art-3",
    label: "Journal — Days Set by the Valley's Light",
    labelTh: "บทความ — วันเวลาตามแสงแห่งหุบเขา",
    route: "/journal/days-set-by-the-valleys-light",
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
    id: "privacy",
    label: "Privacy Notice (Protected)",
    labelTh: "ประกาศความเป็นส่วนตัว",
    route: "/privacy",
    contentKeys: ["legal"],
    mediaPages: [],
  },
  {
    id: "terms",
    label: "Terms of Use (Protected)",
    labelTh: "ข้อกำหนดการใช้งาน",
    route: "/terms",
    contentKeys: ["legal"],
    mediaPages: [],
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

export default function SiteEditor({ initialLang = "en" }) {
  const [mode, setMode] = useState("media"); // "media" | "text" | "brand" | "ai" | "sheets" | "galleries" | "layout" | "revisions"
  const [pageId, setPageId] = useState("home");
  const [previewLang, setPreviewLang] = useState(initialLang === "th" ? "th" : "en");
  const [previewState, setPreviewState] = useState("draft"); // "draft" | "published"
  const [viewport, setViewport] = useState("desktop"); // "desktop" | "laptop" | "tablet" | "mobile" | "small-mobile"
  const [canvasZoom, setCanvasZoom] = useState(100); // 100 | 75
  const [showGridOverlay, setShowGridOverlay] = useState(false);
  const [showLeftDrawer, setShowLeftDrawer] = useState(true);
  const [showInspector, setShowInspector] = useState(true);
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
  const [privateDraftMedia, setPrivateDraftMedia] = useState(true);
  const [heritageStudio, setHeritageStudio] = useState(false);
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
  const [busyAction, setBusyAction] = useState(""); // "" | "uploading" | "saving" | "publishing" | "rollback" | "workflow"
  const [autoSaveState, setAutoSaveState] = useState("idle"); // "idle" | "saving" | "saved" | "error" | "conflict"
  const [lastSavedAt, setLastSavedAt] = useState(null);
  const [conflictError, setConflictError] = useState("");
  const [notice, setNotice] = useState(null);
  const [iframeKey, setIframeKey] = useState(0);

  // Local working draft state
  const [textOverrides, setTextOverrides] = useState(() => readTextOverrides());
  const [mediaOverrides, setMediaOverrides] = useState(() => readMediaOverrides());
  const [galleryOverrides, setGalleryOverrides] = useState(() => readGalleryOverrides());
  const [layoutOverrides, setLayoutOverrides] = useState(() => readLayoutOverrides());
  const [blobUrls, setBlobUrls] = useState({});
  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const historySnapshotRef = useRef(null);
  const applyingHistoryRef = useRef(false);
  const [canvasStage, setCanvasStage] = useState("site"); // "site" | "render3d"
  const [render3dConfig, setRender3dConfig] = useState(DEFAULT_RENDER3D_CONFIG);
  const [conceptEnabled, setConceptEnabled] = useState(false);
  const [visualMode, setVisualMode] = useState("source"); // "source" | "masterplan" | "glb" | "pano360"
  const [uploadedGlb, setUploadedGlb] = useState({ url: "", name: "" });
  const [uploadedPano, setUploadedPano] = useState({ url: "", name: "" });
  const [realViewerExposure, setRealViewerExposure] = useState(1.05);
  const [renderBusy, setRenderBusy] = useState("");
  const [recordProgress, setRecordProgress] = useState(0);

  const galleryFileInputRef = useRef(null);
  const importInputRef = useRef(null);
  const csvImportInputRef = useRef(null);
  const iframeRef = useRef(null);
  const render3dRef = useRef(null);
  const realViewerRef = useRef(null);
  const glbInputRef = useRef(null);
  const panoInputRef = useRef(null);
  const lastSyncedHashRef = useRef("");
  const expectedUpdatedAtRef = useRef(null);
  const autoSaveTimerRef = useRef(null);
  const saveQueueRef = useRef(Promise.resolve());
  const queuedSave = useCallback((snapshot, pin) => {
    const task = saveQueueRef.current.catch(() => {}).then(() => saveCloudDraft(snapshot, pin));
    saveQueueRef.current = task.catch(() => {});
    return task;
  }, []);

  useEffect(() => {
    return () => {
      if (uploadedGlb.url) URL.revokeObjectURL(uploadedGlb.url);
    };
  }, [uploadedGlb.url]);

  useEffect(() => {
    return () => {
      if (uploadedPano.url) URL.revokeObjectURL(uploadedPano.url);
    };
  }, [uploadedPano.url]);

  const showToast = useCallback((text, tone = "ok") => {
    setNotice({ text, tone });
    window.clearTimeout(window.__chSiteEditorToast);
    window.__chSiteEditorToast = window.setTimeout(() => setNotice(null), 5000);
  }, []);

  // Ensure robots noindex + clear page title
  useEffect(() => {
    document.title = "Owner Live Studio — The Creston Hill";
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
    const nextLayout = readLayoutOverrides();
    const nextSnap = {
      text: nextText,
      media: nextMedia,
      galleries: nextGalleries,
      layout: nextLayout,
    };
    const nextHash = JSON.stringify(nextSnap);
    if (!applyingHistoryRef.current && historySnapshotRef.current && JSON.stringify(historySnapshotRef.current) !== nextHash) {
      const prevSnap = historySnapshotRef.current;
      setUndoStack((stack) => [...stack.slice(-24), prevSnap]);
      setRedoStack([]);
    }
    historySnapshotRef.current = nextSnap;
    setTextOverrides(nextText);
    setMediaOverrides(nextMedia);
    setGalleryOverrides(nextGalleries);
    setLayoutOverrides(nextLayout);
    resolveAllMediaBlobUrls(nextMedia).then(setBlobUrls);
  }, []);

  const applyLocalSnapshot = useCallback((snap) => {
    applyingHistoryRef.current = true;
    try {
      writeTextOverrides(snap.text || { en: {}, th: {} });
      writeMediaOverrides(snap.media || {});
      writeGalleryOverrides(snap.galleries || {});
      writeLayoutOverrides(snap.layout || {});
      historySnapshotRef.current = snap;
    } finally {
      applyingHistoryRef.current = false;
    }
  }, []);

  const handleUndo = useCallback(() => {
    setUndoStack((stack) => {
      if (!stack.length) return stack;
      const previous = stack[stack.length - 1];
      const current = historySnapshotRef.current;
      if (current) setRedoStack((r) => [...r.slice(-24), current]);
      applyLocalSnapshot(previous);
      showToast("Undid last draft change.");
      return stack.slice(0, -1);
    });
  }, [applyLocalSnapshot, showToast]);

  const handleRedo = useCallback(() => {
    setRedoStack((stack) => {
      if (!stack.length) return stack;
      const next = stack[stack.length - 1];
      const current = historySnapshotRef.current;
      if (current) setUndoStack((u) => [...u.slice(-24), current]);
      applyLocalSnapshot(next);
      showToast("Redid draft change.");
      return stack.slice(0, -1);
    });
  }, [applyLocalSnapshot, showToast]);

  const isHeritageServer = (data) =>
    Boolean(
      data?.heritageStudio ||
        data?.studioMediaPrefix?.includes("/heritage-editorial-candidate-d/") ||
        data?.studioMediaPrefix?.includes("/heritage-editorial-20261224/"),
    );

  const hydrateFromCloudSnapshot = useCallback((data) => {
    const source = data?.draft?.hasUnpublishedChanges ? data.draft : data?.published;
    if (!source) return;
    applyingHistoryRef.current = true;
    try {
      // Cloud state is authoritative after unlock so reloads verify true cloud persistence
      // and cleared overrides never resurrect from stale browser storage.
      writeTextOverrides({
        en: { ...(source?.text?.en || {}) },
        th: { ...(source?.text?.th || {}) },
      });
      writeMediaOverrides({ ...(source?.media || {}) });
      writeGalleryOverrides({ ...(source?.galleries || {}) });
      if (isHeritageServer(data)) {
        writeLayoutOverrides(source.layout || {});
      }
      historySnapshotRef.current = {
        text: readTextOverrides(),
        media: readMediaOverrides(),
        galleries: readGalleryOverrides(),
        layout: readLayoutOverrides(),
      };
    } finally {
      applyingHistoryRef.current = false;
    }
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
      setConflictError("");
      try {
        const adminData = await fetchAdminEditorState(trimmed);
        const isHeritage = isHeritageServer(adminData);
        setCloudEnabled(Boolean(adminData.cloudEnabled));
        setPrivateDraftMedia(Boolean(adminData.privateDraftMedia) || import.meta.env.VITE_OWNER_LIVE_STUDIO === "1");
        setProductionHold(adminData.productionHold !== false);
        setHeritageStudio(isHeritage);
        setCloudState(adminData);
        setEditorPin(trimmed);
        setAdminAuthed(true);
        expectedUpdatedAtRef.current = adminData?.draft?.updatedAt || null;
        if (adminData?.draft?.updatedAt) setLastSavedAt(adminData.draft.updatedAt);
        try {
          window.sessionStorage.setItem("ch_editor_pin", trimmed);
        } catch {
          // ignore
        }
        hydrateFromCloudSnapshot(adminData);
        lastSyncedHashRef.current = JSON.stringify({
          text: readTextOverrides(),
          media: readMediaOverrides(),
          galleries: readGalleryOverrides(),
          ...(isHeritage ? { layout: readLayoutOverrides() } : {}),
        });
        setAutoSaveState("saved");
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

  const lockAdminSession = useCallback(async () => {
    const activePin = editorPin;
    if (autoSaveTimerRef.current) {
      window.clearTimeout(autoSaveTimerRef.current);
      autoSaveTimerRef.current = null;
      if (cloudEnabled && adminAuthed && activePin) {
        try {
          const snap = {
            text: readTextOverrides(),
            media: readMediaOverrides(),
            galleries: readGalleryOverrides(),
            ...(heritageStudio ? { layout: readLayoutOverrides() } : {}),
            ...(expectedUpdatedAtRef.current ? { expectedUpdatedAt: expectedUpdatedAtRef.current } : {}),
          };
          await queuedSave(snap, activePin);
        } catch {
          // Proceed with locking even if final debounced save failed.
        }
      }
    }
    if (privateDraftMedia && activePin) {
      try {
        await fetch("/api/editor?action=lock-session", {
          method: "POST",
          headers: { "x-editor-pin-encoded": encodeURIComponent(activePin), "Content-Type": "application/json" },
          body: "{}",
          keepalive: true,
        });
      } catch {
        // Proceed with clearing local session even on network error.
      }
    }
    setAdminAuthed(false);
    setEditorPin("");
    setAuthError("");
    setConflictError("");
    setShowPublishBox(false);
    setAutoSaveState("idle");
    lastSyncedHashRef.current = "";
    expectedUpdatedAtRef.current = null;
    const publicOnly = cloudState
      ? {
          cloudEnabled: cloudState.cloudEnabled,
          pinRequired: cloudState.pinRequired,
          productionHold: cloudState.productionHold,
          privateDraftMedia: cloudState.privateDraftMedia,
          heritageStudio: cloudState.heritageStudio,
          published: cloudState.published,
          ...(cloudState.previewPublished ? { previewPublished: cloudState.previewPublished } : {}),
        }
      : null;
    setCloudState(publicOnly);
    setCachedCloudState(publicOnly);
    applyingHistoryRef.current = true;
    try {
      clearAllTextOverrides();
      await clearAllMediaOverrides();
      clearAllGalleryOverrides();
      writeLayoutOverrides({});
    } finally {
      applyingHistoryRef.current = false;
    }
    setIframeKey((k) => k + 1);
    try {
      window.sessionStorage.removeItem("ch_editor_pin");
    } catch {
      // ignore
    }
    showToast("Administrator session locked.");
  }, [showToast, privateDraftMedia, editorPin, cloudEnabled, adminAuthed, heritageStudio, queuedSave, cloudState]);

  // Load public Cloud state on mount; if a session PIN exists, verify against /api/editor?action=admin-state
  const loadCloud = useCallback(async () => {
    setCloudLoading(true);
    try {
      const data = await fetchCloudEditorState(true);
      if (data) {
        setCloudEnabled(Boolean(data.cloudEnabled));
        setPrivateDraftMedia(Boolean(data.privateDraftMedia) || import.meta.env.VITE_OWNER_LIVE_STUDIO === "1");
        setPinRequired(data.pinRequired !== false);
        setProductionHold(data.productionHold !== false);
        setCloudState(data);
        const savedPin = window.sessionStorage.getItem("ch_editor_pin") || "";
        if (data.cloudEnabled && savedPin) await unlockAdminSession(savedPin, true);
      }
    } catch {
      setCloudEnabled(false);
    } finally {
      setCloudLoading(false);
    }
  }, [unlockAdminSession]);

  useEffect(() => {
    refreshLocalState();
    loadCloud();
    return subscribeOverridesChanged(() => {
      refreshLocalState();
    });
  }, [refreshLocalState, loadCloud]);

  // Real-Time Cloud Auto-Save: debounce edits 1.4s and push draft silently when unlocked
  useEffect(() => {
    if (!cloudEnabled || !adminAuthed || !editorPin || busyAction === "uploading" || busyAction === "rollback") return undefined;
    const snap = {
      text: textOverrides,
      media: mediaOverrides,
      galleries: galleryOverrides,
      ...(heritageStudio ? { layout: layoutOverrides } : {}),
    };
    const hash = JSON.stringify(snap);
    if (hash === lastSyncedHashRef.current) return undefined;

    if (autoSaveTimerRef.current) {
      window.clearTimeout(autoSaveTimerRef.current);
    }
    setAutoSaveState("saving");
    autoSaveTimerRef.current = window.setTimeout(async () => {
      try {
        const updated = await queuedSave(
          {
            ...snap,
            ...(expectedUpdatedAtRef.current ? { expectedUpdatedAt: expectedUpdatedAtRef.current } : {}),
          },
          editorPin,
        );
        lastSyncedHashRef.current = hash;
        expectedUpdatedAtRef.current = updated?.draft?.updatedAt || null;
        if (updated?.draft?.updatedAt) setLastSavedAt(updated.draft.updatedAt);
        setConflictError("");
        setCloudState(updated);
        setAutoSaveState("saved");
      } catch (err) {
        if (err?.status === 409) {
          setAutoSaveState("conflict");
          setConflictError(err?.message || "Draft conflict detected. Reload latest draft before saving.");
        } else {
          setAutoSaveState("error");
        }
      }
    }, 1400);

    return () => {
      if (autoSaveTimerRef.current) {
        window.clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, [
    cloudEnabled,
    adminAuthed,
    editorPin,
    textOverrides,
    mediaOverrides,
    galleryOverrides,
    layoutOverrides,
    heritageStudio,
    busyAction,
    queuedSave,
  ]);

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

      if (msg.type === "ch-editor:select-slot" && msg.slotId) {
        const slot = MEDIA_SLOTS.find((s) => s.id === msg.slotId);
        if (slot) {
          setMode("media");
          setShowLeftDrawer(true);
          setShowInspector(true);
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
          setShowLeftDrawer(true);
          setShowInspector(true);
          setShowAllPagesMedia(true);
          setSelectedSlotId(match.id);
          showToast(`Selected media slot: ${match.label}`);
        } else {
          setMode("media");
          setShowLeftDrawer(true);
          setShowInspector(true);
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
              setShowLeftDrawer(true);
              setSearch(hit.path);
              showToast(`Editing "${formatFieldLabel(hit.path)}" (${page.label})`);
              return;
            }
          }
        }
        // Fallback: open Copy tab with clicked snippet pre-filled in search
        setMode("text");
        setShowLeftDrawer(true);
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
  const totalLayoutEdits = Object.keys(layoutOverrides || {}).length;
  const totalEdits = totalTextEdits + totalMediaEdits + totalGalleryEdits + (heritageStudio ? totalLayoutEdits : 0);

  const currentSnapshot = useCallback(
    () => ({
      text: readTextOverrides(),
      media: readMediaOverrides(),
      galleries: readGalleryOverrides(),
      ...(heritageStudio ? { layout: readLayoutOverrides() } : {}),
    }),
    [heritageStudio],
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
      const snap = currentSnapshot();
      const updated = await queuedSave(
        {
          ...snap,
          ...(expectedUpdatedAtRef.current ? { expectedUpdatedAt: expectedUpdatedAtRef.current } : {}),
        },
        editorPin,
      );
      lastSyncedHashRef.current = JSON.stringify(snap);
      expectedUpdatedAtRef.current = updated?.draft?.updatedAt || null;
      if (updated?.draft?.updatedAt) setLastSavedAt(updated.draft.updatedAt);
      setConflictError("");
      setAutoSaveState("saved");
      setCloudState(updated);
      showToast("Draft saved to isolated preview cloud storage.");
    } catch (err) {
      if (err?.status === 409) {
        setAutoSaveState("conflict");
        setConflictError(err?.message || "Draft conflict detected.");
      }
      showToast(err?.message || "Failed to save draft.", "err");
    } finally {
      setBusyAction("");
    }
  };

  const handleDraftRestore = async (revisionId, label) => {
    if (!heritageStudio || !adminAuthed || !window.confirm(`Restore "${label}" to the private working draft?`)) return;
    setBusyAction("rollback");
    window.clearTimeout(autoSaveTimerRef.current);
    try {
      await saveQueueRef.current;
      const updated = await restoreCloudDraftRevision(revisionId, editorPin);
      setCloudState(updated);
      const snap = updated.draft;
      expectedUpdatedAtRef.current = snap?.updatedAt || null;
      if (snap?.updatedAt) setLastSavedAt(snap.updatedAt);
      applyLocalSnapshot({
        text: snap?.text || { en: {}, th: {} },
        media: snap?.media || {},
        galleries: snap?.galleries || {},
        layout: snap?.layout || {},
      });
      lastSyncedHashRef.current = JSON.stringify(currentSnapshot());
      setConflictError("");
      setAutoSaveState("saved");
      setPreviewState("draft");
      setIframeKey((k) => k + 1);
      showToast("Private draft restored. Production published content is unchanged.");
    } catch (err) {
      showToast(err?.message || "Draft restore failed.", "err");
    } finally {
      setBusyAction("");
    }
  };

  const handleWorkflowAdvance = async (stage, label) => {
    if (!heritageStudio || !adminAuthed) return;
    setBusyAction("workflow");
    try {
      await saveQueueRef.current;
      const updated = await updatePreviewWorkflow(stage, label, editorPin);
      setCloudState(updated);
      showToast(`Isolated preview workflow updated: ${label}. Production remains unchanged.`);
    } catch (err) {
      showToast(err?.message || "Failed to update preview workflow.", "err");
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
    if (privateDraftMedia && !adminAuthed) { showToast("Unlock the owner session before uploading private media.", "err"); return; }
    if (isExcludedMediaName(file.name) || file.size > 250 * 1024 * 1024) { showToast("Excluded asset or file exceeds 250 MB.", "err"); return; }
    const isVideo = file.type.startsWith("video/") || /\.(mp4|webm|mov|m4v)$/i.test(file.name);
    const isImage = file.type.startsWith("image/") || /\.(jpe?g|png|webp|avif|gif)$/i.test(file.name);
    if (!isVideo && !isImage) {
      showToast("Please upload a valid photo (JPG/PNG/WebP) or video (MP4/WebM/MOV).", "err");
      return;
    }

    if (!activeSlot.acceptedKinds.includes(isVideo ? "video" : "image")) { showToast("This slot does not accept that media type.", "err"); return; }
    setBusyAction("uploading");
    try {
      await saveQueueRef.current;
      const prev = mediaOverrides[activeSlot.id] || {};
      if (cloudEnabled && adminAuthed) {
        const uploaded = await uploadFileToCloud(file, editorPin, privateDraftMedia);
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
          `Uploaded "${file.name}" to ${privateDraftMedia ? "private draft storage" : "Vercel Cloud"}. Draft preview updated.`,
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
    if (isExcludedMediaName(trimmed) || !/^(https:\/\/|\/(?!\/))/.test(trimmed)) { showToast("Use an approved HTTPS or same-origin asset; ARCH-004/008 are excluded.", "err"); return; }
    const inferredVideo =
      urlKind === "video" || /\.(mp4|webm|mov|m4v)(\?|$)/i.test(trimmed);
    if (!activeSlot.acceptedKinds.includes(inferredVideo ? "video" : "image")) { showToast("This slot does not accept that media type.", "err"); return; }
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
    if (privateDraftMedia && !adminAuthed) { showToast("Unlock the owner session before uploading private media.", "err"); return; }
    if (isExcludedMediaName(file.name) || file.size > 250 * 1024 * 1024 || !/^(image|video)\//.test(file.type)) { showToast("Excluded, unsupported, or oversized media.", "err"); return; }
    setBusyAction("uploading");
    try {
      await saveQueueRef.current;
      let url;
      const isVideo = file.type.startsWith("video/") || /\.(mp4|webm|mov|m4v)$/i.test(file.name);
      if (cloudEnabled && adminAuthed) {
        const uploaded = await uploadFileToCloud(file, editorPin, privateDraftMedia);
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
    if (heritageStudio) writeLayoutOverrides({});
    showToast("Cleared local draft edits. Production remains unchanged.");
  };

  const handleSelectLayer = (slotId) => {
    setSelectedSlotId(slotId);
    setShowInspector(true);
    try {
      iframeRef.current?.contentWindow?.postMessage(
        { type: "ch-editor:focus-slot", slotId },
        window.location.origin,
      );
    } catch {
      // ignore unloaded iframe
    }
  };

  const handleResetSlot = async (slotId) => {
    await clearMediaOverride(slotId);
    const slot = MEDIA_SLOTS.find((s) => s.id === slotId);
    showToast(`Restored original media & grading for "${slot?.label || slotId}"`);
  };

  const handleApplyCanvaAsset = (asset) => {
    if (!activeSlot || !asset?.src) return;
    const prev = mediaOverrides[activeSlot.id] || {};
    setMediaOverride(activeSlot.id, {
      ...prev,
      kind: asset.kind || "image",
      blobKey: null,
      src: asset.src,
      poster: asset.poster || prev.poster || null,
      fileName: asset.label || asset.src.split("/").pop(),
      focal: prev.focal || activeSlot.defaultFocal || { x: 50, y: 50 },
      zoom: prev.zoom || 1,
      alt: prev.alt || activeSlot.defaultAlt || { en: "", th: "" },
    });
    showToast(`Swapped "${activeSlot.label}" with "${asset.label}"`);
  };

  const handleAutoFixBrand = () => {
    const thBucket = textOverrides?.th || {};
    let fixedCount = 0;
    for (const [path, val] of Object.entries(thBucket)) {
      const next = String(val || "")
        .replace(/ดิ เครสตัน ฮิลล์/g, "เดอะ เครสตัน ฮิลล์")
        .replace(/(^|\s)ดิ(?=\s|$)/g, "$1เดอะ");
      if (next !== val) {
        setTextOverride("th", path, next);
        fixedCount += 1;
      }
    }
    showToast(fixedCount > 0 ? `Auto-fixed ${fixedCount} Thai brand rule issue(s).` : "All brand rules already look clean.");
    return fixedCount;
  };

  const handleBase44Command = (rawPrompt) => {
    const q = rawPrompt.trim().toLowerCase();
    if (!q) return "Empty command";

    // Page navigation commands
    const pageMatch = EDITOR_PAGES.find(
      (p) =>
        q.includes(p.id) ||
        q.includes(p.label.toLowerCase()) ||
        q.includes(p.labelTh.toLowerCase()) ||
        (p.id === "home" && (q.includes("หน้าแรก") || q.includes("home"))) ||
        (p.id === "philosophy" && q.includes("ปรัชญา")) ||
        (p.id === "masterplan" && q.includes("ผังแม่บท")) ||
        (p.id === "enquiry" && (q.includes("ติดต่อ") || q.includes("contact"))),
    );
    if ((q.includes("go") || q.includes("open") || q.includes("ไป") || q.includes("เปิด")) && pageMatch) {
      setPageId(pageMatch.id);
      return `Switched canvas to ${pageMatch.label}`;
    }

    // Video speed commands
    if (q.includes("speed") || q.includes("slow") || q.includes("ช้า") || q.includes("เร็ว") || /\d(?:\.\d+)?x\b/.test(q)) {
      const match = q.match(/(\d(?:\.\d+)?)x?\b/);
      let rate = match ? Math.max(0.35, Math.min(1.5, Number(match[1]))) : null;
      if (rate === null) {
        if (q.includes("ช้า") || q.includes("slow")) rate = 0.5;
        else if (q.includes("เร็ว") || q.includes("fast")) rate = 1.25;
        else rate = 1;
      }
      if (activeSlot) {
        handleUpdateSlotMeta({ playbackRate: rate });
        return `Set "${activeSlot.label}" video speed to ${rate}x`;
      }
    }

    // Color grade presets
    if (q.includes("reset color") || q.includes("รีเซ็ตสี") || q.includes("original")) {
      if (activeSlot) {
        handleUpdateSlotMeta({ grade: { brightness: 100, contrast: 100, saturate: 100, sepia: 0, grayscale: 0 } });
        return `Reset color grade on "${activeSlot.label}"`;
      }
    }
    if (q.includes("warm") || q.includes("อบอุ่น")) {
      if (activeSlot) {
        handleUpdateSlotMeta({ grade: { brightness: 99, contrast: 103, saturate: 92, sepia: 10, grayscale: 0 } });
        return `Applied "Creston Warm" tone to "${activeSlot.label}"`;
      }
    }
    if (q.includes("gold") || q.includes("golden") || q.includes("ทอง")) {
      if (activeSlot) {
        handleUpdateSlotMeta({ grade: { brightness: 104, contrast: 105, saturate: 112, sepia: 14, grayscale: 0 } });
        return `Applied "Golden Hour" grade to "${activeSlot.label}"`;
      }
    }
    if (q.includes("bright") || q.includes("สว่าง")) {
      if (activeSlot) {
        handleUpdateSlotMeta({ grade: { brightness: 112, contrast: 104, saturate: 104, sepia: 0, grayscale: 0 } });
        return `Brightened "${activeSlot.label}" (+12% exposure)`;
      }
    }
    if (q.includes("mono") || q.includes("b&w") || q.includes("ขาวดำ")) {
      if (activeSlot) {
        handleUpdateSlotMeta({ grade: { brightness: 102, contrast: 112, saturate: 100, sepia: 0, grayscale: 100 } });
        return `Applied Monochrome grade to "${activeSlot.label}"`;
      }
    }

    // Reset slot
    if (q.includes("reset") || q.includes("รีเซ็ต")) {
      if (activeSlot) {
        handleResetSlot(activeSlot.id);
        return `Reset "${activeSlot.label}" back to baseline`;
      }
    }

    // Grid overlay
    if (q.includes("grid") || q.includes("กริด")) {
      setShowGridOverlay((v) => !v);
      return "Toggled 12-column Architectural Grid overlay";
    }

    // Language switch
    if (q.includes("thai") || q.includes("ไทย") || q.includes("english") || q.includes("อังกฤษ") || q.includes("language") || q.includes("ภาษา")) {
      const next = q.includes("thai") || q.includes("ไทย") ? "th" : q.includes("english") || q.includes("อังกฤษ") ? "en" : previewLang === "en" ? "th" : "en";
      setPreviewLang(next);
      return `Switched studio language to ${next.toUpperCase()}`;
    }

    // Viewport switch
    if (q.includes("mobile") || q.includes("มือถือ")) {
      setViewport("mobile");
      return "Switched canvas to Mobile (390px)";
    }
    if (q.includes("tablet") || q.includes("แท็บเล็ต")) {
      setViewport("tablet");
      return "Switched canvas to Tablet (768px)";
    }
    if (q.includes("desktop") || q.includes("คอม")) {
      setViewport("desktop");
      return "Switched canvas to Desktop (100%)";
    }

    // Export
    if (q.includes("export") || q.includes("backup") || q.includes("สำรอง")) {
      handleExport();
      return "Downloaded JSON draft backup";
    }

    // Brand rules
    if (q.includes("brand") || q.includes("ดิ") || q.includes("fix")) {
      const fixed = handleAutoFixBrand();
      return fixed > 0 ? `Auto-fixed ${fixed} brand compliance issue(s)` : "Verified Brand Rules: 0 violations found";
    }

    // Stage 3 Portal / Webflow navigation
    if (q.includes("portal") || q.includes("webflow") || q.includes("booking") || q.includes("dossier")) {
      setMode("portal");
      setCanvasStage("site");
      setShowLeftDrawer(true);
      return "Opened Website & Private Client Portal studio";
    }

    // 3D Render Studio, 360 Panorama & Interactive Masterplan commands
    if (
      q.includes("3d") ||
      q.includes("360") ||
      q.includes("panorama") ||
      q.includes("interior") ||
      q.includes("playcanvas") ||
      q.includes("lumion") ||
      q.includes("corona") ||
      q.includes("render") ||
      q.includes("เรนเดอร์") ||
      q.includes("dusk") ||
      q.includes("พลบค่ำ") ||
      q.includes("morning mist") ||
      q.includes("หมอกเช้า")
    ) {
      setMode("render3d");
      setCanvasStage("render3d");
      setShowLeftDrawer(true);
      if (q.includes("360") || q.includes("panorama") || q.includes("interior") || q.includes("ภายใน")) {
        setRender3dConfig((prev) => ({ ...prev, scene: "interior-360" }));
        return "Selected illustrative interior scene; open concept sandbox to view.";
      }
      if (q.includes("dusk") || q.includes("พลบค่ำ")) {
        const preset = LIGHTING_PRESETS.find((m) => m.id === "blue-dusk");
        if (preset) {
          setRender3dConfig((prev) => ({ ...prev, ...preset, mood: preset.id }));
          return "Selected concept Blue Dusk lighting.";
        }
      }
      if (q.includes("mist") || q.includes("morning") || q.includes("หมอกเช้า")) {
        const preset = LIGHTING_PRESETS.find((m) => m.id === "morning-mist");
        if (preset) {
          setRender3dConfig((prev) => ({ ...prev, ...preset, mood: preset.id }));
          return "Selected concept Morning Mist lighting.";
        }
      }
      if (q.includes("masterplan") || q.includes("playcanvas") || q.includes("ผัง")) {
        setRender3dConfig((prev) => ({ ...prev, scene: "masterplan-terrain", cameraPreset: "birdseye" }));
        return "Selected illustrative masterplan; open concept sandbox to view.";
      }
      if (q.includes("lake") || q.includes("ทะเลสาบ")) {
        setRender3dConfig((prev) => ({ ...prev, scene: "valley-lake", cameraPreset: "lakeside" }));
        return "Selected illustrative lakeside scene; open concept sandbox to view.";
      }
      if (q.includes("photo") || q.includes("ภาพ")) {
        setRender3dConfig((prev) => ({ ...prev, scene: "photo-depth-3d" }));
        return "Selected photo projection; open concept sandbox to view.";
      }
      return "Opened Project Visuals; concept sandbox is optional.";
    }

    if (pageMatch) {
      setPageId(pageMatch.id);
      return `Switched canvas to ${pageMatch.label}`;
    }

    return "Command noted — try 'open 360 interior', 'open 3d masterplan', 'open portal', 'warm tone', or '0.5x'.";
  };

  const triggerDownloadFile = (file, filename) => {
    const url = URL.createObjectURL(file);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename || file.name;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownload4KStill = async () => {
    if (!conceptEnabled || !render3dRef.current) return;
    setRenderBusy("download-4k");
    try {
      const file = await render3dRef.current.captureStill(3840, 2160, "image/png", 1);
      triggerDownloadFile(file, `concept-only-4k-${render3dConfig.scene}.png`);
      showToast("Downloaded 4K Ultra-HD 3D Render (3840×2160 PNG)!");
    } catch (err) {
      showToast(err?.message || "Could not capture 4K still.", "err");
    } finally {
      setRenderBusy("");
    }
  };

  const handleCapture360 = async () => {
    if (!conceptEnabled || !render3dRef.current) return;
    setRenderBusy("download-360");
    try {
      const file = await render3dRef.current.capturePanorama360(4096, 2048);
      triggerDownloadFile(file, `concept-only-360-${render3dConfig.scene}.jpg`);
      showToast("Downloaded concept panorama — not verified project imagery.");
    } catch (err) {
      showToast(err?.message || "Could not capture 360° panorama.", "err");
    } finally {
      setRenderBusy("");
    }
  };

  const handleFlyToZone = (zoneKey, lakeSightline = false) => {
    setRender3dConfig((prev) => ({ ...prev, selectedZoneKey: zoneKey }));
    render3dRef.current?.flyToZone(zoneKey, lakeSightline);
  };

  const handleBookZone = (zone, lakeSightlineOnly = false) => {
    if (lakeSightlineOnly) {
      render3dRef.current?.flyToZone(zone.key, true);
      showToast(`Viewing Lake Sightline from ${zone.label} (${zone.range})`);
      return;
    }
    showToast("Concept zones are not verified plot data. Use the actual Enquiry page for viewing requests.", "err");
  };

  const handleRecord3DVideo = async () => {
    if (!conceptEnabled || !render3dRef.current) return;
    setRenderBusy("download-video");
    try {
      const duration = render3dConfig.flythroughDuration || 6;
      const pathType = render3dConfig.flythroughPath || "orbit";
      const file = await render3dRef.current.recordFlythrough(duration, pathType, setRecordProgress);
      const ext = file.type.includes("mp4") ? "mp4" : "webm";
      triggerDownloadFile(file, `concept-only-${pathType}-${render3dConfig.scene}.${ext}`);
      showToast("Downloaded concept flythrough — not verified project footage.");
    } catch (err) {
      showToast(err?.message || "Could not record 3D flythrough.", "err");
    } finally {
      setRecordProgress(0);
      setRenderBusy("");
    }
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
  const studioLocked = privateDraftMedia && !adminAuthed;
  const cloudLibrary = cloudState?.library || [];
  const cloudRevisions = cloudState?.revisions || [];

  return (
    <div
      className="flex h-dvh w-full flex-col overflow-hidden bg-[#F7F2EA] text-[#4A3B34]"
      data-testid="site-editor-page"
    >
      {/* Top Studio Bar — Unified Wix Studio + Adobe + Canva + Base44 Shell */}
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[#2D2A30] bg-[#161518] px-3 py-2 text-[#F7F2EA]">
        <div className="flex flex-wrap items-center gap-2.5">
          <Link to="/" className="flex items-center gap-2 hover:opacity-90">
            <PrimaryLogo dark className="h-6 w-auto" />
            <div className="border-l border-white/15 pl-2">
              <div className="flex items-center gap-1.5">
                <span className="font-editorial-sans text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C4AD8A]">
                  Creston Studio
                </span>
                <span className="hidden rounded bg-[#2A262B] px-1.5 py-0.5 font-mono text-[9px] text-[#A49386] xl:inline">
                  Owner workspace
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[9px] font-medium ${
                    cloudLoading
                      ? "bg-[#3B332E] text-[#F7F2EA]/80"
                      : cloudEnabled
                        ? "bg-[#2C5E3B] text-[#E6F6EC]"
                        : "bg-[#6E4D2E] text-[#F7F2EA]"
                  }`}
                >
                  {cloudEnabled ? <Cloud className="h-2.5 w-2.5" /> : <CloudOff className="h-2.5 w-2.5" />}
                  {cloudLoading ? "Connecting..." : cloudEnabled ? "Cloud Live" : "Local Mode"}
                </span>
                {cloudEnabled && adminAuthed && (
                  <span
                    className={`hidden items-center gap-1 rounded-full px-1.5 py-0.5 text-[9px] font-medium sm:inline-flex ${
                      autoSaveState === "saving"
                        ? "bg-[#5D4B43] text-[#F7F2EA]"
                        : autoSaveState === "conflict" || autoSaveState === "error"
                          ? "bg-[#7A2E22] text-[#F7F2EA]"
                          : "bg-[#243B2E] text-[#CFEBD9]"
                    }`}
                    title={lastSavedAt ? `Last saved: ${formatDate(lastSavedAt)}` : "Auto-save active"}
                    data-testid="editor-autosave-status"
                  >
                    {autoSaveState === "saving"
                      ? "Syncing..."
                      : autoSaveState === "conflict"
                        ? "Conflict Detected"
                        : autoSaveState === "error"
                          ? "Sync Error"
                          : lastSavedAt
                            ? `Auto-Save Live · ${new Date(lastSavedAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`
                            : "Auto-Save Live"}
                  </span>
                )}
              </div>
            </div>
          </Link>

          <select
            aria-label="Select page"
            value={pageId}
            onChange={(e) => setPageId(e.target.value)}
            className="h-7 border border-white/15 bg-[#242126] px-2 font-editorial-sans text-[11px] text-[#F7F2EA] outline-none focus:border-[#C4AD8A]"
            data-testid="editor-page-select"
          >
            {EDITOR_PAGES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label} ({p.labelTh})
              </option>
            ))}
          </select>

          <div className="flex h-7 items-center border border-white/15 bg-[#242126]">
            {["en", "th"].map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setPreviewLang(l)}
                className={`h-full px-2 font-editorial-sans text-[10px] uppercase ${
                  previewLang === l ? "bg-[#C4AD8A] font-semibold text-[#161518]" : "text-[#F7F2EA]/75 hover:text-white"
                }`}
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>

          {/* Responsive Breakpoints (1440 / 1280 / 768 / 390 / 320), Undo/Redo, Zoom & 12-Col Grid */}
          <div className="hidden items-center gap-1 border-l border-white/15 pl-2 md:flex">
            {[
              { id: "desktop", icon: Monitor, label: "1440", title: "Desktop viewport (1440px)" },
              { id: "laptop", icon: Laptop, label: "1280", title: "Laptop viewport (1280px)" },
              { id: "tablet", icon: Tablet, label: "768", title: "Tablet viewport (768px)" },
              { id: "mobile", icon: Smartphone, label: "390", title: "Mobile viewport (390px)" },
              { id: "small-mobile", icon: Smartphone, label: "320", title: "Small mobile viewport (320px)" },
            ].map((vp) => {
              const Icon = vp.icon;
              return (
                <button
                  key={vp.id}
                  type="button"
                  onClick={() => setViewport(vp.id)}
                  className={`inline-flex h-7 items-center gap-1 border px-1.5 text-[10px] ${
                    viewport === vp.id
                      ? "border-[#C4AD8A] bg-[#C4AD8A] font-semibold text-[#161518]"
                      : "border-white/15 bg-[#242126] text-[#E5DDD2] hover:border-white/40"
                  }`}
                  title={vp.title}
                  data-testid={`editor-viewport-${vp.id}`}
                >
                  <Icon className="h-3 w-3" />
                  <span className="hidden xl:inline font-mono text-[9.5px]">{vp.label}</span>
                </button>
              );
            })}

            <div className="flex h-7 items-center border border-white/15 bg-[#242126]">
              <button
                type="button"
                disabled={undoStack.length === 0 || studioLocked}
                onClick={handleUndo}
                className="inline-flex h-full items-center px-1.5 text-[#E5DDD2] hover:bg-white/10 disabled:opacity-35"
                title="Undo last draft edit"
                data-testid="editor-undo-button"
              >
                <Undo2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={redoStack.length === 0 || studioLocked}
                onClick={handleRedo}
                className="inline-flex h-full items-center border-l border-white/10 px-1.5 text-[#E5DDD2] hover:bg-white/10 disabled:opacity-35"
                title="Redo draft edit"
                data-testid="editor-redo-button"
              >
                <Redo2 className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="flex h-7 items-center border border-white/15 bg-[#242126]">
              {[75, 100].map((z) => (
                <button
                  key={z}
                  type="button"
                  onClick={() => setCanvasZoom(z)}
                  className={`h-full px-1.5 font-mono text-[10px] ${
                    canvasZoom === z ? "bg-white/15 font-semibold text-[#F7F2EA]" : "text-[#A49386] hover:text-white"
                  }`}
                  title={`Canvas Zoom ${z}%`}
                >
                  {z}%
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowGridOverlay((v) => !v)}
              className={`inline-flex h-7 items-center gap-1 border px-2 text-[10px] uppercase tracking-[0.08em] ${
                showGridOverlay
                  ? "border-[#C4AD8A] bg-[#C4AD8A] font-semibold text-[#161518]"
                  : "border-white/15 bg-[#242126] text-[#E5DDD2] hover:border-white/40"
              }`}
              title="Toggle 12-column Architectural Grid overlay"
            >
              <Grid3X3 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Right Cloud Actions + Drawer Toggles + Wix AI Button */}
        <div className="flex flex-wrap items-center gap-1.5">
          {productionHold && (
            <span
              className="inline-flex h-7 items-center gap-1 border border-[#C4AD8A]/50 bg-[#242126] px-2 font-editorial-sans text-[10px] uppercase tracking-[0.12em] text-[#C4AD8A]"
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
              className="inline-flex h-7 items-center gap-1 border border-[#2C5E3B] bg-[#2C5E3B]/30 px-2 font-editorial-sans text-[10px] text-[#E6F6EC] hover:bg-[#2C5E3B]/50"
              title="Lock administrator session"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <LogOut className="h-3 w-3" />
            </button>
          )}

          <button
            type="button"
            disabled={Boolean(busyAction) || (cloudEnabled && !adminAuthed)}
            onClick={handleSaveDraft}
            className="inline-flex h-7 items-center gap-1 border border-[#C4AD8A]/50 bg-[#242126] px-2.5 font-editorial-sans text-[10.5px] uppercase tracking-[0.1em] text-[#F7F2EA] hover:border-[#F7F2EA] disabled:opacity-45"
            title={cloudEnabled && !adminAuthed ? "Unlock with Administrator PIN to save to Private Cloud" : "Save Draft to Private Cloud"}
            data-testid="editor-save-draft"
          >
            {busyAction === "saving" ? <Loader2 className="h-3 w-3 animate-spin" /> : <Save className="h-3 w-3" />}
            <span>Save Draft</span>
          </button>

          <button
            type="button"
            disabled={Boolean(busyAction) || !cloudEnabled || !adminAuthed || productionHold}
            onClick={() => setShowPublishBox((v) => !v)}
            className="inline-flex h-7 items-center gap-1 bg-[#C4AD8A] px-2.5 font-editorial-sans text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#161518] hover:bg-[#D5C2A3] disabled:opacity-40"
            title={
              productionHold
                ? "Production HOLD: live publish is locked on the server. Save Draft is available."
                : !adminAuthed
                  ? "Unlock with Administrator PIN first"
                  : "Publish live to all visitors"
            }
            data-testid="editor-publish-toggle"
          >
            {busyAction === "publishing" ? <Loader2 className="h-3 w-3 animate-spin" /> : <Send className="h-3 w-3" />}
            <span>{productionHold ? "Publish (HOLD)" : "Publish"}</span>
          </button>

          <button
            type="button"
            onClick={handleExport}
            disabled={studioLocked}
            className="inline-flex h-7 items-center border border-white/15 bg-[#242126] px-2 text-[#E5DDD2] hover:border-[#C4AD8A]"
            title="Export JSON backup"
          >
            <Download className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            disabled={studioLocked}
            className="inline-flex h-7 items-center border border-white/15 bg-[#242126] px-2 text-[#E5DDD2] hover:border-[#C4AD8A]"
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
            className="inline-flex h-7 items-center gap-1 border border-white/20 bg-[#242126] px-2 font-editorial-sans text-[10px] uppercase tracking-[0.08em] text-[#F7F2EA] hover:border-[#C4AD8A]"
            title="Open live published website"
          >
            <span>Live</span>
            <ExternalLink className="h-3 w-3" />
          </a>

          <button
            type="button"
            onClick={() => setShowLeftDrawer((v) => !v)}
            className={`inline-flex h-7 items-center border px-2 ${
              showLeftDrawer ? "border-[#C4AD8A]/60 bg-[#2A262B] text-[#C4AD8A]" : "border-white/15 bg-[#242126] text-[#A49386]"
            }`}
            title="Toggle Left Studio Drawer"
          >
            <PanelLeft className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setShowInspector((v) => !v)}
            className={`hidden h-7 items-center border px-2 lg:inline-flex ${
              showInspector ? "border-[#C4AD8A]/60 bg-[#2A262B] text-[#C4AD8A]" : "border-white/15 bg-[#242126] text-[#A49386]"
            }`}
            title="Toggle Adobe Properties Inspector"
          >
            <PanelRight className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => {
              setMode("ai");
              setShowLeftDrawer(true);
            }}
            className="inline-flex h-7 items-center gap-1 rounded bg-[#2563EB] px-2.5 font-editorial-sans text-[10.5px] font-semibold uppercase tracking-[0.1em] text-white hover:bg-[#1D4ED8]"
            title="Open editing tools and AI rewrite"
          >
            <Sparkles className="h-3 w-3" />
            <span>AI</span>
          </button>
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
            <strong className="text-[#4A3B34]">Local Live Mode:</strong> Real-time preview edits are active in this
            browser. To sync Private Cloud Drafts across devices, connect{" "}
            <code className="bg-white px-1 py-0.5 text-[#4A3B34]">SITE_EDITOR_PRIVATE_READ_WRITE_TOKEN</code> (or{" "}
            <code className="bg-white px-1 py-0.5 text-[#4A3B34]">SITE_EDITOR_PRIVATE_BLOB_TOKEN</code>) and{" "}
            <code className="bg-white px-1 py-0.5 text-[#4A3B34]">SITE_EDITOR_PIN</code> (24+ chars) in Vercel
            Environment Variables.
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

      {/* Draft Conflict Recovery Banner */}
      {conflictError && (
        <div
          role="alert"
          className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[#8C2F1B] bg-[#FCECE8] px-4 py-2 text-[12px] text-[#7A2E22]"
          data-testid="editor-conflict-banner"
        >
          <span>{conflictError}</span>
          <button
            type="button"
            onClick={() => unlockAdminSession(editorPin, false)}
            className="border border-[#7A2E22] bg-white px-2.5 py-1 text-[11px] font-medium text-[#7A2E22] hover:bg-[#7A2E22] hover:text-white"
          >
            Reload Latest Cloud Draft
          </button>
        </div>
      )}

      {/* Main 4-in-1 Studio Workspace: Far-Left Dock + Left Drawer + Center Canvas + Right Adobe Inspector */}
      {studioLocked ? <div className="flex flex-1 items-center justify-center px-6 text-center text-[#4A3B34]"><p role="status">Unlock the Owner Editor with your Administrator PIN to view and edit the private draft.</p></div> : <div className="flex min-h-0 flex-1 flex-col overflow-hidden lg:flex-row">
        <div className="flex min-h-0 flex-1 overflow-hidden lg:contents">
          {/* FAR-LEFT WIX / CANVA ICON DOCK */}
          <nav
            aria-label="Studio Dock"
            className="flex w-[66px] shrink-0 flex-col items-center gap-1 border-r border-[#2D2A30] bg-[#161518] py-2.5 text-[#A49386]"
          >
            {[
              { id: "media", label: "Media", icon: ImageIcon, count: totalMediaEdits },
              { id: "text", label: "Copy", icon: Type, count: totalTextEdits },
              ...(heritageStudio ? [{ id: "layout", label: "Layout", icon: Grid3X3, count: totalLayoutEdits }] : []),
              { id: "render3d", label: "Visuals", icon: Box, count: 0 },
              { id: "portal", label: "Portal", icon: Globe, count: 0 },
              { id: "brand", label: "Brand", icon: Palette, count: 0 },
              { id: "ai", label: "AI Studio", icon: Sparkles, count: 0 },
              { id: "sheets", label: "Sheets", icon: Table2, count: 0 },
              { id: "galleries", label: "Gallery", icon: Layers, count: totalGalleryEdits },
              { id: "revisions", label: "Cloud", icon: History, count: cloudRevisions.length },
            ].map((item) => {
              const Icon = item.icon;
              const active = mode === item.id && showLeftDrawer;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id === "render3d") {
                      setCanvasStage("render3d");
                    } else if (["media", "text", "layout", "portal", "sheets", "galleries", "revisions"].includes(item.id)) {
                      setCanvasStage("site");
                    }
                    if (mode === item.id && showLeftDrawer) {
                      setShowLeftDrawer(false);
                    } else {
                      setMode(item.id);
                      setShowLeftDrawer(true);
                    }
                  }}
                  className={`relative flex w-14 flex-col items-center justify-center gap-1 rounded py-2 text-center transition-colors ${
                    active
                      ? "bg-[#2C272D] text-[#C4AD8A]"
                      : "text-[#A49386] hover:bg-[#242126] hover:text-[#F7F2EA]"
                  }`}
                  data-testid={`editor-tab-${item.id}`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="font-editorial-sans text-[9px] uppercase tracking-[0.05em]">{item.label}</span>
                  {item.count > 0 && (
                    <span className="absolute right-1.5 top-1 rounded-full bg-[#C4AD8A] px-1 text-[8.5px] font-bold text-[#161518]">
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

        {/* COLLAPSIBLE LEFT DRAWER */}
        {showLeftDrawer && (
          <aside className="flex min-h-0 w-full flex-col border-r border-[#D8D0C5] bg-[#F7F2EA] lg:w-[320px] lg:shrink-0 xl:w-[355px]">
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
                              disabled={privateDraftMedia && isLockedEditorialKey(row.path)}
                              onChange={(e) =>
                                setTextOverride("en", row.path, e.target.value, row.defaultEn)
                              }
                              className="w-full border border-[#D8D0C5] bg-white px-2.5 py-1.5 font-editorial-sans text-[12.5px] leading-relaxed text-[#4A3B34] outline-none focus:border-[#4A3B34]"
                            />
                          ) : (
                            <input
                              type="text"
                              value={row.currentEn}
                              disabled={privateDraftMedia && isLockedEditorialKey(row.path)}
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
                              disabled={privateDraftMedia && isLockedEditorialKey(row.path)}
                              onChange={(e) =>
                                setTextOverride("th", row.path, e.target.value, row.defaultTh)
                              }
                              className="w-full border border-[#D8D0C5] bg-white px-2.5 py-1.5 font-editorial-sans text-[12.5px] leading-relaxed text-[#4A3B34] outline-none focus:border-[#4A3B34]"
                            />
                          ) : (
                            <input
                              type="text"
                              value={row.currentTh}
                              disabled={privateDraftMedia && isLockedEditorialKey(row.path)}
                              onChange={(e) =>
                                setTextOverride("th", row.path, e.target.value, row.defaultTh)
                              }
                              className="w-full border border-[#D8D0C5] bg-white px-2.5 py-1.5 font-editorial-sans text-[12.5px] text-[#4A3B34] outline-none focus:border-[#4A3B34]"
                            />
                          )}
                        </div>
                      </div>
                      <EditorialRewritePanel row={row} pin={editorPin} enabled={adminAuthed && cloudEnabled && productionHold} activePage={activePage} />
                    </div>
                  );
                })}
              </div>
            )}

            {/* ── TAB 2: WIX LAYERS & MEDIA SLOTS ── */}
            {mode === "media" && (
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-[#D8D0C5] pb-2 text-[10.5px] uppercase tracking-[0.14em] text-[#625D58]">
                  <span>Media Slots ({visibleSlots.length})</span>
                  <span>Click to focus in canvas</span>
                </div>

                <div className="space-y-1.5">
                  {visibleSlots.map((slot) => {
                    const preview = resolvePreviewMedia(slot);
                    const isSelected = slot.id === selectedSlotId;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => handleSelectLayer(slot.id)}
                        className={`flex w-full items-center gap-2.5 border p-2 text-left transition-colors ${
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

                {/* Small-screen fallback when Right Inspector column is hidden (< lg) */}
                <div className="mt-3 overflow-hidden border border-[#3B332E] bg-[#221D1A] lg:hidden">
                  <AdobeInspectorPanel
                    activeSlot={activeSlot}
                    activePreview={activePreview}
                    activeSlotOverride={activeSlotOverride}
                    onUpdateMeta={handleUpdateSlotMeta}
                    onResetSlot={handleResetSlot}
                    onFocalClick={handleFocalClick}
                    onUploadFile={handleFileUpload}
                    onApplyUrl={handleApplyUrl}
                    urlInput={urlInput}
                    setUrlInput={setUrlInput}
                    urlKind={urlKind}
                    setUrlKind={setUrlKind}
                    busyAction={busyAction}
                  />
                </div>
              </div>
            )}

            {/* ── TAB 2C: REFERENCE-FIRST PROJECT VISUALS & ISOLATED CONCEPT SANDBOX ── */}
            {mode === "render3d" && (
              <div className="space-y-3">
                <div className="border border-[#4A3B34] bg-[#4A3B34] p-3 text-[#F7F2EA]">
                  <p className="font-editorial-sans text-[10px] uppercase tracking-[0.16em] text-[#C4AD8A]">
                    Real Asset First · Reference Studio
                  </p>
                  <p className="mt-0.5 font-display text-xl">Project Visuals</p>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-[#E5DDD2]">
                    Inspect verified Creston Hill photography, archive Masterplan ↔ Drone Aerial overlay, or import
                    real architectural .GLB models &amp; 360° site panoramas.
                  </p>
                </div>

                {/* 4 Reference-First Real Asset Modes */}
                {!conceptEnabled && (
                  <div className="space-y-3 border border-[#D8D0C5] bg-white p-3">
                    <p className="font-editorial-sans text-[10px] font-semibold uppercase tracking-[0.14em] text-[#625D58]">
                      Verified Visual Mode
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {[
                        { id: "earth3d", label: "Google Earth 3D", sub: "เขาใหญ่ 3D จริง" },
                        { id: "masterplan", label: "Real Masterplan", sub: "ผังจริง ↔ โดรน" },
                        { id: "source", label: "Source Media", sub: "ภาพ/วิดีโอจริง" },
                        { id: "glb", label: "3D Model (.GLB)", sub: "SketchUp / Revit" },
                        { id: "pano360", label: "360° Panorama", sub: "ภาพ 360° จริง" },
                      ].map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setVisualMode(m.id)}
                          className={`border p-2 text-left transition-colors ${
                            visualMode === m.id
                              ? "border-[#4A3B34] bg-[#EFE7DC]"
                              : "border-[#D8D0C5] bg-[#F7F2EA] hover:border-[#4A3B34]/60"
                          }`}
                          data-testid={`visual-mode-${m.id}`}
                        >
                          <p className="font-editorial-sans text-[11px] font-semibold text-[#4A3B34]">{m.label}</p>
                          <p className="truncate font-thai text-[10px] text-[#625D58]">{m.sub}</p>
                        </button>
                      ))}
                    </div>

                    {/* Real .GLB / .GLTF Architectural Model Controls */}
                    {visualMode === "glb" && (
                      <div className="space-y-2.5 border-t border-[#D8D0C5] pt-2.5">
                        <button
                          type="button"
                          onClick={() => glbInputRef.current?.click()}
                          className="inline-flex w-full items-center justify-center gap-2 bg-[#4A3B34] px-3 py-2 font-editorial-sans text-[10.5px] font-medium uppercase tracking-[0.1em] text-[#F7F2EA] hover:bg-[#5D4B43]"
                        >
                          <Upload className="h-3.5 w-3.5" />
                          <span>{uploadedGlb.name ? "Replace .GLB Model" : "Import .GLB / .GLTF Model"}</span>
                        </button>
                        {uploadedGlb.name && (
                          <p className="truncate font-mono text-[10px] text-[#625D58]">Loaded: {uploadedGlb.name}</p>
                        )}
                      </div>
                    )}

                    {/* Real 360° Equirectangular Panorama Controls */}
                    {visualMode === "pano360" && (
                      <div className="space-y-2.5 border-t border-[#D8D0C5] pt-2.5">
                        <button
                          type="button"
                          onClick={() => panoInputRef.current?.click()}
                          className="inline-flex w-full items-center justify-center gap-2 bg-[#4A3B34] px-3 py-2 font-editorial-sans text-[10.5px] font-medium uppercase tracking-[0.1em] text-[#F7F2EA] hover:bg-[#5D4B43]"
                        >
                          <Upload className="h-3.5 w-3.5" />
                          <span>{uploadedPano.name ? "Replace 360° Photo" : "Import 360° Panorama Photo"}</span>
                        </button>
                        {uploadedPano.name && (
                          <p className="truncate font-mono text-[10px] text-[#625D58]">Loaded: {uploadedPano.name}</p>
                        )}
                      </div>
                    )}

                    {/* Exposure & 4K Export for Real Loaded .GLB or 360° Asset */}
                    {(visualMode === "glb" || visualMode === "pano360") && (
                      <div className="space-y-2 border-t border-[#D8D0C5] pt-2.5">
                        <div>
                          <div className="flex justify-between text-[10.5px] text-[#625D58]">
                            <span>Studio Exposure</span>
                            <span className="font-mono text-[#4A3B34]">{realViewerExposure.toFixed(2)}</span>
                          </div>
                          <input
                            type="range"
                            min="0.6"
                            max="1.6"
                            step="0.02"
                            value={realViewerExposure}
                            onChange={(e) => setRealViewerExposure(Number(e.target.value))}
                            className="w-full accent-[#4A3B34]"
                          />
                        </div>
                        <button
                          type="button"
                          disabled={
                            Boolean(renderBusy) ||
                            (visualMode === "glb" ? !uploadedGlb.url : !uploadedPano.url)
                          }
                          onClick={async () => {
                            if (!realViewerRef.current) return;
                            setRenderBusy("download-4k");
                            try {
                              const file = await realViewerRef.current.captureStill(3840, 2160);
                              triggerDownloadFile(file, file.name);
                              showToast("Downloaded 4K PNG still from verified asset!");
                            } catch (err) {
                              showToast(err?.message || "Could not export 4K frame.", "err");
                            } finally {
                              setRenderBusy("");
                            }
                          }}
                          className="inline-flex w-full items-center justify-center gap-1.5 border border-[#4A3B34] bg-[#EFE7DC] px-3 py-1.5 font-editorial-sans text-[10.5px] font-medium uppercase tracking-[0.08em] text-[#4A3B34] hover:bg-[#C4AD8A] disabled:opacity-45"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>Download 4K Still (3840×2160)</span>
                        </button>
                      </div>
                    )}

                    <input
                      ref={glbInputRef}
                      type="file"
                      accept=".glb,.gltf,model/gltf-binary,model/gltf+json"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          setUploadedGlb({ url: URL.createObjectURL(f), name: f.name });
                          showToast(`Loaded real 3D model: ${f.name}`);
                        }
                        e.target.value = "";
                      }}
                    />
                    <input
                      ref={panoInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          setUploadedPano({ url: URL.createObjectURL(f), name: f.name });
                          showToast(`Loaded real 360° panorama: ${f.name}`);
                        }
                        e.target.value = "";
                      }}
                    />
                  </div>
                )}

                {/* Governance Footer: Back to Media Editor or Isolated Optional Concept Sandbox */}
                <div className="border border-[#D8D0C5] bg-[#F7F2EA] p-3 text-[#4A3B34]">
                  <p className="font-thai text-[11px] leading-relaxed text-[#625D58]">
                    โหมด Concept Sandbox เป็นแบบจำลองสำหรับศึกษาเท่านั้น แยกขาดจากการเผยแพร่บนหน้าเว็บไซต์
                  </p>
                  <button
                    type="button"
                    disabled={Boolean(renderBusy)}
                    onClick={() => {
                      setConceptEnabled(false);
                      setCanvasStage("site");
                      setMode("media");
                    }}
                    className="mt-2.5 w-full border border-[#4A3B34] px-3 py-1.5 text-xs hover:bg-[#EFE7DC]"
                  >
                    Edit website media
                  </button>
                  <button
                    type="button"
                    disabled={Boolean(renderBusy)}
                    onClick={() => setConceptEnabled((v) => !v)}
                    className="mt-1.5 w-full bg-[#4A3B34] px-3 py-1.5 text-xs text-[#F7F2EA] hover:bg-[#5D4B43] disabled:opacity-50"
                  >
                    {conceptEnabled ? "Return to Real Asset Studio" : "Open isolated concept sandbox"}
                  </button>
                </div>

                {conceptEnabled && (
                  <Render3DControlPanel
                    config={render3dConfig}
                    onConfigChange={setRender3dConfig}
                    renderBusy={renderBusy}
                    recordingProgress={recordProgress}
                    onDownload4K={handleDownload4KStill}
                    onDownload360={handleCapture360}
                    onDownloadVideo={handleRecord3DVideo}
                    onFlyToZone={handleFlyToZone}
                  />
                )}
              </div>
            )}

            {/* ── TAB 2C-ALT: STAGE 3 WEBFLOW ENTERPRISE & PRIVATE PORTAL ── */}
            {mode === "portal" && (
              <WebflowPortalPanel
                onJumpPage={(slug) => {
                  setPageId(slug);
                  setCanvasStage("site");
                  showToast(`Switched preview to ${slug}`);
                }}
                onOpenStage={(stage) => {
                  setMode("render3d");
                  setCanvasStage("render3d");
                  setConceptEnabled(false);
                  setShowLeftDrawer(true);
                  if (stage === "stage1-interior") {
                    setVisualMode("pano360");
                  } else if (stage === "stage2-masterplan") {
                    setVisualMode("masterplan");
                  }
                }}
                onOpenGallery={(galleryId) => {
                  setSelectedGalleryId(galleryId);
                  setMode("galleries");
                  setCanvasStage("site");
                  setShowLeftDrawer(true);
                }}
                onPreviewPortalUrl={(_url, langKey) => {
                  setPageId("enquiry");
                  setPreviewLang(langKey || "en");
                  setCanvasStage("site");
                  showToast("Opened Private Client Viewing Portal in preview canvas!");
                }}
                showToast={showToast}
              />
            )}

            {/* ── TAB 2D: CANVA BRAND KIT & ASSET PICKER ── */}
            {mode === "brand" && (
              <CanvaBrandKitPanel
                activeSlot={activeSlot}
                onApplyAsset={handleApplyCanvaAsset}
                cloudLibrary={cloudLibrary}
                showToast={showToast}
              />
            )}

            {/* ── TAB 2D: BASE44 AI STUDIO COPILOT & BRAND GUARD ── */}
            {mode === "ai" && (
              <div className="space-y-3">
                <div className="border border-[#D8D0C5] bg-white p-3">
                  <h3 className="font-display text-lg text-[#4A3B34]">AI editorial rewrite</h3>
                  <p className="mt-1 text-xs text-[#625D58]">Select a supported text field in Copy, then request an English or Thai suggestion. Review and apply to your draft; never publishes automatically.</p>
                  <button type="button" className="mt-2 border border-[#4A3B34] px-3 py-1.5 text-xs text-[#4A3B34]" onClick={() => { setMode("text"); setSearch(""); setOnlyModified(false); setCanvasStage("site"); }}>Open Copy Editor</button>
                </div>
              {privateDraftMedia && <OwnerLivePanel adminAuthed={adminAuthed} editorPin={editorPin} activePage={activePage} textOverrides={textOverrides} showToast={showToast} onDraft={() => { setPreviewState("draft"); setCanvasStage("site"); }} />}
              <Base44CommandPanel
                activePage={activePage}
                activeSlot={activeSlot}
                previewLang={previewLang}
                textOverrides={textOverrides}
                onExecuteCommand={handleBase44Command}
                onAutoFixBrand={handleAutoFixBrand}
              />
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
                              disabled={privateDraftMedia && isLockedEditorialKey(row.path)}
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
                              disabled={privateDraftMedia && isLockedEditorialKey(row.path)}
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

            {/* ── TAB 4: HERITAGE EDITORIAL LAYOUT BUILDER ── */}
            {mode === "layout" && heritageStudio && (
              <HeritageLayoutPanel
                page={activePage.id}
                layout={layoutOverrides}
                disabled={!adminAuthed || Boolean(busyAction)}
                onDraft={() => {
                  setPreviewState("draft");
                  setCanvasStage("site");
                }}
              />
            )}

            {/* ── TAB 5: REVISIONS, WORKFLOW & CLOUD MEDIA LIBRARY ── */}
            {mode === "revisions" && (
              <div className="space-y-6">
                {/* Isolated Preview Publication Workflow (Draft -> Review -> Approved Preview -> Preview Published) */}
                {heritageStudio && (
                  <div
                    className="space-y-3 border border-[#C4AD8A] bg-[#EFE7DC]/70 p-3"
                    data-testid="preview-workflow-panel"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-editorial-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-[#4A3B34]">
                        Isolated Preview Workflow
                      </h3>
                      <span className="border border-[#4A3B34] bg-[#4A3B34] px-1.5 py-0.5 font-mono text-[9.5px] uppercase text-[#F7F2EA]">
                        {cloudState?.previewWorkflow?.stage || "draft"}
                      </span>
                    </div>
                    <p className="text-[11px] leading-relaxed text-[#625D58]">
                      Candidate D publication actions stay strictly inside this isolated preview environment. Production
                      (`the-creston-hill.vercel.app`) is never altered.
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {[
                        { stage: "draft", label: "1. Draft" },
                        { stage: "review", label: "2. Review" },
                        { stage: "approved-preview", label: "3. Approved Preview" },
                        { stage: "preview-published", label: "4. Publish Preview" },
                      ].map((step) => {
                        const active = (cloudState?.previewWorkflow?.stage || "draft") === step.stage;
                        return (
                          <button
                            key={step.stage}
                            type="button"
                            disabled={!adminAuthed || Boolean(busyAction)}
                            onClick={() => handleWorkflowAdvance(step.stage, step.label)}
                            className={`border px-2 py-1.5 text-left text-[10.5px] font-medium transition-colors disabled:opacity-40 ${
                              active
                                ? "border-[#4A3B34] bg-[#4A3B34] text-[#F7F2EA]"
                                : "border-[#D8D0C5] bg-white text-[#4A3B34] hover:border-[#4A3B34]"
                            }`}
                            data-testid={`workflow-stage-${step.stage}`}
                          >
                            {step.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Version History & Before/After Comparison */}
                <div>
                  <div className="mb-2.5 flex items-center justify-between">
                    <h3 className="font-editorial-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-[#4A3B34]">
                      {heritageStudio ? "Private Draft Version History" : "Published Revisions"} ({cloudRevisions.length})
                    </h3>
                    <button
                      type="button"
                      disabled={!cloudEnabled || !adminAuthed || productionHold || Boolean(busyAction)}
                      onClick={() => handleRollback("baseline", "Original Baseline Website")}
                      className="inline-flex items-center gap-1 border border-[#D8D0C5] bg-white px-2.5 py-1 text-[10.5px] text-[#4A3B34] hover:border-[#4A3B34] disabled:opacity-40"
                    >
                      <RotateCcw className="h-3 w-3" />
                      {productionHold ? "Production Locked (HOLD)" : "Restore Original Baseline"}
                    </button>
                  </div>

                  {cloudRevisions.length === 0 ? (
                    <div className="border border-dashed border-[#D8D0C5] bg-white p-5 text-center text-[12px] text-[#625D58]">
                      {heritageStudio
                        ? "Make a draft edit to automatically record timestamped revisions with before-and-after comparison."
                        : "No published revisions yet. Make edits and click Publish Live to create your first cloud revision."}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {cloudRevisions.map((rev, i) => {
                        const revTextCount =
                          Object.keys(rev.snapshot?.text?.en || {}).length +
                          Object.keys(rev.snapshot?.text?.th || {}).length;
                        const revMediaCount = Object.keys(rev.snapshot?.media || {}).length;
                        const revLayoutCount = Object.keys(rev.snapshot?.layout || {}).length;
                        return (
                          <div
                            key={rev.revisionId}
                            className="space-y-2 border border-[#D8D0C5] bg-white p-3"
                            data-testid={`revision-item-${i}`}
                          >
                            <div className="flex items-center justify-between gap-3">
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <p className="truncate font-editorial-sans text-[12.5px] font-medium text-[#4A3B34]">
                                    {rev.note}
                                  </p>
                                  {i === 0 && !heritageStudio && (
                                    <span className="bg-[#2C5E3B] px-1.5 py-0.5 text-[9px] uppercase tracking-[0.12em] text-white">
                                      Live
                                    </span>
                                  )}
                                </div>
                                <p className="mt-0.5 font-mono text-[10px] text-[#625D58]">
                                  {formatDate(rev.createdAt)} · {rev.author || "Owner"} · {rev.revisionId}
                                </p>
                              </div>
                              {heritageStudio && (
                                <button
                                  type="button"
                                  disabled={Boolean(busyAction) || !adminAuthed}
                                  onClick={() => handleDraftRestore(rev.revisionId, rev.note)}
                                  className="shrink-0 border border-[#4A3B34] px-2.5 py-1.5 text-[11px] font-medium text-[#4A3B34] hover:bg-[#4A3B34] hover:text-[#F7F2EA] disabled:opacity-40"
                                >
                                  Restore draft
                                </button>
                              )}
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
                            <details className="border-t border-[#D8D0C5]/60 pt-1.5 text-[11px] text-[#625D58]">
                              <summary className="cursor-pointer font-medium text-[#4A3B34]">
                                Compare snapshot vs current draft
                              </summary>
                              <div className="mt-1.5 grid grid-cols-2 gap-2 bg-[#F7F2EA] p-2 font-mono text-[10px]">
                                <div>
                                  <p className="font-semibold text-[#4A3B34]">Revision Snapshot</p>
                                  <p>Text edits: {revTextCount}</p>
                                  <p>Media slots: {revMediaCount}</p>
                                  <p>Layouts: {revLayoutCount}</p>
                                </div>
                                <div>
                                  <p className="font-semibold text-[#4A3B34]">Current Working Draft</p>
                                  <p>Text edits: {totalTextEdits}</p>
                                  <p>Media slots: {totalMediaEdits}</p>
                                  <p>Layouts: {totalLayoutEdits}</p>
                                </div>
                              </div>
                            </details>
                          </div>
                        );
                      })}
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

                    {/* Wix Studio Headless URLs Card */}
                    <div className="border border-[#D8D0C5] bg-white p-3">
                      <p className="font-editorial-sans text-[12px] font-medium text-[#4A3B34]">
                        Wix Studio Headless URLs (No API Keys Exposed Client-Side)
                      </p>
                      <p className="mt-1 truncate font-mono text-[10px] text-[#625D58]">
                        https://headless-swmylntgxpo-praewpakyada-140c.wix-site-host.com/
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <a
                          href="https://headless-swmylntgxpo-praewpakyada-140c.wix-site-host.com/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 border border-[#4A3B34] px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] text-[#4A3B34] hover:bg-[#4A3B34] hover:text-[#F7F2EA]"
                        >
                          <span>Wix Pages Domain</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                        <button
                          type="button"
                          onClick={async () => {
                            if (typeof window !== "undefined" && navigator?.clipboard) {
                              await navigator.clipboard.writeText(window.location.origin);
                              showToast(`Copied Frontend Link (${window.location.origin}) for Wix Headless Settings!`);
                            }
                          }}
                          className="inline-flex items-center gap-1 border border-[#C4AD8A] bg-[#EFE7DC] px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] text-[#4A3B34] hover:bg-[#C4AD8A]"
                        >
                          <Link2 className="h-3 w-3" />
                          <span>Copy Frontend Link</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </aside>
        )}
        </div>

        {/* CENTER WIX CANVAS / IMMERSIVE 3D RENDER STAGE */}
        <section
          className={
            canvasStage === "render3d"
              ? "flex h-[320px] shrink-0 flex-col bg-[#141214] lg:h-auto lg:min-h-0 lg:min-w-0 lg:flex-1"
              : "hidden min-h-0 min-w-0 flex-1 flex-col bg-[#141214] lg:flex"
          }
        >
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#2D2A30] bg-[#1E1C20] px-4 py-1.5 text-[#E5DDD2]">
            <div className="flex min-w-0 flex-1 items-center gap-2 font-mono text-[11px] text-[#A49386]">
              {/* Live Site <-> 3D Render Stage Switch */}
              <div className="flex shrink-0 border border-white/15 bg-[#242126]">
                {[
                  { id: "site", label: "Live Site" },
                  { id: "render3d", label: "Project Visuals" },
                ].map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      setCanvasStage(st.id);
                      if (st.id === "render3d") {
                        setMode("render3d");
                        setShowLeftDrawer(true);
                      }
                    }}
                    className={`h-6 px-2 font-editorial-sans text-[9.5px] uppercase tracking-[0.08em] ${
                      canvasStage === st.id
                        ? "bg-[#C4AD8A] font-semibold text-[#161518]"
                        : "text-[#A49386] hover:text-white"
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
              <Film className="h-3.5 w-3.5 shrink-0 text-[#C4AD8A]" />
              <span className="truncate font-semibold text-[#F7F2EA]">
                {canvasStage === "render3d"
                  ? (conceptEnabled ? `Concept only · ${render3dConfig.scene}` : "Selected source media")
                  : previewUrl}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {/* Click-to-Edit Visual Mode Toggle */}
              <button
                type="button"
                disabled={canvasStage !== "site"}
                onClick={() => setClickToEdit((v) => !v)}
                className={`inline-flex h-7 shrink-0 items-center gap-1 whitespace-nowrap border px-2.5 text-[10px] uppercase tracking-[0.1em] transition-colors ${
                  clickToEdit
                    ? "border-[#C4AD8A] bg-[#C4AD8A] font-semibold text-[#161518]"
                    : "border-white/15 bg-[#242126] text-[#A49386]"
                }`}
                title="Click directly on any text, photo, or video in the preview to edit it"
                data-testid="editor-click-to-edit-toggle"
              >
                <MousePointerClick className="h-3.5 w-3.5" />
                <span>{canvasStage !== "site" ? "Site edit only" : clickToEdit ? "Click-to-Edit ON" : "Browse Mode"}</span>
              </button>

              {/* Draft vs Published Preview Switch */}
              <div className="flex border border-white/15 bg-[#242126]">
                {[
                  { id: "draft", label: "Draft" },
                  { id: "published", label: "Published" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPreviewState(opt.id)}
                    className={`h-7 px-2.5 text-[10px] uppercase tracking-[0.1em] ${
                      previewState === opt.id
                        ? "bg-[#C4AD8A] font-semibold text-[#161518]"
                        : "text-[#A49386] hover:text-white"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setIframeKey((k) => k + 1)}
                className="inline-flex h-7 items-center border border-white/15 bg-[#242126] px-2 text-[#E5DDD2] hover:border-[#C4AD8A]"
                title="Reload preview"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto p-3">
            {canvasStage === "render3d" ? (
              <div className="relative h-full w-full overflow-hidden border border-[#2D2A30] bg-[#141214] shadow-2xl">
                {!conceptEnabled ? (
                  visualMode === "earth3d" ? (
                    <Suspense
                      fallback={
                        <div className="flex h-full w-full items-center justify-center text-[#F7F2EA]">
                          <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#C4AD8A]" />
                          <span className="font-editorial-sans text-[12px] uppercase tracking-[0.14em]">
                            Loading Google Earth 3D...
                          </span>
                        </div>
                      }
                    >
                      <GoogleEarth3DViewer />
                    </Suspense>
                  ) : visualMode === "masterplan" ? (
                    <RealMasterplanOverlay
                      onOpenMasterplanPage={() => {
                        setPageId("masterplan");
                        setCanvasStage("site");
                      }}
                    />
                  ) : visualMode === "glb" || visualMode === "pano360" ? (
                    <Suspense
                      fallback={
                        <div className="flex h-full w-full items-center justify-center text-[#F7F2EA]">
                          <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#C4AD8A]" />
                          <span className="font-editorial-sans text-[12px] uppercase tracking-[0.14em]">
                            Loading Reference 3D Viewer...
                          </span>
                        </div>
                      }
                    >
                      <RealAsset3DViewer
                        ref={realViewerRef}
                        mode={visualMode}
                        assetUrl={visualMode === "glb" ? uploadedGlb.url : uploadedPano.url}
                        assetName={visualMode === "glb" ? uploadedGlb.name : uploadedPano.name}
                        exposure={realViewerExposure}
                        onRequestUpload={() =>
                          visualMode === "glb" ? glbInputRef.current?.click() : panoInputRef.current?.click()
                        }
                      />
                    </Suspense>
                  ) : (
                    <div className="flex h-full min-h-0 flex-col text-[#F7F2EA]">
                      <div className="shrink-0 border-b border-white/15 px-4 py-3">
                        <p className="font-editorial-sans text-xs uppercase tracking-[0.14em] text-[#C4AD8A]">
                          Source media · {activeSlot?.label || "No slot selected"}
                        </p>
                        <p className="mt-1 text-xs text-[#D8D0C5]">
                          Current slot source — no generated geometry or replacement.
                        </p>
                      </div>
                      <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden p-3">
                        {!activePreview?.src ? (
                          <p className="text-sm text-[#D8D0C5]">Select a media slot to preview its source.</p>
                        ) : activePreview.kind === "video" ? (
                          <video
                            key={activePreview.src}
                            src={activePreview.src}
                            poster={activeSlot?.defaultPoster}
                            controls
                            playsInline
                            preload="metadata"
                            className="h-full w-full object-contain"
                          />
                        ) : (
                          <img
                            key={activePreview.src}
                            src={activePreview.src}
                            alt={activePreview.alt?.[previewLang] || activeSlot?.label || "Selected source media"}
                            className="h-full w-full object-contain"
                          />
                        )}
                      </div>
                      <div className="shrink-0 border-t border-white/15 px-4 py-2 text-xs text-[#D8D0C5]">
                        Use the media inspector to replace, crop or grade the selected asset. Switch to Real Masterplan,
                        3D Model (.GLB), or 360° Panorama on the left to inspect verified architectural assets.
                      </div>
                    </div>
                  )
                ) : <Suspense
                  fallback={
                    <div className="flex h-full w-full items-center justify-center text-[#F7F2EA]">
                      <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#C4AD8A]" />
                      <span className="font-editorial-sans text-[12px] uppercase tracking-[0.14em]">
                        Initializing WebGL 3D Render Engine...
                      </span>
                    </div>
                  }
                >
                  <Immersive3DRenderStudio
                    ref={render3dRef}
                    config={render3dConfig}
                    onConfigChange={setRender3dConfig}
                    onSelectZone={(key) => handleFlyToZone(key, false)}
                    onBookZone={handleBookZone}
                    activeSlotImage={
                      activePreview?.kind === "image"
                        ? activePreview.src
                        : activeSlot?.defaultPoster || "/assets/creston-iv-exterior.jpg"
                    }
                    recordingProgress={recordProgress}
                    busyLabel={renderBusy ? "Rendering 3D Output..." : ""}
                  />
                </Suspense>}
              </div>
            ) : (
              <div
                style={
                  canvasZoom !== 100
                    ? {
                        transform: `scale(${canvasZoom / 100})`,
                        transformOrigin: "center top",
                      }
                    : undefined
                }
                className={`relative h-full overflow-hidden border border-[#2D2A30] bg-white shadow-2xl transition-all duration-300 ${
                  viewport === "small-mobile"
                    ? "w-[320px] max-w-full"
                    : viewport === "mobile"
                      ? "w-[390px] max-w-full"
                      : viewport === "tablet"
                        ? "w-[768px] max-w-full"
                        : viewport === "laptop"
                          ? "w-[1280px] max-w-full"
                          : "w-[1440px] max-w-full"
                }`}
              >
                <iframe
                  ref={iframeRef}
                  key={`${previewUrl}-${iframeKey}`}
                  src={previewUrl}
                  title="Live Site Preview"
                  allow="autoplay; fullscreen"
                  className="h-full w-full border-0"
                />
                {showGridOverlay && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-20 grid grid-cols-12 gap-3 px-4"
                  >
                    {Array.from({ length: 12 }).map((_, i) => (
                      <div key={i} className="h-full border-x border-[#C4AD8A]/25 bg-[#C4AD8A]/10" />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        {/* COLLAPSIBLE RIGHT ADOBE PROPERTIES INSPECTOR */}
        {showInspector && (
          <aside className="hidden min-h-0 w-[290px] shrink-0 flex-col border-l border-[#3B332E] bg-[#221D1A] lg:flex xl:w-[315px]">
            <AdobeInspectorPanel
              activeSlot={activeSlot}
              activePreview={activePreview}
              activeSlotOverride={activeSlotOverride}
              onUpdateMeta={handleUpdateSlotMeta}
              onResetSlot={handleResetSlot}
              onFocalClick={handleFocalClick}
              onUploadFile={handleFileUpload}
              onApplyUrl={handleApplyUrl}
              urlInput={urlInput}
              setUrlInput={setUrlInput}
              urlKind={urlKind}
              setUrlKind={setUrlKind}
              busyAction={busyAction}
            />
          </aside>
        )}
      </div>}
    </div>
  );
}
