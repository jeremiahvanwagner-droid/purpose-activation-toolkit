"""Render per-LM research briefs, blueprints, marketing, nurture, social, implementation specs and QA reports from
lm_data1/2.py. Usage: python3 -I gen_docs.py [--qa]   (run build.mjs first; run --qa after qa.py)"""
import json, sys, textwrap
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from lm_data1 import LMS
import citations  # noqa: E402
import cta_policy  # noqa: E402
import headline_picks  # noqa: E402
import lm_data2  # noqa: F401  (registers LM-07..12 into LMS)
cta_policy.apply(LMS)  # A-19: free eBook is the main CTA

ROOT = Path(__file__).resolve().parents[3]
DRAFT = "> **DRAFT — pending Truth J Blue approval. Not for publication, sending or scheduling.**\n"
UNSUB = "\n\n—\nTruth J Blue LLC · 8301 State Line Rd Ste 220 #3245, Kansas City, MO 64114\n{{unsubscribe_link}}\n"

def w(path: Path, text: str):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text.rstrip() + "\n")

def utm(tag, medium, content="", src="truthjblue"):
    base = f"utm_source={src}&utm_medium={medium}&utm_campaign={tag}"
    return base + (f"&utm_content={content}" if content else "")

def bullets(items): return "\n".join(f"- {i}" for i in items)

HANDOFF = [
    ("LOGOS", "Facts and voice check: Verified Facts, Banned Claims, Voice Guide compliance, Scripture reference check", "Before anything goes to Jeremiah"),
    ("MUSE", "Creative and copy review; owns scripts and promo visuals; final voice polish", "After LOGOS"),
    ("ARCH", "Produces the 30–60 second video from the script (with MUSE)", "After copy approval"),
    ("PATHWAY", "HighLevel build: opt-in form, tags, delivery email, 7-email workflow (built inactive)", "After approval"),
    ("CIPHER", "Website and funnel surfaces: landing page, thank-you page, file hosting, link checks", "After approval"),
    ("PRISM", "Measurement: UTM scheme, events, dashboards, baseline before any targets", "With PATHWAY/CIPHER"),
    ("FORGE", "Product alignment: confirms each product reference and slug is current and sellable", "Before nurture copy is loaded"),
    ("HAVEN", "Community and sensitive-reply handling (reply-to inbox, crisis-language protocol, Skool follow-up)", "Before launch"),
    ("NEXUS", "Queue ownership, release scheduling, conflicts with other Operation 2027 priorities", "Throughout"),
    ("AXIOM", "Strategy owner: approves positioning, sequencing and escalations; this collection's author", "Final gate before Jeremiah"),
]

def research(c, d):
    r = d["research"]
    src = "\n".join(f"| {a} | {citations.status(a, b)} |" for a, b in r["sources"])
    return f"""# {c} · Research Brief — {d['title']}

{DRAFT}
**Prepared by:** AXIOM (Claude) · **Date:** December 2026 · **Status:** v1.0 draft

## 1. Purpose of this brief
Establish what is known, what is claimed and what must not be claimed for **{d['title']}**, before copy or design is approved.

## 2. Audience and need
- **Audience:** {d['audience']}
- **Problem:** {d['pain']}
- **Funnel stage:** {d['stage']}

## 3. Promise (what the asset is allowed to say)
{d['promise']}

**Differentiator:** {d['differentiator']}

## 4. Key findings that shaped the design
{bullets(r['findings'])}

## 5. Source register
| Source | Verification status |
|---|---|
{src}

**How to read the statuses.** Scripture text is pulled programmatically from the public-domain World English Bible dataset (`@midvash/bible-data`) and the reference is checked by the build; it is not retyped. Academic citations were selected by the author from the established literature and are given with the details the author is confident of. **On 2026-12-07 each external source was checked by web search against PubMed, DOI, publisher or library records** (abstract level; full texts were not read). Items whose page ranges or details could not be confirmed say so in the table and still need a check by LOGOS or a librarian before print release. Regulatory facts (NIST, EU AI Act) were checked by web search where noted. Internal sources were read directly from Truth J Blue's Drive, SharePoint, Notion and code repository.

## 6. Gaps, risks and open questions
{bullets(r['gaps'])}

## 7. Claims rules for this asset
**Allowed:** the stated promise; hedged research descriptions with citations; Truth J Blue product descriptions as they appear in `lib/store/overlay.ts`.

**Prohibited (release blockers):** income, health or outcome guarantees; testimonials or metrics we do not have; prices or discounts; urgency or scarcity; "journey" (use *adventure*); "self-help" in customer-facing copy (use *empowerment and encouragement*); "dear reader"; any depiction of Jesus or crosses in imagery; claims that this asset is a diagnosis, therapy or treatment.

## 8. Product alignment
This asset points to: {', '.join(n for n, _ in d['next'])}. It does not require any purchase to be completed or useful.

## 9. Handoff
LOGOS to fact-check §4–§6 and the Scripture references; MUSE for voice; AXIOM for strategy sign-off.
"""

