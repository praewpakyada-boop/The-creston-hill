// Language-neutral estate data. Every figure here is taken from the developer's
// archive material (brochures, masterplan) or the estate's own contact
// details; see docs/CONTENT_REVIEW.md for sources and items awaiting approval.

export const CONTACT = {
  phone: "+66 80 777 3636",
  tel: "+66807773636",
  email: "enquiries@crestonhill.com",
  mapEmbed: "https://www.google.com/maps?cid=9309767253081013764&q=The+Creston+Hill,+555,+Mu+Si,+Pak+Chong+District,+Nakhon+Ratchasima+30450&ftid=0x311c33003d2ed6b5:0x8132effdcd753e04&z=15&output=embed",
  googleMaps: "https://maps.app.goo.gl/6s6pTio4bB73Z5o1A?g_st=ic",
  facebook: "https://www.facebook.com/share/1DudmdDLYH/?mibextid=wwXIfr",
};

export const IMG = {
  aerial: "/assets/hero-estate.webp",
  // Clean unbranded drone aerial of The Creston Hill valley and central lagoon.
  estateAerial: "/assets/project-aerial.webp",
  lake: "/assets/estate-lake.webp",
  lakeside: "/assets/estate-lakeside.webp",
  masterplan: "/assets/masterplan.webp",
  dining: "/assets/lifestyle-private-dining.webp",
};

// Zones and plot labels as printed on the archive masterplan. Plot counts are not published:
// historical documents disagree, see docs/CONTENT_REVIEW.md.
export const ZONES = [
  { key: "a", label: "A", range: "A1–A8" },
  { key: "b", label: "B", range: "B1–B5" },
  { key: "c", label: "C", range: "C1–C5" },
  { key: "d", label: "D", range: "D1–D7" },
  { key: "e1", label: "E-1", range: "E1-1–E1-6" },
  { key: "e2", label: "E-2", range: "E2-1–E2-4" },
  { key: "f", label: "F", range: "F1–F7" },
  { key: "g", label: "G", range: "G1-1–G3-5" },
];

const photo = (t, name, cap) => ({ src: `/assets/type-${t}-photo-${name}.webp`, cap });

