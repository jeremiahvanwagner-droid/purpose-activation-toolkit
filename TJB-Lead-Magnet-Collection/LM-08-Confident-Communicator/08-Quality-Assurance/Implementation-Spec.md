# LM-08 · Implementation Spec — Confident Communicator's Checklist

> **DRAFT — pending Truth J Blue approval. Not for publication, sending or scheduling.**

**Nothing in this spec has been built, activated, scheduled or sent.** It describes what PATHWAY, CIPHER and PRISM would build after approval.

## 1. Deliverables to host
| File | Use |
|---|---|
| `LM-08-Confident-Communicators-Checklist-Digital.pdf` | Primary download (phone/tablet/desktop) |
| `LM-08-Confident-Communicators-Checklist-Print.pdf` | Printable edition (offer as second link) |
| `LM-08-Confident-Communicators-Checklist-Cover.png` | Landing page and email header |
| `LM-08-Confident-Communicators-Checklist-Editable.docx` | Internal editing only |

Host PDFs on a stable, non-expiring URL (CIPHER). Do **not** place files in the app's `/public` folder without a separate engineering review.

## 2. HighLevel build (create inactive)
1. **Form** "LM-08 opt-in": First name, Email, consent checkbox; hidden fields `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`.
2. **Tags on submit:** `lm:lm08_communicator_checklist`, `source:<utm_source>`; custom field `lm_segment = LM-08`.
3. **Workflow** "LM-08 nurture" (inactive until approved): trigger = form submitted → tag → send delivery email → wait 1d → Email 2 → wait 2d → Email 3 → wait 2d → Email 4 → wait 2d → Email 5 (the eBook email; skip if the contact already requested the eBook) → wait 3d → Email 6 → wait 4d → Email 7. **Exit** on unsubscribe, purchase tag or HAVEN flag.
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
- Main CTA is the free eBook. Its live page embeds a HighLevel form (`YWCTS — Free eBook Request`). To attribute eBook requests to this magnet, link with `utm_source=lm08_communicator_checklist` and ask CIPHER whether that form can capture UTM values in hidden fields (not verified). The repo's `app/api/audit-complete/route.ts` already stores `utm_source` for the optional Audit link, so Audit starts can be attributed **without code changes** (verify with CIPHER/PRISM).
- Keep personal data minimal; no sensitive reflection content is ever collected (the PDFs are completed offline).
- Retain according to the privacy policy; provide deletion on request.

### Events (names proposed)
`lm_view` · `lm_optin_submit` · `lm_download_click` · `lm_email_click` (with `link_id`) · `lm_ebook_click` (main CTA) · `lm_ebook_request` · `lm_audit_click` (optional) · `lm_reply` (manual tag)

### Metrics (set targets only after a baseline)
Opt-in rate; delivery-email open and download-click rates; click-to-eBook rate and eBook requests from this source (main CTA); optional click-to-Audit rate and Audit completions from this source; unsubscribe and spam-complaint rates; reply rate. **No benchmark numbers are asserted in this package.**

## 4. UTM scheme
`utm_source=<platform or lm08_communicator_checklist>` · `utm_medium=<social|email|organic|ads>` · `utm_campaign=lm08_communicator_checklist` · `utm_content=<placement>`

## 5. QA before launch
Links resolve (CIPHER, from a normal network); PDF opens and bookmarks work; all forms deliver the right file; sequence tested with an internal address; unsubscribe works; mobile preview checked; LOGOS sign-off recorded in the Approval Register.

## 6. Handoff mapping
| Owner | Responsibility | When |
|---|---|---|
| LOGOS | Facts and voice check: Verified Facts, Banned Claims, Voice Guide compliance, Scripture reference check | Before anything goes to Jeremiah |
| MUSE | Creative and copy review; owns scripts and promo visuals; final voice polish | After LOGOS |
| ARCH | Produces the 30–60 second video from the script (with MUSE) | After copy approval |
| PATHWAY | HighLevel build: opt-in form, tags, delivery email, 7-email workflow (built inactive) | After approval |
| CIPHER | Website and funnel surfaces: landing page, thank-you page, file hosting, link checks | After approval |
| PRISM | Measurement: UTM scheme, events, dashboards, baseline before any targets | With PATHWAY/CIPHER |
| FORGE | Product alignment: confirms each product reference and slug is current and sellable | Before nurture copy is loaded |
| HAVEN | Community and sensitive-reply handling (reply-to inbox, crisis-language protocol, Skool follow-up) | Before launch |
| NEXUS | Queue ownership, release scheduling, conflicts with other Operation 2027 priorities | Throughout |
| AXIOM | Strategy owner: approves positioning, sequencing and escalations; this collection's author | Final gate before Jeremiah |

## 7. Rollback
Unpublish the form and pause the workflow; files remain archived in `05-PDF-Deliverables`. No customer data depends on this asset.