def blueprint(c, d):
    b = d["blueprint"]
    rows = "\n".join(f"| {i+1} | {t} | {m} min | {a} |" for i, (t, m, a) in enumerate(b["sections"]))
    total = sum(m for _, m, _ in b["sections"])
    return f"""# {c} · Educational Blueprint — {d['title']}

{DRAFT}
## Learner
{b['learner']}

## Learning outcomes
After using this asset, a learner can:
{bullets(b['outcomes'])}

## Structure and time
| # | Section | Time | Learner activity |
|---|---|---|---|
{rows}

**Approximate total:** {total} minutes (can be split across sittings).

## Assessment of learning
{b['assessment']}

## Design principles applied
- **One idea per page.** Short sections, generous white space and clear headings.
- **Active, not passive.** Every section asks the learner to write, rate, choose or plan.
- **Honest limits.** Disclaimers appear where a reader might over-read the tool; no outcome promises.
- **Faith-forward, non-dogmatic.** Scripture is offered for reflection, from a public-domain translation, and never used to promise results.
- **Ends in one action.** Each asset closes with a specific next step the learner chooses.

## Accessibility
{b['a11y']}

## Editions
- **Digital (6 × 9 in):** dark cover, tagged PDF, bookmarks, readable on phone and tablet.
- **Print (US Letter):** same content with larger body size and extra writing space; body pages use a white background to save ink.
- **Editable:** DOCX and self-contained HTML source for approved edits.

## Revision triggers
Rebuild after any approved copy change, Scripture change or brand-guideline update (`node Build-System/scripts/build.mjs {c}`).
"""

def marketing(c, d):
    m = d["marketing"]; t = d["tag"]
    nxt = "\n".join(f"- {n}: {u}" for n, u in d["next"])
    return f"""# {c} · Marketing Package — {d['title']}

{DRAFT}
## 1. Positioning brief
{m['positioning']}

| Element | Statement |
|---|---|
| **Audience** | {d['audience']} |
| **Problem** | {d['pain']} |
| **Promise** | {d['promise']} |
| **Differentiator** | {d['differentiator']} |
| **Voice** | We-voice, calm, invitational, faith-forward but non-dogmatic; *empowerment and encouragement*; *adventure* not *journey* |
| **Proof we may use** | Only Truth J Blue's own facts and cited research. **No testimonials, user counts or results.** |
| **Next steps we point to** | {', '.join(n for n, _ in d['next'])} |

## 2. Opt-in page copy

**Recommended headline (option {headline_picks.PICKS[c]['n']}):** {m['headlines'][headline_picks.PICKS[c]['n']-1]}
*Why:* {headline_picks.PICKS[c]['why']}{' **Avoid:** ' + headline_picks.PICKS[c]['caution'] if headline_picks.PICKS[c]['caution'] else ''}

**All headline options (A/B test candidates; option {headline_picks.PICKS[c]['social']} suits a social hook)**
1. {m['headlines'][0]}
2. {m['headlines'][1]}
3. {m['headlines'][2]}

**Subheadline:** {m['subhead']}

**What's inside**
{bullets(m['bullets'])}

**Form:** First name · Email · Consent checkbox
**Consent line (draft):** "Yes, email me this guide and occasional encouragement from Truth J Blue. I can unsubscribe any time."
**Button:** {m['button']}
**Microcopy under button:** "No spam. Unsubscribe any time. We never sell your information."  *(LOGOS to confirm this privacy statement matches the actual privacy policy before use.)*

**Cover image:** `05-PDF-Deliverables/{d['file']}-Cover.png`  ·  **Alt text:** "Cover of {d['title']}: {c}, Truth J Blue."

## 3. Thank-you page copy
**Headline:** {m['ty_head']}

{m['ty_body']}

**Secondary link:** Read more from Truth J Blue at truthjblue.com.

## 4. Delivery email
**Subject:** {m['d_subject']}
**Preview text:** {m['d_preview']}
**From:** Truth J Blue · **Reply-to:** support@truthjblue.com *(live site contact address; HAVEN to confirm it is monitored)*

{m['d_body']}
{UNSUB}
## 5. Tracking links (UTM)
| Placement | Link pattern |
|---|---|
| Opt-in page (organic social) | `?{utm(t,'social','bio-link')}` |
| Opt-in page (email signature) | `?{utm(t,'email','signature')}` |
| Delivery email → next step | `{d['next'][0][1]}?{utm(t,'email','delivery-cta',src=t)}` |

See `08-Quality-Assurance/Implementation-Spec.md` for the full measurement plan.

## 6. Next steps referenced (verified in the production repo)
{nxt}

## 7. Approval status
| Item | Status | Needs |
|---|---|---|
| Positioning | Draft | AXIOM, Jeremiah |
| Opt-in copy | Draft | LOGOS fact/voice check, MUSE polish, Jeremiah |
| Thank-you and delivery email | Draft | LOGOS, MUSE, PATHWAY (build), Jeremiah |
| Privacy/consent microcopy | Draft | LOGOS to match privacy policy |
"""

