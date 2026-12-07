import test from "node:test";
import assert from "node:assert/strict";
import {
  COLLECTIONS_CONTENT,
  CONTACT,
  HOME_CONTENT,
  IMG,
  LEGACY_CONTENT,
  LIFESTYLES_CONTENT,
  LOCATION_CONTENT,
  MEDIA_ASSETS,
  RESIDENCES,
  getCollectionsContent,
  getHomeContent,
  getLegacyContent,
  getLifestylesContent,
  getLocationContent,
  resolveLocalized,
  resolveRouteLabel,
} from "./contentStore";

test("centralized media assets and estate records have valid non-empty paths", () => {
  for (const [key, path] of Object.entries(MEDIA_ASSETS)) {
    assert.equal(typeof path, "string", `Asset ${key} must be a string`);
    assert.ok(path.startsWith("/"), `Asset ${key} must be a root-relative path`);
  }
  assert.ok(CONTACT.phone.length > 0);
  assert.ok(IMG.lake.startsWith("/assets/"));
  assert.equal(RESIDENCES.length, 4);
});

test("resolveLocalized selects English and Thai strings accurately", () => {
  const sample = { en: "Estate", th: "หน้าแรก" };
  assert.equal(resolveLocalized(sample, "en"), "Estate");
  assert.equal(resolveLocalized(sample, "th"), "หน้าแรก");
});

test("getHomeContent resolves complete bilingual copy and asset plates", () => {
  const en = getHomeContent("en");
  const th = getHomeContent("th");

  assert.equal(en.chapters.length, HOME_CONTENT.chapters.length);
  assert.equal(th.chapters.length, HOME_CONTENT.chapters.length);
  assert.equal(en.materiality.plates.length, 3);
  assert.equal(th.materiality.plates.length, 3);
  assert.equal(en.directory.items.length, 7);
  assert.notEqual(en.editorialQuote, th.editorialQuote);
  for (const plate of en.materiality.plates) {
    assert.ok(plate.src.startsWith("/assets/"));
    assert.ok(plate.alt.length > 10);
  }
});

test("getLegacyContent preserves all three pillars, charter lists, and video posters in EN and TH", () => {
  const en = getLegacyContent("en");
  const th = getLegacyContent("th");

  assert.equal(en.pillars.length, LEGACY_CONTENT.pillars.length);
  assert.equal(th.pillars.length, LEGACY_CONTENT.pillars.length);
  assert.equal(en.ourRole.estateCard.items.length, 3);
  assert.equal(th.ourRole.estateCard.items.length, 3);
  assert.equal(en.ourRole.ownerCard.items.length, 3);
  assert.equal(th.ourRole.ownerCard.items.length, 3);
  assert.ok(en.valleyInterlude.src.startsWith("/media/"));
});

test("getLifestylesContent resolves triptych, filter tabs, and monograph gallery plates", () => {
  const en = getLifestylesContent("en");
  const th = getLifestylesContent("th");

  assert.equal(en.triptych.length, 3);
  assert.equal(th.triptych.length, 3);
  assert.equal(en.gallery.filterTabs.length, 4);
  assert.equal(en.gallery.plates.length, LIFESTYLES_CONTENT.gallery.plates.length);
  assert.equal(th.gallery.plates.length, LIFESTYLES_CONTENT.gallery.plates.length);
  assert.ok(en.hero.video?.startsWith("/media/") || en.hero.image?.startsWith("/assets/"));
  assert.notEqual(en.hero.eyebrow, th.hero.eyebrow);
});

test("getLocationContent and getCollectionsContent maintain EN/TH structural parity", () => {
  const locEn = getLocationContent("en");
  const locTh = getLocationContent("th");
  assert.equal(locEn.gettingHere.distances.length, LOCATION_CONTENT.gettingHere.distances.length);
  assert.equal(locTh.gettingHere.distances.length, LOCATION_CONTENT.gettingHere.distances.length);
  assert.equal(locEn.gettingHere.travelNotes.length, 2);
  assert.equal(locTh.gettingHere.travelNotes.length, 2);

  const colEn = getCollectionsContent("en");
  const colTh = getCollectionsContent("th");
  assert.equal(colEn.railChapters.length, COLLECTIONS_CONTENT.railChapters.length);
  assert.equal(colTh.railChapters.length, COLLECTIONS_CONTENT.railChapters.length);
  assert.notEqual(colEn.closingStatement.headline, colTh.closingStatement.headline);
});

test("resolveRouteLabel maps English and Thai paths cleanly", () => {
  assert.equal(resolveRouteLabel("/", "en"), "THE ESTATE");
  assert.equal(resolveRouteLabel("/th", "th"), "หน้าแรก");
  assert.equal(resolveRouteLabel("/legacy", "en"), "THE LEGACY");
  assert.equal(resolveRouteLabel("/th/location", "th"), "ทำเลที่ตั้ง");
  assert.equal(resolveRouteLabel("/collections/creston-iv", "en"), "CRESTON IV");
});
