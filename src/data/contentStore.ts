import type { Locale } from "@/content/registry";
import {
  CONTACT as RAW_CONTACT,
  IMG as RAW_IMG,
  RESIDENCES as RAW_RESIDENCES,
  ZONES as RAW_ZONES,
  coverOf as rawCoverOf,
  resolveResidence as rawResolveResidence,
} from "@/data/estate";
import type {
  ChapterNavItem,
  CollectionsPageContent,
  ContactRecord,
  EstateImageRegistry,
  HomePageContent,
  LegacyPageContent,
  LifestylesPageContent,
  LocalizedList,
  LocalizedText,
  LocationPageContent,
  MasterplanZone,
  PageHeroContent,
  ResidenceCover,
  ResidenceRecord,
  ResolvedChapterNavItem,
  ResolvedDirectoryLinkItem,
  ResolvedDistanceLedgerItem,
  ResolvedEditorialFeatureCard,
  ResolvedGalleryFilterTab,
  ResolvedLegacyPillar,
  ResolvedLifestyleGalleryPlate,
  ResolvedLifestyleMoment,
  ResolvedMaterialPlate,
  ResolvedPageHeroContent,
  ResolvedResponsibilityCharterCard,
  ResolvedTravelNoteItem,
  RouteLabelRule,
  SiteContentBundle,
} from "@/types/content";

/* -------------------------------------------------------------------------- */
/* Typed Estate Domain Re-Exports                                             */
/* -------------------------------------------------------------------------- */

export const CONTACT: ContactRecord = RAW_CONTACT;
export const IMG: EstateImageRegistry = RAW_IMG;
export const ZONES: readonly MasterplanZone[] = RAW_ZONES;
export const RESIDENCES: readonly ResidenceRecord[] = RAW_RESIDENCES as readonly ResidenceRecord[];

export function resolveResidence(keyOrSlug: string | undefined): ResidenceRecord | undefined {
  return rawResolveResidence(keyOrSlug) as ResidenceRecord | undefined;
}

export function coverOf(residence: ResidenceRecord): ResidenceCover {
  return rawCoverOf(residence) as ResidenceCover;
}

/* -------------------------------------------------------------------------- */
/* Centralized Verified Media Asset Registry                                  */
/* -------------------------------------------------------------------------- */

export const MEDIA_ASSETS = {
  homeEstatePlateVideo: "/media/home-estate-plate.mp4",
  homeEstatePlatePoster: "/assets/estate-valley-sunset.jpg",
  widerValleyVideo: "/media/masterplan-waterfall-interlude.mp4",
  widerValleyPoster: "/assets/valley-waterfall-poster.jpg?v=5",
  materialTimber: "/assets/home-mat-01-timber.jpg",
  materialStone: "/assets/home-mat-02-stone.jpg",
  materialJoinery: "/assets/home-mat-03-joinery.jpg",
  legacyMetaImage: "/assets/creston-iv-veranda.jpg",
  legacyPillar1Video: "/media/philosophy-pillar-1.mov",
  legacyPillar1Poster: "/assets/estate-valley-sunset.jpg",
  legacyPillar2Video: "/media/philosophy-pillar-2.mov",
  legacyPillar2Poster: "/assets/estate-lakeside.webp",
  legacyPillar3Video: "/media/pillar-3-american-contemporary.mp4?v=2",
  legacyPillar3Poster: "/assets/pillar-3-poster.jpg?v=2",
  legacyInterludeVideo: "/media/philosophy-hero.mp4?v=4",
  legacyInterludePoster: "/media/philosophy-hero-poster.jpg?v=4",
  lifestylesHeroVideo: "/assets/creston-iv-veranda.jpg",
  lifestylesHeroPoster: "/assets/creston-iv-veranda.jpg",
  lifestylesMetaImage: "/assets/estate-lakeside.webp",
  locationHeroVideo: "/media/land-valley-reel.mp4",
  locationHeroPoster: "/assets/location-gate-poster.jpg",
  collectionsHeroVideo: "/media/collections-hero.mp4",
  collectionsHeroPoster: "/media/collections-hero.jpg",
} as const;

/* -------------------------------------------------------------------------- */
/* Home Page Centralized Bilingual Content                                    */
/* -------------------------------------------------------------------------- */