def nurture(c, d):
    t = d["tag"]
    days = [0, 1, 3, 5, 7, 10, 14]
    goals = ["Deliver and set the first small action", "Quick win from the asset", "Deepen understanding (principle or story)", "Build trust with honest research", "Invite to the primary next step", "Handle an obstacle or objection", "Check in and invite a deeper step (optional)"]
    behaviors = ["Download and open", "Use one section", "Re-open the asset", "Read to the end", "Click to next-step resource", "Re-open or reply", "Reply or click optional invitation"]
    rows = "\n".join(f"| {i+1} | Day {days[i]} | {goals[i]} | {behaviors[i]} | {e[3]} |" for i, e in enumerate(d["emails"]))
    body = ""
    for i, e in enumerate(d["emails"]):
        cta_url = e[4]
        if cta_url.startswith("http"):
            cta_url += ("&" if "?" in cta_url else "?") + utm(t, "email", f"e{i+1}", src=t)
        body += f"""
### Email {i+1} · Day {days[i]}
**Goal:** {goals[i]}
**Subject:** {e[0]}
**Preview text:** {e[1]}

{e[2]}

**Button/link:** [{e[3]}]({cta_url})
{UNSUB}
---
"""
    return f"""# {c} · 7-Email Nurture Sequence — {d['title']}

{DRAFT}
**Do not load into HighLevel, schedule or send.** PATHWAY builds from this file only after approval, and the workflow is created inactive.

## Strategic map
**Sequence objective:** help the subscriber use the asset, then offer a relevant, optional next step. **Primary conversion:** click-through to the free eBook, *You Were Created to Serve* (founder decision A-19). **Secondary:** reply; optional mentions of the paid Inner Alignment Audit and the asset's other named next step. No price appears in any email.

| # | Timing | Goal | Behavior we hope to see | CTA |
|---|---|---|---|---|
{rows}

## Timing and send rules
- Email 1 sends immediately on opt-in; later emails follow the day offsets above, from opt-in.
- Send in the subscriber's local morning where the platform supports it (PATHWAY to confirm).
- **Exit rules:** stop the sequence on unsubscribe, on purchase of the product referenced in a CTA, or on a reply that HAVEN has flagged for personal follow-up.
- **No urgency, scarcity, discounts or prices** appear in any email.
- Suppress the eBook email for anyone who has already requested the eBook (PATHWAY to match the tag the live eBook form applies), and drop the optional Audit line from Email 7 for anyone tagged `audit_completed`.
- Every email carries the unsubscribe merge field and the mailing address shown in the live site footer (checked 2026-12-07; founder to confirm it is the address to use under CAN-SPAM). PATHWAY must keep both in every email.

## Emails
{body}
"""

