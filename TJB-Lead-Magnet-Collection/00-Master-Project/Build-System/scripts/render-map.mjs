// Render Lead-Magnet-Map.html to a one-page landscape PDF. Usage: node render-map.mjs <in.html> <out.pdf>
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const [, , inp, out] = process.argv;
const b = await chromium.launch();
const p = await b.newPage();
await p.goto("file://" + inp, { waitUntil: "load" });
await p.evaluate(() => document.fonts.ready);
await p.pdf({ path: out, preferCSSPageSize: true, printBackground: true, tagged: true });
await b.close();