export const HOME_CONTENT: HomePageContent = {
  chapters: [
    { id: "hero-top", label: { en: "Estate", th: "หน้าแรก" } },
    { id: "statement", label: { en: "Statement", th: "แนวคิด" } },
    { id: "vision", label: { en: "The Land", th: "ที่ดิน" } },
    { id: "legacy", label: { en: "The Wider Valley", th: "หุบเขาเขาใหญ่" } },
    { id: "materiality", label: { en: "Materiality", th: "วัสดุ" } },
    { id: "architectural-references", label: { en: "Architecture", th: "สถาปัตยกรรม" } },
  ],
  editorialQuote: {
    en: "“Where the quiet horizon of Khao Yai meets architecture shaped to belong for generations.”",
    th: "“พื้นที่แห่งความสงบกลางหุบเขาเขาใหญ่ ที่สถาปัตยกรรมและธรรมชาติเติบโตเคียงข้างกันข้ามรุ่น”",
  },
  quoteAttribution: {
    en: "THE CRESTON HILL · KHAO YAI",
    th: "เดอะ เครสตัน ฮิลล์ · เขาใหญ่",
  },
  estatePlate: {
    kind: "video",
    slotId: "home.estate.photograph",
    src: MEDIA_ASSETS.homeEstatePlateVideo,
    poster: MEDIA_ASSETS.homeEstatePlatePoster,
    objectPosition: "50% 54%",
    alt: {
      en: "The Creston Hill valley estate at golden hour in Khao Yai",
      th: "ทัศนียภาพหุบเขา เดอะ เครสตัน ฮิลล์ เขาใหญ่ ยามแสงเย็น",
    },
  },
  landSection: {
    eyebrow: { en: "01 · THE LAND", th: "01 · ที่ดินและการออกแบบ" },
    titleEnLead: "The Land.",
    titleEnEmphasis: "Your Home.",
    titleThLines: ["ที่ดินสำหรับ", "บ้านที่อยากสร้าง"],
    body: {
      en: "Explore the setting, elevation and valley views before planning your own home in Khao Yai. Private land plots guided by one cohesive American Contemporary language.",
      th: "ทำความรู้จักพื้นที่ มุมมอง และบรรยากาศรอบโครงการ ก่อนวางแผนสร้างบ้านในเขาใหญ่ ที่ดินแต่ละแปลงวางผังตามแนวเนินเขาภายใต้กรอบสถาปัตยกรรมอเมริกัน คอนเทมโพรารีที่กลมกลืนกัน",
    },
    primaryCta: { en: "DISCOVER THE LAND →", th: "ดูรายละเอียดที่ดิน →" },
    primaryPath: "/collections/land",
    secondaryCta: { en: "VIEW THE MASTERPLAN →", th: "ดูผังแม่บทโครงการ →" },
    secondaryPath: "/masterplan",
  },
  directory: {
    heading: {
      en: "THE CRESTON HILL · INDEX",
      th: "เดอะ เครสตัน ฮิลล์ · สารบัญโครงการ",
    },
    items: [
      { path: "/legacy", label: { en: "PHILOSOPHY", th: "แนวคิดและปรัชญา" }, previewImage: "/assets/estate-lakeside.webp" },
      { path: "/masterplan", label: { en: "MASTERPLAN", th: "ผังแม่บทโครงการ" }, previewImage: "/assets/project-aerial.webp" },
      { path: "/collections/land", label: { en: "LAND COLLECTION", th: "ที่ดินในหุบเขา" }, previewImage: "/assets/estate-valley-sunset.jpg" },
      { path: "/collections", label: { en: "CRESTON I–IV", th: "แบบอ้างอิง Creston I–IV" }, previewImage: "/assets/creston-i-exterior.jpg" },
      { path: "/legacy#architectural-language", label: { en: "ARCHITECTURAL LANGUAGE", th: "ภาษาสถาปัตยกรรม" }, previewImage: "/assets/creston-iv-pergola.webp" },
      { path: "/location", label: { en: "LOCATION", th: "ทำเลและการเดินทาง" }, previewImage: "/assets/estate-lake.webp" },
      { path: "/enquiry?interest=viewing", label: { en: "ENQUIRE", th: "สอบถามข้อมูล" }, previewImage: "/assets/enquiry-gate-hero.jpg" },
    ],
  },
  brandIntro: {
    quote: {
      en: "A home begins long before its foundations are laid — with an understanding of the land and the life that will unfold there.",
      th: "บ้านหนึ่งหลังเริ่มต้นขึ้นก่อนลงเสาเข็ม — จากความเข้าใจในผืนดิน แสงธรรมชาติ และวิถีชีวิตที่อยากใช้ในแต่ละวัน",
    },
    body: {
      en: "Every residence is shaped within one unified American Contemporary architectural theme, protecting the stillness, horizon, and enduring value of the entire valley.",
      th: "บ้านทุกหลังออกแบบภายใต้ธีมและแนวทางสถาปัตยกรรม American Contemporary เดียวกัน เพื่อรักษาทัศนียภาพและบรรยากาศสงบของทั้งหุบเขาเขาใหญ่",
    },
  },
  widerValley: {
    media: {
      kind: "video",
      src: MEDIA_ASSETS.widerValleyVideo,
      poster: MEDIA_ASSETS.widerValleyPoster,
      alt: {
        en: "Golden morning light over the valley lake and ridges at The Creston Hill, Khao Yai",
        th: "แสงแดดยามเช้าและหุบเขาเขาใหญ่ ณ เดอะ เครสตัน ฮิลล์",
      },
    },
  },
  materiality: {
    eyebrow: { en: "03 · MATERIALITY", th: "03 · วัสดุและรายละเอียด" },
    headingLines: {
      en: ["Material, Form", "and Detail"],
      th: ["วัสดุ รูปทรง", "และรายละเอียด"],
    },
    ctaLabel: {
      en: "ARCHITECTURAL LANGUAGE →",
      th: "ภาษาสถาปัตยกรรม →",
    },
    ctaPath: "/legacy#architectural-language",
    plates: [
      {
        id: "timber",
        title: { en: "Timber", th: "งานไม้และฝ้าคานไม้" },
        copy: {
          en: "Warm walnut ceilings, exposed timber beams and tailored joinery crafted to endure.",
          th: "ฝ้าและคานไม้วอลนัทโทนอบอุ่น พร้อมงานเข้าไม้ประณีตที่ออกแบบเพื่อความงามอันยืนยาว",
        },
        image: {
          kind: "image",
          src: MEDIA_ASSETS.materialTimber,
          grade: "master",
          alt: {
            en: "Warm walnut timber ceiling beams, wooden blinds and bronze chandelier in a double-height residence at The Creston Hill, Khao Yai",
            th: "ฝ้าและคานไม้วอลนัทโทนอบอุ่น โคมไฟแชนเดอเลียร์สีบรอนซ์ และมู่ลี่ไม้ภายในบ้าน ณ เดอะ เครสตัน ฮิลล์ เขาใหญ่",
          },
        },
      },
      {
        id: "stone-masonry",
        title: { en: "Stone &\nMasonry", th: "หินธรรมชาติ\nและงานก่อ" },
        copy: {
          en: "Hand-laid natural stone, carved limestone surrounds and warm bronze lantern light.",
          th: "แนวหินธรรมชาติเรียงด้วยมือ กรอบหน้าต่างหินปูน และโคมไฟสีบรอนซ์ที่หยั่งรากในเขาใหญ่",
        },
        image: {
          kind: "image",
          src: MEDIA_ASSETS.materialStone,
          grade: "master",
          alt: {
            en: "Natural stone masonry facade, carved limestone window frame, bronze lantern and golden hour garden at The Creston Hill, Khao Yai",
            th: "ผนังหินธรรมชาติ กรอบหน้าต่างหินปูน และโคมไฟสีบรอนซ์ยามแสงเย็น ณ เดอะ เครสตัน ฮิลล์ เขาใหญ่",
          },
        },
      },
      {
        id: "joinery-detail",
        title: { en: "Joinery &\nDetail", th: "งานเข้าไม้\nและรายละเอียด" },
        copy: {
          en: "Precision walnut panelling meeting dressed sandstone and sunlit Khao Yai views.",
          th: "รอยต่ออันประณีตระหว่างผนังไม้วอลนัท หินธรรมชาติ และกรอบหน้าต่างไม้ที่เปิดรับวิวเขาใหญ่",
        },
        image: {
          kind: "image",
          src: MEDIA_ASSETS.materialJoinery,
          grade: "master",
          alt: {
            en: "Close-up of precision walnut timber panelling, dressed sandstone reveal and sunlit wooden window overlooking green Khao Yai hills",
            th: "รายละเอียดรอยต่อผนังไม้วอลนัท หินธรรมชาติ และกรอบหน้าต่างไม้เปิดรับวิวทิวเขาเขาใหญ่",
          },
        },
      },
    ],
  },
  architecture: {
    eyebrow: { en: "04 · ARCHITECTURE", th: "04 · แนวทางสถาปัตยกรรม" },
    titleEnLead: "Four Perspectives",
    titleEnEmphasis: "on Home.",
    titleTh: "บ้านสี่หลัง สี่แนวทางการออกแบบ",
  },
};

