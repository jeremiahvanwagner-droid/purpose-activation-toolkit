# Truth J Blue Lead Magnet Collection (Operation 2027 — Project Genesis)

> **DRAFT v1.0 — pending Truth J Blue approval. Not for publication, sending or scheduling.**

Twelve educational lead magnets (LM-01 to LM-12), each with research, blueprint, manuscript, designed PDFs (Digital 6×9 and Print Letter), editable DOCX and HTML, cover art, marketing copy, social set, implementation spec and QA report. Built 2026-12-07.

| LM | Title | Digital / Print pages | Score |
|---|---|---|---|
| LM-01 | [Purpose Discovery Checklist](LM-01-Purpose-Discovery/) | 12 / 10 | 94 |
| LM-02 | [Inner-Work Reflection Guide](LM-02-Inner-Work-Reflection/) | 12 / 10 | 94 |
| LM-03 | [Seven Questions Beyond the Surface](LM-03-Seven-Questions/) | 10 / 8 | 94 |
| LM-04 | [Personal Growth Stage Assessment](LM-04-Growth-Stages/) | 10 / 8 | 93 |
| LM-05 | [You Were Created to Serve — Companion Worksheet](LM-05-Created-to-Serve/) | 11 / 10 | 93 |
| LM-06 | [Five Indicators of Inner Misalignment](LM-06-Inner-Misalignment/) | 11 / 8 | 92 |
| LM-07 | [Mindset Reset Challenge](LM-07-Mindset-Reset/) | 10 / 8 | 92 |
| LM-08 | [Confident Communicator's Checklist](LM-08-Confident-Communicator/) | 10 / 8 | 94 |
| LM-09 | [Personal Authority Inventory](LM-09-Personal-Authority/) | 10 / 9 | 93 |
| LM-10 | [AI Readiness Assessment](LM-10-AI-Readiness/) | 9 / 8 | 92 |
| LM-11 | [Growth by Choice Starter Guide](LM-11-Growth-by-Choice/) | 9 / 8 | 93 |
| LM-12 | [Private Mentorship Readiness Guide](LM-12-Mentorship-Readiness/) | 10 / 8 | 93 |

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
