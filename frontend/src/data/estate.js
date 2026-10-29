// Language-neutral estate data. Every figure here is taken from the developer's
// archive material (brochures, masterplan) or the estate's own contact
// details; see docs/CONTENT_REVIEW.md for sources and items awaiting approval.

export const CONTACT = {
  phone: "080 777 3636",
  tel: "+66807773636",
  email: "info@thecrestonhill.com",
  // Area search only: no verified visitor entrance is published, so neither link drops a pin or plans a route.
  maps: "https://www.google.com/maps/search/?api=1&query=Mu%20Si%2C%20Pak%20Chong%2C%20Nakhon%20Ratchasima",
  mapEmbed: "https://www.google.com/maps?q=Mu%20Si,%20Pak%20Chong%20District,%20Nakhon%20Ratchasima&output=embed",
  facebook: "https://www.facebook.com/share/1CL4gweMe2/",
};

// Official channels of the partnered development, as printed on its own estate signage.
export const BANYAN = {
  web: "https://www.banyantreeresidencescrestonhill.com",
  webLabel: "banyantreeresidencescrestonhill.com",
  email: "info@banyantreeresidencescrestonhill.com",
  phone: "+66 (0)2 096 6454",
  tel: "+6620966454",
};

export const IMG = {
  aerial: "/assets/hero-estate.webp",
  // The same visualisation without the champagne outline, for the homepage.
  aerialClean: "/assets/estate-aerial-clean.webp",
  // Illustrative aerial visualisation supplied by the owner, with destination labels.
  estateAerial: "/assets/estate-aerial.webp",
  lake: "/assets/estate-lake.webp",
  lakeside: "/assets/estate-lakeside.webp",
  // DJI_0179: the original aerial photograph of the estate, for Estate Legacy. Not to be altered.
  legacy: "/assets/estate-legacy.webp",
  masterplan: "/assets/masterplan.webp",
  dining: "/assets/lifestyle-private-dining.webp",
};

export const ESTATE_FACTS = {
  rai: "≈200",
  plots: 57,
  zones: 8,
  types: 4,
};

// Zones and plot labels as printed on the archive masterplan (57 plots in total).
export const ZONES = [
  { key: "a", label: "A", plots: 8, range: "A1–A8" },
  { key: "b", label: "B", plots: 5, range: "B1–B5" },
  { key: "c", label: "C", plots: 5, range: "C1–C5" },
  { key: "d", label: "D", plots: 7, range: "D1–D7" },
  { key: "e1", label: "E-1", plots: 6, range: "E1-1–E1-6" },
  { key: "e2", label: "E-2", plots: 4, range: "E2-1–E2-4" },
  { key: "f", label: "F", plots: 7, range: "F1–F7" },
  { key: "g", label: "G", plots: 15, range: "G1-1–G3-5" },
];

const photo = (t, name, cap) => ({ src: `/assets/type-${t}-photo-${name}.webp`, cap });

export const RESIDENCES = [
  {
    key: "a",
    code: "5406",
    area: 635,
    storeys: 2,
    masters: 1,
    garage: "2 + 1",
    staff: 1,
    exterior: "/assets/type-a-exterior.webp",
    renderings: ["/assets/type-a-interior-1.webp", "/assets/type-a-interior-2.webp", "/assets/type-a-interior-3.webp"],
    photos: [
      photo("a", "exterior", "front"),
      photo("a", "lakeside", "lakeside"),
      photo("a", "pool", "pool"),
      photo("a", "pavilion", "pavilion"),
      photo("a", "living", "living"),
      photo("a", "kitchen", "kitchen"),
      photo("a", "bedroom-1", "bedroom"),
      photo("a", "bedroom-2", "bedroom"),
      photo("a", "bathroom", "bathroom"),
    ],
  },
  {
    key: "b",
    code: "5405",
    area: 600,
    storeys: 1,
    masters: 1,
    garage: "2 + 1",
    staff: 1,
    exterior: "/assets/type-b-exterior.webp",
    renderings: ["/assets/type-b-interior-1.webp", "/assets/type-b-interior-2.webp"],
    photos: [],
  },
  {
    key: "c",
    code: "5404",
    area: 749,
    storeys: 2,
    masters: 2,
    garage: "2 + 2",
    staff: 2,
    exterior: "/assets/type-c-exterior.webp",
    renderings: ["/assets/type-c-interior-1.webp", "/assets/type-c-interior-2.webp", "/assets/type-c-interior-3.webp"],
    photos: [
      photo("c", "exterior", "front"),
      photo("c", "lakeside", "lakeside"),
      photo("c", "dusk", "dusk"),
      photo("c", "pool", "pool"),
      photo("c", "living-dining", "livingDining"),
      photo("c", "bedroom-1", "bedroom"),
      photo("c", "bedroom-2", "bedroom"),
      photo("c", "bedroom-3", "twin"),
      photo("c", "bathroom", "bathroom"),
    ],
  },
  {
    key: "d",
    code: "5403",
    area: 800,
    storeys: 2,
    masters: 2,
    garage: "3 + 2",
    staff: 2,
    exterior: "/assets/type-d-exterior.webp",
    renderings: ["/assets/type-d-interior-1.webp", "/assets/type-d-interior-2.webp", "/assets/type-d-interior-3.webp"],
    photos: [
      photo("d", "exterior", "front"),
      photo("d", "arrival", "arrival"),
      photo("d", "rear", "garden"),
      photo("d", "living", "living"),
      photo("d", "dining", "dining"),
      photo("d", "family", "family"),
      photo("d", "bedroom", "bedroom"),
    ],
  },
];

// Verified 3D / 360° experiences per architectural reference. A reference stays gated (null) until
// an authentic capture has been supplied and approved; nothing is simulated in the meantime.
// When one is approved, set { url, kind: "3d" | "360", source } for that reference only.
export const EXPERIENCE_3D = { a: null, b: null, c: null, d: null };

// Cover image for a type: a photograph of a completed residence where one exists.
export const coverOf = (r) => (r.photos.length ? { src: r.photos[0].src, rendering: false } : { src: r.exterior, rendering: true });
