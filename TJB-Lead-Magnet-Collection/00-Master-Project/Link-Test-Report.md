# Link Test Report

> **DRAFT v1.0 — pending Truth J Blue approval. Not for publication, sending or scheduling.**

Date: 2026-12-07. Method: read-only page fetches through the Vercel connector for the Vercel-hosted domains (www and store). The sandbox itself cannot reach truthjblue.com. Every URL below appears in a manuscript, marketing, nurture or social file. A browser click-test is still needed for the booking link and as a final pass.

| URL | Result | Verdict |
|---|---|---|
| `https://www.truthjblue.com/audit` | 307 → https://store.truthjblue.com/product/inner-alignment-audit (200). UTM query string is preserved through the redirect (tested with the LM-01 delivery-email URL). | OK. Note: the target is the PAID Audit (A-19). |
| `https://www.truthjblue.com/created-to-serve` | 200. Free eBook page with a HighLevel form (YWCTS — Free eBook Request); states '100 pages · PDF + EPUB'. | OK |
| `https://www.truthjblue.com/created-to-serve/toolkit` | 200. Toolkit offer page; shows the Toolkit price and calls the Audit 'paid'. | OK |
| `https://store.truthjblue.com/product/purpose-activation-toolkit` | 200 | OK |
| `https://store.truthjblue.com/product/inner-work-integration-course` | 200 | OK |
| `https://store.truthjblue.com/product/the-end-of-outsourced-authority-self-study` | 200 | OK |
| `https://store.truthjblue.com/product/consciousness-in-the-age-of-ai` | 200 | OK |
| `https://store.truthjblue.com/product/eloquence-all-nine-self-study-workshops` | 200 (page title: From Evidence to Eloquence: Complete Series) | OK. Page title differs from the slug; the guide names 'the Eloquence workshops' only. |
| `https://store.truthjblue.com` | Not fetched separately; it is the host of every product page above, all of which returned 200. | Presumed OK |
| `https://site.truthjblue.com/widget/booking/I04z14pF1pX97tGFqMWH` | Not fetched: a HighLevel host, outside the Vercel project the test used. Other HighLevel widget URLs on the same host are embedded on live pages. | NOT VERIFIED. Click-test in a browser. |

## Findings
1. The Inner Alignment Audit is paid ($97 on the live store page). LM-01 called it 'free'; that was corrected (A-19).
2. The live eBook page says '100 pages'. Use it to settle the page-count question in the eBook audit (A-07).
3. A live free-eBook funnel already exists (HighLevel form 'YWCTS — Free eBook Request', with UTM source 'ywcts-ebook' and a Toolkit next step). PATHWAY and CIPHER should copy that pattern for the new lead magnets.
4. The live footer shows the company mailing address and support@truthjblue.com, now used in the email copy pending your confirmation (A-14).