/* -------------------------------------------------------------------------- */
/* Legacy / Philosophy Page Centralized Bilingual Content                     */
/* -------------------------------------------------------------------------- */

export const LEGACY_CONTENT: LegacyPageContent = {
  metaImage: MEDIA_ASSETS.legacyMetaImage,
  chapterNavAriaLabel: { en: "Philosophy chapters", th: "หมวดปรัชญา" },
  chapterNav: [
    { id: "pillar-1", label: { en: "I · LAND", th: "I · ที่ดิน" } },
    { id: "pillar-2", label: { en: "II · GUIDELINES", th: "II · ข้อกำหนด" } },
    { id: "pillar-3", label: { en: "III · AMERICAN CONTEMPORARY", th: "III · AMERICAN CONTEMPORARY" } },
    { id: "architectural-language", label: { en: "ARCHITECTURAL LANGUAGE", th: "ภาษาสถาปัตยกรรม" } },
  ],
  railChapters: [
    { id: "legacy-top", label: { en: "The Legacy", th: "เรื่องราว" } },
    { id: "pillar-1", label: { en: "The Land", th: "ผืนดิน" } },
    { id: "pillar-2", label: { en: "Guidelines", th: "ข้อกำหนด" } },
    { id: "pillar-3", label: { en: "American Contemporary", th: "American Contemporary" } },
    { id: "our-role", label: { en: "Our Role", th: "บทบาทของเรา" } },
    { id: "architectural-language", label: { en: "Architecture", th: "ภาษาสถาปัตยกรรม" } },
  ],
  monographEnEyebrow: "PHILOSOPHY OF A LIVING LEGACY",
  monographTitle: {
    en: "Philosophy of a Living Legacy",
    th: "ปรัชญาแห่งมรดกที่มีชีวิต",
  },
  pillars: [
    {
      id: "pillar-1",
      roman: "I",
      slotId: "philosophy.pillar-1",
      lines: {
        en: ["The Land", "Leads."],
        th: ["ผืนดิน", "เป็นผู้กำหนด"],
      },
      body: {
        en: "Each plot follows the valley’s natural slopes, opening towards views and daylight. Internal lanes and utilities sit quietly within the landscape.",
        th: "แต่ละแปลงวางตามแนวลาดธรรมชาติของหุบเขา เปิดรับทิวทัศน์และแสงธรรมชาติ ถนนภายในและระบบสาธารณูปโภคแฝงตัวอย่างกลมกลืนกับภูมิทัศน์",
      },
      tags: {
        en: ["Valley", "Contours", "Ridges"],
        th: ["หุบเขา", "แนวลาด", "สันเขา"],
      },
      media: {
        kind: "video",
        slotId: "philosophy.pillar-1",
        src: MEDIA_ASSETS.legacyPillar1Video,
        poster: MEDIA_ASSETS.legacyPillar1Poster,
        alt: { en: "The Land Leads.", th: "ผืนดิน เป็นผู้กำหนด" },
      },
      imgLeft: false,
    },
    {
      id: "pillar-2",
      roman: "II",
      slotId: "philosophy.pillar-2",
      lines: {
        en: ["Guidelines,", "Not Templates."],
        th: ["ข้อกำหนด", "ไม่ใช่แบบสำเร็จรูป"],
      },
      body: {
        en: "Our completed reference residences illustrate the proportion and warmth suited to this valley. You are free to appoint your own architect and builder, while every home honours one shared American Contemporary theme—preserving the visual harmony and enduring beauty of the entire estate.",
        th: "บ้านตัวอย่างที่สร้างเสร็จสมบูรณ์ของเราถ่ายทอดสัดส่วนและความอบอุ่นที่เหมาะสมกับผืนหุบเขาแห่งนี้ คุณมีอิสระในการเลือกสถาปนิกและผู้รับเหมาก่อสร้างด้วยตนเอง ภายใต้กรอบภาษาสถาปัตยกรรม American Contemporary เดียวกัน เพื่อรักษาความงดงามและความกลมกลืนของภาพรวมโครงการให้ยืนยาว",
      },
      tags: {
        en: ["American Contemporary", "Your Architect & Builder", "Design Review"],
        th: ["American Contemporary", "สถาปนิกและผู้รับเหมาของคุณ", "การพิจารณาแบบ"],
      },
      media: {
        kind: "video",
        slotId: "philosophy.pillar-2",
        src: MEDIA_ASSETS.legacyPillar2Video,
        poster: MEDIA_ASSETS.legacyPillar2Poster,
        alt: { en: "Guidelines, Not Templates.", th: "ข้อกำหนด ไม่ใช่แบบสำเร็จรูป" },
      },
      imgLeft: true,
    },
    {
      id: "pillar-3",
      roman: "III",
      slotId: "philosophy.pillar-3",
      lines: {
        en: ["American Contemporary,", "Built as Your Own."],
        th: ["สถาปัตยกรรม", "American Contemporary"],
      },
      body: {
        en: "Within the estate’s shared American Contemporary framework, the home is entirely yours—with the architect, layout and way of living you choose.",
        th: "ภายใต้ภาษาสถาปัตยกรรมเดียวกัน บ้านทุกหลังยังคงสะท้อนตัวตนของครอบครัว ด้วยสถาปนิก แบบบ้าน และวิถีชีวิตที่คุณเลือกเอง",
      },
      tags: {
        en: ["Low Density", "Privacy", "Permanence"],
        th: ["ความหนาแน่นต่ำ", "ความเป็นส่วนตัว", "ความยั่งยืน"],
      },
      media: {
        kind: "video",
        slotId: "philosophy.pillar-3",
        src: MEDIA_ASSETS.legacyPillar3Video,
        poster: MEDIA_ASSETS.legacyPillar3Poster,
        alt: { en: "American Contemporary, Built as Your Own.", th: "สถาปัตยกรรม American Contemporary" },
      },
      imgLeft: false,
      filterClassName: "brightness-[0.98] contrast-[1.03] saturate-[0.9] sepia-[0.08]",
    },
  ],
  ourRole: {
    dividerLabel: { en: "OUR ROLE", th: "บทบาทของเรา" },
    eyebrow: { en: "STEWARDSHIP CHARTER", th: "พันธสัญญาแห่งการดูแล" },
    heading: {
      en: "We Care for the Valley. The Home Is Yours.",
      th: "เราดูแลโครงการ บ้านเป็นของคุณ",
    },
    estateCard: {
      id: "estate",
      roman: "I",
      badge: { en: "ESTATE STEWARDSHIP", th: "ความรับผิดชอบของโครงการ" },
      title: { en: "The Creston Hill", th: "เดอะ เครสตัน ฮิลล์" },
      items: {
        en: [
          "Develops and holds the masterplanned valley estate",
          "Stewards the masterplan and Estate Design Guidelines",
          "Maintains estate landscaping and shared infrastructure",
        ],
        th: [
          "เป็นเจ้าของและถือครองที่ดินของโครงการ",
          "กำหนดและดูแลผังแม่บทและข้อกำหนดการออกแบบ",
          "ดูแลภูมิทัศน์และสาธารณูปโภคส่วนกลาง",
        ],
      },
    },
    ownerCard: {
      id: "owner",
      roman: "II",
      badge: { en: "LANDOWNER FREEDOM", th: "อิสระของเจ้าของบ้าน" },
      title: { en: "You & Your Team", th: "คุณและทีมของคุณ" },
      items: {
        en: [
          "Select your private land parcel",
          "Appoint your own architect, engineer and contractor",
          "Design your home to your family’s rhythm within the guidelines",
        ],
        th: [
          "เลือกแปลงที่ดินของคุณ",
          "แต่งตั้งสถาปนิก วิศวกร และผู้รับเหมาของคุณเอง",
          "ออกแบบบ้านในแบบที่คุณต้องการ ตามข้อกำหนดการออกแบบ",
        ],
      },
    },
  },
  valleyInterlude: {
    kind: "video",
    src: MEDIA_ASSETS.legacyInterludeVideo,
    poster: MEDIA_ASSETS.legacyInterludePoster,
    playbackRate: 0.45,
    alt: {
      en: "Misty morning light drifting over the Khao Yai forest ridges at The Creston Hill",
      th: "ทิวทัศน์หุบเขาและสายหมอกยามเช้าแห่งเขาใหญ่ ณ เดอะ เครสตัน ฮิลล์",
    },
  },
};

