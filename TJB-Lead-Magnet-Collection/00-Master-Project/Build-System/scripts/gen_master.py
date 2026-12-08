#!/usr/bin/env python3
"""Generate the master-project documents from the real build outputs.
Run from 00-Master-Project/Build-System:  python3 -I scripts/gen_master.py
Writes: Asset-Registry.(md|csv), Research-Register.md, Brand-Guidelines.md, Product-Alignment-Matrix.md,
Approval-Register.md, Master-QA-Report.md, Measurement-Summary.md, Handoff-Index.md,
Existing-Asset-Recovery-Report.md, ../README.md and LM-05/08-Quality-Assurance/eBook-Audit.md.
"""
import csv, hashlib, json, pathlib, sys, datetime

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import lm_data1  # noqa: E402
import citations  # noqa: E402
import lm_data2  # noqa: F401,E402
from lm_data1 import LMS  # noqa: E402
import cta_policy  # noqa: E402
import headline_picks  # noqa: E402
cta_policy.apply(LMS)  # A-19: free eBook is the main CTA

MASTER = HERE.parent.parent
ROOT = MASTER.parent
BUILT = "2026-12-07"
DRAFT = "> **DRAFT v1.0 — pending Truth J Blue approval. Not for publication, sending or scheduling.**"
qa = json.loads((MASTER / "qa-results.json").read_text())
scores = json.loads((MASTER / "qa-scores.json").read_text())
visual = json.loads((MASTER / "visual-review.json").read_text())


def w(p, t):
    p = pathlib.Path(p); p.parent.mkdir(parents=True, exist_ok=True); p.write_text(t.rstrip() + "\n", encoding="utf-8")