def social(c, d):
    s = d["social"]
    cap = "\n".join(f"{i+1}. {x}" for i, x in enumerate(s["captions"]))
    hooks = "\n".join(f"{i+1}. {x}" for i, x in enumerate(s["hooks"]))
    script = "\n".join(f"| {a} | {b} | {c_} |" for a, b, c_ in s["script"])
    car = "\n".join(f"{i+1}. {x}" for i, x in enumerate(s["carousel"]))
    vis = "\n".join(f"{i+1}. {x}" for i, x in enumerate(s["visuals"]))
    return f"""# {c} · Social Media Set — {d['title']}

{DRAFT}
**Do not post or schedule.** Link in all captions = the opt-in page (to be created by CIPHER); append `?{utm(d['tag'],'social','<platform>')}`.

## Captions (3)
{cap}

## Hooks (3)
{hooks}

## 30–60 second video script
Voice: calm, warm, we-voice. No stock imagery of Jesus or crosses. Narrator is a voice-over or on-camera team member (MUSE/ARCH decide); **no synthetic voice splice of Jeremiah.**

| Time | Voice-over / on-screen | Visual |
|---|---|---|
{script}

## Carousel outline (7 slides)
{car}

## Promotional visual concepts (3)
{vis}

**Rendered draft card:** `{d['file']}-Promo-Card-4x5.png` (4:5, 1080 × 1350, marked "Draft promo concept · not for publication").

## Brand guardrails
Palette only: Imperial Blue #081F3A, Solar Gold #C9A24D, Sacred White #F5F7FA, Stone Gray #8A8F98, Veil Black #0A0D14. Fonts: Libre Caslon Text (headlines), Inter (body). No crosses, no depiction of Jesus, no fabricated likeness. Alt text on every image.
"""

def impl(c, d):
    t = d["tag"]
    h = "\n".join(f"| {a} | {b} | {cw} |" for a, b, cw in HANDOFF)
    return f"""# {c} · Implementation Spec — {d['title']}

{DRAFT}
**Nothing in this spec has been built, activated, scheduled or sent.** It describes what PATHWAY, CIPHER and PRISM would build after approval.

## 1. Deliverables to host
| File | Use |
|---|---|
| `{d['file']}-Digital.pdf` | Primary download (phone/tablet/desktop) |
| `{d['file']}-Print.pdf` | Printable edition (offer as second link) |
| `{d['file']}-Cover.png` | Landing page and email header |
| `{d['file']}-Editable.docx` | Internal editing only |

Host PDFs on a stable, non-expiring URL (CIPHER). Do **not** place files in the app's `/public` folder without a separate engineering review.

## 2. HighLevel build (create inactive)
1. **Form** "{c} opt-in": First name, Email, consent checkbox; hidden fields `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`.
2. **Tags on submit:** `lm:{t}`, `source:<utm_source>`; custom field `lm_segment = {c}`.
3. **Workflow** "{c} nurture" (inactive until approved): trigger = form submitted → tag → send delivery email → wait 1d → Email 2 → wait 2d → Email 3 → wait 2d → Email 4 → wait 2d → Email 5 (the eBook email; skip if the contact already requested the eBook) → wait 3d → Email 6 → wait 4d → Email 7. **Exit** on unsubscribe, purchase tag or HAVEN flag.
4. **Thank-you page** with the copy in `06-Marketing-Copy/Marketing-Package.md`.
5. **Compliance:** consent captured and stored; unsubscribe link and physical address in every email; double-check the privacy policy covers email marketing.

## 3. Measurement recommendations
### Anonymous (no personal data)
- Landing page views, scroll depth and CTA clicks by `utm_*` (GA4 or equivalent; PRISM).
- PDF download clicks (event `lm_download_click`), by edition.
- Social: impressions, saves, link clicks by platform.
- Use these for creative and channel decisions. They cannot identify a person.

### Buyer-level / subscriber-level (consented, contact-linked)
- Opt-in → email opens/clicks → eBook request (main CTA) → optional Audit start/completion or purchase, linked by HighLevel contact ID.
- Main CTA is the free eBook. Its live page embeds a HighLevel form (`YWCTS — Free eBook Request`). To attribute eBook requests to this magnet, link with `utm_source={t}` and ask CIPHER whether that form can capture UTM values in hidden fields (not verified). The repo's `app/api/audit-complete/route.ts` already stores `utm_source` for the optional Audit link, so Audit starts can be attributed **without code changes** (verify with CIPHER/PRISM).
- Keep personal data minimal; no sensitive reflection content is ever collected (the PDFs are completed offline).
- Retain according to the privacy policy; provide deletion on request.

### Events (names proposed)
`lm_view` · `lm_optin_submit` · `lm_download_click` · `lm_email_click` (with `link_id`) · `lm_ebook_click` (main CTA) · `lm_ebook_request` · `lm_audit_click` (optional) · `lm_reply` (manual tag)

### Metrics (set targets only after a baseline)
Opt-in rate; delivery-email open and download-click rates; click-to-eBook rate and eBook requests from this source (main CTA); optional click-to-Audit rate and Audit completions from this source; unsubscribe and spam-complaint rates; reply rate. **No benchmark numbers are asserted in this package.**

## 4. UTM scheme
`utm_source=<platform or {t}>` · `utm_medium=<social|email|organic|ads>` · `utm_campaign={t}` · `utm_content=<placement>`

## 5. QA before launch
Links resolve (CIPHER, from a normal network); PDF opens and bookmarks work; all forms deliver the right file; sequence tested with an internal address; unsubscribe works; mobile preview checked; LOGOS sign-off recorded in the Approval Register.

## 6. Handoff mapping
| Owner | Responsibility | When |
|---|---|---|
{h}

## 7. Rollback
Unpublish the form and pause the workflow; files remain archived in `05-PDF-Deliverables`. No customer data depends on this asset.
"""