/* -------------------------------------------------------------------------- */
/* Lifestyles & Gallery Page Centralized Bilingual Content                    */
/* -------------------------------------------------------------------------- */

export const LIFESTYLES_CONTENT: LifestylesPageContent = {
  metaImage: MEDIA_ASSETS.lifestylesMetaImage,
  railChapters: [
    { id: "lifestyles-top", label: { en: "Lifestyle", th: "ไลฟ์สไตล์" } },
    { id: "lifestyles-moments", label: { en: "Valley Light", th: "แสงแห่งหุบเขา" } },
  ],
  hero: {
    slotId: "lifestyles.hero",
    media: {
      kind: "image",
      slotId: "lifestyles.hero",
      src: MEDIA_ASSETS.lifestylesHeroPoster,
      objectPosition: "50% 48%",
      alt: {
        en: "Warm daylight timber veranda opening onto the Khao Yai valley at The Creston Hill",
        th: "ระเบียงไม้รับแสงธรรมชาติยามบ่าย เปิดรับวิวหุบเขาเขาใหญ่ ณ เดอะ เครสตัน ฮิลล์",
      },
    },
    eyebrow: { en: "LIFESTYLE & GALLERY", th: "ไลฟ์สไตล์และแกลเลอรี" },
    lines: {
      en: ["A LIFE", "WELL COMPOSED."],
      th: ["วิถีชีวิต", "ที่ร้อยเรียงอย่างลงตัว"],
    },
    scrollCue: {
      label: { en: "DISCOVER", th: "สำรวจเรื่องราว" },
      href: "#lifestyles-moments",
      testid: "lifestyles-hero-scroll",
    },
  },
  momentsDivider: {
    en: "DAYS SET BY THE VALLEY'S LIGHT",
    th: "วันเวลาที่ดำเนินไปตามแสงของหุบเขา",
  },
  triptych: [
    {
      slotId: "lifestyles.triptych.morning",
      title: { en: "MORNING", th: "ยามเช้า" },
      text: {
        en: "Light arrives slowly across the valley, through the mist and over the ridges.",
        th: "แสงแรกค่อย ๆ เคลื่อนผ่านม่านหมอกและแนวสันเขาทั่วหุบเขา",
      },
      image: {
        kind: "image",
        slotId: "lifestyles.triptych.morning",
        src: "/assets/estate-valley-sunset.jpg",
        alt: { en: "MORNING", th: "ยามเช้า" },
      },
    },
    {
      slotId: "lifestyles.triptych.afternoon",
      title: { en: "AFTERNOON", th: "ยามบ่าย" },
      text: {
        en: "Space to walk, to read and to look out across open green land.",
        th: "พื้นที่กว้างสำหรับเดินเล่น อ่านหนังสือ และมองผืนหญ้าเขียวขจี",
      },
      image: {
        kind: "image",
        slotId: "lifestyles.triptych.afternoon",
        src: "/assets/estate-lake.webp",
        alt: { en: "AFTERNOON", th: "ยามบ่าย" },
      },
    },
    {
      slotId: "lifestyles.triptych.evening",
      title: { en: "EVENING", th: "ยามเย็น" },
      text: {
        en: "The valley cools, the ridges soften and the day closes quietly.",
        th: "อากาศเย็นลง แนวสันเขาอ่อนแสง และวันเวลาค่อย ๆ ปิดฉากอย่างสงบ",
      },
      image: {
        kind: "image",
        slotId: "lifestyles.triptych.evening",
        src: "/assets/legacy-lakeside.jpg",
        alt: { en: "EVENING", th: "ยามเย็น" },
      },
    },
  ],
  gallery: {
    dividerLabel: { en: "GALLERY", th: "แกลเลอรี" },
    filterAriaLabel: { en: "Gallery categories", th: "หมวดหมู่แกลเลอรี" },
    fullFrameLabel: { en: "FULL FRAME ↗", th: "ขยายเต็มภาพ ↗" },
    platePrefix: { en: "PLATE", th: "ภาพที่" },
    footnote: {
      en: "Verified project photography at The Creston Hill, Khao Yai.",
      th: "ภาพถ่ายโครงการจริง ณ เดอะ เครสตัน ฮิลล์ เขาใหญ่",
    },
    filterTabs: [
      { id: "all", label: { en: "ALL", th: "ทั้งหมด" } },
      { id: "landscape", label: { en: "LANDSCAPE", th: "ภูมิทัศน์" } },
      { id: "architecture", label: { en: "ARCHITECTURE", th: "สถาปัตยกรรม" } },
      { id: "lifestyle", label: { en: "LIFESTYLE", th: "วิถีชีวิต" } },
    ],
    plates: [
      {
        id: "plate-01-lakeside-ridge",
        src: "/assets/creston-i-lakeside-master.jpg",
        span: "md:col-span-8",
        aspect: "aspect-[16/10] md:aspect-auto md:h-[440px]",
        category: "landscape",
        grade: "master",
        caption: {
          en: "Lakeside residence nestled beneath the forested Khao Yai ridge",
          th: "บ้านพักอาศัยริมทะเลสาบท่ามกลางแนวทิวเขาและป่าสนเขาใหญ่",
        },
      },
      {
        id: "plate-02-water-court",
        src: "/assets/creston-water-court-real.jpg",
        span: "md:col-span-4",
        aspect: "aspect-[4/5] md:aspect-auto md:h-[440px]",
        category: "architecture",
        grade: "master",
        caption: {
          en: "Arrival water court, dressed stone wall and tall highland pines",
          th: "ลานน้ำพุ ผนังหินธรรมชาติ และทิวสนสูงรับแสงยามเช้า",
        },
      },
      {
        id: "plate-03-pool-terrace",
        src: "/assets/creston-iv-pool-terrace-master.jpg",
        span: "md:col-span-7",
        aspect: "aspect-[16/10] md:aspect-auto md:h-[420px]",
        category: "architecture",
        grade: "master",
        caption: {
          en: "Poolside terrace framed by warm brick columns and exposed timber beams",
          th: "ระเบียงสระว่ายน้ำภายใต้โครงสร้างคานไม้และเสาอิฐโทนอบอุ่น",
        },
      },
      {
        id: "plate-04-twilight-boardwalk",
        src: "/assets/creston-twilight-boardwalk-real.jpg",
        span: "md:col-span-5",
        aspect: "aspect-[4/5] md:aspect-auto md:h-[420px]",
        category: "landscape",
        grade: "master",
        caption: {
          en: "Timber lakeside pier beneath Khao Yai’s starry twilight sky",
          th: "สะพานไม้ริมทะเลสาบใต้แสงสนธยาและท้องฟ้าประดับดาวแห่งเขาใหญ่",
        },
      },
      {
        id: "plate-05-limestone-garden",
        src: "/assets/lifestyle-waterfall.jpg",
        span: "md:col-span-8",
        aspect: "aspect-[16/10] md:aspect-auto md:h-[420px]",
        category: "landscape",
        grade: "exterior",
        caption: {
          en: "Natural limestone garden terrace and dappled afternoon shade",
          th: "ลานหินธรรมชาติและเงาไม้ร่มรื่นยามบ่ายภายในโครงการ",
        },
      },
      {
        id: "plate-06-private-dining",
        src: "/assets/lifestyle-private-dining.webp",
        span: "md:col-span-4",
        aspect: "aspect-[4/3] md:aspect-auto md:h-[420px]",
        category: "lifestyle",
        grade: "interior",
        caption: {
          en: "Warm family dining table framed by natural light",
          th: "โต๊ะอาหารและช่วงเวลาเรียบง่ายอันอบอุ่นของครอบครัว",
        },
      },
      {
        id: "plate-07-living-dining",
        src: "/assets/creston-iv-living-dining.jpg",
        span: "md:col-span-8",
        aspect: "aspect-[16/10] md:aspect-auto md:h-[420px]",
        category: "lifestyle",
        grade: "interior",
        caption: {
          en: "Living and dining pavilion opening onto the valley garden",
          th: "โถงนั่งเล่นและรับประทานอาหารที่เปิดรับสวนและทิวเขา",
        },
      },
      {
        id: "plate-08-garden-pavilion",
        src: "/assets/type-a-photo-pavilion.webp",
        span: "md:col-span-4",
        aspect: "aspect-[4/3] md:aspect-auto md:h-[420px]",
        category: "architecture",
        grade: "exterior",
        caption: {
          en: "Garden pavilion and lawn at golden hour",
          th: "ศาลาพักผ่อนในสวนยามแสงเย็น",
        },
      },
    ],
  },
};

