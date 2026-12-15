export interface AtelierChapterSpec {
  id: "terrain" | "craft" | "sanctuary";
  num: string;
  image: string;
  to: string;
}

export interface CuratedFolioPlateSpec {
  id: "land" | "masterplan" | "lifestyle";
  num: string;
  image: string;
  to: string;
}

export const ATELIER_CHAPTERS: readonly AtelierChapterSpec[] = [
  {
    id: "terrain",
    num: "01",
    image: "/assets/atelier/slide-01-terrain.webp",
    to: "/legacy",
  },
  {
    id: "craft",
    num: "02",
    image: "/assets/atelier/slide-02-craft.webp",
    to: "/collections",
  },
  {
    id: "sanctuary",
    num: "03",
    image: "/assets/atelier/slide-03-sanctuary.webp",
    to: "/lifestyles",
  },
];

export const CURATED_FOLIO_PLATES: readonly CuratedFolioPlateSpec[] = [
  {
    id: "land",
    num: "01",
    image: "/assets/type-a-photo-lakeside.webp",
    to: "/collections/land",
  },
  {
    id: "masterplan",
    num: "02",
    image: "/assets/estate-lakeside.webp",
    to: "/masterplan",
  },
  {
    id: "lifestyle",
    num: "03",
    image: "/assets/photos/lifestyle-interior.jpg",
    to: "/lifestyles",
  },
];

export function getActiveAtelierChapter(
  chapters: readonly AtelierChapterSpec[],
  activeId: string,
): AtelierChapterSpec {
  const found = chapters.find((chapter) => chapter.id === activeId);
  return found ?? chapters[0];
}

export function getNextAtelierChapterId(
  chapters: readonly AtelierChapterSpec[],
  currentId: string,
  direction: 1 | -1,
): AtelierChapterSpec["id"] {
  const index = chapters.findIndex((chapter) => chapter.id === currentId);
  const safeIndex = index === -1 ? 0 : index;
  const nextIndex = (safeIndex + direction + chapters.length) % chapters.length;
  return chapters[nextIndex].id;
}

export function shouldHideHeader(
  scrollY: number,
  lastScrollY: number,
  menuOpen: boolean,
  searchOpen: boolean,
): boolean {
  if (menuOpen || searchOpen) return false;
  return scrollY > 160 && scrollY > lastScrollY + 4;
}

export type HeaderOverlayMode = false | "light" | "dark";

export interface HeaderPresentation {
  transparent: boolean;
  ink: "white" | "dark";
  modeAttr: "transparent-light" | "transparent-dark" | "white";
}

export function resolveHeaderPresentation(
  overlay: boolean | HeaderOverlayMode,
  scrolled: boolean,
  menuOpen: boolean,
  searchOpen: boolean,
): HeaderPresentation {
  if (!overlay || scrolled || menuOpen || searchOpen) {
    return {
      transparent: false,
      ink: "dark",
      modeAttr: "white",
    };
  }
  const ink = overlay === "dark" ? "dark" : "white";
  return {
    transparent: true,
    ink,
    modeAttr: ink === "dark" ? "transparent-dark" : "transparent-light",
  };
}

