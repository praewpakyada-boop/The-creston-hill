import { createContext, useContext, useEffect, useState } from "react";

// Pages that open on full-bleed media ask the header to stay transparent over it,
// choosing "light" (white ink over blue sky/dark canopy) or "dark" (espresso ink over bright mist/clouds).
const HeaderToneContext = createContext({ overlay: false, setOverlay: () => {} });

export function HeaderToneProvider({ children }) {
  const [overlay, setOverlay] = useState(false);
  return <HeaderToneContext.Provider value={{ overlay, setOverlay }}>{children}</HeaderToneContext.Provider>;
}

export const useHeaderTone = () => useContext(HeaderToneContext);

export function useOverlayHeader(mode = "light") {
  const { setOverlay } = useHeaderTone();
  const normalized = mode === true ? "light" : mode || false;
  useEffect(() => {
    setOverlay(normalized);
    return () => setOverlay(false);
  }, [normalized, setOverlay]);
}

