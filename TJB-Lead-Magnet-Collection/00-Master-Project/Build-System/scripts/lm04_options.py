#!/usr/bin/env python3
"""Prepare the LM-04 IP options (decision memo, Option B and Option C manuscripts, change list).
Run from Build-System:  python3 -I scripts/lm04_options.py   Does NOT touch the live LM-04 manuscript."""
import difflib, pathlib, re, sys
HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent.parent.parent
LM = ROOT / "LM-04-Growth-SPURT"
LIVE = next((LM / "03-Manuscript").glob("*.md"))
OUT = LM / "08-Quality-Assurance" / "IP-Options"
OUT.mkdir(parents=True, exist_ok=True)
live = LIVE.read_text(encoding="utf-8")
DRAFT = "> **DRAFT v1.0 — pending Truth J Blue approval. Internal decision document. Not for publication.**"

def sub(s, a, b, count=1):
    assert a in s, f"missing: {a[:70]}"
    return s.replace(a, b, count)

# ---------------- Option B: keep the program name and stages, drop the Hill reference and the acronym
B = live
B = sub(B, "Growth S.P.U.R.T. was a Truth J Blue program built around three stages of personal development: **Discovery**, **Development** and **Formulation**. SPURT stands for *Success Principle Understanding Reformative Training*. The original program drew on success principles popularised in Napoleon Hill's *Think and Grow Rich*, practical life experience and Scripture. The statements in this assessment are Truth J Blue's own wording, written for self-reflection.",
        "Growth S.P.U.R.T. is a Truth J Blue name for three stages of personal development: **Discovery**, **Development** and **Formulation**. The statements in this assessment are Truth J Blue's own wording, written for self-reflection.")
B = sub(B, "Growth S.P.U.R.T. is a Truth J Blue program name; Napoleon Hill's *Think and Grow Rich* is mentioned for attribution only.", "Growth S.P.U.R.T. is a Truth J Blue name.")
(OUT / "Option-B-Manuscript.md").write_text(B, encoding="utf-8")

# ---------------- Option C: neutral name, no program name, no Hill
C = live
C = sub(C, "slug: LM-04-Personal-Growth-SPURT-Assessment", "slug: LM-04-Personal-Growth-Stage-Assessment")
C = sub(C, "title: Personal Growth SPURT Assessment", "title: Personal Growth Stage Assessment")
C = sub(C, "keywords: personal growth assessment, self-assessment, goals, habits, discovery, development, Growth SPURT, Truth J Blue", "keywords: personal growth assessment, self-assessment, goals, habits, discovery, development, growth stages, Truth J Blue")
# remove the whole 'Where the name comes from' section (the next section, 'The three stages', already defines them)
C, n = re.subn(r"## Where the name comes from\n\n.*?\n\n(?=## The three stages)", "", C, flags=re.S)
assert n == 1
C = sub(C, "The three stages\n", "The three stages\n\nThese three stages are Truth J Blue's own way of describing stretches of growth many people move through. They are a tool for reflection, not a validated model.\n", 1) if "## The three stages\n\n" not in C else sub(C, "## The three stages\n\n", "## The three stages\n\nThese three stages are Truth J Blue's own way of describing stretches of growth many people move through. They are a tool for reflection, not a validated model.\n\n", 1)
C = sub(C, " Growth S.P.U.R.T. is a Truth J Blue program name; Napoleon Hill's *Think and Grow Rich* is mentioned for attribution only.", "")
(OUT / "Option-C-Manuscript.md").write_text(C, encoding="utf-8")
for name, txt in (("B", B), ("C", C)):
    bad = [t for t in ("Napoleon", "Think and Grow Rich", "Success Principle") if t in txt]
    assert not bad, (name, bad)
assert "SPURT" not in C.replace("motif: spurt", ""), "Option C still names SPURT"

def diff(a, b, n):
    d = [l for l in difflib.unified_diff(a.splitlines(), b.splitlines(), "live", f"option-{n}", lineterm="", n=0) if not l.startswith(("---", "+++", "@@"))]
    return "\n".join(d)
(OUT / "CHANGES.md").write_text(f"""# LM-04 option changes (exact text)

{DRAFT}

Lines removed (-) and added (+) in the manuscript, compared with the live draft. Everything not shown is identical.

## Option B: keep the program name and stages; drop the Hill reference and the acronym

```diff
{diff(live, B, "B")}
```

## Option C: neutral name; no program name, no Hill

```diff
{diff(live, C, "C")}
```

## What else changes under Option C (generated files and names)
- Title everywhere: *Personal Growth SPURT Assessment* becomes *Personal Growth Stage Assessment* (cover, copyright page, PDFs, DOCX, promo card).
- File and folder names: `LM-04-Personal-Growth-SPURT-Assessment-*` becomes `LM-04-Personal-Growth-Stage-Assessment-*`; the folder `LM-04-Growth-SPURT` becomes `LM-04-Growth-Stages`.
- Source data (`lm_data1.py`): title, tracking tag (`lm04_growth_spurt` becomes `lm04_growth_stages`), social copy that says "Free SPURT Assessment", the research note about the program name, and the research gap list (the program-IP items drop out).
- Marketing, emails, social, implementation spec, registers and the Lead Magnet Map are regenerated from that data. The recommended headline ("Which Stage of Growth Are You In? Find Out in Ten Minutes") needs no change.

## What does not change under any option
No text from the legacy lesson documents, no Hill-derived principle definitions, no KJV breakdown text, and none of the 2018-19 income, graduation-bonus or distribution content. The 24 statements are original wording. Scripture quotations are WEB.
""", encoding="utf-8")

