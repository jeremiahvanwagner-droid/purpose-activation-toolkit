// TJB Lead Magnet build: manuscript.md → (scripture resolve) → pandoc → HTML → Chromium PDF (Digital 6×9, Print Letter)
// + editable HTML + DOCX + cover PNG + social card PNG + build-report.json
// Usage: node build.mjs LM-01 [LM-02 …] | all     (run from anywhere)
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { TOKEN_RE, VERSION, VERSION_LABEL, parseRef } from "./books.mjs";
import { motifSvg } from "./motifs.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const here = path.dirname(fileURLToPath(import.meta.url));
const sys = path.resolve(here, "..");
const root = path.resolve(sys, "../..");
const cache = JSON.parse(fs.readFileSync(path.join(sys, "scripture-cache.json"), "utf8"));
const css = fs.readFileSync(path.join(sys, "theme.css"), "utf8");

const fontData = (f) => "data:font/woff2;base64," + fs.readFileSync(path.join(sys, "fonts", f)).toString("base64");
const inlineCss = css.replace(/url\("fonts\/([^"]+)"\)/g, (_, f) => `url("${fontData(f)}")`);

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function parseFront(md) {
  const m = md.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) throw new Error("Manuscript is missing YAML front matter");
  const meta = {};
  for (const line of m[1].split("\n")) {
    const k = line.match(/^([a-z_]+):\s*(.*)$/);
    if (k) meta[k[1]] = k[2].replace(/^"(.*)"$/, "$1");
  }
  return { meta, body: md.slice(m[0].length) };
}

function expandScripture(body, id) {
  return body.replace(TOKEN_RE, (_, ref) => {
    const p = parseRef(ref.trim());
    const key = `${VERSION}|${p.osis}|${p.chapter}|${p.from}|${p.to}`;
    const c = cache[key];
    if (!c) throw new Error(`${id}: scripture not in cache (run fetch-scripture.mjs): ${ref}`);
    return `\n:::: scripture\n“${c.text}”\n\n::: ref\n${c.ref} (${VERSION_LABEL})\n:::\n::::\n`;
  });
}

function pandocHtml(md) {
  return execFileSync("pandoc", ["-f", "markdown+fenced_divs+task_lists+smart+pipe_tables-auto_identifiers", "-t", "html5", "--no-highlight", "--lua-filter", path.join(sys, "tjb.lua"), "--wrap=none"], { input: md, maxBuffer: 1 << 28 }).toString();
}

function coverHtml(m) {
  return `<section class="cover">${motifSvg(m.motif)}
  <div class="c-top"><span>Truth J Blue</span><span class="c-code">${esc(m.code)}</span></div>
  <div class="c-body"><div class="c-kicker">${esc(m.kicker)}</div>
    <h1 class="c-title">${esc(m.title)}</h1><div class="c-rule"></div><div class="c-sub">${esc(m.subtitle)}</div></div>
  <div class="c-foot"><span>${esc(m.format_label || "Guide")}</span><span>Truth J Blue LLC</span></div></section>`;
}

function copyHtml(m) {
  return `<section class="copy"><div class="big">${esc(m.title)}</div>
<p>${esc(m.subtitle)}</p>
<h2>About this guide</h2>
<p>${esc(m.code)} · A Truth J Blue educational resource · Version ${esc(m.version || "1.0")} · ${esc(m.date || "December 2026")}</p>
<p><strong>Release status: ${esc(m.status || "DRAFT — pending Truth J Blue approval")}.</strong></p>
<h2>What this is — and is not</h2>
<p>This guide is for personal reflection and education. It is not medical, mental-health, legal, financial or professional advice, and it does not diagnose or treat anything. It does not promise any particular result. If you are in distress or in danger, contact a qualified professional or your local emergency services.</p>
${m.disclaimer_extra ? `<p>${esc(m.disclaimer_extra)}</p>` : ""}
<h2>Scripture</h2>
<p>Where Scripture is quoted it is from the World English Bible (WEB), a modern-English translation that is in the public domain. Scripture is offered for reflection, and is not used here to make promises about outcomes.</p>
<h2>Accessibility</h2>
<p>The digital edition is a tagged PDF with selectable text, bookmarks and a logical reading order; headings are real headings and body text is set at a comfortable size. The print edition provides extra writing space. If you need another format, contact Truth J Blue through truthjblue.com.</p>
<h2>Your information</h2>
<p>Nothing you write in this guide is collected. If you complete it on paper or in a PDF reader, it stays with you.</p>
<h2>Rights</h2>
<p>© 2026 Truth J Blue LLC. All rights reserved. You may share the unaltered guide with a friend or small group; please keep this page with it.</p>
</section>`;
}