def sha(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()[:16]


KIND = {
    "01-Research": "Research", "02-Educational-Blueprint": "Educational blueprint", "03-Manuscript": "Manuscript (source of truth)",
    "04-Editable-Design": "Editable source", "05-PDF-Deliverables": "Designed asset", "06-Marketing-Copy": "Marketing copy",
    "07-Promotional-Assets": "Promotional asset", "08-Quality-Assurance": "QA / spec"}
APPROVER = {"Research": "LOGOS", "Educational blueprint": "FORGE", "Manuscript (source of truth)": "Truth J Blue (founder) + LOGOS",
            "Editable source": "FORGE", "Designed asset": "Truth J Blue (founder)", "Marketing copy": "Truth J Blue (founder) + LOGOS",
            "Promotional asset": "Truth J Blue (founder)", "QA / spec": "LOGOS"}

# ---------------------------------------------------------------- asset registry
rows = []
for code, d in LMS.items():
    lm = ROOT / d["folder"]
    pages = {"Digital": qa["lms"][code]["pages_digital"], "Print": qa["lms"][code]["pages_print"]}
    for f in sorted(lm.rglob("*")):
        if not f.is_file() or f.name.startswith("."):
            continue
        sub = f.relative_to(lm).parts[0]
        kind = KIND.get(sub, "Other")
        n = f.name
        pg = ""
        if n.endswith("-Digital.pdf"): pg = pages["Digital"]
        if n.endswith("-Print.pdf"): pg = pages["Print"]
        rows.append(dict(
            asset_id=f"{code}-{len(rows)+1:03d}", lead_magnet=code, title=d["title"], asset_type=kind, file=str(f.relative_to(ROOT)),
            format=f.suffix.lstrip(".").upper(), version="1.0-draft", pages=pg, bytes=f.stat().st_size, sha256_16=sha(f),
            built=BUILT, status="Draft — pending approval", approver=APPROVER.get(kind, "Truth J Blue"),
            published="No", depends_on="03-Manuscript" if sub not in ("01-Research", "03-Manuscript") else ""))
fields = list(rows[0].keys())
with open(MASTER / "Asset-Registry.csv", "w", newline="", encoding="utf-8") as fh:
    cw = csv.DictWriter(fh, fieldnames=fields); cw.writeheader(); cw.writerows(rows)
md = [f"# Master Asset Registry\n\n{DRAFT}\n",
      f"{len(rows)} files across 12 lead magnets, built {BUILT}. Hashes are the first 16 hex characters of SHA-256 and change whenever a file is rebuilt (PDF metadata includes a timestamp), so use them as a same-session integrity check, not a permanent identifier. Full machine-readable copy: `Asset-Registry.csv`.\n",
      "No asset below has been published, sent, scheduled or linked from a live page.\n",
      "| Asset ID | LM | Type | File | Fmt | Pages | Bytes | Status | Approver |", "|---|---|---|---|---|---|---|---|---|"]
for r in rows:
    md.append(f"| {r['asset_id']} | {r['lead_magnet']} | {r['asset_type']} | `{r['file']}` | {r['format']} | {r['pages']} | {r['bytes']} | {r['status']} | {r['approver']} |")
w(MASTER / "Asset-Registry.md", "\n".join(md))

# ---------------------------------------------------------------- research register
md = [f"# Research Register\n\n{DRAFT}\n",
      "Every source cited in a manuscript, with its verification status. **On 2026-12-07 each external source was checked by web search** against PubMed, DOI, publisher or library records (abstract level; full texts not read). Two page ranges (Neff 2003; Reynolds & Gutman 1988) could not be confirmed and are flagged, NIST is revising the AI RMF, and the EU AI Act Article 4 position is still described differently by different sources. A human (LOGOS or a librarian) should still confirm before print release. Scripture text is not typed by hand: it is pulled by the build from the public-domain World English Bible data package and cached in `Build-System/scripture-cache.json`.\n",
      "| LM | Source | Verification status |", "|---|---|---|"]
for code, d in LMS.items():
    for s, st in d["research"]["sources"]:
        md.append(f"| {code} | {s} | {citations.status(s, st)} |")
md += ["", "## Open research gaps by lead magnet", ""]
for code, d in LMS.items():
    md.append(f"### {code} {d['title']}")
    for g in d["research"]["gaps"]:
        md.append(f"- {g}")
    md.append("")
md += ["## Internal sources consulted this session",
       "- Notion workspace records (LOGOS Banned Claims and Verified Facts, Voice Guide v0.4, Release Register, DODECA PRIME roster, product and offer records).",
       "- Production repository `purpose-activation-toolkit` (store overlay copy, audit and eBook routes, booking and form helper links).",
       "- Drive and SharePoint searches for the founder eBook and related files.",
       "- Public web searches for the academic and standards references listed above.",
       "Live pages on truthjblue.com were **not** reachable from the sandbox, so claims about what is live are drawn from the repository, not from the live site."]
w(MASTER / "Research-Register.md", "\n".join(md))

# ---------------------------------------------------------------- brand guidelines
w(MASTER / "Brand-Guidelines.md", f"""# Brand Guidelines for the Lead Magnet Collection

{DRAFT}

These rules were applied to every asset. They restate the directive and the Voice Guide as recorded in Notion; they do not replace the founder's own brand documents.

## Palette
| Colour | Hex | Use |
|---|---|---|
| Imperial Blue | #081F3A | Covers, headings, table headers, call-out panels |
| Solar Gold | #C9A24D | Rules, kickers on dark, motif accents |
| Sacred White | #F5F7FA | Text on dark; page tint |
| Stone Gray | #8A8F98 | Secondary marks on dark |
| Veil Black | #0A0D14 | Body text on white |

Where gold or gray must appear as text on white, darker ink tints are used (kicker gold-ink, footer gray-ink) so contrast holds. Measured contrast ratios (all pass WCAG AA; minimum {min(c['ratio'] for c in qa['contrast']):.2f}:1):
""" + "\n".join(f"- {c['use']}: {c['ratio']}:1" for c in qa["contrast"]) + f"""

## Typography
Libre Caslon Text (headings, quotations, body) and Inter (labels, tables, UI text). Both are SIL Open Font License; the fonts are embedded in every PDF and base64-embedded in the editable HTML.

## Editions
- **Digital** — 6 × 9 in, dark cover, comfortable on a phone, tagged PDF with a real heading outline, selectable text and an English language tag.
- **Print** — US Letter, white body, larger type, extra writing lines.

## Language rules
- Say **adventure**, never "journey" (the Voice Guide retires it). Automated scans fail the build if it appears in new copy.
- No fabricated quotes, testimonials, statistics or results. Where a statement rests on research, it is attributed and hedged.
- No income, health, cure, guarantee or outcome promises. Safety notes appear wherever content touches mental health.
- No prices, discounts or payment links are stated; the CTAs point to existing pages only.
- Scripture is quoted in the World English Bible (public domain) and attributed. The Voice Guide default is the BSB, which could not be retrieved; see Approval Register A-03.

## Imagery
Abstract geometric motifs only (rings, horizon, arc, bars, bridge and similar). **No crosses or crucifixes, no depiction of Jesus, no invented likenesses of any person.**

## Accessibility
Tagged PDFs with a title and language, logical reading order, selectable text, minimum body size suited to phones, no information carried by colour alone, no timed elements, and a plain-text manuscript (`03-Manuscript/*.md`) for every asset.

## Component vocabulary (build system)
`callout`, `reflect`, `try`, `note`, `warn`, `cta`, `fine`, `cols`, `card`, `write` (ruled lines), `rate` (1–5 rows), and `{{{{scr: Book C:V}}}}` scripture tokens. See `Build-System/README.md` for the build commands.

## Every asset carries
A visible "Release status: DRAFT v1.0 — pending Truth J Blue approval" line on its copyright page, a not-therapy / not-professional-advice notice, and a note on where Scripture comes from.
""")

# ---------------------------------------------------------------- product alignment
md = [f"# Product Alignment Matrix\n\n{DRAFT}\n",
      "Each lead magnet points only to offers that exist in the production repository's store overlay or routes. The main call to action in every lead magnet is the free eBook (A-19, decided 2026-12-07); the Inner Alignment Audit is a **paid** store product (live store page and the live Toolkit page both show $97 on 2026-12-07); `/audit` redirects to it and keeps UTM tags; the eBook is at `/created-to-serve`; the Toolkit is a store product. **No price is stated anywhere**; the repository and Notion disagree on some prices (Approval Register A-09).\n",
      "| LM | Title | Funnel stage | Audience | Next steps offered (links used) |", "|---|---|---|---|---|"]
for code, d in LMS.items():
    nxt = "; ".join(f"{n} (`{u}`)" for n, u in d["next"])
    md.append(f"| {code} | {d['title']} | {d['stage']} | {d['audience']} | {nxt} |")
md += ["", "## Alignment notes",
       "- **LM-05** is a companion to the existing founder eBook and follows its four parts and eleven chapters by title only. No eBook text is reproduced and the eBook was not edited.",
       "- **LM-04** is now the *Personal Growth Stage Assessment* (Option C, decided 2026-12-08): no program name, acronym or Hill reference. It keeps three generic stage names (Discovery, Development, Formulation) and 24 statements in Truth J Blue's own wording; the founder confirms that (A-04).",
       "- **LM-10** mentions the store's *Consciousness in the Age of AI* and the *Agentic AI Mastery* pilot workshop by title only. It does not repeat the instructor bio or ROI copy, which are unverified in Notion (A-05).",
       "- **LM-11** uses \"Growth by Choice\" as a method name and makes no ownership claim (A-06).",
       "- **LM-12** sends readers to the existing Beyond the Veil Mentorship interview booking link only; no fees, terms or outcomes are stated.",
       "- The \"Purpose Activation Blueprint\" is not referenced anywhere: it is not a verified product (A-02)."]
w(MASTER / "Product-Alignment-Matrix.md", "\n".join(md))

# ---------------------------------------------------------------- approval register
DECIDED_ON = {"A-19": "DECIDED 2026-12-07", "A-04": "DECIDED 2026-12-08 (2 checks open)"}
A = [
 ("A-01", "All", "Release approval for each lead magnet (manuscript, PDFs, editable source, covers).", "Truth J Blue (founder)", "Nothing is released until approved."),
 ("A-02", "All", "'Purpose Activation Blueprint' is not a verified product (the store lists a Divine Alignment Blueprint; PF-B01 production status unclear). Do not name it until confirmed.", "Truth J Blue + FORGE", "Keep out of all copy."),
 ("A-03", "All", "Scripture translation: copy uses WEB (public domain) because the BSB could not be retrieved. Voice Guide default is BSB.", "Truth J Blue + LOGOS", "Approve WEB, or supply BSB text and rebuild (tokens make this a cache swap)."),
 ("A-04", "LM-04", "Growth S.P.U.R.T. / Napoleon Hill IP and attribution. DECIDED by the founder on 2026-12-08: Option C applied. LM-04 is now the Personal Growth Stage Assessment with no program name, acronym or Hill reference (see LM-04-Growth-Stages/08-Quality-Assurance/IP-Decision-Memo.md). Still needed: (1) the founder confirms the three stages and the 24 statements are Truth J Blue's own wording, not drawn from legacy lesson exercises; (2) LOGOS reads the rewritten text. The 2018-19 income and bonus content stays excluded.", "Truth J Blue + LOGOS", "Confirm the two items, then LM-04 can go live in Wave 2."),
 ("A-05", "LM-10", "Agentic AI Mastery: instructor bio ('Brock Hamilton') and ROI copy are unverified in Notion, and the AAMA relationship is unverified. LM-10 names the workshop only.", "LOGOS", "Keep bio and ROI out until verified."),
 ("A-06", "LM-11", "'Growth by Choice' entity ambiguity (Growth by Choice Inc. vs IBM). No ownership claim is made.", "Truth J Blue + legal", "Confirm ownership before any trademark-style use."),
 ("A-07", "LM-05", "Founder eBook conflicts: 97 vs 100 vs ~168 pages; 'Forward' vs 'Foreword'; 'journey' six times; no Toolkit bridge. See LM-05/08-Quality-Assurance/eBook-Audit.md. The eBook was not changed.", "Truth J Blue", "Decide whether to revise the eBook separately. The live eBook page says '100 pages', which settles the 97/100/168 conflict in favour of 100 unless you say otherwise."),
 ("A-08", "All", "First Step spec (the funnel step after the download) is a proposal built inactive, not an existing workflow.", "PATHWAY + Truth J Blue", "Approve the spec before any HighLevel build."),
 ("A-09", "All", "Pricing: sources conflicted earlier; the live site on 2026-12-07 shows Audit $97 and Toolkit $247 consistently. No price appears in any asset.", "Truth J Blue", "Approve prices separately if wanted."),
 ("A-10", "LM-07", "Mindset Labs prices and approvals are unrecorded in the Release Register. LM-07 points to the store generally.", "Truth J Blue", "Record approvals before naming specific labs."),
 ("A-11", "LM-10", "AI regulation statements (NIST AI RMF, EU AI Act Article 4) are hedged because status changes; recommend legal read before release.", "Legal", "Review or soften further."),
 ("A-12", "LM-06, LM-12", "Health-adjacent safety wording (crisis resources, 988 for US readers) needs LOGOS and, if possible, a qualified reviewer.", "LOGOS", "Review wording."),
 ("A-13", "All", "Copyright line and privacy microcopy on the copyright page need legal / LOGOS review.", "LOGOS + legal", "Review."),
 ("A-14", "All", "Reply-to inbox and mailing address. Candidate values from the live site footer were filled into the email copy: support@truthjblue.com and Truth J Blue LLC, 8301 State Line Rd Ste 220 #3245, Kansas City, MO 64114. Not yet confirmed by you.", "Truth J Blue", "Confirm these are the values to use (and that HAVEN monitors the inbox)."),
 ("A-19", "All", "The Inner Alignment Audit is a paid product, not free (corrected in LM-01). DECIDED by the founder on 2026-12-07: the free eBook, You Were Created to Serve, is the main call to action in every lead magnet; the paid Audit and each lead magnet's other store offer are optional, secondary steps. Applied to all 12 manuscripts, delivery and nurture emails, specs and measurement. Follow-up for LOGOS: confirm the eBook is a natural fit for LM-08 and LM-10, whose topics are furthest from it.", "Truth J Blue + AXIOM", "None, apart from the LOGOS fit check."),
 ("A-15", "All", "Live links: 9 of 10 distinct URLs were fetched read-only on 2026-12-07 and respond (see Link-Test-Report.md). The HighLevel booking link (LM-12) could not be fetched from here.", "CIPHER", "Click-test the booking link and re-run the rest from a browser before release."),
 ("A-16", "All", "Academic citations are not machine-verified against publisher records.", "LOGOS", "Confirm the two flagged page ranges and spot-check the rest before print release."),
 ("A-17", "All", "Deep Dive is superseded (not an active offer per the Dec 3, 2026 record). No asset references it.", "Truth J Blue", "None unless that changes."),
 ("A-18", "All", "No independent human proofread or screen-reader pass has happened. Scores in this collection are builder self-scores.", "LOGOS + human reviewer", "Independent QA confirms or lowers scores."),
]
md = [f"# Approval Register\n\n{DRAFT}\n",
      "Every item below is **PENDING** except A-19 (decided 2026-12-07) and A-04 (decided 2026-12-08, with two confirmations still open). Nothing in this collection has been approved for release, published, sent, scheduled or activated.\n",
      "| ID | Applies to | Issue / decision | Owner | Recommended action | Status |", "|---|---|---|---|---|---|"]
for a in A:
    md.append(f"| {a[0]} | {a[1]} | {a[2]} | {a[3]} | {a[4]} | {DECIDED_ON.get(a[0], 'PENDING')} |")
md += ["", "## Per-asset release sign-off", "", "| LM | Title | Builder score | Founder | LOGOS | Legal (if flagged) |", "|---|---|---|---|---|---|"]
for code, d in LMS.items():
    md.append(f"| {code} | {d['title']} | {scores[code]} | ☐ | ☐ | ☐ |")
w(MASTER / "Approval-Register.md", "\n".join(md))

# ---------------------------------------------------------------- master QA report
tot_pages = sum(qa["lms"][c]["pages_digital"] + qa["lms"][c]["pages_print"] for c in LMS)
md = [f"# Master QA Report\n\n{DRAFT}\n",
      "## Honest summary",
      f"- 12 lead magnets built; {len(rows)} registered files; {tot_pages} PDF pages across 24 PDFs, **every page of both editions viewed** on contact sheets (52 dpi). A last round of small CSS fixes was made after that review; its pagination was re-verified by page counts and a near-empty-page scan for all 24 PDFs, and LM-04, LM-06 and LM-09 were re-viewed. LM-10 and LM-12 were then re-viewed in full, both editions, in a later pass.",
      "- Automated checks (`scripts/qa.py`) found **no release blockers** in the final run. Warnings are context checks (e.g. the word 'treat' in a not-a-treatment disclaimer).",
      "- Scores below are **builder self-scores** against the rubric and are expected to be confirmed or lowered by an independent reviewer.",
      f"- Target is ≥ 90 / 100. {sum(1 for v in scores.values() if v >= 90)} of 12 meet it as builder self-scores. **LM-04's rename (A-04, Option C) is applied**; it still needs two checks before release: the founder confirms the stages and 24 statements are original, and LOGOS reads the rewritten text.",
      "- The LM-12 booking link, a human check of the citations (web-checked, two page ranges unconfirmed), BSB vs WEB, and a human proofread remain open (A-15, A-16, A-03, A-18).",
      "", "## Scores", "", "| LM | Title | Digital pp | Print pp | Words | Reading grade (FK) | Score | Blockers | Warnings |", "|---|---|---|---|---|---|---|---|---|"]
for code, d in LMS.items():
    r = qa["lms"][code]
    md.append(f"| {code} | {d['title']} | {r['pages_digital']} | {r['pages_print']} | {r.get('words','')} | {r.get('fk_grade','')} | {scores[code]} | {len(r['blockers'])} | {len(r['warnings'])} |")
md += ["", "## Rubric (100 points)",
       "Accuracy and sourcing 20 · Instructional design 15 · Voice and brand compliance 15 · Visual design and accessibility 15 · Marketing readiness 10 · Technical delivery 10 · Governance and claims safety 10 · Completeness 5.",
       "", "## Automatic release blockers and status",
       "| Blocker | Status |", "|---|---|",
       "| Fabricated sources | None found: every external source located in PubMed/DOI/publisher/library records on 2026-12-07; two page ranges flagged (A-16) |",
       "| Wrong Bible references | Scripture pulled programmatically from WEB data; every reference resolved by the build |",
       "| Misrepresented curriculum | LM-04 and LM-05 use titles/stages only; LM-04 renamed to remove program-IP dependencies (A-04, Option C) |",
       "| Wrong entity ownership | No ownership claims; A-06 open |",
       "| Restricted disclosure | No private Notion content reproduced; internal audit notes kept in internal folders |",
       "| Unsupported health or income claims | Scans clean; safety notes present |",
       "| Broken links | 9 of 10 distinct URLs fetched read-only on 2026-12-07 and respond; the HighLevel booking link could not be fetched from here (A-15, Link-Test-Report.md) |",
       "| Missing deliverables | Automated check passes for all 12 |",
       "| Brand-restriction violations | Term scans clean; no crosses or likenesses in any motif |",
       "", "## Defects found and fixed in page review",
       visual["LM-01"]["notes"].split(" LM-specific:")[0],
       "", "## What was not done (limits)",
       "- No email was sent, no page published, no workflow activated, no payment link or product created, no price changed.",
       "- No scheduled 02:00 / 15:00 CT checkpoints: this session has no scheduler for that. Work was done in one continuous run.",
       "- No phone, screen-reader or print-proof test; no independent proofread.",
       "- Voice Guide and Notion records were read at one point in time and may have changed."]
w(MASTER / "Master-QA-Report.md", "\n".join(md))

# ---------------------------------------------------------------- measurement
md = [f"# Measurement Summary\n\n{DRAFT}\n",
      "Recommendations only; nothing was configured or activated. Handoff owner: **PRISM** (measurement) with **CIPHER** (site and funnel systems).\n",
      "## Two levels",
      "**Anonymous (default, no consent beyond the site's normal analytics):** page views of each opt-in page, opt-in form views and submissions (count only), PDF download clicks, thank-you page views, link clicks on the delivery and nurture emails, email open and click rates in aggregate.",
      "**Buyer / lead level (only where the person has opted in and the privacy copy says so):** which lead magnet an email address came from (UTM source), nurture step reached, Audit started or completed, store product viewed or purchased afterwards. Do not join this with quiz answers or reflections: nothing a reader writes in the PDFs is collected, and that statement is printed in every guide.",
      "", "## Attribution tags (proposed)",
      "Use `utm_source=<tag>` on every link from the asset to the site. The main CTA is the free eBook, whose live page uses a HighLevel form; ask CIPHER whether it can capture UTM values in hidden fields (not verified). The repository's `audit_leads.utm_source` field can show which lead magnet led to an optional Audit start; confirm the field is populated for these tags before relying on it.",
      "", "| LM | Proposed `utm_source` / campaign tag |", "|---|---|"]
for code, d in LMS.items():
    md.append(f"| {code} | `{d['tag']}` |")
md += ["", "## Suggested events",
       "`lm_optin_view`, `lm_optin_submit`, `lm_download_click`, `lm_thankyou_view`, `lm_email_click`, `ebook_request_from_lm` (main CTA), `audit_start_from_lm` (optional), `toolkit_view_from_lm`. Names are suggestions; match them to the analytics stack in use.",
       "", "## Reading results",
       "Compare opt-in conversion, download-to-eBook-request rate, and nurture click-through across lead magnets over equal windows. Do not report a lead magnet as 'working' on fewer than a few hundred views; no benchmarks are claimed here because none were verified."]
w(MASTER / "Measurement-Summary.md", "\n".join(md))

# ---------------------------------------------------------------- handoff index
H = [("AXIOM", "Strategy owner (outside the 12-seat roster)", "Approves funnel placement and sequencing; owns this collection's brief."),
     ("NEXUS", "Queue lead", "Receives the Approval Register; routes each item to its owner; tracks release sign-offs."),
     ("FORGE", "Products and books", "Owns the PDFs, editable sources and the LM-05 eBook relationship; decides on A-02 and A-07."),
     ("LOGOS", "Facts and voice", "Verifies facts, citations and voice; maintains the Banned Claims register; reviews A-03, A-05, A-12, A-13, A-16, A-18."),
     ("MUSE", "Copy and scripts", "Edits opt-in, thank-you, email and social copy; finalises the 30–60 second scripts."),
     ("ARCH", "Video", "Produces the 30–60 second videos from the scripts in each Social-Media-Set."),
     ("PATHWAY", "Funnels and workflows", "Builds the opt-in forms and HighLevel workflows **inactive** from each Implementation-Spec; activates only after approval."),
     ("CIPHER", "Website and funnel systems", "Supports the GHL build: stores the PDFs in the GHL media library, tests every link (A-15), implements UTM tags. Touches the website only if the founder chooses site pages over GHL funnel pages."),
     ("PRISM", "Measurement", "Implements Measurement-Summary events and reports."),
     ("HAVEN", "Community and sensitive inbound", "Handles replies, especially to LM-06 and LM-12 emails where readers may disclose hard seasons.")]
md = [f"# Handoff Index\n\n{DRAFT}\n",
      "Roles are as recorded in the Notion roster at the time of the build; confirm them with NEXUS before assigning. The sequence, gates and per-agent tasks are in `Go-Live-Runbook.md` and `Handoff-Work-Orders/`; paste-ready data is in `Handoff-Work-Orders/GHL-Build-Pack/`; the one-page overview is `Lead-Magnet-Map.pdf`.\n",
      "| Agent | Role | Receives |", "|---|---|---|"]
md += [f"| {a} | {r} | {t} |" for a, r, t in H]
md += ["", "## Per lead magnet: where each deliverable goes", "", "| LM | PDFs and sources → FORGE | Landing / thank-you / delivery → CIPHER, PATHWAY | Copy and scripts → MUSE, ARCH | Measurement → PRISM |", "|---|---|---|---|---|"]
for code, d in LMS.items():
    f = d["folder"]
    md.append(f"| {code} | `{f}/05-PDF-Deliverables`, `{f}/04-Editable-Design` | `{f}/06-Marketing-Copy`, `{f}/08-Quality-Assurance/Implementation-Spec.md` | `{f}/06-Marketing-Copy`, `{f}/07-Promotional-Assets` | `{f}/08-Quality-Assurance/Implementation-Spec.md` (measurement section) |")
w(MASTER / "Handoff-Index.md", "\n".join(md))

# ---------------------------------------------------------------- recovery report
w(MASTER / "Existing-Asset-Recovery-Report.md", f"""# Existing Asset and IP Recovery Report

{DRAFT}

What was found, how it was used, and what was deliberately **not** reused.

| Existing item | Found in | How it was used | Not reused / flag |
|---|---|---|---|
| Inner Alignment Audit (paid, $97 on the live store; `/audit` redirects to its store page; four domains: Spiritual Perception, Emotional Regulation, Identity Integration, Life Structure) | Repository routes and store copy | Named as the next step in most lead magnets; LM-06 maps its indicators to the four domains by name only | Audit statements are not reproduced |
| Founder eBook *You Were Created to Serve* (4 parts, 11 chapters) | Drive / Notion / repository route | LM-05 follows part and chapter titles only | Text not reproduced or edited; audit findings in LM-05 eBook-Audit.md (A-07) |
| Purpose Activation Toolkit (store product) | Store overlay | Named as a next step in LM-04, LM-05, LM-11 | No price stated |
| Growth S.P.U.R.T. program | Legacy material | Nothing by name. Option C (2026-12-08) removed the program name, acronym and Hill reference; LM-04 keeps only three generic stage names | Program name, acronym, Hill-derived principles, KJV passages, 2018–19 income and graduation-bonus content not used (A-04) |
| Beyond the Veil Mentorship booking link | Store overlay | LM-12 call to action | Fees, terms, outcomes omitted |
| Mindset Labs, Eloquence workshops, *Consciousness in the Age of AI*, *The End of Outsourced Authority* | Store overlay | Named generally in LM-07, LM-08, LM-10, LM-09 | Specific prices and approvals unrecorded (A-10) |
| Agentic AI Mastery | Store and Notion | Named by title in LM-10 | Instructor bio and ROI copy unverified (A-05) |
| Deep Dive | Older records | Not referenced | Superseded (A-17) |
| Purpose Activation Blueprint | Notion mentions | Not referenced | Not a verified product (A-02) |
""")

# ---------------------------------------------------------------- eBook audit (LM-05)
w(ROOT / LMS["LM-05"]["folder"] / "08-Quality-Assurance" / "eBook-Audit.md", f"""# Internal Audit — Founder eBook *You Were Created to Serve*

{DRAFT}

**Internal document. Not part of the lead magnet and not for distribution.** The eBook was **not** rewritten or edited; these are findings for the founder.

## Findings
1. **Page-count conflict.** Sources give 97 pages, 100 pages, and a roughly 168-page Word table of contents. Decide which is true before any page count is printed in marketing.
2. **'Forward' vs 'Foreword'.** 'Forward' appears where 'Foreword' is probably intended.
3. **'Journey' appears six times**, contrary to the Voice Guide (use 'adventure').
4. **No bridge to the Toolkit.** The eBook ends without pointing to the Audit or the Toolkit. LM-05 supplies that bridge without editing the book.
5. **'Dear reader' and 'beloved'** usage should be checked against the Voice Guide.

## Caveat
These findings come from the earlier review in this session of the files and records that could be reached from the sandbox. They have not been re-checked against a final or latest version of the manuscript. Please confirm against the current file before acting.

## How LM-05 handles it
The companion follows part and chapter titles only, quotes no eBook text, uses 'adventure' where relevant, and ends with a gifts-to-service plan plus links to the Audit and the Toolkit.
""")

# ---------------------------------------------------------------- README
w(ROOT / "README.md", f"""# Truth J Blue Lead Magnet Collection (Operation 2027 — Project Genesis)

{DRAFT}

Twelve educational lead magnets (LM-01 to LM-12), each with research, blueprint, manuscript, designed PDFs (Digital 6×9 and Print Letter), editable DOCX and HTML, cover art, marketing copy, social set, implementation spec and QA report. Built {BUILT}.

| LM | Title | Digital / Print pages | Score |
|---|---|---|---|
""" + "\n".join(f"| {c} | [{d['title']}]({d['folder']}/) | {qa['lms'][c]['pages_digital']} / {qa['lms'][c]['pages_print']} | {scores[c]} |" for c, d in LMS.items()) + f"""

## Start here
- `00-Master-Project/Master-QA-Report.md` — what was checked and what was not.
- `00-Master-Project/Approval-Register.md` — decisions needed from the founder, LOGOS and legal.
- `00-Master-Project/Asset-Registry.md` (and `.csv`) — every file.
- `00-Master-Project/Handoff-Index.md` — who receives what.
- `00-Master-Project/Headline-Recommendations.md` — the recommended opt-in headline for each lead magnet.
- `00-Master-Project/Lead-Magnet-Map.pdf` — one page: who each lead magnet is for, where it leads, who builds it (also `.md`).

## Rebuild
```bash
cd 00-Master-Project/Build-System
export NODE_PATH=$(npm root -g)
node scripts/build.mjs all          # or: node scripts/build.mjs LM-03
python3 -I scripts/qa.py            # automated QA
python3 -I scripts/gen_docs.py --qa # per-LM QA reports
python3 -I scripts/gen_master.py    # master documents
```
Scripture text comes from the public-domain WEB data package via `scripts/fetch-scripture.mjs` and is cached in `scripture-cache.json`.

## Status
Everything is a **draft**. Nothing has been published, sent, scheduled or activated; no prices, products or payment links were created or changed.
""")

# ---------------------------------------------------------------- go-live runbook and per-agent work orders
WAVES = [("Wave 1 — lowest risk", ["LM-01", "LM-02", "LM-03", "LM-05"]),
         ("Wave 2", ["LM-07", "LM-08", "LM-09", "LM-11", "LM-04"]),
         ("Wave 3 — needs extra review (legal or health-adjacent wording)", ["LM-10", "LM-06", "LM-12"])]
GATES = [
 ("G0", "Founder approval of each lead magnet (A-01) and decisions A-03 (WEB vs BSB) and A-13 (copyright/privacy wording).", "Truth J Blue + LOGOS"),
 ("G1", "Real values for the reply-to inbox and physical mailing address replace the placeholders in every email (A-14). No email may be sent with a placeholder.", "Truth J Blue"),
 ("G2", "Every link in every asset is click-tested on the live site (A-15), and the PDFs are stored in the GHL media library (or another approved host) at stable URLs.", "CIPHER"),
 ("G3", "Internal test: each form, delivery email and nurture step is run end to end with internal addresses only.", "PATHWAY + NEXUS"),
 ("G4", "Measurement events from the Measurement Summary are firing and visible to PRISM.", "PRISM"),
 ("G5", "Wave sign-off by the founder. Only then does anything go public or reach a customer.", "Truth J Blue")]
ORDERS = {
 "CIPHER": ("Website and funnel systems",
  ["Store the 12 Digital and 12 Print PDFs and covers in the GHL media library and record each URL in `Asset-Registry.csv`. Do NOT add them to the website repository or its `/public` folder unless FORGE and the founder say so.",
   "Default is GHL: with PATHWAY, build one opt-in funnel page and one thank-you funnel page per lead magnet in GHL from `06-Marketing-Copy/Marketing-Package.md` (3 headline options are given; pick with MUSE). Only if the founder prefers site pages, copy the existing free-eBook pattern (a site page that embeds a GHL form) and treat that as a website change needing its own review. Test every thank-you page on a phone: a recent site fix was needed for a tall GHL embed gap.",
   "Add the UTM tags from `Measurement-Summary.md` to every link out of the assets and emails.",
   "Click-test every link listed in each `QA-Automated-Report.md` and fix or report any that fail (gate G2).",
   "Confirm the `audit_leads.utm_source` field captures the new tags."],
  "Do not change prices, checkout, or existing production pages."),
 "PATHWAY": ("Funnels and workflows",
  ["From each `08-Quality-Assurance/Implementation-Spec.md`, build the opt-in and thank-you funnel pages, the form, tags, delivery email and 7-step nurture workflow in HighLevel (GHL), all **switched off**. The main call to action is the free eBook (A-19); reuse the existing free-eBook form pattern where it fits.",
   "Use `Handoff-Work-Orders/GHL-Build-Pack/` (`lead-magnets.csv`, `emails.csv`) to paste the page, delivery and nurture copy exactly; insert the approved reply-to and mailing address (gate G1). The Markdown files in each lead magnet folder hold the same text.",
   "Run the internal test (gate G3) with internal addresses only; export the results to NEXUS.",
   "Turn a workflow on only when NEXUS confirms gates G0-G5 for that wave."],
  "Do not import any customer list. Do not enable sending before G5."),
 "MUSE": ("Copy and scripts",
  ["Choose one headline per lead magnet; edit opt-in, thank-you and email copy for voice. Keep 'adventure' (never 'journey'), no prices, no outcome promises.",
   "Finalise captions, hooks and the 30-60 second script in each `07-Promotional-Assets/Social-Media-Set.md`.",
   "Hand finished scripts to ARCH; return edited copy to LOGOS for a facts-and-voice check."],
  "Do not add statistics, testimonials or claims that are not already sourced."),
 "ARCH": ("Video",
  ["Produce one 30-60 second video per lead magnet from the approved script (no crosses, no depiction of Jesus, no invented likenesses).",
   "Caption every video. Deliver files to NEXUS; do not upload to any channel."],
  "No videos exist yet; the connected YouTube channels have nothing to publish until these are made and approved."),
 "FORGE": ("Products and books",
  ["Review the 12 manuscripts, PDFs and DOCX files; decide A-02 (Purpose Activation Blueprint) and A-07 (eBook conflicts) with the founder.",
   "Confirm LM-05 matches the current eBook chapter titles; do not edit the eBook without approval.",
   "Own any rebuild: run `Build-System/scripts/build.mjs` after approved edits."],
  "Do not publish a product or payment link."),
 "LOGOS": ("Facts and voice",
  ["Verify the two unconfirmed page ranges (Neff 2003; Reynolds & Gutman 1988) and spot-check the other citations (A-16).",
   "Review health-adjacent wording in LM-06 and LM-12 (A-12), and the AI-regulation wording in LM-10 with legal (A-11).",
   "Check against the Banned Claims register and Voice Guide; sign off per lead magnet in `Approval-Register.md`."],
  "A lead magnet is not released until LOGOS signs off."),
 "PRISM": ("Measurement",
  ["Implement the events and UTM reading in `Measurement-Summary.md`; report anonymous and lead-level views separately.",
   "Confirm gate G4 for each wave."],
  "Do not join lead-level data with anything a reader wrote in a PDF; none is collected."),
 "HAVEN": ("Community and sensitive inbound",
  ["Own the reply-to inbox for LM-06 and LM-12 emails; prepare a short, kind response plan for readers who disclose a hard season or crisis.",
   "Escalate anything urgent to a human immediately."],
  "Do not give clinical or crisis advice beyond directing people to qualified help."),
 "NEXUS": ("Queue lead",
  ["Route every open item in `Approval-Register.md` to its owner and track it to closure; `GHL-Build-Pack/approval-tracker.csv` is the same list as a tracker (add decided_by, date and notes as items close).",
   "Confirm each gate (G0-G5) before PATHWAY switches a wave on; LM-04 (Wave 2) goes live only after its two checks (founder confirms the 24 statements are original; LOGOS reads the rewritten text, A-04).",
   "Collect test results and sign-offs in one place."],
  "NEXUS does not approve releases; the founder does."),
 "AXIOM": ("Strategy",
  ["Confirm wave order and the first-step funnel proposal (A-08).",
   "Review Measurement Summary results after the first wave before starting the next."],
  "No pricing or offer changes as part of this rollout."),
}
md = [f"# Go-Live Runbook\n\n{DRAFT}\n",
      "This is the sequence and the gates for taking the twelve lead magnets live. **Nothing here has been executed.** In the build session no HighLevel connector, no place for the PDFs to be stored and no GHL funnel pages or opt-in forms for these lead magnets existed, and the only connected social accounts were two YouTube channels with no videos to post. Publishing, sending or activating from that state would have produced dead links, so the work is written as orders for the agents who own each step.\n",
      "## Gates (all must pass before a wave goes public)", "", "| Gate | Requirement | Owner |", "|---|---|---|"]
md += [f"| {g} | {r} | {o} |" for g, r, o in GATES]
md += ["", "## Sequence", "1. NEXUS opens the Approval Register items; owners close G0 and G1.",
       "2. PATHWAY builds the opt-in and thank-you funnel pages, forms and workflows in GHL, all switched off; CIPHER stores the PDFs in the GHL media library and supports tracking. No website change is needed unless the founder chooses site pages.",
       "3. Internal test (G3) and link test (G2); PRISM confirms measurement (G4).",
       "4. Founder signs off a wave (G5); PATHWAY switches that wave's workflows on; MUSE and ARCH release the social set for that wave.",
       "5. PRISM reports after two weeks; AXIOM decides whether to start the next wave.",
       "", "## Waves", ""]
for name, lms in WAVES:
    md.append(f"**{name}:** " + ", ".join(f"{c} {LMS[c]['title']}" for c in lms))
    md.append("")
md += ["## Per lead magnet checklist", "", "| LM | Title | Wave | Approved | LOGOS | Hosted URL | Form built (off) | Internal test | Links tested | Live |", "|---|---|---|---|---|---|---|---|---|---|"]
wave_of = {c: n.split(" —")[0] for n, l in WAVES for c in l}
for c, d in LMS.items():
    md.append(f"| {c} | {d['title']} | {wave_of[c]} | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |")
md += ["", "## Rollback", "Switch the wave's workflows off, unpublish its opt-in pages, and leave the files archived. No customer data depends on any asset; nothing a reader writes in a PDF is collected.",
       "", "## Work orders", "One file per agent in `Handoff-Work-Orders/`."]
w(MASTER / "Go-Live-Runbook.md", "\n".join(md))
for ag, (role, tasks, dont) in ORDERS.items():
    body = [f"# Work order — {ag} ({role})\n", DRAFT + "\n",
            "Read first: `Go-Live-Runbook.md` (gates), `Approval-Register.md`, `Handoff-Index.md`. Per lead magnet files live in each `LM-xx-*/` folder.\n", "## Tasks"]
    body += [f"{i}. {t}" for i, t in enumerate(tasks, 1)]
    body += ["", "## Do not", dont, "", "## Done when", "Each task is recorded against the lead magnets it covers in the Go-Live Runbook checklist, and NEXUS has the evidence."]
    w(MASTER / "Handoff-Work-Orders" / f"{ag}.md", "\n".join(body))

# ---------------------------------------------------------------- live link test report
LT = [
 ("https://www.truthjblue.com/audit", "307 → https://store.truthjblue.com/product/inner-alignment-audit (200). UTM query string is preserved through the redirect (tested with the LM-01 delivery-email URL).", "OK. Note: the target is the PAID Audit (A-19)."),
 ("https://www.truthjblue.com/created-to-serve", "200. Free eBook page with a HighLevel form (YWCTS — Free eBook Request); states '100 pages · PDF + EPUB'.", "OK"),
 ("https://www.truthjblue.com/created-to-serve/toolkit", "200. Toolkit offer page; shows the Toolkit price and calls the Audit 'paid'.", "OK"),
 ("https://store.truthjblue.com/product/purpose-activation-toolkit", "200", "OK"),
 ("https://store.truthjblue.com/product/inner-work-integration-course", "200", "OK"),
 ("https://store.truthjblue.com/product/the-end-of-outsourced-authority-self-study", "200", "OK"),
 ("https://store.truthjblue.com/product/consciousness-in-the-age-of-ai", "200", "OK"),
 ("https://store.truthjblue.com/product/eloquence-all-nine-self-study-workshops", "200 (page title: From Evidence to Eloquence: Complete Series)", "OK. Page title differs from the slug; the guide names 'the Eloquence workshops' only."),
 ("https://store.truthjblue.com", "Not fetched separately; it is the host of every product page above, all of which returned 200.", "Presumed OK"),
 ("https://site.truthjblue.com/widget/booking/I04z14pF1pX97tGFqMWH", "Not fetched: a HighLevel host, outside the Vercel project the test used. Other HighLevel widget URLs on the same host are embedded on live pages.", "NOT VERIFIED. Click-test in a browser."),
]
md = [f"# Link Test Report\n\n{DRAFT}\n",
      "Date: 2026-12-07. Method: read-only page fetches through the Vercel connector for the Vercel-hosted domains (www and store). The sandbox itself cannot reach truthjblue.com. Every URL below appears in a manuscript, marketing, nurture or social file. A browser click-test is still needed for the booking link and as a final pass.\n",
      "| URL | Result | Verdict |", "|---|---|---|"]
md += [f"| `{u}` | {r} | {v} |" for u, r, v in LT]
md += ["", "## Findings",
       "1. The Inner Alignment Audit is paid ($97 on the live store page). LM-01 called it 'free'; that was corrected (A-19).",
       "2. The live eBook page says '100 pages'. Use it to settle the page-count question in the eBook audit (A-07).",
       "3. A live free-eBook funnel already exists (HighLevel form 'YWCTS — Free eBook Request', with UTM source 'ywcts-ebook' and a Toolkit next step). PATHWAY and CIPHER should copy that pattern for the new lead magnets.",
       "4. The live footer shows the company mailing address and support@truthjblue.com, now used in the email copy pending your confirmation (A-14)."]
w(MASTER / "Link-Test-Report.md", "\n".join(md))

# ---------------------------------------------------------------- GHL build pack (paste-ready CSVs)
import gen_docs  # noqa: E402  (same LMS, CTA policy already applied)
EBK_URL = "https://www.truthjblue.com/created-to-serve"
PACK = MASTER / "Handoff-Work-Orders" / "GHL-Build-Pack"
PACK.mkdir(parents=True, exist_ok=True)
ADDR = "Truth J Blue LLC, 8301 State Line Rd Ste 220 #3245, Kansas City, MO 64114"
def csvw(name, fields, rows):
    with open(PACK / name, "w", newline="", encoding="utf-8") as fh:
        cw = csv.DictWriter(fh, fieldnames=fields); cw.writeheader(); cw.writerows(rows)
lm_rows, em_rows, so_rows = [], [], []
for code, d in LMS.items():
    t = d["tag"]; m = d["marketing"]; wave = wave_of[code]
    pdf = f"{d['file']}-Digital.pdf"; prt = f"{d['file']}-Print.pdf"
    lm_rows.append(dict(lm=code, title=d["title"], wave=wave, status="DRAFT: do not publish until gates G0-G5 pass",
        recommended_headline=m["headlines"][headline_picks.PICKS[code]["n"]-1], recommended_option=headline_picks.PICKS[code]["n"], social_hook_option=headline_picks.PICKS[code]["social"], funnel_page_headline_options=" || ".join(m["headlines"]), subheadline=m["subhead"], bullets=" || ".join(m["bullets"]),
        button_text=m["button"], form_fields="Email (required); First name (optional)", consent_text="See Marketing-Package.md; LOGOS to match the privacy policy",
        thank_you_headline=m["ty_head"], thank_you_body=m["ty_body"], delivery_subject=m["d_subject"], delivery_preview=m["d_preview"],
        delivery_body=m["d_body"], digital_pdf=pdf, print_pdf=prt, cover_png=f"{d['file']}-Cover.png", utm_source=t,
        main_cta="Free eBook: You Were Created to Serve", main_cta_url=f"{EBK_URL}?{gen_docs.utm(t,'email','delivery-cta',src=t)}",
        ghl_tag=f"lm:{t}", workflow_name=f"{code} nurture (build OFF)", reply_to="support@truthjblue.com (HAVEN to confirm monitored)", mailing_address=ADDR))
    days = [0, 1, 3, 5, 7, 10, 14]
    for i, e in enumerate(d["emails"]):
        url = e[4]
        if url.startswith("http"): url += ("&" if "?" in url else "?") + gen_docs.utm(t, "email", f"e{i+1}", src=t)
        em_rows.append(dict(lm=code, step=i+1, send_day=days[i], subject=e[0], preview=e[1], body=e[2], button_text=e[3], button_url=url,
                            footer=f"{ADDR} | {{{{unsubscribe_link}}}}", status="DRAFT"))
    sc = d["social"]
    for i, c in enumerate(sc["captions"], 1): so_rows.append(dict(lm=code, kind="caption", n=i, text=c, status="DRAFT"))
    for i, c in enumerate(sc["hooks"], 1): so_rows.append(dict(lm=code, kind="hook", n=i, text=c, status="DRAFT"))
    so_rows.append(dict(lm=code, kind="video script (30-60s)", n=1, text=" | ".join(" - ".join(x) if isinstance(x, tuple) else x for x in sc["script"]), status="DRAFT"))
    so_rows.append(dict(lm=code, kind="carousel outline", n=1, text=" / ".join(sc["carousel"]), status="DRAFT"))
    for i, c in enumerate(sc["visuals"], 1): so_rows.append(dict(lm=code, kind="promo visual concept", n=i, text=c, status="DRAFT"))
csvw("lead-magnets.csv", list(lm_rows[0].keys()), lm_rows)
csvw("emails.csv", list(em_rows[0].keys()), em_rows)
csvw("social.csv", list(so_rows[0].keys()), so_rows)
ap_rows = [dict(id=a[0], applies_to=a[1], issue=a[2], owner=a[3], recommended_action=a[4], status=DECIDED_ON.get(a[0], "PENDING"), decided_by="", date="", notes="") for a in A]
csvw("approval-tracker.csv", list(ap_rows[0].keys()), ap_rows)
w(PACK / "README.md", f"""# GHL Build Pack

{DRAFT}

Paste-ready data for PATHWAY and CIPHER, one row per item, so nothing has to be retyped from the Markdown files. **Nothing here has been loaded into HighLevel.** Build everything switched off and follow `../../Go-Live-Runbook.md`.

| File | Rows | Use |
|---|---|---|
| `lead-magnets.csv` | 12 | Funnel page copy, form fields, thank-you copy, delivery email, file names, UTM source, tag and workflow name per lead magnet |
| `emails.csv` | 84 | The 7-email nurture sequence for each lead magnet: send day, subject, preview, body, button and tracked link, footer |
| `social.csv` | {len(so_rows)} | Captions, hooks, 30-60 s scripts, carousel outlines and visual concepts. All drafts |
| `approval-tracker.csv` | {len(ap_rows)} | The Approval Register as a tracker NEXUS can import: add decided_by, date and notes as items close |

Rules that still apply: no prices; 'adventure', not 'journey'; main call to action is the free eBook (A-19); the reply-to inbox and mailing address are candidates awaiting founder confirmation (A-14); LM-04 needs two checks before it goes live (A-04).
Source of truth is `Build-System/scripts/lm_data*.py`; regenerate with `python3 -I scripts/gen_master.py`.
""")

# ---------------------------------------------------------------- Lead Magnet Map (md + one-page PDF)
import re as _re, subprocess, html as _html
def _fm(code):
    f = next((ROOT / LMS[code]["folder"] / "03-Manuscript").glob("*.md"))
    m = _re.search(r"^format_label: (.*)$", f.read_text(), _re.M)
    return m.group(1).strip() if m else ""
BEST = {
 "LM-01": "People who sense there is more to their life but cannot name it",
 "LM-02": "People who replay conversations and react fast under stress",
 "LM-03": "Thoughtful adults who have done the goal-setting but sense something unspoken is driving their choices",
 "LM-04": "People who want to grow but are unsure whether to clarify direction, build skills or make a plan",
 "LM-05": "Readers who downloaded the eBook and did not finish it (the companion)",
 "LM-06": "People who feel something is off but cannot say what",
 "LM-07": "People with harsh or repetitive thoughts who want a practical method",
 "LM-08": "Professionals and leaders who must present, pitch or lead meetings",
 "LM-09": "Adults who have handed big decisions to other people or platforms",
 "LM-10": "People using or considering AI tools, including those anxious about them",
 "LM-11": "People who tried to change before and stopped; overwhelmed starters",
 "LM-12": "People considering the Beyond the Veil Mentorship",
}
CLUSTERS = [("Find direction", ["LM-01", "LM-03", "LM-04", "LM-05"]),
            ("Understand your inner life", ["LM-02", "LM-06", "LM-07"]),
            ("Decide and act", ["LM-09", "LM-11"]),
            ("Skills and readiness", ["LM-08", "LM-10", "LM-12"])]
HOLD = {"LM-04": "Two checks: founder confirms stages and 24 statements are original; LOGOS read (A-04)", "LM-06": "Health-adjacent wording review (A-12)", "LM-12": "Health-adjacent wording review (A-12); main CTA is the eBook, interview link is the 'if you feel ready' step",
        "LM-10": "Legal read on AI-regulation wording (A-11); eBook fit check (A-19)", "LM-08": "eBook fit check (A-19)"}
def _opt(c):
    names = [n for n, u in LMS[c]["next"] if not n.startswith("Free eBook")]
    return "; ".join(n.replace(" (store)", "").replace(" (via the eBook's Toolkit page)", "") for n in names)
md = [f"# Lead Magnet Map\n\n{DRAFT}\n",
      "One view of the twelve lead magnets: who each is for, what it is, where it leads, who builds it and what is holding it. Built from the Handoff Index, Product Alignment Matrix, Go-Live Runbook and work orders. A one-page designed version is `Lead-Magnet-Map.pdf`.\n",
      "## The path every lead magnet follows",
      "1. **Free lead magnet** (PDF, Digital and Print): the reader gets one useful, honest practice for an email address.",
      "2. **Main next step: the free eBook, *You Were Created to Serve*** (founder decision A-19). It is free, and every delivery and nurture sequence points to it first.",
      "3. **Optional next steps**, in this order of weight: the paid Inner Alignment Audit; the lead magnet's own topic offer in the store (Toolkit, courses or workshops); LM-12 only: a no-obligation conversation about the Beyond the Veil Mentorship.",
      "No price appears in any asset, and nothing urgent or scarce is claimed.\n",
      "## The twelve at a glance", ""]
for name, lms in CLUSTERS:
    md += [f"### {name}", "", "| LM | Title | Format | Best for | Optional next steps | Wave | Holds / checks |", "|---|---|---|---|---|---|---|"]
    for c in lms:
        md.append(f"| {c} | {LMS[c]['title']} | {_fm(c)} ({qa['lms'][c]['pages_digital']} pp digital) | {BEST[c]} | {_opt(c)} | {wave_of[c].replace('HOLD','Hold')} | {HOLD.get(c, 'Standard gates only')} |")
    md.append("")
md += ["## Which one to offer", "",
       "| If the person says... | Offer |", "|---|---|",
       "| \"I feel there is more but I cannot name it\" | LM-01, or LM-06 if the feeling is that something is off |",
       "| \"I keep replaying conversations\" / \"I react too fast\" | LM-02 |",
       "| \"I have done the goal-setting and it is still not working\" | LM-03 |",
       "| \"Where should I focus: direction, skills or a plan?\" | LM-04 |",
       "| \"I downloaded the eBook but never finished\" | LM-05 |",
       "| \"My thoughts are harsh on me\" | LM-07 (not therapy; the guide says so) |",
       "| \"I have to speak or lead and it scares me\" | LM-08 |",
       "| \"I let other people decide for me\" | LM-09 |",
       "| \"I do not know how to use AI wisely\" | LM-10 |",
       "| \"I always start and then stop\" | LM-11 |",
       "| \"I am thinking about mentorship\" | LM-12 |", "",
       "## Who builds and checks it (from the handoff)", "",
       "| Agent | Does | Files |", "|---|---|---|",
       "| PATHWAY | Funnel pages, forms, workflows in GHL, all switched off | `Handoff-Work-Orders/GHL-Build-Pack/lead-magnets.csv`, `emails.csv` |",
       "| CIPHER | PDFs into the GHL media library, link tests, UTM tags | `Asset-Registry.csv`, `Link-Test-Report.md` |",
       "| MUSE, ARCH | Headline choice, copy polish, videos from the scripts | `GHL-Build-Pack/social.csv`, each `Social-Media-Set.md` |",
       "| LOGOS | Facts, voice, health and legal wording, citations | `Approval-Register.md`, `Research-Register.md` |",
       "| PRISM | Events and reporting | `Measurement-Summary.md` |",
       "| HAVEN | Replies, especially for LM-06 and LM-12 | reply-to inbox |",
       "| NEXUS | Tracks every open item; confirms the gates | `GHL-Build-Pack/approval-tracker.csv` |", "",
       "## Order of release", ""]
for name, lms in WAVES:
    md.append(f"- **{name}:** " + ", ".join(lms))
md += ["", "Nothing goes public until gates G0 to G5 in `Go-Live-Runbook.md` pass for its wave and the founder signs it off."]
w(MASTER / "Lead-Magnet-Map.md", "\n".join(md))

fonts = (HERE.parent / "fonts").as_posix()
rows_html = ""
for name, lms in CLUSTERS:
    rows_html += f'<tr class="grp"><td colspan="6">{_html.escape(name)}</td></tr>'
    for c in lms:
        hold = HOLD.get(c, "")
        badge = f'<span class="hold">{_html.escape(hold.split(":")[0] if hold.startswith("HOLD") else "Check")}</span>' if hold else ""
        rows_html += (f'<tr><td class="c">{c}</td><td><b>{_html.escape(LMS[c]["title"])}</b><br><span class="f">{_html.escape(_fm(c))}</span></td>'
                      f'<td>{_html.escape(BEST[c])}</td><td>{_html.escape(_opt(c))}</td><td class="c">{_html.escape(wave_of[c].replace("Wave ", "W").replace("HOLD", "Hold"))}</td><td class="c">{badge}</td></tr>')
page = f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Lead Magnet Map</title><style>
@font-face{{font-family:LC;src:url("file://{fonts}/libre-caslon-text-latin-400-normal.woff2")}}
@font-face{{font-family:LC;font-weight:700;src:url("file://{fonts}/libre-caslon-text-latin-700-normal.woff2")}}
@font-face{{font-family:IN;src:url("file://{fonts}/inter-latin-400-normal.woff2")}}
@font-face{{font-family:IN;font-weight:600;src:url("file://{fonts}/inter-latin-600-normal.woff2")}}
@page{{size:11in 8.5in;margin:.4in .45in}}
*{{box-sizing:border-box}} body{{margin:0;font:400 8pt/1.35 IN,sans-serif;color:#0A0D14}}
h1{{font:700 20pt LC,serif;color:#081F3A;margin:0}} .sub{{font-size:8pt;color:#4a5160;margin:2px 0 8px}}
.draft{{font:600 6.5pt IN;letter-spacing:.14em;text-transform:uppercase;color:#7a5f1c}}
.flow{{display:flex;gap:6px;align-items:stretch;margin:6px 0 8px}}
.box{{flex:1;background:#081F3A;color:#F5F7FA;padding:7px 9px;border-top:3px solid #C9A24D}} .box b{{color:#C9A24D;display:block;font-size:7pt;letter-spacing:.1em;text-transform:uppercase}}
.arrow{{align-self:center;color:#C9A24D;font-size:14pt}}
table{{width:100%;border-collapse:collapse}} th{{background:#081F3A;color:#F5F7FA;text-align:left;font:600 6.8pt IN;padding:4px 6px;letter-spacing:.06em;text-transform:uppercase}}
td{{padding:3px 6px;border-bottom:1px solid #dde1e8;vertical-align:top}} td.c{{white-space:nowrap;font-weight:600;color:#081F3A}}
tr.grp td{{background:#f0eadb;color:#7a5f1c;font:600 6.8pt IN;letter-spacing:.12em;text-transform:uppercase;padding:3px 6px}}
.f{{color:#4a5160;font-size:7pt}} .hold{{background:#C9A24D;color:#081F3A;font:600 6.5pt IN;padding:1px 5px;border-radius:2px}}
.foot{{margin-top:7px;font-size:7pt;color:#4a5160}}
</style></head><body>
<div class="draft">Draft v1.0 · pending Truth J Blue approval · not for publication</div>
<h1>Lead Magnet Map</h1><div class="sub">Twelve free lead magnets, one main next step: the free eBook, <i>You Were Created to Serve</i>.</div>
<div class="flow"><div class="box"><b>1 · Free lead magnet</b>A useful, honest practice (PDF, Digital and Print) for an email address.</div><div class="arrow">›</div>
<div class="box"><b>2 · Main next step</b>The free eBook, <i>You Were Created to Serve</i> (PDF and EPUB). Founder decision A-19.</div><div class="arrow">›</div>
<div class="box"><b>3 · Optional</b>The paid Inner Alignment Audit, then the lead magnet's own store offer. LM-12 ends in a conversation about mentorship.</div></div>
<table><tr><th>LM</th><th>Title and format</th><th>Best for</th><th>Optional next steps</th><th>Wave</th><th>Check</th></tr>{rows_html}</table>
<div class="foot">Build: PATHWAY (GHL funnel pages, forms, workflows, all off) and CIPHER (files, links, tags) from <b>GHL-Build-Pack</b>. Check: LOGOS facts, voice, health and legal wording. Measure: PRISM. Replies: HAVEN. Gates G0 to G5 in the Go-Live Runbook must pass before any wave goes public. No prices appear in any asset. Wave 1 is lowest risk; Wave 3 needs extra review; LM-04 (Wave 2) needs two checks first.</div>
</body></html>"""
(MASTER / "Lead-Magnet-Map.html").write_text(page, encoding="utf-8")
try:
    subprocess.run(["node", str(HERE / "render-map.mjs"), str(MASTER / "Lead-Magnet-Map.html"), str(MASTER / "Lead-Magnet-Map.pdf")], check=True, timeout=120)
except Exception as e:
    print("map PDF not rendered:", e)

# ---------------------------------------------------------------- headline recommendations
hl = [f"# Headline Recommendations\n\n{DRAFT}\n",
      "One recommended opt-in headline per lead magnet, chosen on 2026-12-07 from the three options drafted for each. Tests applied: (1) it says plainly what the person gets; (2) it is accurate to the asset and makes no outcome promise; (3) it fits the calm Truth J Blue voice (no hype, urgency, 'journey' or prices); (4) it is distinct from the other eleven. The founder and MUSE make the final call; the recommended headline is the default in `GHL-Build-Pack/lead-magnets.csv`, and the other two stay available for A/B testing.\n",
      "| LM | Recommended headline | Why | Social hook / challenger | Avoid |", "|---|---|---|---|---|"]
for code, d in LMS.items():
    k = headline_picks.PICKS[code]; H = d["marketing"]["headlines"]
    hl.append(f"| {code} | **{H[k['n']-1]}** (option {k['n']}) | {k['why']} | {H[k['social']-1]} (option {k['social']}) | {k['caution'] or '-'} |")
hl += ["", "## Notes",
       "- The social-hook column is a suggestion, not a requirement. Hooks and captions have their own drafts in each `Social-Media-Set.md`.",
       "- Two options make outcome promises (LM-02 option 3, LM-11 option 2) and should not be used even for testing.",
       "- LM-04's option 3 names only the three generic stages, which is acceptable now that the program name is gone (A-04, Option C).",
       "- A/B test only after a wave is live and PRISM's events are working, and compare on equal views; no benchmark is claimed here."]
w(MASTER / "Headline-Recommendations.md", "\n".join(hl))

print("master docs written:", len(rows), "registered files")
