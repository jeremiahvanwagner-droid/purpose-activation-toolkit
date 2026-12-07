// Resolves every {{scr: Book C:V}} token found in LM-*/03-Manuscript/*.md against the
// public-domain World English Bible (WEB) text from the open `@midvash/bible-data`
// dataset, and writes scripture-cache.json. The build NEVER types scripture by hand: text
// comes only from this cache, so every quotation is exact and auditable.
//
// Usage (needs network + the package once):
//   BIBLE_DATA_PATH=/abs/path/node_modules/@midvash/bible-data/dist/index.js \
//   node 00-Master-Project/Build-System/scripts/fetch-scripture.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { TOKEN_RE, VERSION, VERSION_LABEL, parseRef } from "./books.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../..");
const cachePath = path.resolve(here, "../scripture-cache.json");
const modPath = process.env.BIBLE_DATA_PATH;
const mod = await import(modPath ? pathToFileURL(modPath).href : "@midvash/bible-data");

const cache = fs.existsSync(cachePath) ? JSON.parse(fs.readFileSync(cachePath, "utf8")) : {};
const refs = new Set();
for (const d of fs.readdirSync(root).filter((d) => d.startsWith("LM-"))) {
  const dir = path.join(root, d, "03-Manuscript");
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".md"))) {
    const txt = fs.readFileSync(path.join(dir, f), "utf8");
    for (const m of txt.matchAll(TOKEN_RE)) refs.add(m[1].trim());
  }
}

let added = 0;
for (const ref of [...refs].sort()) {
  const p = parseRef(ref);
  const key = `${VERSION}|${p.osis}|${p.chapter}|${p.from}|${p.to}`;
  if (cache[key]) continue;
  const chap = await mod.getChapter(VERSION, p.osis, p.chapter);
  const verses = chap.verses.filter((v) => v.number >= p.from && v.number <= p.to);
  if (verses.length !== p.to - p.from + 1) throw new Error(`Missing verses for ${ref}`);
  cache[key] = {
    ref: `${p.book} ${p.chapter}:${p.from}${p.to !== p.from ? "–" + p.to : ""}`,
    text: verses.map((v) => v.text.trim()).join(" "),
    translation: VERSION_LABEL,
    source: "@midvash/bible-data (public-domain World English Bible)",
  };
  added += 1;
}
fs.writeFileSync(cachePath, JSON.stringify(cache, null, 2) + "\n");
console.log(`Scripture cache: ${Object.keys(cache).length} passages (${added} new) → ${cachePath}`);