function injectedCss(edition, m) {
  const [w, h] = edition === "digital" ? ["6in", "9in"] : ["8.5in", "11in"];
  const mar = edition === "digital" ? ".7in .6in .8in" : ".95in .9in 1in";
  const run = `${m.code} · ${m.title}`.replace(/"/g, "'");
  return `@page{size:${w} ${h}}
@page cover{margin:0}
@page body{margin:${mar};
 @bottom-left{content:"${run}";font:500 7.4pt Inter,sans-serif;color:#4B5059;letter-spacing:.03em;vertical-align:top;padding-top:.2in}
 @bottom-right{content:"Page " counter(page);font:500 7.4pt Inter,sans-serif;color:#4B5059;vertical-align:top;padding-top:.2in}
 @top-left{content:"TRUTH J BLUE";font:600 6.4pt Inter,sans-serif;color:#7A5C14;letter-spacing:.2em;vertical-align:bottom;padding-bottom:.16in}}
.ed-digital .cover{width:6in;height:8.97in}.ed-print .cover{width:8.5in;height:10.97in}`;
}

function fullHtml(edition, m, bodyHtml, { cssText = inlineCss, cover = true } = {}) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(m.title)} — Truth J Blue</title>
<meta name="author" content="Truth J Blue LLC"><meta name="description" content="${esc(m.description || m.subtitle)}">
<style>${cssText}\n${injectedCss(edition, m)}</style></head>
<body class="ed-${edition}">${cover ? coverHtml(m) : ""}${copyHtml(m)}<main class="main">${bodyHtml}</main></body></html>`;
}

function socialHtml(m) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${inlineCss}
html,body{margin:0;width:1080px;height:1350px;background:#081F3A}
.card{position:relative;width:1080px;height:1350px;background:#081F3A;color:#F5F7FA;font-family:Inter,sans-serif;overflow:hidden}
.card svg.motif{position:absolute;left:190px;top:90px;width:700px;height:1050px;opacity:.9}
.top{position:absolute;left:84px;right:84px;top:80px;display:flex;justify-content:space-between;font:600 24px Inter;letter-spacing:.26em;text-transform:uppercase;color:#C9A24D}
.hook{position:absolute;left:84px;right:84px;bottom:230px;font:700 70px/1.1 "Libre Caslon Text",serif;color:#F5F7FA}
.rule{position:absolute;left:84px;bottom:196px;width:150px;height:4px;background:#C9A24D}
.sub{position:absolute;left:84px;right:84px;bottom:110px;font:500 28px/1.35 Inter;color:#D6DCE6}
.foot{position:absolute;left:84px;right:84px;bottom:50px;font:500 21px Inter;letter-spacing:.16em;text-transform:uppercase;color:#B7BEC9}
</style></head><body><div class="card">${motifSvg(m.motif)}
<div class="top"><span>Truth J Blue</span><span>${esc(m.code)}</span></div>
<div class="hook">${esc(m.hook || m.title)}</div><div class="rule"></div>
<div class="sub">${esc(m.title)}</div><div class="foot">Draft promo concept · not for publication</div></div></body></html>`;
}

