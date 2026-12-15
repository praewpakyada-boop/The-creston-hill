import assert from "node:assert/strict";
import test from "node:test";
import {
  buildEstateContextPrompt,
  buildEstateSearchIndex,
  extractGroundingSources,
  normalizeSearchQuery,
  searchEstateDocuments,
} from "./estateSearch.ts";

test("buildEstateSearchIndex includes core LAND Collection, Creston I–IV, and masterplan zones", () => {
  const enIndex = buildEstateSearchIndex("en");
  const thIndex = buildEstateSearchIndex("th");

  assert.equal(enIndex.length, thIndex.length);
  assert.ok(enIndex.some((doc) => doc.path === "/collections/land"));
  assert.ok(enIndex.some((doc) => doc.path === "/collections/creston-i"));
  assert.ok(enIndex.some((doc) => doc.path === "/collections/creston-ii"));
  assert.ok(enIndex.some((doc) => doc.path === "/collections/creston-iii"));
  assert.ok(enIndex.some((doc) => doc.path === "/collections/creston-iv"));
  assert.ok(enIndex.some((doc) => doc.id === "masterplan-zone-a"));
  assert.ok(enIndex.some((doc) => doc.id === "location-khao-yai"));
});

test("searchEstateDocuments ranks Creston I–IV and LAND Collection accurately", () => {
  const crestonHits = searchEstateDocuments("Creston III", "en");
  assert.ok(crestonHits.length > 0);
  assert.equal(crestonHits[0].path, "/collections/creston-iii");

  const landHits = searchEstateDocuments("57 land plots", "en", "properties");
  assert.ok(landHits.length > 0);
  assert.equal(landHits[0].path, "/collections/land");

  const pakChongHits = searchEstateDocuments("Pak Chong", "en");
  assert.ok(pakChongHits.some((hit) => hit.path === "/location"));
});

test("searchEstateDocuments supports Thai queries and category filtering", () => {
  const thHits = searchEstateDocuments("ปากช่อง", "th");
  assert.ok(thHits.some((hit) => hit.path === "/location"));

  const masterplanOnly = searchEstateDocuments("Zone", "en", "masterplan");
  assert.ok(masterplanOnly.length > 0);
  assert.ok(masterplanOnly.every((hit) => hit.category === "masterplan"));
});

test("normalizeSearchQuery trims whitespace and bounds length", () => {
  assert.equal(normalizeSearchQuery("   Creston   IV  "), "Creston IV");
  assert.equal(normalizeSearchQuery("a".repeat(300)).length, 180);
});

test("buildEstateContextPrompt embeds estate positioning and matched excerpts", () => {
  const hits = searchEstateDocuments("Creston I", "en");
  const prompt = buildEstateContextPrompt("Creston I", hits, "en");
  assert.ok(prompt.includes("Creston I"));
  assert.ok(prompt.includes("The Creston Hill"));
  assert.ok(prompt.includes("British English"));
});

test("extractGroundingSources filters invalid URLs and deduplicates web chunks", () => {
  const sources = extractGroundingSources([
    { web: { uri: "https://whc.unesco.org/en/list/590/", title: "Dong Phayayen-Khao Yai" } },
    { web: { uri: "https://whc.unesco.org/en/list/590/", title: "Duplicate" } },
    { web: { uri: "javascript:alert(1)", title: "Unsafe" } },
    { web: { uri: "https://www.thecrestonhill.com/", title: "" } },
  ]);

  assert.equal(sources.length, 2);
  assert.equal(sources[0].title, "Dong Phayayen-Khao Yai");
  assert.equal(sources[1].title, "www.thecrestonhill.com");
});
