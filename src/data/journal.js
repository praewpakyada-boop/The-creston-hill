// The Journal data model and publish gate.
// Publish gate (A1/A5): routes and links stay hidden until at least 3 articles have status "published".
// Never invent dates or authors: drafts keep published_date: null and author: "".

export const JOURNAL_MIN_PUBLISHED = 3;

export const JOURNAL_CATEGORIES = ["all", "land", "architecture", "landscape", "living"];

export const JOURNAL_HERO = {
  jpg: "/media/journal-hero.jpg",
  width: 1376,
  height: 768,
  objectPosition: "28% 50%",
  illustrative: true,
};

/**
 * @typedef {{
 *   slug: string,
 *   title_en: string,
 *   title_th: string,
 *   excerpt_en: string,
 *   excerpt_th: string,
 *   category: "land" | "architecture" | "landscape" | "living",
 *   published_date: string | null,
 *   author: string,
 *   hero_image: string,
 *   image_is_illustrative: boolean,
 *   read_time_minutes: number | null,
 *   body_en: string[],
 *   body_th: string[],
 *   pull_quote_en: string | null,
 *   pull_quote_th: string | null,
 *   status: "draft" | "published",
 * }} JournalArticleRecord
 */

/** @type {JournalArticleRecord[]} */
export const JOURNAL_ARTICLES = [
  {
    slug: "the-quiet-dialogue-american-contemporary-khao-yai",
    title_en: "The Quiet Dialogue: Why American Contemporary Architecture Belongs in Khao Yai",
    title_th: "บทสนทนาอันเงียบสงบ: เหตุใดสถาปัตยกรรม American Contemporary จึงเหมาะกับเขาใหญ่",
    excerpt_en:
      "Exploring how generous proportions, natural stone and pitched rooflines allow bespoke residences to converse with the mountain ridges around them.",
    excerpt_th:
      "สำรวจแนวคิดการออกแบบที่ผสานสัดส่วนอันอบอุ่น หินธรรมชาติ และแนวหลังคาทรงจั่ว เพื่อให้บ้านแต่ละหลังกลมกลืนกับทิวเขาโดยรอบ",
    category: "architecture",
    brand_dimensions: ["the-architecture", "the-individuality", "the-environment"],
    published_date: "2026-11-01",
    author: "The Creston Hill",
    hero_image: "/assets/journal-art-1-hero.jpg",
    image_is_illustrative: false,
    read_time_minutes: 2,
    body_en: [
      "When building a sanctuary in a valley framed by ancient ridges and drifting mist, architecture faces a delicate question: how does a structure assert its presence without disturbing the stillness around it? At The Creston Hill, the answer lies in the timeless vocabulary of American Contemporary design.",
      "Unlike rigid minimalism that can feel stark against lush tropical highlands, or ornate styles that compete with the scenery, American Contemporary architecture thrives on warmth, proportion and honesty of materials. Think of pitched rooflines that echo the silhouette of distant hills, expansive verandas that blur the threshold between indoor comfort and mountain air, and tactile palettes of natural timber, warm masonry and local stone.",
      "Within our valley, this architectural language acts as a shared grammar rather than a strict uniform. Every landowner appoints their own architect to craft a home tailored to their family's rhythm. Our estate design guidelines are there to help every home sit lightly in the valley and leave its neighbours their share of the view.",
      "As our four completed architectural references, Creston I to IV, demonstrate, the possibilities within this framework are deeply personal. From the classic estate symmetry of Creston I to the expansive glazing and open indoor–outdoor flow of Creston III, each residence shows that when architecture listens to the terrain, it achieves a quiet permanence meant to endure for generations.",
    ],
    body_th: [
      "เมื่อต้องสร้างที่พักพิงท่ามกลางหุบเขาที่โอบล้อมด้วยแนวสันเขาโบราณและสายหมอกยามเช้า งานสถาปัตยกรรมมักเผชิญกับโจทย์ที่ละเอียดอ่อนว่า จะวางตัวตนของอาคารอย่างไรโดยไม่ทำลายความสงบงามของธรรมชาติรอบข้าง ณ เดอะ เครสตัน ฮิลล์ คำตอบนั้นถูกถ่ายทอดผ่านภาษาทางสถาปัตยกรรมแบบ American Contemporary",
      "แตกต่างจากงานมินิมอลที่อาจดูแข็งกระด้างเกินไปท่ามกลางขุนเขา หรือสไตล์ที่หรูหราฟุ่มเฟือยจนแย่งซีนทิวทัศน์รอบตัว สถาปัตยกรรม American Contemporary เติบโตขึ้นจากความอบอุ่น สัดส่วนที่พอเหมาะ และสัจจะของวัสดุ ไม่ว่าจะเป็นแนวหลังคาทรงจั่วที่ล้อไปกับเส้นสายของทิวเขา เฉลียงกว้างที่ละลายเส้นแบ่งระหว่างพื้นที่พักผ่อนภายในกับสายลมเย็นภายนอก ไปจนถึงการเลือกใช้ไม้ธรรมชาติ งานก่ออิฐ และหินที่ให้ความรู้สึกอบอุ่นและเป็นมิตรต่อสายตา",
      "ภายในหุบเขาแห่งนี้ แนวทางสถาปัตยกรรมดังกล่าวเปรียบเสมือน \"ไวยากรณ์ร่วม\" มากกว่า \"เครื่องแบบที่ตายตัว\" เจ้าของที่ดินทุกแปลงสามารถแต่งตั้งสถาปนิกคู่ใจ เพื่อออกแบบบ้านที่สะท้อนวิถีชีวิตของครอบครัว ภายใต้แนวทางการออกแบบของเดอะ เครสตัน ฮิลล์ ซึ่งมีไว้เพื่อให้บ้านทุกหลังวางตัวอย่างพอดีในหุบเขา และเคารพมุมมองของเพื่อนบ้าน",
      "ดังเช่นที่ปรากฏในแบบอ้างอิงทางสถาปัตยกรรมที่สร้างจริงทั้ง 4 หลัง (Creston I ถึง IV) ซึ่งแสดงให้เห็นว่าภายใต้กรอบแนวคิดเดียวกัน สามารถตีความออกมาได้อย่างมีเอกลักษณ์ ตั้งแต่ความสง่างามแบบสมมาตรของ Creston I ไปจนถึงกระจกบานกว้างและการเชื่อมต่อภายในสู่ภายนอกของ Creston III ทุกหลังล้วนแสดงให้เห็นว่า เมื่อสถาปัตยกรรมรับฟังเสียงของผืนดิน ความงามที่เกิดขึ้นย่อมยั่งยืนเหนือกาลเวลา",
    ],
    pull_quote_en: "When architecture listens to the terrain, it achieves a quiet permanence.",
    pull_quote_th: "เมื่อสถาปัตยกรรมรับฟังเสียงของผืนดิน ความงามที่เกิดขึ้นย่อมยั่งยืนเหนือกาลเวลา",
    status: "published",
  },
  {
    slug: "land-first-choosing-a-legacy-plot",
    title_en: "Land First: The Art of Choosing a Legacy Plot in a Low-Density Valley",
    title_th: "เริ่มต้นจากที่ดิน: แนวทางการเลือกแปลงที่ดินเพื่อการอยู่อาศัยระยะยาว",
    excerpt_en:
      "Before a single line is drawn on paper, the orientation, elevation and stillness of the land shape the character of a generational home.",
    excerpt_th:
      "ก่อนที่เส้นสายแรกของแบบบ้านจะถูกร่างลงบนกระดาษ ทิศทาง ระดับความสูง และความสงบของผืนดิน คือสิ่งที่กำหนดบุคลิกของบ้าน",
    category: "land",
    brand_dimensions: ["the-land", "the-permanence", "the-environment"],
    published_date: "2026-11-01",
    author: "The Creston Hill",
    hero_image: "/assets/journal-art-2-hero.jpg",
    image_is_illustrative: false,
    read_time_minutes: 2,
    body_en: [
      "In great residential architecture, a house is never merely placed upon the earth; it grows out of it. That is why the journey at The Creston Hill begins not with a floor plan, but with the land itself.",
      "Set in a quiet valley in Khao Yai, our low-density masterplan follows the natural contours of the land rather than flattening the earth into uniform grids. Wooded lanes and parcel boundaries trace the valley's slopes, giving each plot its own relationship with the sun, the wind and the view across the valley towards the neighbouring lake.",
      "Choosing a plot here is an exercise in matching a landscape to your personal rhythm. Some are drawn to higher ground where morning mist settles below the ridgelines; others prefer gentle slopes looking towards the still water of the neighbouring lake, where dusk light lingers across open lawns.",
      "Holding private valley land in such a setting offers a rare pairing: quiet generational ownership, and a unified American Contemporary architectural theme so every home preserves the valley's shared character.",
    ],
    body_th: [
      "ในโลกของสถาปัตยกรรมชั้นยอด บ้านที่ดีไม่ได้เป็นเพียงสิ่งปลูกสร้างที่ถูกวางลงบนพื้นดิน แต่คือสิ่งที่งอกงามขึ้นมาจากบริบทของผืนดินนั้น นั่นคือเหตุผลที่การเดินทาง ณ เดอะ เครสตัน ฮิลล์ ไม่ได้เริ่มต้นจากแปลนบ้านสำเร็จรูป แต่เริ่มต้นจาก \"ผืนดิน\"",
      "บนหุบเขาอันเงียบสงบแห่งเขาใหญ่ ผังแม่บทความหนาแน่นต่ำของเราถูกวางล้อไปตามแนวลาดธรรมชาติของหุบเขา แทนที่จะปรับหน้าดินให้แบนราบเป็นตารางที่เหมือนกันหมด ถนนร่มรื่นและขอบเขตแปลงที่ดินช่วยเปิดมุมมอง ทิศทางลม แสงแดด และทิวทัศน์หุบเขาและทะเลสาบข้างเคียงให้แต่ละแปลงอย่างลงตัว",
      "การเลือกแปลงที่ดินที่นี่จึงเป็นศิลปะของการจับคู่ภูมิประเทศให้เข้ากับจังหวะชีวิตของคุณ บางครอบครัวอาจหลงใหลพื้นที่เนินสูงที่มองเห็นสายหมอกยามเช้าลอยต่ำกว่าแนวสันเขา ขณะที่บางครอบครัวอาจโปรดปรานพื้นที่ลาดเอียงที่มองออกไปยังผิวน้ำสงบของทะเลสาบข้างเคียง เพื่อซึมซับแสงยามพลบค่ำเหนือสนามหญ้ากว้าง",
      "การถือครองที่ดินในสภาพแวดล้อมเช่นนี้ ให้สองสิ่งที่หาได้ยาก คือความเป็นส่วนตัวเพื่อส่งต่อข้ามรุ่น และธีมสถาปัตยกรรมเดียวกันทั้งโครงการภายใต้การพิจารณาแบบของโครงการ ที่ช่วยให้บ้านทุกหลังในเดอะ เครสตัน ฮิลล์ กลมกลืนเป็นภาพเดียวกับหุบเขา",
    ],
    pull_quote_en: "The journey begins not with a floor plan, but with the land itself.",
    pull_quote_th: "การเดินทาง ณ เดอะ เครสตัน ฮิลล์ เริ่มต้นจาก \"ผืนดิน\"",
    status: "published",
  },
  {
    slug: "days-set-by-the-valleys-light",
    title_en: "Days Set by the Valley's Light: Quiet Residential Living in Unhurried Time",
    title_th: "วันเวลาที่ดำเนินไปตามแสงของหุบเขา: ความสงบงามของจังหวะชีวิตที่เป็นของตัวเอง",
    excerpt_en:
      "Step away from the urgency of Bangkok into a highland rhythm measured by morning mist, sunlit terraces and fireside evenings.",
    excerpt_th:
      "ก้าวออกจากความเร่งรีบของกรุงเทพฯ สู่จังหวะชีวิตท่ามกลางขุนเขา ที่วัดคุณค่าด้วยสายหมอกยามเช้า ระเบียงรับแสง และค่ำคืนข้างเตาผิง",
    category: "living",
    brand_dimensions: ["the-environment", "the-permanence"],
    published_date: "2026-11-01",
    author: "The Creston Hill",
    hero_image: "/assets/journal-art-3-hero.jpg",
    image_is_illustrative: false,
    read_time_minutes: 2,
    body_en: [
      "Quiet residential living today is rarely defined by excess; more often, it is measured in space, stillness and the calm to set one's own pace. Reached from Bangkok along Mittraphap Road (Highway 2), yet worlds apart in atmosphere, life at The Creston Hill unfolds according to the shifting light of the Khao Yai foothills.",
      "Morning arrives softly here. Before the sun crests the forested ridges, a veil of cool highland mist lingers above the valley. Step onto a sheltered veranda with a warm cup of coffee, and the only sounds are birdsong in the groves and the rustle of leaves along the tree-lined lanes.",
      "Afternoon invites breathing room. Green corridors and open grounds wind quietly across the valley, with time for unhurried walks, quiet reading, or a long family lunch, in a home built, like Creston I–IV, to open onto its garden and pool terrace.",
      "Evening brings a crisp chill. As the ridges soften into twilight, a fireplace—a feature of all four Creston references—becomes the natural gathering point: a place for unhurried conversation beneath stars rarely seen in the city. Here, days in the valley do not feel like temporary stays; they form an enduring residential way of living.",
    ],
    body_th: [
      "ความสงบงามของการอยู่อาศัยในยุคปัจจุบันไม่ได้วัดกันที่ความฟุ่มเฟือยอีกต่อไป แต่วัดกันที่ \"พื้นที่ว่าง\" \"ความเงียบสงบ\" และ \"การได้ใช้ชีวิตในจังหวะเวลาของตัวเอง\" เดินทางจากกรุงเทพฯ ผ่านถนนมิตรภาพ (ทางหลวงหมายเลข 2) ทว่าให้บรรยากาศที่แตกต่างราวกับอยู่อีกโลกหนึ่ง ชีวิตที่เดอะ เครสตัน ฮิลล์ ดำเนินไปตามแสงที่เปลี่ยนไปในแต่ละช่วงเวลาของเชิงเขาใหญ่",
      "ยามเช้า เริ่มต้นอย่างนุ่มนวล ก่อนที่แสงอาทิตย์จะพ้นแนวสันเขาป่าไม้ ม่านหมอกเย็นสบายจะลอยอ้อยอิ่งอยู่เหนือหุบเขา การก้าวออกไปยืนบนเฉลียงพร้อมกาแฟอุ่น ๆ สักแก้ว มีเพียงเสียงนกร้องในแนวไม้และเสียงใบไม้ไหวตามถนนร่มรื่นเป็นเพื่อนยามเช้า",
      "ยามบ่าย คือช่วงเวลาแห่งการหายใจได้อย่างเต็มปอด สวนและแนวพื้นที่สีเขียวเชื่อมโยงทั่วหุบเขาอย่างสงบ ให้เวลาสำหรับการเดินเล่น อ่านหนังสือ หรือมื้อกลางวันยาว ๆ กับครอบครัว ในบ้านที่ออกแบบให้เปิดออกสู่สวนและระเบียงสระว่ายน้ำ แบบเดียวกับ Creston I–IV",
      "ยามเย็น อากาศเย็นสบายเริ่มโอบล้อมหุบเขา เมื่อแนวสันเขาค่อย ๆ เลือนหายไปในแสงสนธยา เตาผิง ซึ่งเป็นองค์ประกอบของบ้านอ้างอิง Creston ทั้ง 4 หลัง กลายเป็นจุดรวมตัวของครอบครัว เป็นพื้นที่สำหรับบทสนทนาใต้ท้องฟ้าที่พร่างพราวไปด้วยดวงดาวซึ่งหาดูได้ยากในเมืองใหญ่ ที่นี่ เวลาในหุบเขาจึงไม่ใช่เพียงการพักผ่อนชั่วคราว แต่คือวิถีชีวิตของการอยู่อาศัยอย่างแท้จริง",
    ],
    pull_quote_en: "Days in the valley do not feel like temporary stays; they form an enduring way of living.",
    pull_quote_th: "เวลาในหุบเขาไม่ใช่เพียงการพักผ่อนชั่วคราว แต่คือวิถีชีวิตของการอยู่อาศัยอย่างแท้จริง",
    status: "published",
  },
];

