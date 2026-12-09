// EN/TH content parity: both languages must carry the same keys, the same array lengths and
// non-empty strings, and Thai copy must not fall back to untranslated English sentences.
import { pathToFileURL } from "node:url";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

// The content modules use the "@/" alias and JSON imports; load them through a small rewrite.
const dir = mkdtempSync(join(tmpdir(), "i18n-"));
const src = resolve("src");
const account = JSON.parse(readFileSync(join(src, "content/account.json"), "utf8"));
writeFileSync(join(dir, "account.mjs"), `export default ${JSON.stringify(account)};`);
writeFileSync(join(dir, "edition.mjs"), readFileSync(join(src, "content/edition.ts"), "utf8"));
const load = async (lang) => {
  const code = readFileSync(join(src, `content/${lang}.js`), "utf8").replace(/import\s+(\w+)\s+from\s+["'][^"']*account\.json["'];?/, 'import $1 from "./account.mjs";');
  const file = join(dir, `${lang}.mjs`);
  writeFileSync(file, code.replace('from "./edition"', 'from "./edition.mjs"'));
  return (await import(pathToFileURL(file).href)).default;
};

const en = await load("en");
const th = await load("th");
const problems = [];
const LATIN_SENTENCE = /^[A-Za-z][A-Za-z ,.'’-]{24,}$/;

const ALLOW_EMPTY_WHEN_UNCONFIRMED = new Set([
  "content.common.hours.value",
  "content.contact.details.hoursValue",
]);

const walk = (a, b, path) => {
  if (typeof a !== typeof b || Array.isArray(a) !== Array.isArray(b)) return problems.push(`${path}: type differs`);
  if (Array.isArray(a)) {
    // Display line breaks ("lines") are set per language; everything else must match item for item.
    if (a.length !== b.length && !path.endsWith(".lines")) problems.push(`${path}: ${a.length} items in EN, ${b.length} in TH`);
    a.forEach((v, i) => i < b.length && walk(v, b[i], `${path}[${i}]`));
    if (path.endsWith(".lines")) b.forEach((v, i) => !String(v).trim() && problems.push(`${path}[${i}]: empty in TH`));
  } else if (a && typeof a === "object") {
    for (const k of Object.keys(a)) if (!(k in b)) problems.push(`${path}.${k}: missing in TH`);
    for (const k of Object.keys(b)) if (!(k in a)) problems.push(`${path}.${k}: missing in EN`);
    for (const k of Object.keys(a)) if (k in b) walk(a[k], b[k], `${path}.${k}`);
  } else if (typeof a === "string") {
    const isUnconfirmedHours =
      ALLOW_EMPTY_WHEN_UNCONFIRMED.has(path) &&
      en?.common?.hours?.confirmed === false &&
      th?.common?.hours?.confirmed === false;
    if (!isUnconfirmedHours) {
      if (!a.trim()) problems.push(`${path}: empty in EN`);
      if (!b.trim()) problems.push(`${path}: empty in TH`);
    }
    if (path !== "content.home.edition.hero.title" && a.length > 24 && a === b && LATIN_SENTENCE.test(b)) problems.push(`${path}: TH is untranslated English`);
  }
};
walk(en, th, "content");

if (problems.length) {
  console.error(`EN/TH parity: ${problems.length} problem(s)\n` + problems.map((p) => `  - ${p}`).join("\n"));
  process.exit(1);
}
console.log("EN/TH parity: OK");