/* -------------------------------------------------------------------------- */
/* Location Page Centralized Bilingual Content                                */
/* -------------------------------------------------------------------------- */

export const LOCATION_CONTENT: LocationPageContent = {
  railChapters: [
    { id: "location-top", label: { en: "Location", th: "ทำเลที่ตั้ง" } },
    { id: "getting-here", label: { en: "Getting Here", th: "การเดินทาง" } },
  ],
  hero: {
    slotId: "location.hero",
    media: {
      kind: "video",
      slotId: "location.hero",
      src: MEDIA_ASSETS.locationHeroVideo,
      poster: MEDIA_ASSETS.locationHeroPoster,
      objectPosition: "50% 45%",
      alt: {
        en: "Wrought-iron arched gate and brick arrival court at The Creston Hill, Khao Yai",
        th: "ประตูเหล็กดัดโค้งและผนังอิฐ ทางเข้าบ้าน ณ เดอะ เครสตัน ฮิลล์ เขาใหญ่",
      },
    },
    eyebrow: { en: "LOCATION", th: "ทำเลที่ตั้ง" },
    lines: {
      en: ["IN THE FOOTHILLS", "OF KHAO YAI."],
      th: ["หุบเขาส่วนตัว", "แห่งเขาใหญ่"],
    },
    scrollCue: {
      label: { en: "GETTING HERE", th: "การเดินทาง" },
      href: "#getting-here",
      testid: "location-hero-directions",
    },
  },
  mapFootnote: {
    en: "Illustrative regional map — not to scale. Use Google Maps for turn-by-turn navigation.",
    th: "แผนที่แสดงตำแหน่งโดยสังเขป — ไม่ได้ยึดตามมาตราส่วนจริง กรุณาใช้ Google Maps สำหรับการนำทางแบบเลี้ยวต่อเลี้ยว",
  },
  gettingHere: {
    eyebrow: { en: "GETTING HERE", th: "การเดินทาง" },
    headingEnLead: "Travelling to",
    headingEnEmphasis: "The Creston Hill",
    headingTh: "การเดินทางสู่ เดอะ เครสตัน ฮิลล์",
    travelNotes: [
      {
        id: "bangkok-airports",
        heading: { en: "From Bangkok & Airports", th: "จากกรุงเทพฯ และสนามบิน" },
        body: {
          en: "Accessible north-east from Bangkok — 155 km from Don Mueang International Airport and 179 km from Suvarnabhumi International Airport.",
          th: "เดินทางจากกรุงเทพฯ ราว 2 ชั่วโมง — ห่างจากท่าอากาศยานดอนเมือง 155 กม. และท่าอากาศยานสุวรรณภูมิ 179 กม.",
        },
      },
      {
        id: "pak-chong-foothills",
        heading: { en: "Pak Chong & Khao Yai Foothills", th: "ปากช่อง และเชิงเขาใหญ่" },
        body: {
          en: "Situated in Mu Si near Khao Yai National Park, within ~20 minutes of Pak Chong town, 20 minutes of HomePro Khao Yai, and 25 minutes of Bangkok Hospital Pak Chong.",
          th: "ตั้งอยู่ในตำบลหมูสี ใกล้อุทยานแห่งชาติเขาใหญ่ ขับรถเข้าตัวเมืองปากช่องหรือโฮมโปร เขาใหญ่ ราว 20 นาที และโรงพยาบาลกรุงเทพปากช่อง 25 นาที",
        },
      },
    ],
    distances: [
      { id: "dmk", place: { en: "Don Mueang Airport", th: "ท่าอากาศยานดอนเมือง" }, value: { en: "155 km", th: "155 กม." } },
      { id: "bkk", place: { en: "Suvarnabhumi Airport", th: "ท่าอากาศยานสุวรรณภูมิ" }, value: { en: "179 km", th: "179 กม." } },
      { id: "pak-chong", place: { en: "Pak Chong town", th: "ตัวเมืองปากช่อง" }, value: { en: "~20 min", th: "~20 นาที" } },
      { id: "hospital", place: { en: "Bangkok Hospital Pak Chong", th: "โรงพยาบาลกรุงเทพปากช่อง" }, value: { en: "25 min", th: "25 นาที" } },
      { id: "homepro", place: { en: "HomePro Khao Yai", th: "โฮมโปร เขาใหญ่" }, value: { en: "20 min", th: "20 นาที" } },
    ],
    addressLabel: { en: "ADDRESS", th: "ที่อยู่" },
    address: {
      en: "555 Moo 3, Mu Si, Pak Chong, Nakhon Ratchasima 30450",
      th: "555 หมู่ 3 ต.หมูสี อ.ปากช่อง จ.นครราชสีมา 30450",
    },
    visitsLabel: { en: "VISITS", th: "การเยี่ยมชม" },
    visitPolicy: {
      en: "Visits welcome. Guided viewings by confirmed appointment.",
      th: "ยินดีต้อนรับการเยี่ยมชม การพาชมโดยทีมงานกรุณานัดหมายล่วงหน้า",
    },
    openGoogleMapsLabel: {
      en: "OPEN IN GOOGLE MAPS ↗",
      th: "เปิดใน Google Maps ↗",
    },
  },
};

