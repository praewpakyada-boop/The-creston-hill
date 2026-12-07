export const estate = {
  // VERIFY BEFORE PUBLISH: plot count, zones and plot size must match
  // the land allocation permit scope and the allocated-land area.
  plots: {
    count: 57,
    zones: ['A', 'B', 'C', 'D', 'E-1', 'E-2', 'F', 'G'],
    typicalSize: '~1 rai',
  },
  guidelines: {
    timeframe: '3 years',
    maxHeight: '12 metres',
    siteCoverage: '50 : 50',
    eaveSetback: '4 metres',
    reviewDays: 15,
  },
  references: [
    { slug: 'creston-i', name: 'Creston I', area: 635, storeys: 2 },
    { slug: 'creston-ii', name: 'Creston II', area: 600, storeys: 1 },
    { slug: 'creston-iii', name: 'Creston III', area: 749, storeys: 2 },
    { slug: 'creston-iv', name: 'Creston IV', area: 800, storeys: 2, interiorViewing: true },
  ],
  location: {
    address: '555 Moo 3, Mu Si, Pak Chong, Nakhon Ratchasima 30450',
    distances: [
      { label: 'Don Mueang Airport', value: '155 km' },
      { label: 'Suvarnabhumi Airport', value: '179 km' },
      { label: 'Pak Chong shopping', value: '~20 min' },
      { label: 'Bangkok Hospital Pak Chong', value: '25 min' },
      { label: 'Chokchai Farm', value: '30 min' },
    ],
  },
  hours: 'Open daily, 9:00–17:00. Walk-in visits welcome; guided viewings by confirmed appointment.',
  contact: {
    phone: '+66 80 777 3636',
    email: 'enquiries@crestonhill.com',
  },
  legal: {
    dataController: 'Phu Pob Fa Co., Ltd.',
    pdpa: 'PDPA B.E. 2562',
  },
} as const;

export const CONTACT = {
  phone: estate.contact.phone,
  tel: '+66807773636',
  email: estate.contact.email,
  mapEmbed:
    'https://www.google.com/maps?cid=9309767253081013764&q=The+Creston+Hill,+555,+Mu+Si,+Pak+Chong+District,+Nakhon+Ratchasima+30450&ftid=0x311c33003d2ed6b5:0x8132effdcd753e04&z=15&output=embed',
  googleMaps: 'https://maps.app.goo.gl/6s6pTio4bB73Z5o1A?g_st=ic',
  facebook: 'https://www.facebook.com/share/1DudmdDLYH/?mibextid=wwXIfr',
};

export const IMG = {
  aerial: '/assets/hero-estate.webp',
  // Clean unbranded drone aerial of The Creston Hill valley and central lake.
  estateAerial: '/assets/project-aerial.webp',
  lake: '/assets/estate-lake.webp',
  lakeside: '/assets/estate-lakeside.webp',
  masterplan: '/assets/masterplan.webp',
  dining: '/assets/lifestyle-private-dining.webp',
};

export const ZONES = [
  { key: 'a', label: 'A', range: 'A1–A8' },
  { key: 'b', label: 'B', range: 'B1–B5' },
  { key: 'c', label: 'C', range: 'C1–C5' },
  { key: 'd', label: 'D', range: 'D1–D7' },
  { key: 'e1', label: 'E-1', range: 'E1-1–E1-6' },
  { key: 'e2', label: 'E-2', range: 'E2-1–E2-4' },
  { key: 'f', label: 'F', range: 'F1–F7' },
  { key: 'g', label: 'G', range: 'G1-1–G3-5' },
];

export interface EstatePhotoItem {
  src: string;
  cap: string;
  grade?: string;
  objectPosition?: string;
}

export interface EstateReferenceRecord {
  key: string;
  slug: string;
  roman: string;
  code: string;
  area: number;
  storeys: number;
  masters: number;
  garage: string;
  staff: number;
  exterior: string;
  heroImage: string;
  heroPosition: string;
  video: string;
  renderings: readonly string[];
  photos: readonly EstatePhotoItem[];
}

