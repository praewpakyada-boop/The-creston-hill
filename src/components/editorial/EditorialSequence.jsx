import { Children, isValidElement, useEffect, useState } from "react";
import { isDraftPreviewMode, subscribeOverridesChanged } from "@/lib/siteOverrides";
import { readLayoutOverrides } from "@/lib/heritageLayoutClient";
import { reorderSections, sectionOrder } from "@/lib/heritageLayout";

export default function EditorialSequence({ page, children }) {
  const [layout, setLayout] = useState(() => isDraftPreviewMode() ? readLayoutOverrides() : {});
  useEffect(() => {
    if (!isDraftPreviewMode()) return;
    const sync = () => setLayout(readLayoutOverrides());
    const unsubscribe = subscribeOverridesChanged(sync);
    window.addEventListener("storage", sync);
    return () => { unsubscribe(); window.removeEventListener("storage", sync); };
  }, []);
  return reorderSections(Children.toArray(children), sectionOrder(page, layout), child =>
    isValidElement(child) ? child.props["data-testid"] : undefined
  );
}