(LM / "08-Quality-Assurance" / "IP-Decision-Memo.md").write_text(f"""# LM-04 · IP and attribution decision memo

{DRAFT}

**Decision needed (Approval Register A-04):** how LM-04 should relate to the older *Growth S.P.U.R.T.* program, and to Napoleon Hill's *Think and Grow Rich*, before it is released. LM-04 is on HOLD until you choose. This memo is not legal advice; counsel should confirm the legal points below.

## What LM-04 uses today

| Element | Where it appears | Status |
|---|---|---|
| Program name "Growth S.P.U.R.T." | Title, cover, headings, body, fine print, marketing, emails, social, file names | Needs your confirmation that it is yours to use (A-04) |
| Acronym expansion "Success Principle Understanding Reformative Training" | Body, section "Where the name comes from" | Needs confirmation it is still the official expansion |
| Statement that the original program drew on principles popularised in Hill's *Think and Grow Rich* | Same section and the closing fine print | The statement is attribution only; counsel to say whether to keep it |
| Three stage names: Discovery, Development, Formulation | Throughout | Generic words; low concern |
| The 24 statements | The assessment | Original wording written for this guide. Please confirm none came from legacy exercises |
| Text from the legacy lesson documents | **Not used** | Excluded |

## Why it was flagged

The internal program documents (read from Drive) show that the Growth S.P.U.R.T. lesson list matches the seventeen success principles popularised by Napoleon Hill, and that a "Lesson and Scripture breakdown" document uses King James text and Hill-derived principle definitions. The 2018-19 program documents also describe graduation bonuses, income streams, debit cards and a distribution plan that reads like multi-level marketing. None of that appears in LM-04, and none of it may, because it conflicts with the no-income-claims rule. I have not reviewed the legal status of any of those materials.

## The options

| | Change | You must confirm | Effort | What stays risky |
|---|---|---|---|---|
| **0. Leave on hold** | Nothing; LM-04 is released last or never | Nothing | None | LM-04 stays unreleased; the other eleven proceed |
| **A. Keep as drafted** | Program name, acronym and the Hill attribution all stay | Name ownership; the acronym; counsel is happy with the Hill reference | None | The attribution sentence says the program drew on Hill's principles, which invites questions |
| **B. Keep the name; drop Hill and the acronym** | Remove the Hill sentence, the acronym and the fine-print mention (`IP-Options/Option-B-Manuscript.md`) | The program name is yours to use and may be tied to a new free guide | Small: change two paragraphs, rebuild | The name still links the guide to the older program and its documents |
| **C. Neutral name** | Rename to *Personal Growth Stage Assessment*; no program name, no Hill (`IP-Options/Option-C-Manuscript.md`) | Only that the three stages and 24 statements are your own words | Medium: one pass renames files and regenerates copy, then rebuild and re-check | Minimal: no dependency on the older program or on Hill |

Exact before-and-after text is in `IP-Options/CHANGES.md`.

## Recommendation: Option C

1. It removes every dependency on the legacy program and on Hill, so the hold can lift once LOGOS has read the rewritten text.
2. It avoids tying a new free guide to a name whose older documents describe income and distribution plans, which sits badly with your no-income-claims rule.
3. The value of the guide, the three stages and the 24 statements, is unchanged.
4. It is easy to reverse. If counsel later clears the name, Option B can be restored in one pass.

**When to choose B instead:** if Growth S.P.U.R.T. is still an active program with an audience that knows the name, and you want that recognition. In that case have counsel confirm the name first.

## Questions only you can answer

1. Is "Growth S.P.U.R.T." still a program you run or plan to run, or is it retired?
2. Do you own the name (any registration or trademark), and is the acronym expansion still the official one?
3. Did any of the 24 statements, or the 14-day focus lists, come from legacy lesson exercises?
4. Do you want any mention of Napoleon Hill or *Think and Grow Rich* in a public guide?
5. Is the three-stage structure your own framework, or taken from the lesson materials?

## Questions for counsel

1. Does "Growth S.P.U.R.T." have any trademark or registration status, and any restriction on reuse?
2. Is it acceptable to say the program drew on principles popularised in a third party's published book (attribution only, no text used)?
3. Do the legacy lesson materials carry third-party rights (Hill-derived definitions; King James text) that bear on reuse of the program name?

## What I do once you choose

- **A or B:** update the manuscript, rebuild the PDFs, re-run QA, update the register. One small pull request.
- **C:** apply the manuscript, rename files and data as listed in `CHANGES.md`, regenerate every document, rebuild, re-check every page, update the register and the Lead Magnet Map. One pull request.
- **0:** change nothing.
In every case I will not publish, send or schedule anything.
""", encoding="utf-8")
print("options written")
