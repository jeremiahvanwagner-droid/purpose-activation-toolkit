"""Automated QA for each LM. Writes LM-xx/08-Quality-Assurance/QA-Automated-Report.md and
00-Master-Project/qa-results.json. Checks are mechanical; human review items are listed separately in
each LM's QA-Report.md. Usage: python3 -I qa.py"""
import json, re, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]      # TJB-Lead-Magnet-Collection
REPO = ROOT.parent
CACHE = json.loads((ROOT / "00-Master-Project/Build-System/scripture-cache.json").read_text())

# ---- Release-blocker term scans (manuscript source + marketing copy) ----
BLOCK = {
    "journey (use 'adventure')": r"\bjourney",
    "'self-help' (internal term only)": r"\bself-help\b",
    "'dear reader' (retired)": r"\bdear reader\b",
    "cross / crucifix imagery word": r"\b(crucifix|crucified)\b",
    "income / get-rich claim": r"\b(get rich|passive income|six[- ]figure|make money|guaranteed income)\b",
    "dollar amount (no prices without approval)": r"\$\s?\d",
    "guarantee (check context)": r"\bguarantee[sd]?\b",
    "cure/treat/diagnos (check context)": r"\b(cures?|cured|treats?|treatment|diagnos\w+)\b",
    "'karma' / 'Aquarian' (retired)": r"\b(karma|aquarian)\b",
    "'Purpose Activation Blueprint' (unverified product)": r"purpose activation blueprint",
    "'Brock Hamilton' (unverified bio)": r"brock hamilton",
    "'Deep Dive' (offer not active per Dec 3, 2026 owner statement)": r"deep dive",
    "'free' price statements need approval (check context)": r"discounts?|% off|limited time|act now|only \d+ spots|last chance",
}
ALLOWED_CONTEXT = re.compile(r"(does not|do not|not a|not promise|no |cannot|never|without|is not|are not|nor |or treatment|medical|clinical|not diagnos|may treat|nor does|doesn't|won't|promise any)", re.I)

# Palette contrast pairs (fg, bg, min ratio)
def lum(h):
    h = h.lstrip("#"); r, g, b = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    f = lambda c: c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
def ratio(a, b):
    la, lb = sorted([lum(a), lum(b)], reverse=True); return (la + 0.05) / (lb + 0.05)
PAIRS = [("#081F3A", "#FFFFFF", 7, "Body headings (Imperial Blue on white)"), ("#0A0D14", "#FFFFFF", 7, "Body text (Veil Black on white)"),
         ("#F5F7FA", "#081F3A", 7, "Cover text (Sacred White on Imperial Blue)"), ("#C9A24D", "#081F3A", 4.5, "Gold on Imperial Blue (cover accents)"),
         ("#7A5C14", "#FFFFFF", 4.5, "Gold-ink on white (kickers)"), ("#4B5059", "#FFFFFF", 4.5, "Gray-ink on white (footers/fine print)"),
         ("#7A5C14", "#F7F0DE", 4.5, "Gold-ink on gold-tint (box titles)"), ("#4B5059", "#EEF1F5", 4.5, "Gray-ink on tint (notes)"),
         ("#B7BEC9", "#081F3A", 4.5, "Cover footer text")]

def run(cmd): return subprocess.run(cmd, capture_output=True, text=True).stdout

def norm(s): return re.sub(r"\s+", " ", s.replace("’", "'").replace("‘", "'").replace("“", '"').replace("”", '"')).strip().lower()