async function renderPdf(browser, html, outPath) {
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: outPath, preferCSSPageSize: true, printBackground: true, tagged: true, outline: true });
  await page.close();
}

async function buildOne(browser, dir) {
  const lmDir = path.join(root, dir);
  const msDir = path.join(lmDir, "03-Manuscript");
  const mdFile = fs.readdirSync(msDir).find((f) => f.endsWith(".md") && !f.toLowerCase().startsWith("readme"));
  if (!mdFile) throw new Error(`${dir}: no manuscript`);
  const raw = fs.readFileSync(path.join(msDir, mdFile), "utf8");
  const { meta: m, body } = parseFront(raw);
  const slug = m.slug || mdFile.replace(/\.md$/, "");
  const md = expandScripture(body, dir);
  const bodyHtml = pandocHtml(md);

  const pdfDir = path.join(lmDir, "05-PDF-Deliverables");
  const edDir = path.join(lmDir, "04-Editable-Design");
  const proDir = path.join(lmDir, "07-Promotional-Assets");
  [pdfDir, edDir, proDir].forEach((d) => fs.mkdirSync(d, { recursive: true }));

  const report = { id: m.code, title: m.title, files: {} };
  for (const ed of ["digital", "print"]) {
    const html = fullHtml(ed, m, bodyHtml);
    const out = path.join(pdfDir, `${slug}-${ed === "digital" ? "Digital" : "Print"}.pdf`);
    await renderPdf(browser, html, out);
    report.files[ed] = path.relative(root, out);
    if (ed === "digital") fs.writeFileSync(path.join(edDir, `${slug}-source.html`), html);
  }
  // cover + social PNGs
  const pg = await browser.newPage({ viewport: { width: 600, height: 900 }, deviceScaleFactor: 2 });
  await pg.setContent(fullHtml("digital", m, ""), { waitUntil: "load" });
  await pg.evaluate(() => document.fonts.ready);
  const coverEl = await pg.$(".cover");
  const coverPng = path.join(pdfDir, `${slug}-Cover.png`);
  await coverEl.screenshot({ path: coverPng });
  await pg.close();
  const sp = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
  await sp.setContent(socialHtml(m), { waitUntil: "load" });
  await sp.evaluate(() => document.fonts.ready);
  const socialPng = path.join(proDir, `${slug}-Promo-Card-4x5.png`);
  await sp.screenshot({ path: socialPng });
  await sp.close();
  report.files.cover = path.relative(root, coverPng);
  report.files.social = path.relative(root, socialPng);

  // DOCX (editable)
  const docx = path.join(edDir, `${slug}-Editable.docx`);
  const ref = path.join(sys, "reference.docx");
  const args = ["-f", "markdown+fenced_divs+task_lists+smart+pipe_tables-auto_identifiers", "-t", "docx", "--lua-filter", path.join(sys, "tjb-docx.lua"), "-o", docx,
    "-M", `title=${m.title}`, "-M", `subtitle=${m.subtitle}`, "-M", "author=Truth J Blue LLC"];
  if (fs.existsSync(ref)) args.push("--reference-doc", ref);
  execFileSync("pandoc", args, { input: md });
  report.files.docx = path.relative(root, docx);

  // PDF metadata post-process
  execFileSync("python3", ["-I", path.join(here, "postpdf.py"), pdfDir, slug, m.title, m.subtitle, m.keywords || "", m.code], { stdio: "inherit" });

  fs.writeFileSync(path.join(msDir, ".build-report.json"), JSON.stringify(report, null, 2));
  console.log(`✔ ${m.code} ${m.title}`);
  return report;
}

const argv = process.argv.slice(2);
const dirs = fs.readdirSync(root).filter((d) => /^LM-\d\d-/.test(d)).sort();
const targets = argv.length === 0 || argv[0] === "all" ? dirs : dirs.filter((d) => argv.some((a) => d.startsWith(a)));
const browser = await chromium.launch();
try {
  for (const t of targets) await buildOne(browser, t);
} finally {
  await browser.close();
}
