import type { Locale } from "@/content/registry";

/**
 * Bilingual text primitive enforcing complete English & Thai parity.
 */
export interface LocalizedText {
  readonly en: string;
  readonly th: string;
}

/**
 * Bilingual ordered string list (used for multi-line display headings, tags, and charter items).
 */
export interface LocalizedList {
  readonly en: readonly string[];
  readonly th: readonly string[];
}

export type LocalizedLines = LocalizedList;

export type MediaKind = "image" | "video";

export type PhotoGrade = "master" | "exterior" | "interior";

/**
 * Typed still image asset with bilingual alt text and optional visual-editor slot metadata.
 */
export interface ImageAsset {
  readonly kind: "image";
  readonly id?: string;
  readonly src: string;
  readonly alt: LocalizedText;
  readonly grade?: PhotoGrade;
  readonly objectPosition?: string;
  readonly slotId?: string;
}

/**
 * Typed motion video asset paired with poster image fallback and bilingual description.
 */
export interface VideoAsset {
  readonly kind: "video";
  readonly id?: string;
  readonly src: string;
  readonly poster: string;
  readonly alt: LocalizedText;
  readonly objectPosition?: string;
  readonly playbackRate?: number;
  readonly slotId?: string;
}

export type MediaAsset = ImageAsset | VideoAsset;

/**
 * Anchor navigation item used by ChapterRail and horizontal chapter marquees.
 */
export interface ChapterNavItem {
  readonly id: string;
  readonly label: LocalizedText;
}

export interface ResolvedChapterNavItem {
  readonly id: string;
  readonly label: string;
}

/**
 * Directory / index link item with optional hover preview plate asset.
 */
export interface DirectoryLinkItem {
  readonly path: string;
  readonly label: LocalizedText;
  readonly previewImage: string;
}

export interface ResolvedDirectoryLinkItem {
  readonly path: string;
  readonly label: string;
  readonly previewImage: string;
}

/**
 * Full-bleed photographic or video hero definition decoupled from page JSX.
 */
export interface PageHeroContent {
  readonly slotId: string;
  readonly media: VideoAsset | ImageAsset;
  readonly eyebrow: LocalizedText;
  readonly lines: LocalizedLines;
  readonly scrollCue: {
    readonly label: LocalizedText;
    readonly href: string;
    readonly testid: string;
  };
}

export interface ResolvedPageHeroContent {
  readonly slotId: string;
  readonly video?: string;
  readonly poster: string;
  readonly image: string;
  readonly alt: string;
  readonly objectPosition: string;
  readonly eyebrow: string;
  readonly lines: readonly string[];
  readonly scrollCue: {
    readonly label: string;
    readonly href: string;
    readonly testid: string;
  };
}

/* -------------------------------------------------------------------------- */
/* Home Page Models                                                           */
/* -------------------------------------------------------------------------- */

export interface MaterialPlate {
  readonly id: string;
  readonly title: LocalizedText;
  readonly copy: LocalizedText;
  readonly image: ImageAsset;
}

export interface ResolvedMaterialPlate {
  readonly id: string;
  readonly title: string;
  readonly copy: string;
  readonly src: string;
  readonly alt: string;
  readonly grade?: PhotoGrade;
}

export interface HomePageContent {
  readonly chapters: readonly ChapterNavItem[];
  readonly editorialQuote: LocalizedText;
  readonly quoteAttribution: LocalizedText;
  readonly estatePlate: VideoAsset;
  readonly landSection: {
    readonly eyebrow: LocalizedText;
    readonly titleEnLead: string;
    readonly titleEnEmphasis: string;
    readonly titleThLines: readonly string[];
    readonly body: LocalizedText;
    readonly primaryCta: LocalizedText;
    readonly primaryPath: string;
    readonly secondaryCta: LocalizedText;
    readonly secondaryPath: string;
  };
  readonly directory: {
    readonly heading: LocalizedText;
    readonly items: readonly DirectoryLinkItem[];
  };
  readonly brandIntro: {
    readonly quote: LocalizedText;
    readonly body: LocalizedText;
  };
  readonly widerValley: {
    readonly media: VideoAsset;
  };
  readonly materiality: {
    readonly eyebrow: LocalizedText;
    readonly headingLines: LocalizedLines;
    readonly ctaLabel: LocalizedText;
    readonly ctaPath: string;
    readonly plates: readonly MaterialPlate[];
  };
  readonly architecture: {
    readonly eyebrow: LocalizedText;
    readonly titleEnLead: string;
    readonly titleEnEmphasis: string;
    readonly titleTh: string;
  };
}