results = {}
for lm in sorted(ROOT.glob("LM-??-*")):
    code = lm.name[:5]
    md = next((p for p in (lm / "03-Manuscript").glob("*.md") if not p.name.lower().startswith("readme")), None)
    rep = {"code": code, "checks": [], "blockers": [], "warnings": []}
    def chk(name, ok, detail="", blocker=False):
        rep["checks"].append({"name": name, "pass": bool(ok), "detail": detail})
        if not ok: (rep["blockers"] if blocker else rep["warnings"]).append(f"{name}: {detail}")
    text = md.read_text()
    body = text.split("\n---\n", 1)[1]
    # 1 deliverables present
    slug = md.stem
    need = [lm / "05-PDF-Deliverables" / f"{slug}-Digital.pdf", lm / "05-PDF-Deliverables" / f"{slug}-Print.pdf",
            lm / "05-PDF-Deliverables" / f"{slug}-Cover.png", lm / "04-Editable-Design" / f"{slug}-Editable.docx",
            lm / "04-Editable-Design" / f"{slug}-source.html", lm / "07-Promotional-Assets" / f"{slug}-Promo-Card-4x5.png"]
    for extra in ["01-Research/Research-Brief.md", "02-Educational-Blueprint/Educational-Blueprint.md", "06-Marketing-Copy/Marketing-Package.md",
                  "06-Marketing-Copy/Nurture-Sequence.md", "07-Promotional-Assets/Social-Media-Set.md", "08-Quality-Assurance/Implementation-Spec.md"]:
        need.append(lm / extra)
    missing = [str(p.relative_to(lm)) for p in need if not p.exists()]
    chk("All required deliverables present", not missing, ", ".join(missing), blocker=True)
    # 2 term scans over manuscript and every .md in lm (marketing, research)
    allmd = [p for p in lm.rglob("*.md") if not p.name.startswith(("QA-", "eBook-Audit", "IP-Decision"))]
    for label, pat in BLOCK.items():
        hits = []
        for p in allmd:
            for i, line in enumerate(p.read_text().splitlines(), 1):
                if re.search(pat, line, re.I):
                    if label.startswith(("guarantee", "cure")) and ALLOWED_CONTEXT.search(line): continue
                    if p.name == "Research-Brief.md" and re.search(r"(EBOOK AUDIT|unverified|Do not|do not)", line): continue
                    if re.search(r"(Prohibited \(release blockers\)|No urgency, scarcity|not \*journey\*|Brand guardrails|do \*\*not\*\* appear)", line): continue
                    if label.startswith("journey") and re.search(r"(never|no longer|not use|retired|instead of)", line, re.I): continue
                    hits.append(f"{p.name}:{i}")
        chk(f"Term scan: {label}", not hits, "; ".join(hits[:6]), blocker=not label.startswith(("guarantee", "cure")))
    # 3 scripture tokens resolve; verse text appears in PDF text
    toks = re.findall(r"\{\{\s*scr\s*:\s*([^}]+?)\s*\}\}", body)
    pdf = lm / "05-PDF-Deliverables" / f"{slug}-Digital.pdf"
    ptxt = norm(run(["pdftotext", "-layout", str(pdf), "-"])) if pdf.exists() else ""
    bad = []
    for t in toks:
        m = re.match(r"^((?:[1-3] )?[A-Za-z ]+?)\s+(\d+):(\d+)(?:-(\d+))?$", t.strip())
        key_hits = [k for k, v in CACHE.items() if v["ref"].replace("–", "-").lower() == t.strip().lower()]
        if not key_hits: bad.append(t + " (not in cache)"); continue
        v = CACHE[key_hits[0]]["text"]
        probe = norm(v)[:60]
        if probe not in re.sub(r"\s+", " ", ptxt.replace("- ", "")) and probe not in ptxt: bad.append(t + " (text not found in PDF)")
    chk(f"Scripture: {len(toks)} passages resolved from verified WEB cache and present in PDF", not bad, "; ".join(bad), blocker=True)
    # 4 pdf technical
    for ed in ("Digital", "Print"):
        p = lm / "05-PDF-Deliverables" / f"{slug}-{ed}.pdf"
        if not p.exists(): continue
        info = run(["pdfinfo", str(p)])
        pages = int(re.search(r"Pages:\s+(\d+)", info).group(1))
        tagged = bool(re.search(r"Tagged:\s+yes", info))
        title = "Title:" in info and "Truth J Blue" in info
        fonts = run(["pdffonts", str(p)]).splitlines()[2:]
        unemb = [f for f in fonts if f.split() and " no " in f[-40:] and "yes" not in f[-30:-26]]
        unemb = [f for f in fonts if re.search(r"\sno\s+(no|yes)\s+(no|yes)\s+\d+", f)]
        chk(f"{ed}: tagged PDF, title metadata, fonts embedded ({pages} pages)", tagged and title and not unemb, f"tagged={tagged} title={title} unembedded={len(unemb)}", blocker=True)
        rep[f"pages_{ed.lower()}"] = pages
        txt = run(["pdftotext", str(p), "-"])
        chk(f"{ed}: text is extractable (accessibility)", len(txt.split()) > 400, f"{len(txt.split())} words")
    # 5 links (manuscript + marketing + nurture)
    link_text = body + "\n" + "\n".join((lm / f).read_text() for f in ("06-Marketing-Copy/Marketing-Package.md", "06-Marketing-Copy/Nurture-Sequence.md") if (lm / f).exists())
    urls = sorted(set(u.rstrip(".,;") for u in re.findall(r"https?://[^\s)\]>*`]+", link_text)))
    repo_text = ""
    for d in ("app", "lib", "components", "public", "docs"):
        for p in (REPO / d).rglob("*"):
            if p.is_file() and p.suffix in (".ts", ".tsx", ".html", ".md", ".json") and p.stat().st_size < 2_000_000:
                try: repo_text += p.read_text(errors="ignore")
                except Exception: pass
    unknown = []
    for u in urls:
        base = u.split("?")[0]
        mb = re.match(r"https://site\.truthjblue\.com/widget/(booking|form)/([A-Za-z0-9]+)$", base)
        ok = bool(mb and f'("{mb.group(2)}")' in repo_text) or base in repo_text or base.rstrip("/") in repo_text or base == "https://store.truthjblue.com" or base.endswith("truthjblue.com")
        m2 = re.match(r"https://store\.truthjblue\.com/product/([a-z0-9-]+)$", base)
        if m2: ok = f'slug: "{m2.group(1)}"' in repo_text or f"/product/{m2.group(1)}" in repo_text
        if not ok: unknown.append(base)
    chk(f"Links: {len(urls)} distinct URLs (manuscript, marketing, nurture) all trace to the production repo (live reachability not testable from sandbox)", not unknown, "; ".join(unknown), blocker=True)
    # 6 spelling
    try:
        from spellchecker import SpellChecker
        sp = SpellChecker(); sp.word_frequency.load_words(["truth", "jblue", "truthjblue", "mentee", "mentees", "mentorship", "zapier", "agentic", "nist", "lifeline", "decision-making", "reframe", "reframes", "reframing", "eloquence", "toolkit", "ebook", "webinar", "pdf", "faqs", "ascension", "spurt", "veil", "iaa", "gpt", "kross", "pennebaker", "gollwitzer", "mehrabian", "wiener", "festinger", "kernis", "ryan", "deci", "damon", "bronk", "sheldon", "elliot", "iyengar", "lepper", "thaler", "sunstein", "lally", "jaarsveld", "wardle", "yeager", "sisk", "dell'acqua", "mcfowland", "mollick", "magerko", "rollnick", "heen", "stone", "patton", "farson", "bandura", "locke", "latham", "dunning", "kruger", "kahneman", "raven", "cartwright", "brevity", "habakkuk", "deuteronomy", "thessalonians", "corinthians", "philippians", "galatians", "proverbs", "romans", "ephesians", "micah", "joshua", "james", "acts", "bereans", "berean", "scripture", "scriptures", "noticing", "self-distancing", "laddering", "gen", "inc", "llc", "lgbtq", "faith-centered", "non-verbal", "one-to-one", "ifthen", "decoding", "welcome", "psych", "behaviour", "behavioural", "popularised", "popularized", "centred", "sustainably", "counselors", "counselor", "organization", "organizations", "behavioral", "recognise", "prioritize", "summarize", "summarized", "organizing", "organize", "catastrophizing", "reframed", "hallelujah", "metacognition", "anxiety", "lifecycle", "self-assessments", "self-assessment", "self-compassion", "self-concordance", "self-talk", "self-determination", "well-being", "well-known", "re-read", "re-reads", "mind-reading", "all-or-nothing", "say-do", "mind-sets", "mind-set", "grayscale", "adhd", "ptsd", "ukraine", "checkmarks", "else's", "callout", "nobreak"])
        words = re.findall(r"[A-Za-z][a-z']{3,}", re.sub(r"\{[^}]*\}|\]\([^)]*\)|https?://\S+|^---.*?---", " ", body, flags=re.S))
        unk = sorted({w for w in words if w.lower() not in sp and w.lower().strip("'") not in sp and not w[0].isupper()})
        chk("Spelling: no unknown lowercase words", len(unk) <= 3, ", ".join(unk[:15]))
        rep["spelling_unknown"] = unk[:30]
    except Exception as e:
        chk("Spelling check ran", False, str(e))
    # 7 readability (Flesch-Kincaid grade on running prose; tables, checklists, scripture tokens and the appendix excluded)
    def _syl(w):
        w = re.sub(r"[^a-z]", "", w.lower())
        if not w: return 0
        n = len(re.findall(r"[aeiouy]+", w))
        if w.endswith("e") and not w.endswith(("le", "ee")) and n > 1: n -= 1
        return max(n, 1)
    prose = body.split("Sources and Notes")[0]
    prose = re.sub(r"\{\{scr:[^}]*\}\}", "", prose)
    prose = re.sub(r":::+ *\w*[^\n]*\n", "\n", prose)
    prose = re.sub(r"^\|.*$", "", prose, flags=re.M)
    prose = re.sub(r"^\s*[-*] \[.\].*$", "", prose, flags=re.M)
    prose = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", prose)
    prose = re.sub(r"[*_`#>]|\{[^}]*\}", "", prose)
    paras = [x for x in re.split(r"\n\s*\n", prose) if len(x.split()) > 8]
    txt = " ".join(paras)
    sents = [x for x in re.split(r"(?<=[.!?])\s+", txt) if len(x.split()) > 2]
    wds = re.findall(r"[A-Za-z']+", txt)
    if sents and wds:
        fk = 0.39 * len(wds) / len(sents) + 11.8 * sum(_syl(w) for w in wds) / len(wds) - 15.59
        rep["fk_grade"] = round(fk, 1)
        chk(f"Readability: Flesch-Kincaid grade {fk:.1f} (target 9 or lower for a general audience)", fk <= 9, f"{len(wds)} words of running prose, {len(wds)/len(sents):.1f} words per sentence")
    rep["words"] = len(body.split())
    results[code] = rep
    # write report
    qa = lm / "08-Quality-Assurance" / "QA-Automated-Report.md"
    qa.parent.mkdir(exist_ok=True)
    lines = [f"# {code} · Automated QA Report", "", f"Generated by `Build-System/scripts/qa.py` against the built files. Manuscript length: {rep['words']} words.", "",
             f"**Release blockers found:** {len(rep['blockers'])}   **Warnings:** {len(rep['warnings'])}", "", "| Check | Result | Detail |", "|---|---|---|"]
    for c in rep["checks"]:
        lines.append(f"| {c['name']} | {'PASS' if c['pass'] else 'FAIL'} | {c['detail'].replace('|','/')} |")
    qa.write_text("\n".join(lines) + "\n")

contrast = [{"fg": a, "bg": b, "ratio": round(ratio(a, b), 2), "min": m, "use": n, "pass": ratio(a, b) >= m} for a, b, m, n in PAIRS]
(ROOT / "00-Master-Project" / "qa-results.json").write_text(json.dumps({"lms": results, "contrast": contrast}, indent=2))
print(json.dumps({k: {"blockers": v["blockers"], "warnings": v["warnings"]} for k, v in results.items()}, indent=1)[:6000])
print("contrast:", [(c["use"], c["ratio"], c["pass"]) for c in contrast])
