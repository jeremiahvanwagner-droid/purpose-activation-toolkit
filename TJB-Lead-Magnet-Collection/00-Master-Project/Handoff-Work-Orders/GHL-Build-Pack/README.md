# GHL Build Pack

> **DRAFT v1.0 — pending Truth J Blue approval. Not for publication, sending or scheduling.**

Paste-ready data for PATHWAY and CIPHER, one row per item, so nothing has to be retyped from the Markdown files. **Nothing here has been loaded into HighLevel.** Build everything switched off and follow `../../Go-Live-Runbook.md`.

| File | Rows | Use |
|---|---|---|
| `lead-magnets.csv` | 12 | Funnel page copy, form fields, thank-you copy, delivery email, file names, UTM source, tag and workflow name per lead magnet |
| `emails.csv` | 84 | The 7-email nurture sequence for each lead magnet: send day, subject, preview, body, button and tracked link, footer |
| `social.csv` | 132 | Captions, hooks, 30-60 s scripts, carousel outlines and visual concepts. All drafts |
| `approval-tracker.csv` | 19 | The Approval Register as a tracker NEXUS can import: add decided_by, date and notes as items close |

Rules that still apply: no prices; 'adventure', not 'journey'; main call to action is the free eBook (A-19); the reply-to inbox and mailing address are candidates awaiting founder confirmation (A-14); LM-04 needs two checks before it goes live (A-04).
Source of truth is `Build-System/scripts/lm_data*.py`; regenerate with `python3 -I scripts/gen_master.py`.
