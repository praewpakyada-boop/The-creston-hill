import { Children, isValidElement, useEffect, useState } from "react";
import {
  getCachedCloudState,
  isDraftPreviewMode,
  subscribeOverridesChanged,
} from "@/lib/siteOverrides";
import { readLayoutOverrides } from "@/lib/heritageLayoutClient";
import {
  getPageLayoutConfig,
  normalizeHeritageLayout,
  reorderSections,
} from "@/lib/heritageLayout";

function resolveActiveLayout() {
  if (isDraftPreviewMode()) {
    return readLayoutOverrides();
  }
  const cloud = getCachedCloudState();
  if (cloud?.previewPublished?.layout) {
    return normalizeHeritageLayout(cloud.previewPublished.layout);
  }
  return {};
}

export default function EditorialSequence({ page, children }) {
  const [layout, setLayout] = useState(() => resolveActiveLayout());

  useEffect(() => {
    const sync = () => setLayout(resolveActiveLayout());
    const unsubscribe = subscribeOverridesChanged(sync);
    window.addEventListener("storage", sync);
    return () => {
      unsubscribe();
      window.removeEventListener("storage", sync);
    };
  }, []);

  const config = getPageLayoutConfig(page, layout);
  const hiddenSet = new Set(config.hidden || []);
  const ordered = reorderSections(
    Children.toArray(children),
    config.order,
    (child) => (isValidElement(child) ? child.props["data-testid"] : undefined),
    hiddenSet,
  );

  return (
    <div
      className="heritage-sequence"
      data-heritage-page={page}
      data-heritage-spacing={config.spacing}
      data-heritage-variant={config.variant}
      data-heritage-align={config.mediaAlign}
      data-heritage-aspect={config.mediaAspect}
    >
      {ordered}
    </div>
  );
}
