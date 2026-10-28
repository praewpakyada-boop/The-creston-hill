// The seven destinations of the site, in reading order; numbers match each page's eyebrow.
export const SECTIONS = [
  { key: "legacy", path: "/legacy", num: "01", image: "/assets/estate-lakeside.webp" },
  { key: "masterplan", path: "/masterplan", num: "02", image: "/assets/estate-aerial.webp" },
  { key: "collections", path: "/collections", num: "03", image: "/assets/type-a-photo-exterior.webp" },
  { key: "experiences", path: "/experiences", num: "04", image: "/assets/type-c-photo-dusk.webp" },
  { key: "lifestyles", path: "/lifestyles", num: "05", image: "/assets/type-a-photo-pool.webp" },
  { key: "location", path: "/location", num: "06", image: "/assets/estate-lake.webp" },
  { key: "enquiry", path: "/enquiry", num: "07", image: "/assets/type-d-photo-arrival.webp" },
];

// Earlier addresses, kept working as permanent redirects to their new destinations.
export const MOVED = {
  estate: "/legacy",
  residences: "/collections",
  amenities: "/lifestyles",
  experience: "/experiences",
  contact: "/enquiry",
};
