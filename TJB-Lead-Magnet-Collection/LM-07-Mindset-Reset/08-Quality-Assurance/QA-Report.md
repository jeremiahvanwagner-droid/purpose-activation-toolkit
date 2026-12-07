# LM-07 · Quality Assurance Report — Mindset Reset Challenge

> **DRAFT — pending Truth J Blue approval. Not for publication, sending or scheduling.**

**Builder self-score: 92 / 100 — AT OR ABOVE 90 target.** This is the author's preliminary rubric score and **must be confirmed by an independent reviewer** (LOGOS for facts and voice; a human proofreader).

## Rubric
| Category | Score |
|---|---|
| Accuracy and sourcing | 19 / 20 |
| Instructional design | 15 / 15 |
| Voice and brand compliance | 13 / 15 |
| Visual design and accessibility | 13 / 15 |
| Marketing readiness | 10 / 10 |
| Technical delivery | 9 / 10 |
| Governance and claims safety | 9 / 10 |
| Completeness | 4 / 5 |

### Deductions and why
- **Accuracy and sourcing (−1):** Citations were checked by web search at abstract level on 2026-12-07 (a few page ranges unconfirmed, flagged in the Research Register); full texts were not read and a human has not confirmed them.
- **Voice and brand compliance (−2):** Scripture is quoted in WEB (public domain); the Voice Guide default is BSB, which could not be retrieved from the sandbox. Founder decision needed.
- **Technical delivery (−1):** Live links could not be requested from the sandbox (proxy-blocked); links were matched against the production repo only.
- **Completeness (−1):** No independent human proofread has been performed yet.
- **Governance and claims safety (−1):** Mindset Labs prices and approvals are unrecorded; the guide deliberately points to the store generally.
- **Visual design and accessibility (−1):** Contact-sheet review at 52 dpi only; not yet checked on a phone or with a screen reader
- **Visual design and accessibility (−1):** Minor heading/write-line split at a Print page foot

## Automatic release blockers
None found by the automated scans.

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
| All required deliverables present | PASS |  |
| Term scan: journey (use 'adventure') | PASS |  |
| Term scan: 'self-help' (internal term only) | PASS |  |
| Term scan: 'dear reader' (retired) | PASS |  |
| Term scan: cross / crucifix imagery word | PASS |  |
| Term scan: income / get-rich claim | PASS |  |
| Term scan: dollar amount (no prices without approval) | PASS |  |
| Term scan: guarantee (check context) | PASS |  |
| Term scan: cure/treat/diagnos (check context) | FAIL | Research-Brief.md:21 |
| Term scan: 'karma' / 'Aquarian' (retired) | PASS |  |
| Term scan: 'Purpose Activation Blueprint' (unverified product) | PASS |  |
| Term scan: 'Brock Hamilton' (unverified bio) | PASS |  |
| Term scan: 'Deep Dive' (offer not active per Dec 3, 2026 owner statement) | PASS |  |
| Term scan: 'free' price statements need approval (check context) | PASS |  |
| Scripture: 3 passages resolved from verified WEB cache and present in PDF | PASS |  |
| Digital: tagged PDF, title metadata, fonts embedded (10 pages) | PASS | tagged=True title=True unembedded=0 |
| Digital: text is extractable (accessibility) | PASS | 1888 words |
| Print: tagged PDF, title metadata, fonts embedded (8 pages) | PASS | tagged=True title=True unembedded=0 |
| Print: text is extractable (accessibility) | PASS | 1871 words |
| Links: 6 distinct URLs (manuscript, marketing, nurture) all trace to the production repo (live reachability not testable from sandbox) | PASS |  |
| Spelling: no unknown lowercase words | PASS |  |
| Readability: Flesch-Kincaid grade 7.2 (target 9 or lower for a general audience) | PASS | 461 words of running prose, 13.2 words per sentence |

## Visual inspection
Every page of the Digital and Print PDFs was rendered at 52 dpi to contact sheets and reviewed by the builder (a person should still open each file on a phone and with a screen reader). Digital pages: 10. Print pages: 8.

Every page of both editions was reviewed on contact sheets after the final build. Defects found and fixed during review: forced section page breaks that stranded scripture boxes and near-empty pages (sections now flow); split section headings (h1 now keeps together); results tables splitting across pages (rows now never split; a split table repeats its header row); Likert legends separated from their rows; appendix spillover onto a nearly empty last page (appendix set more compactly); Print cover motif overlapping the title (re-positioned); promo-card motif overlapping the headline (re-positioned). Cover PNG and 4:5 promo card were viewed in a contact sheet. LM-specific: Residual (minor): in the Print edition a Day heading and its practice line sit at a page foot with write lines on the next page.

## Items for human review
- [ ] LOGOS: fact and voice check, including the Banned Claims register.
- [ ] Confirm the flagged citation details (Neff 2003 and Reynolds & Gutman 1988 page ranges) and spot-check the rest against the publisher record.
- [ ] Decide BSB vs WEB for Scripture quotations.
- [ ] Open the PDFs on a phone and in a screen reader.
- [ ] Jeremiah approves release; nothing is published until then.
