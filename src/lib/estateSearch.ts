import en from "../content/en.js";
import th from "../content/th.js";
import { RESIDENCES, ZONES, CONTACT } from "../data/estate.js";

export type SearchLang = "en" | "th";
export type SearchCategory =
  | "all"
  | "properties"
  | "masterplan"
  | "legacy"
  | "lifestyle"
  | "location"
  | "enquiry";

export interface EstateSearchDocument {
  id: string;
  category: Exclude<SearchCategory, "all">;
  path: string;
  eyebrow: string;
  title: string;
  subtitle?: string;
  excerpt: string;
  keywords: string[];
  body: string;
}

export interface EstateSearchHit {
  id: string;
  category: Exclude<SearchCategory, "all">;
  path: string;
  eyebrow: string;
  title: string;
  subtitle?: string;
  excerpt: string;
  score: number;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

function getContent(lang: SearchLang) {
  return lang === "th" ? th : en;
}

export function buildEstateSearchIndex(lang: SearchLang = "en"): EstateSearchDocument[] {
  const t = getContent(lang);
  const docs: EstateSearchDocument[] = [];

  // 1. LAND Collection (Core Offering)
  docs.push({
    id: "land-collection",
    category: "properties",
    path: "/collections/land",
    eyebrow: t.land.hero.eyebrow,
    title: t.residences.land.title,
    subtitle: t.land.hero.lines.join(" "),
    excerpt: t.land.hero.lead,
    keywords: [
      "land",
      "land collection",
      "plots",
      "57 land plots",
      "private land",
      "parcels",
      "custom residence",
      "architectural freedom",
      "ที่ดิน",
      "แปลงที่ดิน",
      "แลนด์ คอลเลกชัน",
    ],
    body: [
      t.land.hero.lead,
      t.land.facts.title,
      t.land.facts.text,
      t.land.verify.title,
      t.land.verify.body,
      ...t.land.facts.items.map((item) => `${item.label}: ${item.value}`),
      ...t.land.verify.items,
    ].join(" "),
  });

  // 2. Completed Architectural References (Creston I–IV)
  for (const res of RESIDENCES) {
    const data = t.residencesData[res.key as keyof typeof t.residencesData];
    if (!data) continue;
    docs.push({
      id: `residence-${res.slug}`,
      category: "properties",
      path: `/collections/${res.slug}`,
      eyebrow: data.eyebrow,
      title: data.type,
      subtitle: data.subtitle,
      excerpt: data.desc,
      keywords: [
        res.slug,
        `creston ${res.roman.toLowerCase()}`,
        `type ${res.key}`,
        `ref ${res.code}`,
        "architectural reference",
        "completed architectural reference",
        data.type,
        data.subtitle,
        "แบบอ้างอิงทางสถาปัตยกรรม",
        "สร้างจริง",
        "เครสตัน",
      ],
      body: [
        data.type,
        data.subtitle,
        data.desc,
        data.body,
        ...data.features,
        t.residence.disclaimer,
      ].join(" "),
    });
  }

  // 3. Collections Overview
  docs.push({
    id: "collections-overview",
    category: "properties",
    path: "/collections",
    eyebrow: t.residences.hero.eyebrow,
    title: t.residences.hero.lines.join(" "),
    subtitle: t.residences.arch.heading,
    excerpt: t.residences.hero.lead,
    keywords: [
      "collections",
      "all collections",
      "land collection",
      "architectural references",
      "creston i",
      "creston ii",
      "creston iii",
      "creston iv",
      "คอลเลกชัน",
      "คอลเลกชันที่ดิน",
      "แบบอ้างอิงทางสถาปัตยกรรม",
    ],
    body: [
      t.residences.hero.lead,
      t.residences.land.text,
      t.residences.arch.heading,
      t.residences.arch.sub,
      t.residences.imageryNote,
    ].join(" "),
  });

  // 4. Masterplan Overview & Zones A–G
  docs.push({
    id: "masterplan-overview",
    category: "masterplan",
    path: "/masterplan",
    eyebrow: t.masterplan.hero.eyebrow,
    title: t.masterplan.hero.lines.join(" "),
    subtitle: t.masterplan.mapNote,
    excerpt: t.masterplan.hero.lead,
    keywords: [
      "masterplan",
      "57 land plots",
      "zones",
      "valley estate",
      "ผังแม่บทพื้นที่",
      "ผังแม่บท",
      "มาสเตอร์แพลน",
    ],
    body: [
      t.masterplan.hero.lead,
      t.masterplan.mapNote,
      t.masterplan.aerial.places.overview.text,
      t.masterplan.aerial.places.creston.text,
      t.masterplan.explorer.heading,
      t.masterplan.explorer.lead,
      t.masterplan.archive.title,
      t.masterplan.archive.text,
    ].join(" "),
  });

  for (const zone of ZONES) {
    const zoneName = `${t.masterplan.explorer.zone} ${zone.label}`;
    docs.push({
      id: `masterplan-zone-${zone.key}`,
      category: "masterplan",
      path: "/masterplan",
      eyebrow: `${t.masterplan.hero.eyebrow} · ${zoneName}`,
      title: `${zoneName} (${zone.range})`,
      subtitle: t.masterplan.mapNote,
      excerpt: t.masterplan.explorer.lead,
      keywords: [
        zone.key,
        `zone ${zone.label.toLowerCase()}`,
        zone.range.toLowerCase(),
        "zone",
        "masterplan",
        "plot",
        "parcel",
        "โซน",
        "ผังแม่บท",
      ],
      body: `${zoneName} ${zone.range} ${t.masterplan.explorer.heading} ${t.masterplan.explorer.caption}`,
    });
  }

  // 5. The Legacy & Estate Philosophy
  docs.push({
    id: "legacy-philosophy",
    category: "legacy",
    path: "/legacy",
    eyebrow: t.legacy.hero.eyebrow,
    title: t.legacy.hero.lines.join(" "),
    subtitle: t.legacy.rhythm.heading,
    excerpt: t.legacy.hero.lead,
    keywords: [
      "legacy",
      "philosophy",
      "the land",
      "the craft",
      "the seclusion",
      "architecture",
      "nature",
      "heritage",
      "เรื่องราว",
      "ปรัชญา",
      "มรดก",
    ],
    body: [
      t.legacy.hero.lead,
      t.legacy.rhythm.heading,
      t.legacy.rhythm.body,
      t.legacy.body2,
      ...t.legacy.pillars.map((p) => `${p.label} ${p.subhead} ${p.body}`),
      t.legacy.disclaimer,
    ].join(" "),
  });

  // 6. Lifestyle & Gallery
  docs.push({
    id: "lifestyle-gallery",
    category: "lifestyle",
    path: "/lifestyles",
    eyebrow: t.amenities.hero.eyebrow,
    title: t.amenities.hero.lines.join(" "),
    subtitle: t.amenities.sec1.heading,
    excerpt: t.amenities.hero.lead,
    keywords: [
      "lifestyle",
      "gallery",
      "valley rhythm",
      "khao yai national park",
      "unesco",
      "pool",
      "fireplace",
      "lagoon",
      "ไลฟ์สไตล์",
      "แกลเลอรี",
      "อุทยานแห่งชาติเขาใหญ่",
    ],
    body: [
      t.amenities.hero.lead,
      t.amenities.sec1.heading,
      t.amenities.sec1.body,
      t.amenities.sec2.heading,
      t.amenities.sec2.body,
      ...t.amenities.residence.items.map((item) => `${item.title} ${item.text}`),
      ...t.amenities.estate.items.map((item) => `${item.title} ${item.text}`),
      ...t.amenities.beyond.items.map((item) => `${item.title} ${item.text}`),
    ].join(" "),
  });

  // 7. Location
  docs.push({
    id: "location-khao-yai",
    category: "location",
    path: "/location",
    eyebrow: t.location.hero.eyebrow,
    title: t.location.hero.lines.join(" "),
    subtitle: t.location.addressDetail,
    excerpt: t.location.hero.lead,
    keywords: [
      "location",
      "khao yai",
      "pak chong",
      "nakhon ratchasima",
      "directions",
      "arrival",
      "ทำเลที่ตั้ง",
      "เขาใหญ่",
      "ปากช่อง",
    ],
    body: [
      t.location.hero.lead,
      t.location.sec1.heading,
      t.location.sec1.body,
      t.location.sec2.heading,
      t.location.sec2.body,
      t.location.addressDetail,
    ].join(" "),
  });

  // 8. Private Client Desk & Enquiry
  docs.push({
    id: "private-enquiry",
    category: "enquiry",
    path: "/enquiry",
    eyebrow: t.contact.hero.eyebrow,
    title: t.contact.hero.lines.join(" "),
    subtitle: `${CONTACT.phone} · ${CONTACT.email}`,
    excerpt: t.contact.form.lead,
    keywords: [
      "enquiry",
      "private viewing",
      "private access",
      "contact",
      "phone",
      "email",
      "appointment",
      "advisory",
      "ติดต่อ",
      "นัดหมาย",
    ],
    body: [
      t.contact.hero.lead,
      t.contact.form.title,
      t.contact.form.lead,
      t.contact.details.address,
      CONTACT.phone,
      CONTACT.email,
    ].join(" "),
  });

  return docs;
}

export function normalizeSearchQuery(raw: string): string {
  return raw.trim().replace(/\s+/g, " ").slice(0, 180);
}

export function tokenizeQuery(query: string): string[] {
  const normalized = normalizeSearchQuery(query).toLowerCase();
  if (!normalized) return [];
  return Array.from(
    new Set(
      normalized
        .split(/[\s,.;:/|()–—-]+/)
        .map((token) => token.trim())
        .filter((token) => token.length >= 2 || /^[a-g0-9]$/i.test(token)),
    ),
  );
}

export function searchEstateDocuments(
  rawQuery: string,
  lang: SearchLang = "en",
  category: SearchCategory = "all",
  limit = 8,
): EstateSearchHit[] {
  const query = normalizeSearchQuery(rawQuery);
  const docs = buildEstateSearchIndex(lang).filter(
    (doc) => category === "all" || doc.category === category,
  );

  if (!query) {
    return docs.slice(0, limit).map((doc) => ({
      id: doc.id,
      category: doc.category,
      path: doc.path,
      eyebrow: doc.eyebrow,
      title: doc.title,
      subtitle: doc.subtitle,
      excerpt: doc.excerpt,
      score: 1,
    }));
  }

  const lowerQuery = query.toLowerCase();
  const tokens = tokenizeQuery(query);
  const scored: EstateSearchHit[] = [];

  for (const doc of docs) {
    const titleLower = doc.title.toLowerCase();
    const subtitleLower = (doc.subtitle || "").toLowerCase();
    const eyebrowLower = doc.eyebrow.toLowerCase();
    const keywordsLower = doc.keywords.join(" ").toLowerCase();
    const bodyLower = doc.body.toLowerCase();

    let score = 0;

    if (titleLower === lowerQuery) score += 120;
    else if (titleLower.includes(lowerQuery)) score += 70;

    if (subtitleLower.includes(lowerQuery)) score += 45;
    if (eyebrowLower.includes(lowerQuery)) score += 35;
    if (keywordsLower.includes(lowerQuery)) score += 50;
    if (bodyLower.includes(lowerQuery)) score += 25;

    for (const token of tokens) {
      if (titleLower.includes(token)) score += 18;
      if (subtitleLower.includes(token)) score += 12;
      if (keywordsLower.includes(token)) score += 15;
      if (eyebrowLower.includes(token)) score += 8;
      if (bodyLower.includes(token)) score += 6;
    }

    if (score > 0) {
      scored.push({
        id: doc.id,
        category: doc.category,
        path: doc.path,
        eyebrow: doc.eyebrow,
        title: doc.title,
        subtitle: doc.subtitle,
        excerpt: doc.excerpt,
        score,
      });
    }
  }

  return scored
    .sort((a, b) => b.score - a.score || a.title.localeCompare(b.title))
    .slice(0, limit);
}

export function buildEstateContextPrompt(
  query: string,
  hits: EstateSearchHit[],
  lang: SearchLang = "en",
): string {
  const docs = buildEstateSearchIndex(lang);
  const topDocs = hits
    .slice(0, 5)
    .map((hit) => docs.find((d) => d.id === hit.id))
    .filter((d): d is EstateSearchDocument => Boolean(d));

  const contextBlock = topDocs.length
    ? topDocs
        .map(
          (doc, idx) =>
            `[${idx + 1}] ${doc.eyebrow} — ${doc.title} (${doc.path})\n${doc.body}`,
        )
        .join("\n\n")
    : docs
        .slice(0, 4)
        .map(
          (doc, idx) =>
            `[${idx + 1}] ${doc.eyebrow} — ${doc.title} (${doc.path})\n${doc.excerpt}`,
        )
        .join("\n\n");

  const languageNote =
    lang === "th"
      ? "Respond concisely in refined Thai."
      : "Respond concisely in refined British English.";

  return [
    `Visitor search query: "${query}"`,
    languageNote,
    "Official Estate Documentation Excerpts:",
    contextBlock,
    "",
    "Provide a clear, factual 2–4 sentence answer helping the visitor locate the relevant property, section, or Khao Yai context. Never invent floor plans, unverified pricing, or unverified plot dimensions, and reflect that The Creston Hill offers private valley land plots governed by unified American Contemporary design guidelines.",
  ].join("\n");
}

interface RawGroundingChunk {
  web?: {
    uri?: string;
    title?: string;
  };
}

export function extractGroundingSources(
  groundingChunks?: RawGroundingChunk[] | null,
): GroundingSource[] {
  if (!Array.isArray(groundingChunks)) return [];
  const seen = new Set<string>();
  const sources: GroundingSource[] = [];

  for (const chunk of groundingChunks) {
    const uri = chunk?.web?.uri?.trim();
    if (!uri || seen.has(uri)) continue;
    try {
      const parsed = new URL(uri);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") continue;
      seen.add(uri);
      sources.push({
        title: chunk.web?.title?.trim() || parsed.hostname,
        uri,
      });
    } catch {
      continue;
    }
  }

  return sources;
}