/* -------------------------------------------------------------------------- */
/* Legacy / Philosophy Page Models                                            */
/* -------------------------------------------------------------------------- */

export interface LegacyPillar {
  readonly id: string;
  readonly roman: string;
  readonly slotId: string;
  readonly lines: LocalizedLines;
  readonly body: LocalizedText;
  readonly tags: LocalizedList;
  readonly media: VideoAsset;
  readonly imgLeft: boolean;
  readonly filterClassName?: string;
}

export interface ResolvedLegacyPillar {
  readonly id: string;
  readonly roman: string;
  readonly slotId: string;
  readonly lines: readonly string[];
  readonly body: string;
  readonly tags: readonly string[];
  readonly img: string;
  readonly poster: string;
  readonly imgLeft: boolean;
  readonly filterClassName?: string;
}

export interface ResponsibilityCharterCard {
  readonly id: string;
  readonly roman: string;
  readonly badge: LocalizedText;
  readonly title: LocalizedText;
  readonly items: LocalizedList;
}

export interface ResolvedResponsibilityCharterCard {
  readonly id: string;
  readonly roman: string;
  readonly badge: string;
  readonly title: string;
  readonly items: readonly string[];
}

export interface LegacyPageContent {
  readonly metaImage: string;
  readonly chapterNavAriaLabel: LocalizedText;
  readonly chapterNav: readonly ChapterNavItem[];
  readonly railChapters: readonly ChapterNavItem[];
  readonly monographEnEyebrow: string;
  readonly monographTitle: LocalizedText;
  readonly pillars: readonly LegacyPillar[];
  readonly ourRole: {
    readonly dividerLabel: LocalizedText;
    readonly eyebrow: LocalizedText;
    readonly heading: LocalizedText;
    readonly estateCard: ResponsibilityCharterCard;
    readonly ownerCard: ResponsibilityCharterCard;
  };
  readonly valleyInterlude: VideoAsset;
}

/* -------------------------------------------------------------------------- */
/* Lifestyles & Gallery Page Models                                           */
/* -------------------------------------------------------------------------- */

export type GalleryCategoryId = "all" | "landscape" | "architecture" | "lifestyle";

export interface GalleryFilterTab {
  readonly id: GalleryCategoryId;
  readonly label: LocalizedText;
}

export interface ResolvedGalleryFilterTab {
  readonly id: GalleryCategoryId;
  readonly label: string;
}

export interface LifestyleMoment {
  readonly slotId: string;
  readonly title: LocalizedText;
  readonly text: LocalizedText;
  readonly image: ImageAsset;
}

export interface ResolvedLifestyleMoment {
  readonly slotId: string;
  readonly title: string;
  readonly text: string;
  readonly fallbackSrc: string;
  readonly alt: string;
}

export interface LifestyleGalleryPlate {
  readonly id: string;
  readonly src: string;
  readonly span: string;
  readonly aspect: string;
  readonly category: Exclude<GalleryCategoryId, "all">;
  readonly grade: PhotoGrade;
  readonly caption: LocalizedText;
}

export interface ResolvedLifestyleGalleryPlate {
  readonly id: string;
  readonly src: string;
  readonly span: string;
  readonly aspect: string;
  readonly category: Exclude<GalleryCategoryId, "all">;
  readonly grade: PhotoGrade;
  readonly caption: string;
}

export interface LifestylesPageContent {
  readonly metaImage: string;
  readonly railChapters: readonly ChapterNavItem[];
  readonly hero: PageHeroContent;
  readonly momentsDivider: LocalizedText;
  readonly triptych: readonly LifestyleMoment[];
  readonly gallery: {
    readonly dividerLabel: LocalizedText;
    readonly filterAriaLabel: LocalizedText;
    readonly fullFrameLabel: LocalizedText;
    readonly platePrefix: LocalizedText;
    readonly footnote: LocalizedText;
    readonly filterTabs: readonly GalleryFilterTab[];
    readonly plates: readonly LifestyleGalleryPlate[];
  };
}