export function getPublishedArticles(articles = JOURNAL_ARTICLES) {
  return (articles || []).filter((article) => article && article.status === "published");
}

export function isJournalLive(articles = JOURNAL_ARTICLES) {
  return getPublishedArticles(articles).length >= JOURNAL_MIN_PUBLISHED;
}

export function getJournalArticleBySlug(slug, articles = JOURNAL_ARTICLES) {
  if (!slug || !isJournalLive(articles)) return undefined;
  return getPublishedArticles(articles).find((article) => article.slug === slug);
}

export function getAdjacentArticles(slug, articles = JOURNAL_ARTICLES) {
  const published = getPublishedArticles(articles);
  const idx = published.findIndex((article) => article.slug === slug);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: idx > 0 ? published[idx - 1] : null,
    next: idx < published.length - 1 ? published[idx + 1] : null,
  };
}

export function resolveJournalAuthor(article, lang = "en") {
  const author = typeof article?.author === "string" ? article.author.trim() : "";
  if (author) {
    if (lang === "th" && author === "The Creston Hill") return "เดอะ เครสตัน ฮิลล์";
    return author;
  }
  return lang === "th" ? "เดอะ เครสตัน ฮิลล์" : "The Creston Hill";
}

export function formatJournalDate(isoDate, lang = "en") {
  if (!isoDate) return "";
  const parsed = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return "";
  return new Intl.DateTimeFormat(lang === "th" ? "th-TH" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

/** @returns {Record<string, any> | null} */
export function buildArticleJsonLd(article, lang = "en", siteUrl = "https://www.crestonhill.com") {
  if (!article) return null;
  const isThai = lang === "th";
  const headline = isThai ? article.title_th : article.title_en;
  const description = isThai ? article.excerpt_th : article.excerpt_en;
  const authorName = resolveJournalAuthor(article, lang);
  const path = `${isThai ? "/th" : ""}/journal/${article.slug}`;
  const url = `${siteUrl}${path}`;
  const image = article.hero_image?.startsWith("http")
    ? article.hero_image
    : `${siteUrl}${article.hero_image || JOURNAL_HERO.jpg}`;

  /** @type {Record<string, any>} */
  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline,
    description,
    image: [image],
    inLanguage: isThai ? "th" : "en",
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    author: {
      "@type": authorName === "The Creston Hill" || authorName === "เดอะ เครสตัน ฮิลล์" ? "Organization" : "Person",
      name: authorName,
    },
    publisher: {
      "@type": "Organization",
      name: isThai ? "เดอะ เครสตัน ฮิลล์" : "The Creston Hill",
      url: siteUrl,
    },
  };

  if (article.published_date) {
    schema.datePublished = article.published_date;
  }

  return schema;
}