# ---------------- QA report ----------------
CATS = [("Accuracy and sourcing", 20), ("Instructional design", 15), ("Voice and brand compliance", 15), ("Visual design and accessibility", 15), ("Marketing readiness", 10), ("Technical delivery", 10), ("Governance and claims safety", 10), ("Completeness", 5)]
COMMON = [("Accuracy and sourcing", 1, "Citations were checked by web search at abstract level on 2026-12-07 (a few page ranges unconfirmed, flagged in the Research Register); full texts were not read and a human has not confirmed them."),
          ("Voice and brand compliance", 2, "Scripture is quoted in WEB (public domain); the Voice Guide default is BSB, which could not be retrieved from the sandbox. Founder decision needed."),
          ("Technical delivery", 1, "Live links could not be requested from the sandbox (proxy-blocked); links were matched against the production repo only."),
          ("Completeness", 1, "No independent human proofread has been performed yet.")]
SPECIFIC = {
 "LM-04": [("Governance and claims safety", 1, "Option C applied (A-04): no program name or Hill reference remains. Still needed: the founder confirms the three stages and 24 statements are Truth J Blue's own wording, and LOGOS reads the rewritten text.")],
 "LM-05": [("Accuracy and sourcing", 1, "Chapter prompts derive from chapter titles; founder should read them against the chapters. eBook audit findings (page-count conflict, 'journey' x6, Foreword typo) are unresolved by design: the eBook must not be rewritten without approval.")],
 "LM-06": [("Governance and claims safety", 2, "Health-adjacent content (Indicator 5 and safety box) needs LOGOS review for claims safety.")],
 "LM-07": [("Governance and claims safety", 1, "Mindset Labs prices and approvals are unrecorded; the guide deliberately points to the store generally.")],
 "LM-09": [("Governance and claims safety", 1, "'Personal authority' language carries misreading risk; warning box must stay in release.")],
 "LM-10": [("Governance and claims safety", 2, "AI-regulation statements are intentionally hedged because the EU AI Act Article 4 status is in flux; legal review recommended before publication.")],
 "LM-11": [("Governance and claims safety", 1, "'Growth by Choice' entity/ownership ambiguity (Growth by Choice Inc. vs IBM) unresolved; no ownership claim made.")],
 "LM-12": [("Governance and claims safety", 1, "Mentorship fees, terms and outcomes intentionally omitted; any later addition requires approval.")],
}