/* -------------------------------------------------------------------------- */
/* Location Page Models                                                       */
/* -------------------------------------------------------------------------- */

export interface DistanceLedgerItem {
  readonly id: string;
  readonly place: LocalizedText;
  readonly value: LocalizedText;
}

export interface ResolvedDistanceLedgerItem {
  readonly id: string;
  readonly place: string;
  readonly value: string;
}

export interface TravelNoteItem {
  readonly id: string;
  readonly heading: LocalizedText;
  readonly body: LocalizedText;
}

export interface ResolvedTravelNoteItem {
  readonly id: string;
  readonly heading: string;
  readonly body: string;
}

export interface LocationPageContent {
  readonly railChapters: readonly ChapterNavItem[];
  readonly hero: PageHeroContent;
  readonly mapFootnote: LocalizedText;
  readonly gettingHere: {
    readonly eyebrow: LocalizedText;
    readonly headingEnLead: string;
    readonly headingEnEmphasis: string;
    readonly headingTh: string;
    readonly travelNotes: readonly TravelNoteItem[];
    readonly distances: readonly DistanceLedgerItem[];
    readonly addressLabel: LocalizedText;
    readonly address: LocalizedText;
    readonly visitsLabel: LocalizedText;
    readonly visitPolicy: LocalizedText;
    readonly openGoogleMapsLabel: LocalizedText;
  };
}

/* -------------------------------------------------------------------------- */
/* Collections Page Models                                                    */
/* -------------------------------------------------------------------------- */

export interface EditorialFeatureCard {
  readonly number: string;
  readonly eyebrow: LocalizedText;
  readonly title: LocalizedText;
  readonly description: LocalizedText;
  readonly ctaLabel: LocalizedText;
  readonly path: string;
  readonly testid: string;
}

export interface ResolvedEditorialFeatureCard {
  readonly number: string;
  readonly eyebrow: string;
  readonly title: string;
  readonly description: string;
  readonly ctaLabel: string;
  readonly path: string;
  readonly testid: string;
}

export interface CollectionsPageContent {
  readonly metaImage: string;
  readonly railChapters: readonly ChapterNavItem[];
  readonly heroMedia: VideoAsset;
  readonly heroScrollCueLabel: LocalizedText;
  readonly architecturalLanguageCard: EditorialFeatureCard;
  readonly closingStatement: {
    readonly headline: LocalizedText;
    readonly subcopy: LocalizedText;
  };
}

/* -------------------------------------------------------------------------- */
/* Estate Core & Residence Typed Models                                       */
/* -------------------------------------------------------------------------- */

export interface ContactRecord {
  readonly phone: string;
  readonly tel: string;
  readonly email: string;
  readonly mapEmbed: string;
  readonly googleMaps: string;
  readonly facebook: string;
}

export interface EstateImageRegistry {
  readonly aerial: string;
  readonly estateAerial: string;
  readonly lake: string;
  readonly lakeside: string;
  readonly masterplan: string;
  readonly dining: string;
}

export interface MasterplanZone {
  readonly key: string;
  readonly label: string;
  readonly range: string;
}

export interface ResidencePhoto {
  readonly src: string;
  readonly cap: string;
  readonly grade?: PhotoGrade;
  readonly objectPosition?: string;
}

export interface ResidenceRecord {
  readonly key: string;
  readonly slug: string;
  readonly roman: string;
  readonly code: string;
  readonly area: number;
  readonly storeys: number;
  readonly masters: number;
  readonly garage: string;
  readonly staff: number;
  readonly exterior: string;
  readonly heroImage: string;
  readonly heroPosition: string;
  readonly video: string;
  readonly renderings: readonly string[];
  readonly photos: readonly ResidencePhoto[];
}

export interface ResidenceCover {
  readonly src: string;
  readonly rendering: boolean;
}

export interface RouteLabelRule {
  readonly match: (cleanPath: string) => boolean;
  readonly label: LocalizedText;
}

export interface SiteContentBundle {
  readonly home: HomePageContent;
  readonly legacy: LegacyPageContent;
  readonly lifestyles: LifestylesPageContent;
  readonly location: LocationPageContent;
  readonly collections: CollectionsPageContent;
}

export type LocalizedResolver = (text: LocalizedText, lang: Locale) => string;