/* -------------------------------------------------------------------------- */
/* Collections Page Centralized Bilingual Content                             */
/* -------------------------------------------------------------------------- */

export const COLLECTIONS_CONTENT: CollectionsPageContent = {
  metaImage: MEDIA_ASSETS.collectionsHeroPoster,
  railChapters: [
    { id: "collections-top", label: { en: "Collections", th: "คอลเลกชัน" } },
    { id: "collections-land-summary", label: { en: "Land & Architecture", th: "ที่ดินและสถาปัตยกรรม" } },
  ],
  heroMedia: {
    kind: "video",
    slotId: "collections.hero",
    src: MEDIA_ASSETS.collectionsHeroVideo,
    poster: MEDIA_ASSETS.collectionsHeroPoster,
    objectPosition: "50% 50%",
    alt: {
      en: "The Creston Hill Collections in Khao Yai",
      th: "คอลเลกชัน เดอะ เครสตัน ฮิลล์ เขาใหญ่",
    },
  },
  heroScrollCueLabel: { en: "COLLECTIONS", th: "คอลเลกชัน" },
  architecturalLanguageCard: {
    number: "02",
    eyebrow: { en: "UNIFIED GRAMMAR", th: "แนวทางการออกแบบ" },
    title: { en: "Architectural Language", th: "ภาษาสถาปัตยกรรม" },
    description: {
      en: "Explore the natural stone, warm timber, masonry and four guiding principles shaping every residence in the valley.",
      th: "สำรวจวัสดุธรรมชาติ สัดส่วน และสี่หลักการสำคัญของสถาปัตยกรรม American Contemporary ณ เดอะ เครสตัน ฮิลล์",
    },
    ctaLabel: {
      en: "EXPLORE ARCHITECTURAL LANGUAGE",
      th: "ชมภาษาสถาปัตยกรรม",
    },
    path: "/legacy#architectural-language",
    testid: "collections-arch-lang-link",
  },
  closingStatement: {
    headline: {
      en: "Terrain first. Architecture follows.",
      th: "ภูมิประเทศมาก่อน สถาปัตยกรรมตาม",
    },
    subcopy: {
      en: "Every residence is designed within the estate’s unified architectural theme.",
      th: "บ้านทุกหลังออกแบบภายใต้ธีมและแนวทางสถาปัตยกรรมเดียวกันของโครงการ",
    },
  },
};

/* -------------------------------------------------------------------------- */
/* Route Transition Labels (Centralized EN / TH)                              */
/* -------------------------------------------------------------------------- */

export const ROUTE_LABEL_RULES: readonly RouteLabelRule[] = [
  { match: (p) => p === "/" || p === "/home", label: { en: "THE ESTATE", th: "หน้าแรก" } },
  { match: (p) => p.startsWith("/philosophy"), label: { en: "PHILOSOPHY", th: "ปรัชญา" } },
  { match: (p) => p.startsWith("/legacy"), label: { en: "THE LEGACY", th: "ปรัชญาโครงการ" } },
  {
    match: (p) => p.startsWith("/masterplan") || p.startsWith("/collections/land"),
    label: { en: "MASTERPLAN", th: "ผังแม่บทและแปลงที่ดิน" },
  },
  { match: (p) => /^\/collections\/creston-iv(?:\/|$)/.test(p), label: { en: "CRESTON IV", th: "CRESTON IV" } },
  { match: (p) => /^\/collections\/creston-iii(?:\/|$)/.test(p), label: { en: "CRESTON III", th: "CRESTON III" } },
  { match: (p) => /^\/collections\/creston-ii(?:\/|$)/.test(p), label: { en: "CRESTON II", th: "CRESTON II" } },
  { match: (p) => /^\/collections\/creston-i(?:\/|$)/.test(p), label: { en: "CRESTON I", th: "CRESTON I" } },
  { match: (p) => p.startsWith("/collections"), label: { en: "COLLECTIONS", th: "คอลเลกชัน" } },
  { match: (p) => p.startsWith("/lifestyles"), label: { en: "LIFESTYLE & GALLERY", th: "ไลฟ์สไตล์และแกลเลอรี" } },
  { match: (p) => p.startsWith("/location"), label: { en: "LOCATION", th: "ทำเลที่ตั้ง" } },
  { match: (p) => p.startsWith("/journal"), label: { en: "THE JOURNAL", th: "บันทึกจากหุบเขา" } },
  {
    match: (p) => p.startsWith("/enquiry") || p.startsWith("/enquire"),
    label: { en: "PRIVATE ENQUIRY", th: "ติดต่อสอบถาม" },
  },
];

