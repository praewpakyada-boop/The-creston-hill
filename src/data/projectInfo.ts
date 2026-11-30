/**
 * THE CRESTON HILL — Single Source of Truth for Official Project Information
 * Owner Confirmation: APPROVED (PRWPRWS PRIVATE STUDIO)
 * Mode: OWNER APPROVED · CUSTOMIZATION OPEN · PRODUCTION RELEASE PENDING
 */
export const PROJECT_INFO = Object.freeze({
  name: "The Creston Hill",
  thaiName: "เดอะ เครสตัน ฮิลล์",
  tagline: "Where Nature Shapes a Finer Life.",
  heroHeadline: {
    en: "Rooted in Nature. Defined by Design.",
    th: "หยั่งรากในธรรมชาติ นิยามด้วยงานออกแบบ",
  },
  domain: "https://www.thecrestonhill.com/",
  languages: ["en", "th"] as const,
  address: {
    full: "555 Moo 3, Mu Si, Pak Chong, Nakhon Ratchasima 30450, Thailand",
    streetAddress: "555 Moo 3, Mu Si",
    addressLocality: "Pak Chong",
    addressRegion: "Nakhon Ratchasima",
    postalCode: "30450",
    addressCountry: "TH",
  },
  telephone: "+66 80 777 3636",
  openingHours: {
    display: "09:00–18:00 daily",
    opens: "09:00",
    closes: "18:00",
  },
  brand: {
    primaryColors: {
      espresso: "#351712",
      parchment: "#F7F3E8",
    },
    architecturalNeutrals: [
      "#F7F2EA",
      "#EFE7DC",
      "#D8D0C5",
      "#C4AD8A",
      "#A49386",
      "#81736A",
      "#625D58",
      "#5D4B43",
      "#4A3B34",
    ] as const,
    typography: ["Cormorant Garamond", "Inter", "Noto Sans Thai"] as const,
  },
  production3DAsset: {
    characterId: "TCH_EGRET_01",
    url: "/assets/3d/TCH_EGRET_01_4INF.glb",
    manifestUrl: "/assets/3d/manifest.json",
    version: "4.3.1-living-egret",
    bytes: 2671724,
    maxInfluences: 4,
    compression: "EXT_meshopt_compression",
    sha256: "476f81df164e87564ce6f0eac42e447e1b47774938cec9b41fae09d6847b7d35",
  },
  releaseState: {
    ownerFinalApproval: true,
    customizationOpen: true,
    productionReleasePending: true,
    canonicalBranch: "immersive-v4",
    canonicalRepo: "https://github.com/praewpakyada-boop/The-creston-hill/tree/immersive-v4",
  },
});