const photo = (t: string, name: string, cap: string, grade = 'exterior'): EstatePhotoItem => ({
  src: `/assets/type-${t}-photo-${name}.webp`,
  cap,
  grade,
});

export const RESIDENCES: EstateReferenceRecord[] = [
  {
    key: 'a',
    slug: 'creston-i',
    roman: 'I',
    code: '5406',
    area: estate.references[0].area,
    storeys: estate.references[0].storeys,
    masters: 1,
    garage: '2 + 1',
    staff: 1,
    exterior: '/assets/creston-i-exterior.jpg',
    heroImage: '/assets/type-a-photo-exterior.webp',
    heroPosition: '50% 50%',
    video: '/media/creston-i-loop.mp4',
    renderings: ['/assets/type-a-interior-1.webp', '/assets/type-a-interior-2.webp', '/assets/type-a-interior-3.webp'],
    photos: [
      { src: '/assets/creston-i-lakeside-master.jpg', cap: 'lakeside', grade: 'master' },
      { src: '/assets/creston-i-exterior.jpg', cap: 'front', grade: 'exterior' },
      { src: '/assets/creston-i-dusk.jpg', cap: 'dusk', grade: 'exterior' },
      photo('a', 'pavilion', 'pavilion', 'exterior'),
      photo('a', 'pool', 'pool', 'exterior'),
      { src: '/assets/creston-i-living.jpg', cap: 'living', grade: 'interior' },
      { src: '/assets/creston-i-dining.jpg', cap: 'dining', objectPosition: '50% 60%', grade: 'interior' },
      photo('a', 'kitchen', 'kitchen', 'interior'),
      { src: '/assets/creston-i-lounge.jpg', cap: 'lounge', grade: 'interior' },
      { src: '/assets/creston-i-master-bedroom.jpg', cap: 'masterBedroom', grade: 'interior' },
      { src: '/assets/creston-i-master-suite.jpg', cap: 'masterSuite', grade: 'interior' },
      { src: '/assets/creston-i-bedroom-2.jpg', cap: 'guestBedroom', grade: 'interior' },
      { src: '/assets/creston-i-study.jpg', cap: 'study', grade: 'interior' },
      { src: '/assets/creston-i-dressing.jpg', cap: 'dressing', grade: 'interior' },
      { src: '/assets/creston-i-bathroom.jpg', cap: 'bathroom', grade: 'interior' },
    ],
  },
  {
    key: 'b',
    slug: 'creston-ii',
    roman: 'II',
    code: '5405',
    area: estate.references[1].area,
    storeys: estate.references[1].storeys,
    masters: 1,
    garage: '2 + 1',
    staff: 1,
    exterior: '/assets/creston-ii-exterior.jpg',
    heroImage: '/assets/type-b-exterior.webp',
    heroPosition: '50% 12%',
    video: '/media/creston-ii-loop.mp4',
    renderings: ['/assets/type-b-interior-1.webp', '/assets/type-b-interior-2.webp'],
    photos: [{ src: '/assets/creston-ii-exterior.jpg', cap: 'front', grade: 'exterior' }],
  },
  {
    key: 'c',
    slug: 'creston-iii',
    roman: 'III',
    code: '5404',
    area: estate.references[2].area,
    storeys: estate.references[2].storeys,
    masters: 2,
    garage: '2 + 2',
    staff: 2,
    exterior: '/assets/creston-iii-exterior.jpg',
    heroImage: '/assets/creston-iii-exterior.jpg',
    heroPosition: '50% 50%',
    video: '/media/creston-iii-loop.mp4',
    renderings: ['/assets/type-c-interior-1.webp', '/assets/type-c-interior-2.webp', '/assets/type-c-interior-3.webp'],
    photos: [
      { src: '/assets/creston-iii-exterior.jpg', cap: 'front', grade: 'exterior' },
      photo('c', 'lakeside', 'lakeside', 'exterior'),
      photo('c', 'dusk', 'dusk', 'exterior'),
      photo('c', 'pool', 'pool', 'exterior'),
      { src: '/assets/creston-iii-living.jpg', cap: 'living', grade: 'interior' },
      { src: '/assets/creston-iii-dining.jpg', cap: 'dining', objectPosition: '50% 68%', grade: 'interior' },
      { src: '/assets/creston-iii-master-lakeside.jpg', cap: 'lakesideSuite', grade: 'interior' },
      { src: '/assets/creston-iii-master-lower.jpg', cap: 'lowerMaster', grade: 'interior' },
      { src: '/assets/creston-iii-master-upper.jpg', cap: 'upperMaster', grade: 'interior' },
      { src: '/assets/creston-iii-bedroom.jpg', cap: 'guestBedroom', grade: 'interior' },
      { src: '/assets/creston-iii-staircase.jpg', cap: 'staircase', objectPosition: '50% 45%', grade: 'interior' },
      { src: '/assets/creston-iii-bathroom.jpg', cap: 'bathroom', grade: 'interior' },
    ],
  },
  {
    key: 'd',
    slug: 'creston-iv',
    roman: 'IV',
    code: '5403',
    area: estate.references[3].area,
    storeys: estate.references[3].storeys,
    masters: 2,
    garage: '3 + 2',
    staff: 2,
    exterior: '/assets/creston-iv-exterior.jpg',
    heroImage: '/assets/creston-iv-foyer-real.webp',
    heroPosition: '50% 0%',
    video: '/media/creston-iv-loop.mp4',
    renderings: ['/assets/type-d-interior-1.webp', '/assets/type-d-interior-2.webp', '/assets/type-d-interior-3.webp'],
    photos: [
      { src: '/assets/creston-iv-lakeside-master.jpg', cap: 'lakeside', grade: 'master' },
      { src: '/assets/creston-iv-pool-terrace-master.jpg', cap: 'pool', grade: 'master' },
      { src: '/assets/creston-iv-turret.webp', cap: 'arrival', grade: 'exterior' },
      { src: '/assets/creston-iv-exterior.jpg', cap: 'front', grade: 'exterior' },
      { src: '/assets/creston-iv-garden.webp', cap: 'garden', grade: 'exterior' },
      { src: '/assets/creston-iv-pergola.webp', cap: 'pavilion', grade: 'exterior' },
      { src: '/assets/creston-iv-foyer-real.webp', cap: 'foyer', grade: 'interior' },
      { src: '/assets/creston-iv-staircase.webp', cap: 'staircase', objectPosition: '50% 48%', grade: 'interior' },
      { src: '/assets/creston-iv-living-hall.webp', cap: 'living', grade: 'interior' },
      { src: '/assets/creston-iv-living-salon.webp', cap: 'lounge', grade: 'interior' },
      { src: '/assets/creston-iv-dining.webp', cap: 'dining', objectPosition: '50% 56%', grade: 'interior' },
      { src: '/assets/creston-iv-kitchen.webp', cap: 'kitchen', grade: 'interior' },
      { src: '/assets/creston-iv-master-bedroom.jpg', cap: 'masterBedroom', grade: 'interior' },
      { src: '/assets/creston-iv-bedroom.jpg', cap: 'guestBedroom', grade: 'interior' },
      { src: '/assets/creston-iv-bathroom.jpg', cap: 'bathroom', grade: 'interior' },
    ],
  },
];

export const resolveResidence = (keyOrSlug?: string | null): EstateReferenceRecord | undefined => {
  if (!keyOrSlug) return undefined;
  const normalized = String(keyOrSlug).toLowerCase();
  return RESIDENCES.find((r) => r.key === normalized || r.slug === normalized);
};

export const coverOf = (r: EstateReferenceRecord): { src: string; rendering: boolean } =>
  r.photos.length ? { src: r.photos[0].src, rendering: false } : { src: r.exterior, rendering: true };