const FALLBACK_ROUTE_LABEL: LocalizedText = {
  en: "THE CRESTON HILL",
  th: "เดอะ เครสตัน ฮิลล์",
};

export const SITE_CONTENT: SiteContentBundle = {
  home: HOME_CONTENT,
  legacy: LEGACY_CONTENT,
  lifestyles: LIFESTYLES_CONTENT,
  location: LOCATION_CONTENT,
  collections: COLLECTIONS_CONTENT,
};

/* -------------------------------------------------------------------------- */
/* Pure Bilingual Selector & Resolution Helpers                               */
/* -------------------------------------------------------------------------- */

export function resolveLocalized(text: LocalizedText, lang: Locale): string {
  return lang === "th" ? text.th : text.en;
}

export function resolveLocalizedList(list: LocalizedList, lang: Locale): readonly string[] {
  return lang === "th" ? list.th : list.en;
}

export function resolveChapters(
  chapters: readonly ChapterNavItem[],
  lang: Locale,
): ResolvedChapterNavItem[] {
  return chapters.map((item) => ({
    id: item.id,
    label: resolveLocalized(item.label, lang),
  }));
}

export function resolvePageHero(hero: PageHeroContent, lang: Locale): ResolvedPageHeroContent {
  const isVideo = hero.media.kind === "video";
  return {
    slotId: hero.slotId,
    video: isVideo ? hero.media.src : undefined,
    poster: isVideo ? hero.media.poster : hero.media.src,
    image: isVideo ? hero.media.poster : hero.media.src,
    alt: resolveLocalized(hero.media.alt, lang),
    objectPosition: hero.media.objectPosition ?? "50% 50%",
    eyebrow: resolveLocalized(hero.eyebrow, lang),
    lines: resolveLocalizedList(hero.lines, lang),
    scrollCue: {
      label: resolveLocalized(hero.scrollCue.label, lang),
      href: hero.scrollCue.href,
      testid: hero.scrollCue.testid,
    },
  };
}

export function resolveRouteLabel(pathname: string, lang: Locale): string {
  const clean = pathname.replace(/^\/th(?=\/|$)/, "") || "/";
  const matched = ROUTE_LABEL_RULES.find((rule) => rule.match(clean));
  return resolveLocalized(matched ? matched.label : FALLBACK_ROUTE_LABEL, lang);
}

export function getHomeContent(lang: Locale) {
  return {
    chapters: resolveChapters(HOME_CONTENT.chapters, lang),
    editorialQuote: resolveLocalized(HOME_CONTENT.editorialQuote, lang),
    quoteAttribution: resolveLocalized(HOME_CONTENT.quoteAttribution, lang),
    estatePlate: {
      slotId: HOME_CONTENT.estatePlate.slotId ?? "home.estate.photograph",
      kind: HOME_CONTENT.estatePlate.kind,
      src: HOME_CONTENT.estatePlate.src,
      poster: HOME_CONTENT.estatePlate.poster,
      objectPosition: HOME_CONTENT.estatePlate.objectPosition ?? "50% 54%",
      alt: resolveLocalized(HOME_CONTENT.estatePlate.alt, lang),
    },
    landSection: {
      eyebrow: resolveLocalized(HOME_CONTENT.landSection.eyebrow, lang),
      titleEnLead: HOME_CONTENT.landSection.titleEnLead,
      titleEnEmphasis: HOME_CONTENT.landSection.titleEnEmphasis,
      titleThLines: HOME_CONTENT.landSection.titleThLines,
      body: resolveLocalized(HOME_CONTENT.landSection.body, lang),
      primaryCta: resolveLocalized(HOME_CONTENT.landSection.primaryCta, lang),
      primaryPath: HOME_CONTENT.landSection.primaryPath,
      secondaryCta: resolveLocalized(HOME_CONTENT.landSection.secondaryCta, lang),
      secondaryPath: HOME_CONTENT.landSection.secondaryPath,
    },
    directory: {
      heading: resolveLocalized(HOME_CONTENT.directory.heading, lang),
      items: HOME_CONTENT.directory.items.map<ResolvedDirectoryLinkItem>((item) => ({
        path: item.path,
        label: resolveLocalized(item.label, lang),
        previewImage: item.previewImage,
      })),
    },
    brandIntro: {
      quote: resolveLocalized(HOME_CONTENT.brandIntro.quote, lang),
      body: resolveLocalized(HOME_CONTENT.brandIntro.body, lang),
    },
    widerValley: {
      src: HOME_CONTENT.widerValley.media.src,
      poster: HOME_CONTENT.widerValley.media.poster,
      alt: resolveLocalized(HOME_CONTENT.widerValley.media.alt, lang),
    },
    materiality: {
      eyebrow: resolveLocalized(HOME_CONTENT.materiality.eyebrow, lang),
      headingLines: resolveLocalizedList(HOME_CONTENT.materiality.headingLines, lang),
      ctaLabel: resolveLocalized(HOME_CONTENT.materiality.ctaLabel, lang),
      ctaPath: HOME_CONTENT.materiality.ctaPath,
      plates: HOME_CONTENT.materiality.plates.map<ResolvedMaterialPlate>((plate) => ({
        id: plate.id,
        title: resolveLocalized(plate.title, lang),
        copy: resolveLocalized(plate.copy, lang),
        src: plate.image.src,
        alt: resolveLocalized(plate.image.alt, lang),
        grade: plate.image.grade,
      })),
    },
    architecture: {
      eyebrow: resolveLocalized(HOME_CONTENT.architecture.eyebrow, lang),
      titleEnLead: HOME_CONTENT.architecture.titleEnLead,
      titleEnEmphasis: HOME_CONTENT.architecture.titleEnEmphasis,
      titleTh: HOME_CONTENT.architecture.titleTh,
    },
  };
}

