// Desktop navigation stays at six destinations. Journal and enquiry belong in the mobile menu/footer.
export const PRIMARY_NAV = [
  { key: "home", path: "/", num: "01", image: "/assets/hero-estate.webp" },
  { key: "legacy", path: "/legacy", num: "02", image: "/assets/estate-lakeside.webp" },
  { key: "masterplan", path: "/masterplan", num: "03", image: "/assets/project-aerial.webp" },
  { key: "collections", path: "/collections", num: "04", image: "/assets/creston-i-exterior.jpg" },
  { key: "lifestyles", path: "/lifestyles", num: "05", image: "/assets/type-a-photo-pool.webp" },
  { key: "location", path: "/location", num: "06", image: "/assets/estate-lake.webp" },
];

// Mobile-only destinations retain their publication gate in MenuOverlay.
export const MOBILE_NAV = [
  ...PRIMARY_NAV,
  { key: "journal", path: "/journal", num: "07", image: "/media/journal-hero.jpg" },
  { key: "enquiry", path: "/enquiry", num: "08", image: "/assets/enquiry-gate-hero.jpg" },
];

// Menu and cross-page destinations in reading order; numbers match each page's eyebrow.
export const SECTIONS = [
  { key: "home", path: "/", num: "01", image: "/assets/hero-estate.webp" },
  { key: "legacy", path: "/legacy", num: "02", image: "/assets/estate-lakeside.webp" },
  { key: "masterplan", path: "/masterplan", num: "03", image: "/assets/project-aerial.webp" },
  { key: "collections", path: "/collections", num: "04", image: "/assets/creston-i-exterior.jpg" },
  { key: "lifestyles", path: "/lifestyles", num: "05", image: "/assets/type-a-photo-pool.webp" },
  { key: "location", path: "/location", num: "06", image: "/assets/estate-lake.webp" },
  { key: "enquiry", path: "/enquiry", num: "12", image: "/assets/type-d-photo-arrival.webp" },
];

// Exact six-item footer navigation order mapped to existing internal routes.
export const FOOTER_NAV = [
  { key: "home", path: "/", label: "HOME" },
  { key: "legacy", path: "/legacy", label: "PHILOSOPHY" },
  { key: "masterplan", path: "/masterplan", label: "MASTERPLAN" },
  { key: "collections", path: "/collections", label: "COLLECTIONS" },
  { key: "lifestyles", path: "/lifestyles", label: "LIFESTYLE & GALLERY" },
  { key: "location", path: "/location", label: "LOCATION" },
];

// Earlier addresses, kept working as permanent redirects to their new destinations.
export const MOVED = {
  residences: "/collections",
  amenities: "/lifestyles",
  experience: "/experiences",
  contact: "/enquiry",
};
