import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import assert from "node:assert/strict";
import {
  ATELIER_CHAPTERS,
  CURATED_FOLIO_PLATES,
  getActiveAtelierChapter,
  getNextAtelierChapterId,
  resolveHeaderPresentation,
  shouldHideHeader,
} from "./editorialAtelier";

test("ATELIER_CHAPTERS exposes 3 verified estate chapters with existing local assets", () => {
  assert.equal(ATELIER_CHAPTERS.length, 3);
  for (const chapter of ATELIER_CHAPTERS) {
    assert.ok(chapter.image.startsWith("/assets/"));
    assert.ok(chapter.to.startsWith("/"));
    const diskPath = path.join(process.cwd(), "public", chapter.image);
    assert.ok(fs.existsSync(diskPath), `Missing atelier chapter asset on disk: ${chapter.image}`);
  }
});

test("CURATED_FOLIO_PLATES exposes 3 verified gallery plates with existing local assets", () => {
  assert.equal(CURATED_FOLIO_PLATES.length, 3);
  assert.deepEqual(
    CURATED_FOLIO_PLATES.map((p) => p.id),
    ["land", "masterplan", "lifestyle"],
  );
  for (const plate of CURATED_FOLIO_PLATES) {
    const diskPath = path.join(process.cwd(), "public", plate.image);
    assert.ok(fs.existsSync(diskPath), `Missing curated folio asset on disk: ${plate.image}`);
  }
});

test("getActiveAtelierChapter returns matching chapter or falls back to first", () => {
  assert.equal(getActiveAtelierChapter(ATELIER_CHAPTERS, "craft").id, "craft");
  assert.equal(getActiveAtelierChapter(ATELIER_CHAPTERS, "unknown").id, "terrain");
});

test("getNextAtelierChapterId wraps cleanly forward and backward", () => {
  assert.equal(getNextAtelierChapterId(ATELIER_CHAPTERS, "terrain", 1), "craft");
  assert.equal(getNextAtelierChapterId(ATELIER_CHAPTERS, "sanctuary", 1), "terrain");
  assert.equal(getNextAtelierChapterId(ATELIER_CHAPTERS, "terrain", -1), "sanctuary");
});

test("shouldHideHeader keeps header visible when menu or search overlay is open", () => {
  assert.equal(shouldHideHeader(400, 300, false, false), true);
  assert.equal(shouldHideHeader(400, 300, true, false), false);
  assert.equal(shouldHideHeader(400, 300, false, true), false);
  assert.equal(shouldHideHeader(120, 80, false, false), false);
  assert.equal(shouldHideHeader(300, 360, false, false), false);
});

test("resolveHeaderPresentation keeps hero headers transparent with adaptive white or dark ink", () => {
  assert.deepEqual(resolveHeaderPresentation("light", false, false, false), {
    transparent: true,
    ink: "white",
    modeAttr: "transparent-light",
  });
  assert.deepEqual(resolveHeaderPresentation(true, false, false, false), {
    transparent: true,
    ink: "white",
    modeAttr: "transparent-light",
  });
  assert.deepEqual(resolveHeaderPresentation("dark", false, false, false), {
    transparent: true,
    ink: "dark",
    modeAttr: "transparent-dark",
  });
  assert.deepEqual(resolveHeaderPresentation("dark", true, false, false), {
    transparent: false,
    ink: "dark",
    modeAttr: "white",
  });
  assert.deepEqual(resolveHeaderPresentation("light", false, true, false), {
    transparent: false,
    ink: "dark",
    modeAttr: "white",
  });
  assert.deepEqual(resolveHeaderPresentation(false, false, false, false), {
    transparent: false,
    ink: "dark",
    modeAttr: "white",
  });
});