export const RESIDENCES = [
  {
    key: "a",
    slug: "creston-i",
    roman: "I",
    code: "5406",
    area: 635,
    storeys: 2,
    masters: 1,
    garage: "2 + 1",
    staff: 1,
    exterior: "/assets/creston-i-exterior.jpg",
    heroImage: "/assets/type-a-photo-exterior.webp",
    heroPosition: "50% 50%",
    video: "/media/creston-i-loop.mp4",
    renderings: ["/assets/type-a-interior-1.webp", "/assets/type-a-interior-2.webp", "/assets/type-a-interior-3.webp"],
    // Gallery sequence follows Place -> House -> Detail (Lakeside -> Dusk Light -> Pavilion -> Identity Shot: Pool Terrace -> Gathering -> Suites & Detail).
    photos: [
      { src: "/assets/creston-i-exterior.jpg", cap: "front" },
      photo("a", "lakeside", "lakeside"),
      { src: "/assets/creston-i-dusk.jpg", cap: "dusk" },
      photo("a", "pavilion", "pavilion"),
      photo("a", "pool", "pool"), // Identity Shot: Rear terrace connecting directly to the pool
      { src: "/assets/creston-i-living.jpg", cap: "living" },
      { src: "/assets/creston-i-dining.jpg", cap: "dining", objectPosition: "50% 60%" },
      photo("a", "kitchen", "kitchen"),
      { src: "/assets/creston-i-lounge.jpg", cap: "lounge" },
      { src: "/assets/creston-i-master-bedroom.jpg", cap: "masterBedroom" },
      { src: "/assets/creston-i-master-suite.jpg", cap: "masterSuite" },
      { src: "/assets/creston-i-bedroom-2.jpg", cap: "guestBedroom" },
      { src: "/assets/creston-i-study.jpg", cap: "study" },
      { src: "/assets/creston-i-dressing.jpg", cap: "dressing" },
      { src: "/assets/creston-i-bathroom.jpg", cap: "bathroom" },
    ],
  },
  {
    key: "b",
    slug: "creston-ii",
    roman: "II",
    code: "5405",
    area: 600,
    storeys: 1,
    masters: 1,
    garage: "2 + 1",
    staff: 1,
    exterior: "/assets/creston-ii-exterior.jpg",
    heroImage: "/assets/type-b-exterior.webp",
    heroPosition: "50% 12%",
    video: "/media/creston-ii-loop.mp4",
    renderings: ["/assets/type-b-interior-1.webp", "/assets/type-b-interior-2.webp"],
    photos: [
      { src: "/assets/creston-ii-exterior.jpg", cap: "front" },
    ],
  },
  {
    key: "c",
    slug: "creston-iii",
    roman: "III",
    code: "5404",
    area: 749,
    storeys: 2,
    masters: 2,
    garage: "2 + 2",
    staff: 2,
    exterior: "/assets/creston-iii-exterior.jpg",
    heroImage: "/assets/creston-iii-exterior.jpg",
    heroPosition: "50% 50%",
    video: "/media/creston-iii-loop.mp4",
    renderings: ["/assets/type-c-interior-1.webp", "/assets/type-c-interior-2.webp", "/assets/type-c-interior-3.webp"],
    // Gallery sequence follows Place -> House -> Detail (distant valley/dusk -> pool threshold -> gathering -> suites -> staircase/material detail).
    photos: [
      { src: "/assets/creston-iii-exterior.jpg", cap: "front" },
      photo("c", "lakeside", "lakeside"),
      photo("c", "dusk", "dusk"),
      photo("c", "pool", "pool"),
      { src: "/assets/creston-iii-living.jpg", cap: "living" },
      { src: "/assets/creston-iii-dining.jpg", cap: "dining", objectPosition: "50% 68%" },
      { src: "/assets/creston-iii-master-lakeside.jpg", cap: "lakesideSuite" },
      { src: "/assets/creston-iii-master-lower.jpg", cap: "lowerMaster" },
      { src: "/assets/creston-iii-master-upper.jpg", cap: "upperMaster" },
      { src: "/assets/creston-iii-bedroom.jpg", cap: "guestBedroom" },
      { src: "/assets/creston-iii-staircase.jpg", cap: "staircase", objectPosition: "50% 45%" },
      { src: "/assets/creston-iii-staircase-gallery.jpg", cap: "staircaseGallery", objectPosition: "50% 58%" },
      { src: "/assets/creston-iii-bathroom.jpg", cap: "bathroom" },
    ],
  },
  {
    key: "d",
    slug: "creston-iv",
    roman: "IV",
    code: "5403",
    area: 800,
    storeys: 2,
    masters: 2,
    garage: "3 + 2",
    staff: 2,
    exterior: "/assets/creston-iv-exterior.jpg",
    heroImage: "/assets/creston-iv-foyer.jpg",
    heroPosition: "50% 0%",
    video: "/media/creston-iv-loop.mp4",
    renderings: ["/assets/type-d-interior-1.webp", "/assets/type-d-interior-2.webp", "/assets/type-d-interior-3.webp"],
    // Gallery sequence follows Place -> Architecture -> Outdoor Threshold -> Gathering -> Suites (15 curated plates = 5 balanced rows of 3).
    photos: [
      { src: "/assets/creston-iv-exterior.jpg", cap: "front" },
      { src: "/assets/creston-iv-turret.webp", cap: "arrival" },
      { src: "/assets/creston-iv-garden.webp", cap: "garden" },
      { src: "/assets/creston-iv-rear-pool.webp", cap: "pool" },
      { src: "/assets/creston-iv-pergola.webp", cap: "pavilion" },
      { src: "/assets/creston-iv-pool-tree.webp", cap: "pool" },
      { src: "/assets/creston-iv-foyer-real.webp", cap: "foyer" },
      { src: "/assets/creston-iv-staircase.webp", cap: "staircase", objectPosition: "50% 48%" },
      { src: "/assets/creston-iv-living-hall.webp", cap: "living" },
      { src: "/assets/creston-iv-living-salon.webp", cap: "lounge" },
      { src: "/assets/creston-iv-dining.webp", cap: "dining", objectPosition: "50% 56%" },
      { src: "/assets/creston-iv-kitchen.webp", cap: "kitchen" },
      { src: "/assets/creston-iv-master-bedroom.jpg", cap: "masterBedroom" },
      { src: "/assets/creston-iv-bedroom.jpg", cap: "guestBedroom" },
      { src: "/assets/creston-iv-bathroom.jpg", cap: "bathroom" },
    ],
  },
];

// Resolves either Roman slug ("creston-i") or legacy letter key ("a") to a residence record.
export const resolveResidence = (keyOrSlug) => {
  if (!keyOrSlug) return undefined;
  const normalized = String(keyOrSlug).toLowerCase();
  return RESIDENCES.find((r) => r.key === normalized || r.slug === normalized);
};

// Cover image for a type: a photograph of a completed residence where one exists.
export const coverOf = (r) => (r.photos.length ? { src: r.photos[0].src, rendering: false } : { src: r.exterior, rendering: true });
