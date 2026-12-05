import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  CONTENT,
  CONTENT_NAMESPACES,
  LOCALE_METADATA,
  SUPPORTED_LOCALES,
  getLocaleFromPathname,
  getNamespaceContent,
  interpolateTranslation,
  localePath,
  normalizeLocale,
  resolveTranslationKey,
  stripLocale,
} from "../content/registry";

describe("Translation content registry and locale helpers", () => {
  it("exposes supported EN and TH locales with complete metadata and shared namespaces", () => {
    assert.deepEqual([...SUPPORTED_LOCALES], ["en", "th"]);
    assert.equal(LOCALE_METADATA.en.hrefLang, "en");
    assert.equal(LOCALE_METADATA.th.hrefLang, "th");
    assert.ok(CONTENT_NAMESPACES.includes("nav"));
    assert.ok(CONTENT_NAMESPACES.includes("home"));
    assert.ok(CONTENT_NAMESPACES.includes("contact"));
    assert.ok(CONTENT_NAMESPACES.includes("footer"));

    const thNamespaces = Object.keys(CONTENT.th);
    for (const ns of CONTENT_NAMESPACES) {
      assert.ok(thNamespaces.includes(ns), `Thai dictionary should include namespace "${ns}"`);
    }
  });

  it("normalizes locales and converts routes between English and Thai cleanly", () => {
    assert.equal(normalizeLocale("th-TH"), "th");
    assert.equal(normalizeLocale("/th/legacy"), "th");
    assert.equal(normalizeLocale("en-GB"), "en");
    assert.equal(normalizeLocale("fr"), "en");

    assert.equal(getLocaleFromPathname("/"), "en");
    assert.equal(getLocaleFromPathname("/legacy"), "en");
    assert.equal(getLocaleFromPathname("/th"), "th");
    assert.equal(getLocaleFromPathname("/th/legacy"), "th");

    assert.equal(stripLocale("/th"), "/");
    assert.equal(stripLocale("/th/collections/creston-i"), "/collections/creston-i");
    assert.equal(stripLocale("/masterplan"), "/masterplan");

    assert.equal(localePath("en", "/legacy"), "/legacy");
    assert.equal(localePath("th", "/"), "/th");
    assert.equal(localePath("th", "/legacy"), "/th/legacy");
    assert.equal(localePath("th", "enquiry?interest=viewing"), "/th/enquiry?interest=viewing");
  });

  it("resolves dot-notation translation keys with automatic English fallback and interpolation", () => {
    assert.equal(resolveTranslationKey(CONTENT.en, "nav.home"), CONTENT.en.nav.home);
    assert.equal(resolveTranslationKey(CONTENT.th, "nav.home"), CONTENT.th.nav.home);

    const partialTh = { ...CONTENT.th, nav: { ...CONTENT.th.nav } } as typeof CONTENT.en;
    delete (partialTh.nav as Record<string, unknown>).home;
    assert.equal(
      resolveTranslationKey(partialTh, "nav.home", { fallbackDictionary: CONTENT.en }),
      CONTENT.en.nav.home,
    );

    assert.equal(
      resolveTranslationKey(CONTENT.en, "nonexistent.key", { fallbackText: "Default {{name}}", params: { name: "Creston" } }),
      "Default Creston",
    );
    assert.equal(
      interpolateTranslation("Welcome {{guest}} to {estate}", { guest: "Arthit", estate: "The Creston Hill" }),
      "Welcome Arthit to The Creston Hill",
    );
  });

  it("provides scoped namespace access for modular components", () => {
    const enNav = getNamespaceContent(CONTENT.en, "nav");
    const thNav = getNamespaceContent(CONTENT.th, "nav");
    assert.equal(enNav.enquiry, CONTENT.en.nav.enquiry);
    assert.equal(thNav.enquiry, CONTENT.th.nav.enquiry);
  });
});