export function getLegacyContent(lang: Locale) {
  const resolveCard = (
    card: LegacyPageContent["ourRole"]["estateCard"],
  ): ResolvedResponsibilityCharterCard => ({
    id: card.id,
    roman: card.roman,
    badge: resolveLocalized(card.badge, lang),
    title: resolveLocalized(card.title, lang),
    items: resolveLocalizedList(card.items, lang),
  });

  return {
    metaImage: LEGACY_CONTENT.metaImage,
    chapterNavAriaLabel: resolveLocalized(LEGACY_CONTENT.chapterNavAriaLabel, lang),
    chapterNav: resolveChapters(LEGACY_CONTENT.chapterNav, lang),
    railChapters: resolveChapters(LEGACY_CONTENT.railChapters, lang),
    monographEnEyebrow: LEGACY_CONTENT.monographEnEyebrow,
    monographTitle: resolveLocalized(LEGACY_CONTENT.monographTitle, lang),
    pillars: LEGACY_CONTENT.pillars.map<ResolvedLegacyPillar>((pillar) => ({
      id: pillar.id,
      roman: pillar.roman,
      slotId: pillar.slotId,
      lines: resolveLocalizedList(pillar.lines, lang),
      body: resolveLocalized(pillar.body, lang),
      tags: resolveLocalizedList(pillar.tags, lang),
      img: pillar.media.src,
      poster: pillar.media.poster,
      imgLeft: pillar.imgLeft,
      filterClassName: pillar.filterClassName,
    })),
    ourRole: {
      dividerLabel: resolveLocalized(LEGACY_CONTENT.ourRole.dividerLabel, lang),
      eyebrow: resolveLocalized(LEGACY_CONTENT.ourRole.eyebrow, lang),
      heading: resolveLocalized(LEGACY_CONTENT.ourRole.heading, lang),
      estateCard: resolveCard(LEGACY_CONTENT.ourRole.estateCard),
      ownerCard: resolveCard(LEGACY_CONTENT.ourRole.ownerCard),
    },
    valleyInterlude: {
      src: LEGACY_CONTENT.valleyInterlude.src,
      poster: LEGACY_CONTENT.valleyInterlude.poster,
      playbackRate: LEGACY_CONTENT.valleyInterlude.playbackRate ?? 0.45,
      alt: resolveLocalized(LEGACY_CONTENT.valleyInterlude.alt, lang),
    },
  };
}

export function getLifestylesContent(lang: Locale) {
  return {
    metaImage: LIFESTYLES_CONTENT.metaImage,
    railChapters: resolveChapters(LIFESTYLES_CONTENT.railChapters, lang),
    hero: resolvePageHero(LIFESTYLES_CONTENT.hero, lang),
    momentsDivider: resolveLocalized(LIFESTYLES_CONTENT.momentsDivider, lang),
    triptych: LIFESTYLES_CONTENT.triptych.map<ResolvedLifestyleMoment>((moment) => ({
      slotId: moment.slotId,
      title: resolveLocalized(moment.title, lang),
      text: resolveLocalized(moment.text, lang),
      fallbackSrc: moment.image.src,
      alt: resolveLocalized(moment.image.alt, lang),
    })),
    gallery: {
      dividerLabel: resolveLocalized(LIFESTYLES_CONTENT.gallery.dividerLabel, lang),
      filterAriaLabel: resolveLocalized(LIFESTYLES_CONTENT.gallery.filterAriaLabel, lang),
      fullFrameLabel: resolveLocalized(LIFESTYLES_CONTENT.gallery.fullFrameLabel, lang),
      platePrefix: resolveLocalized(LIFESTYLES_CONTENT.gallery.platePrefix, lang),
      footnote: resolveLocalized(LIFESTYLES_CONTENT.gallery.footnote, lang),
      filterTabs: LIFESTYLES_CONTENT.gallery.filterTabs.map<ResolvedGalleryFilterTab>((tab) => ({
        id: tab.id,
        label: resolveLocalized(tab.label, lang),
      })),
      plates: LIFESTYLES_CONTENT.gallery.plates.map<ResolvedLifestyleGalleryPlate>((plate) => ({
        id: plate.id,
        src: plate.src,
        span: plate.span,
        aspect: plate.aspect,
        category: plate.category,
        grade: plate.grade,
        caption: resolveLocalized(plate.caption, lang),
      })),
    },
  };
}

export function getLocationContent(lang: Locale) {
  return {
    railChapters: resolveChapters(LOCATION_CONTENT.railChapters, lang),
    hero: resolvePageHero(LOCATION_CONTENT.hero, lang),
    mapFootnote: resolveLocalized(LOCATION_CONTENT.mapFootnote, lang),
    gettingHere: {
      eyebrow: resolveLocalized(LOCATION_CONTENT.gettingHere.eyebrow, lang),
      headingEnLead: LOCATION_CONTENT.gettingHere.headingEnLead,
      headingEnEmphasis: LOCATION_CONTENT.gettingHere.headingEnEmphasis,
      headingTh: LOCATION_CONTENT.gettingHere.headingTh,
      travelNotes: LOCATION_CONTENT.gettingHere.travelNotes.map<ResolvedTravelNoteItem>((note) => ({
        id: note.id,
        heading: resolveLocalized(note.heading, lang),
        body: resolveLocalized(note.body, lang),
      })),
      distances: LOCATION_CONTENT.gettingHere.distances.map<ResolvedDistanceLedgerItem>((row) => ({
        id: row.id,
        place: resolveLocalized(row.place, lang),
        value: resolveLocalized(row.value, lang),
      })),
      addressLabel: resolveLocalized(LOCATION_CONTENT.gettingHere.addressLabel, lang),
      address: resolveLocalized(LOCATION_CONTENT.gettingHere.address, lang),
      visitsLabel: resolveLocalized(LOCATION_CONTENT.gettingHere.visitsLabel, lang),
      visitPolicy: resolveLocalized(LOCATION_CONTENT.gettingHere.visitPolicy, lang),
      openGoogleMapsLabel: resolveLocalized(LOCATION_CONTENT.gettingHere.openGoogleMapsLabel, lang),
    },
  };
}

export function getCollectionsContent(lang: Locale) {
  const card = COLLECTIONS_CONTENT.architecturalLanguageCard;
  const resolvedCard: ResolvedEditorialFeatureCard = {
    number: card.number,
    eyebrow: resolveLocalized(card.eyebrow, lang),
    title: resolveLocalized(card.title, lang),
    description: resolveLocalized(card.description, lang),
    ctaLabel: resolveLocalized(card.ctaLabel, lang),
    path: card.path,
    testid: card.testid,
  };

  return {
    metaImage: COLLECTIONS_CONTENT.metaImage,
    railChapters: resolveChapters(COLLECTIONS_CONTENT.railChapters, lang),
    heroMedia: {
      slotId: COLLECTIONS_CONTENT.heroMedia.slotId ?? "collections.hero",
      video: COLLECTIONS_CONTENT.heroMedia.src,
      poster: COLLECTIONS_CONTENT.heroMedia.poster,
      image: COLLECTIONS_CONTENT.heroMedia.poster,
      objectPosition: COLLECTIONS_CONTENT.heroMedia.objectPosition ?? "50% 50%",
    },
    heroScrollCueLabel: resolveLocalized(COLLECTIONS_CONTENT.heroScrollCueLabel, lang),
    architecturalLanguageCard: resolvedCard,
    closingStatement: {
      headline: resolveLocalized(COLLECTIONS_CONTENT.closingStatement.headline, lang),
      subcopy: resolveLocalized(COLLECTIONS_CONTENT.closingStatement.subcopy, lang),
    },
  };
}
