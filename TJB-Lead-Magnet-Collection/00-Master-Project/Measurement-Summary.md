# Measurement Summary

> **DRAFT v1.0 — pending Truth J Blue approval. Not for publication, sending or scheduling.**

Recommendations only; nothing was configured or activated. Handoff owner: **PRISM** (measurement) with **CIPHER** (site and funnel systems).

## Two levels
**Anonymous (default, no consent beyond the site's normal analytics):** page views of each opt-in page, opt-in form views and submissions (count only), PDF download clicks, thank-you page views, link clicks on the delivery and nurture emails, email open and click rates in aggregate.
**Buyer / lead level (only where the person has opted in and the privacy copy says so):** which lead magnet an email address came from (UTM source), nurture step reached, Audit started or completed, store product viewed or purchased afterwards. Do not join this with quiz answers or reflections: nothing a reader writes in the PDFs is collected, and that statement is printed in every guide.

## Attribution tags (proposed)
Use `utm_source=<tag>` on every link from the asset to the site. The main CTA is the free eBook, whose live page uses a HighLevel form; ask CIPHER whether it can capture UTM values in hidden fields (not verified). The repository's `audit_leads.utm_source` field can show which lead magnet led to an optional Audit start; confirm the field is populated for these tags before relying on it.

| LM | Proposed `utm_source` / campaign tag |
|---|---|
| LM-01 | `lm01_purpose_checklist` |
| LM-02 | `lm02_inner_work_guide` |
| LM-03 | `lm03_seven_questions` |
| LM-04 | `lm04_growth_stages` |
| LM-05 | `lm05_ebook_companion` |
| LM-06 | `lm06_five_indicators` |
| LM-07 | `lm07_mindset_reset` |
| LM-08 | `lm08_communicator_checklist` |
| LM-09 | `lm09_authority_inventory` |
| LM-10 | `lm10_ai_readiness` |
| LM-11 | `lm11_growth_by_choice` |
| LM-12 | `lm12_mentorship_readiness` |

## Suggested events
`lm_optin_view`, `lm_optin_submit`, `lm_download_click`, `lm_thankyou_view`, `lm_email_click`, `ebook_request_from_lm` (main CTA), `audit_start_from_lm` (optional), `toolkit_view_from_lm`. Names are suggestions; match them to the analytics stack in use.

## Reading results
Compare opt-in conversion, download-to-eBook-request rate, and nurture click-through across lead magnets over equal windows. Do not report a lead magnet as 'working' on fewer than a few hundred views; no benchmarks are claimed here because none were verified.
