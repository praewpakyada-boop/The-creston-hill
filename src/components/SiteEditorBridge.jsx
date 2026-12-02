import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

// Lightweight Click-to-Edit bridge mounted inside the app.
// Completely dormant (renders null, attaches zero listeners) unless loaded inside /edit
// with ?editorBridge=1.

export default function SiteEditorBridge() {
  const location = useLocation();
  const [active, setActive] = useState(false);
  const [clickMode, setClickMode] = useState(true);
  const [hoverBox, setHoverBox] = useState(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    let enabled = false;
    try {
      enabled = window.parent !== window && window.parent.location.origin === window.location.origin && /^\/(?:th\/)?edit\/?$/.test(window.parent.location.pathname) && params.get("editorBridge") === "1";
    } catch {
      enabled = false;
    }
    setActive(enabled);
    if (params.get("clickToEdit") === "0") {
      setClickMode(false);
    }
  }, []);

  // Notify parent SiteEditor when internal SPA navigation occurs inside the preview iframe
  useEffect(() => {
    if (!active) return;
    try {
      window.parent?.postMessage(
        { type: "ch-editor:route-changed", pathname: location.pathname },
        window.location.origin,
      );
    } catch {
      // ignore cross-origin
    }
  }, [active, location.pathname]);

  useEffect(() => {
    if (!active) return;
    let focusTimer = null;
    const onMessage = (e) => {
      if (e.origin !== window.location.origin || e.source !== window.parent) return;
      if (e.data?.type === "ch-editor:set-click-mode" && typeof e.data.enabled === "boolean") {
        setClickMode(Boolean(e.data.enabled));
        if (!e.data.enabled) setHoverBox(null);
      }
      if (e.data?.type === "ch-editor:focus-slot" && typeof e.data.slotId === "string" && e.data.slotId.length <= 120) {
        const safeId = typeof CSS !== "undefined" && CSS.escape ? CSS.escape(e.data.slotId) : e.data.slotId.replace(/"/g, "");
        const el = document.querySelector(`[data-media-slot="${safeId}"]`);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
          window.setTimeout(() => {
            const rect = el.getBoundingClientRect();
            if (rect.width >= 8 && rect.height >= 8) {
              setHoverBox({
                top: rect.top,
                left: rect.left,
                width: rect.width,
                height: rect.height,
                label: `Selected · ${e.data.slotId}`,
                kind: "slot",
              });
              if (focusTimer) window.clearTimeout(focusTimer);
              focusTimer = window.setTimeout(() => setHoverBox(null), 1600);
            }
          }, 320);
        }
      }
    };
    window.addEventListener("message", onMessage);
    return () => {
      if (focusTimer) window.clearTimeout(focusTimer);
      window.removeEventListener("message", onMessage);
    };
  }, [active]);

  useEffect(() => {
    if (!active || !clickMode) {
      setHoverBox(null);
      return;
    }

    const resolveTarget = (rawTarget) => {
      if (!rawTarget || !(rawTarget instanceof Element)) return null;
      if (rawTarget.closest("[data-editor-bridge-ui]")) return null;

      // 1. Check media slot container first
      const slotEl = rawTarget.closest("[data-media-slot]");
      if (slotEl) {
        const slotId = slotEl.getAttribute("data-media-slot");
        // If user specifically hovered an inner heading/paragraph/link inside a hero, prefer text
        const textEl = rawTarget.closest("h1, h2, h3, h4, p, a, button, span, li");
        const directText = textEl?.textContent?.trim() || "";
        if (textEl && directText.length >= 2 && directText.length <= 280 && !textEl.querySelector("img, video")) {
          return {
            kind: "text",
            el: textEl,
            label: "Click to rewrite text",
            text: directText,
          };
        }
        return {
          kind: "slot",
          el: slotEl,
          slotId,
          label: `Photo / Video · ${slotId}`,
        };
      }

      // 2. Check standalone text elements
      const textEl = rawTarget.closest("h1, h2, h3, h4, p, a, button, dt, dd, figcaption, li");
      if (textEl) {
        const directText = textEl.textContent?.trim() || "";
        if (directText.length >= 2 && directText.length <= 320) {
          return {
            kind: "text",
            el: textEl,
            label: "Click to rewrite text",
            text: directText,
          };
        }
      }

      // 3. Check <img> or <video> without data-media-slot
      const mediaEl = rawTarget.closest("img, video");
      if (mediaEl) {
        return {
          kind: "media",
          el: mediaEl,
          src: mediaEl.getAttribute("src") || mediaEl.querySelector("source")?.getAttribute("src") || "",
          label: mediaEl.tagName === "VIDEO" ? "Click to replace video" : "Click to replace photo",
        };
      }

      return null;
    };

    const onMouseMove = (e) => {
      const hit = resolveTarget(e.target);
      if (!hit) {
        setHoverBox(null);
        return;
      }
      const rect = hit.el.getBoundingClientRect();
      if (rect.width < 8 || rect.height < 8) {
        setHoverBox(null);
        return;
      }
      setHoverBox({
        top: rect.top,
        left: rect.left,
        width: rect.width,
        height: rect.height,
        label: hit.label,
        kind: hit.kind,
      });
    };

    const onClick = (e) => {
      const hit = resolveTarget(e.target);
      if (!hit) return;
      e.preventDefault();
      e.stopPropagation();

      if (hit.kind === "slot") {
        window.parent?.postMessage(
          { type: "ch-editor:select-slot", slotId: hit.slotId },
          window.location.origin,
        );
      } else if (hit.kind === "text") {
        window.parent?.postMessage(
          {
            type: "ch-editor:select-text",
            text: hit.text,
            lang: document.documentElement.getAttribute("data-lang") || "en",
          },
          window.location.origin,
        );
      } else if (hit.kind === "media") {
        window.parent?.postMessage(
          { type: "ch-editor:select-media-src", src: hit.src },
          window.location.origin,
        );
      }
    };

    const onScroll = () => setHoverBox(null);

    document.addEventListener("mousemove", onMouseMove, true);
    document.addEventListener("click", onClick, true);
    window.addEventListener("scroll", onScroll, true);

    return () => {
      document.removeEventListener("mousemove", onMouseMove, true);
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [active, clickMode]);

  if (!active || !clickMode || !hoverBox) return null;

  return (
    <div
      data-editor-bridge-ui="true"
      aria-hidden="true"
      style={{
        position: "fixed",
        top: `${hoverBox.top}px`,
        left: `${hoverBox.left}px`,
        width: `${hoverBox.width}px`,
        height: `${hoverBox.height}px`,
        zIndex: 99999,
        pointerEvents: "none",
        border: hoverBox.kind === "slot" ? "2px solid #C4AD8A" : "2px dashed #C4AD8A",
        backgroundColor: "rgba(196, 173, 138, 0.12)",
        transition: "all 60ms ease-out",
      }}
    >
      <span
        style={{
          position: "absolute",
          top: hoverBox.top < 28 ? "4px" : "-24px",
          left: "0px",
          backgroundColor: "#4A3B34",
          color: "#F7F2EA",
          fontSize: "10px",
          fontFamily: "Inter, sans-serif",
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          padding: "3px 7px",
          whiteSpace: "nowrap",
          boxShadow: "0 2px 8px rgba(0,0,0,0.22)",
        }}
      >
        {hoverBox.label}
      </span>
    </div>
  );
}
