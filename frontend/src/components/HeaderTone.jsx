import { createContext, useContext, useEffect, useState } from "react";

// Pages that open on a full-bleed photograph ask the header to sit over it in light type.
const HeaderToneContext = createContext({ overlay: false, setOverlay: () => {} });

export function HeaderToneProvider({ children }) {
  const [overlay, setOverlay] = useState(false);
  return <HeaderToneContext.Provider value={{ overlay, setOverlay }}>{children}</HeaderToneContext.Provider>;
}

export const useHeaderTone = () => useContext(HeaderToneContext);

export function useOverlayHeader(active = true) {
  const { setOverlay } = useHeaderTone();
  useEffect(() => {
    setOverlay(active);
    return () => setOverlay(false);
  }, [active, setOverlay]);
}