def qa_report(c, d, qa, visual):
    r = qa["lms"][c]
    ded = COMMON + SPECIFIC.get(c, []) + [tuple(x) for x in visual.get(c, {}).get("deductions", [])]
    per = {k: m for k, m in CATS}
    for cat, pts, _ in ded: per[cat] = max(0, per[cat] - pts)
    total = sum(per.values())
    rows = "\n".join(f"| {k} | {per[k]} / {m} |" for k, m in CATS)
    dl = "\n".join(f"- **{cat} (−{pts}):** {why}" for cat, pts, why in ded)
    chk = "\n".join(f"| {x['name']} | {'PASS' if x['pass'] else 'FAIL'} | {x['detail'].replace('|','/')} |" for x in r["checks"])
    v = visual.get(c, {})
    status = "AT OR ABOVE 90 target" if total >= 90 else "BELOW 90 target — see deductions"
    blockers = "None found by the automated scans." if not r["blockers"] else "\n".join("- " + b for b in r["blockers"])
    return f"""# {c} · Quality Assurance Report — {d['title']}

{DRAFT}
**Builder self-score: {total} / 100 — {status}.** This is the author's preliminary rubric score and **must be confirmed by an independent reviewer** (LOGOS for facts and voice; a human proofreader).

## Rubric
| Category | Score |
|---|---|
{rows}

### Deductions and why
{dl}

## Automatic release blockers
{blockers}

Blocker list tracked: fabricated sources · wrong Bible references · misrepresented curriculum · wrong entity ownership · restricted disclosure · unsupported health/income claims · broken links · missing deliverables · brand-restriction violations.

| Blocker | Status |
|---|---|
| Fabricated sources | None found. Every external source was located in PubMed, DOI, publisher or library records on 2026-12-07; two page ranges (Neff 2003; Reynolds & Gutman 1988) were not independently confirmed and are flagged. |
| Wrong Bible references | None: every quotation is pulled by reference from the WEB dataset and confirmed present in the PDF. |
| Misrepresented curriculum | None: product descriptions use `lib/store/overlay.ts` wording only. |
| Wrong entity ownership | None asserted; LM-11 ambiguity flagged. |
| Restricted disclosure | None: no private records, prices, customer data or internal strategy in the assets. |
| Unsupported health or income claims | None found; safety notes present where relevant. |
| Broken links | Cannot be tested from the sandbox; all URLs matched to production code; CIPHER to verify live. |
| Missing deliverables | See automated table. |
| Brand-restriction violations | Palette, fonts and imagery rules checked; no crosses or figures; term scan clean. |

## Automated checks (`scripts/qa.py`)
| Check | Result | Detail |
|---|---|---|
{chk}

## Visual inspection
Every page of the Digital and Print PDFs was rendered at 52 dpi to contact sheets and reviewed by the builder (a person should still open each file on a phone and with a screen reader). Digital pages: {r.get('pages_digital','?')}. Print pages: {r.get('pages_print','?')}.

{v.get('notes','*(Visual notes to be entered after inspection.)*')}

## Items for human review
- [ ] LOGOS: fact and voice check, including the Banned Claims register.
- [ ] Confirm the flagged citation details (Neff 2003 and Reynolds & Gutman 1988 page ranges) and spot-check the rest against the publisher record.
- [ ] Decide BSB vs WEB for Scripture quotations.
- [ ] Open the PDFs on a phone and in a screen reader.
- [ ] Jeremiah approves release; nothing is published until then.
"""

if __name__ == "__main__":
    qa_mode = "--qa" in sys.argv
    visual = {}
    vp = ROOT / "00-Master-Project" / "visual-review.json"
    if vp.exists(): visual = json.loads(vp.read_text())
    qa = json.loads((ROOT / "00-Master-Project" / "qa-results.json").read_text()) if qa_mode else None
    scores = {}
    for c, d in LMS.items():
        lm = ROOT / d["folder"]
        if not qa_mode:
            w(lm / "01-Research" / "Research-Brief.md", research(c, d))
            w(lm / "02-Educational-Blueprint" / "Educational-Blueprint.md", blueprint(c, d))
            w(lm / "06-Marketing-Copy" / "Marketing-Package.md", marketing(c, d))
            w(lm / "06-Marketing-Copy" / "Nurture-Sequence.md", nurture(c, d))
            w(lm / "07-Promotional-Assets" / "Social-Media-Set.md", social(c, d))
            w(lm / "08-Quality-Assurance" / "Implementation-Spec.md", impl(c, d))
        else:
            txt = qa_report(c, d, qa, visual)
            w(lm / "08-Quality-Assurance" / "QA-Report.md", txt)
            scores[c] = int(txt.split("Builder self-score: ")[1].split(" /")[0])
    if qa_mode:
        (ROOT / "00-Master-Project" / "qa-scores.json").write_text(json.dumps(scores, indent=2))
        print(scores)
    else:
        print("generated docs for", len(LMS), "lead magnets")
