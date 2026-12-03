# Toolkit checkout measurement, version 2

## Purpose and release boundary

PR #43 (merged December 2, 2026) counted tagged navigation to the Toolkit store
product as `begin_checkout`, `InitiateCheckout`, and `checkout_click`. The store
has a separate Buy action that opens HighLevel, so the earlier navigation was
too early to describe checkout. The homepage's `CheckoutLink` also sent
`InitiateCheckout` when its destination was the store product.

This repair changes the measurement definition without changing the approved
store destination, $247 USD one-time price, or purchase/access processing. It
is based on main after the approved December 2 thank-you-copy change. That
copy remains intact; only its internal attribution reset is removed.

Version 2 starts when this code and its prerequisite migration are deployed.
The repair branch/PR is not a production release. No live order, contact,
payment, analytics configuration, workflow, or production database has been
changed as part of preparing it.

## Exact path and identifiers

| Boundary | Destination / identifier |
| --- | --- |
| Homepage Toolkit CTA | `https://store.truthjblue.com/product/purpose-activation-toolkit` |
| eBook thank-you CTA | `/created-to-serve/toolkit`, retaining approved copy |
| Public Toolkit landing Buy CTAs | Same approved store product URL |
| Store Buy CTA | `https://site.truthjblue.com/payment-link/696ec80453f21b434dfae38d` |
| HighLevel / Meta product ID | `696d7f574f705f240b0875fd` |
| Google Merchant offer / GA4 item ID | `696d7f574f705f3755087612` |
| Price | $247 USD, one-time; unchanged |
| Brand GA4 property | `G-4TF57DLDBH` |
| Store GA4 property | `G-JP0HS6X4S8` |

The existing legacy `/product-details/product/<Toolkit product ID>` redirect
still returns a 301 to `/product/<same ID>` on the store. It now retains only
validated campaign labels. Variant, buyer-prefill, affiliate, and click-ID
parameters are not carried by that redirect. Other product redirects retain
their existing behavior. The private paywall's direct HighLevel link is also
unchanged and gains no new public tracking or campaign forwarding.

## Measurement contract

| Observed action | GA4 | Meta, when permitted | Anonymous counter | Interpretation |
| --- | --- | --- | --- | --- |
| Activate a tagged public Toolkit link to the store product | `store_product_click` | No checkout event | `store_product_click`, product `toolkit` | Navigation toward the product |
| Display product details | Existing `view_item` | Existing `ViewContent` | Static funnel keeps its existing `view`; no new store-view beacon is introduced | Product view, not checkout |
| Activate the approved public HighLevel checkout link | `begin_checkout` with `checkout_observation: handoff` | `InitiateCheckout` | `checkout_click`, product `toolkit`; canonical store page `store-toolkit` | Checkout handoff attempt |
| HighLevel checkout successfully loads | Not inferred | Not inferred | Not inferred | Requires an independent, approved HighLevel observation |
| Paid order, revenue, refunds, distinct buyers, buyer campaign attribution | HighLevel exclusively | No Toolkit Purchase event | No buyer-level reporting | Use HighLevel's authoritative payment/order state |

The three checkout event names are representations of one action in different
systems. Never add their totals together. A product view followed by a
checkout handoff is two different stages, not an analytics duplicate.

Eligible primary clicks and middle-button activations are measured. A
right-click alone is not measured. Opening via a browser context menu may
navigate without a measurable activation; its href still receives the safe
campaign labels. Repeated activation of the same action within 750 ms is
suppressed using page memory only. A later deliberate action or reload can
count again. These are accepted action counts, not distinct people, sessions,
carts, checkout loads, or purchases.

Browser blocking, SDK readiness, privacy exclusions and network loss can make
provider totals differ. The anonymous origin check is an input/routing check,
not proof of a real person or conversion. Do not calculate paid conversion or
checkout abandonment by subtracting unmatched totals across these systems.

## Campaign continuity and limits

`public/tjb-campaign.js` is shared by the static funnel and React. It carries
only `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, and `utm_term`
through the known public path and approved payment-link destinations.

Labels must be nonpersonal marketing slugs, at most 100 characters, containing
letters/digits/dot/underscore/hyphen and beginning with a letter or digit.
All-numeric labels and runs of nine or more digits are rejected. Spaces,
email addresses, URL-encoded payloads, duplicate UTM keys and arbitrary query
fields are not forwarded. Validation cannot recognize every person's name
written as a slug: campaign authors must use controlled, nonpersonal labels,
never customer-specific values or free-text answers.

The helper does not carry `fbclid`, `gclid`, `gbraid`, `wbraid`, `msclkid`,
`ttclid`, `oppref`, `am_id`, contact/order IDs, buyer prefills, redirects, auth
tokens, workbook answers, or generic query strings. It does not add a linker,
shared identity token, fingerprint, or cross-origin cookie. Existing
`rel="noreferrer"` and `rel="noopener"` attributes remain intact.

The current valid URL campaign wins as a complete tuple. It replaces, rather
than merges with, a prior tuple. A short-lived same-tab sessionStorage copy
retains only those labels and an expiry, for up to 30 minutes, so an untagged
public continuation can keep the campaign. This means **most recent explicit
campaign labels in that tab**, not proven latest marketing touch or original
acquisition. A new tab without labels/storage remains unknown. Expired,
invalid, or new identifier-only arrivals cannot resurrect the old tuple.
Native click, middle-click and context-menu navigation refresh from the
original authored href, so a stale decorated URL cannot override a new or
expired campaign. An intentionally authored destination campaign wins as a
complete tuple.

The thank-you CTA no longer substitutes `site / thank-you / ywcts-ebook` for
incoming acquisition labels. Its placement is represented by
`data-placement="toolkit-next-step"`; no internal campaign is invented.

The existing `pat:attribution:v1` first-touch mechanism is not read, rewritten,
or repurposed by this helper. GA4's own session/user attribution and
HighLevel's recorded First/Latest Attribution retain their respective
definitions. The brand and store GA4 properties are not merged.

Preserving labels on the payment URL proves URL continuity only. HighLevel's
Payment Links documentation does not establish that standalone payment links
persist UTMs into contact/order attribution. Native attribution capture for
this exact payment link remains unverified. Keep first/latest attribution,
orders, revenue and buyer-level reconciliation exclusively in HighLevel; do
not copy buyer records to analytics or create a public buyer join to fill that
gap. Do not silently rewrite campaign source values to force a HighLevel
channel classification.

## PR #42 privacy and purchase protections

The existing Meta bootstrap/`canTrack` restrictions, private routes and
referrers, toolkit-host regional/unknown-country suppression, no-noscript
fallback, and first-party privacy guards remain in force. This change adds no
Toolkit CAPI or browser Purchase event. The verified-purchase path continues
excluding the Toolkit payment link and Toolkit-containing orders, including
mixed carts and alternate-link cases. Access/entitlement processing is
unchanged.

The anonymous counter still stores only its enum event/page/product,
measurement version, allowed campaign labels, optional referrer host, coarse
device category and timestamp. It does not store buyer identity, contact
fields, raw URLs, IPs, raw user agents, cookies or stable visitor IDs. RLS and
service-role-only grants are retained. New store-origin requests can report
only `store-toolkit`; website origins cannot impersonate that page.

## Historical data and rollout

1. Before any production deployment, review and apply
   `supabase/migrations/20261203090000_checkout_measurement_v2.sql` through the
   normal authorized migration process. It has not been applied by this repair.
2. Deploy the reviewed code only after the schema is present. The API always
   inserts `measurement_version`; missing the column would cause counter
   inserts to fail while returning the normal 204 response to browsers.
3. Record the actual release timestamp in reporting. Existing rows and older
   client payloads remain version 1. Updated clients explicitly send version
   2. New events/pages require version 2. GA ecommerce events also carry the
   version marker; dashboard custom-dimension registration is a separate
   analytics administration change, not performed here.
4. Treat version-1 checkout counts from the PR #43 interval as an ambiguous
   mixture of product navigation and checkout handoffs. Do not relabel them
   as purchases or fabricate a deduplicated history. The migration preserves
   existing rows rather than rewriting them.
5. Any later native HighLevel attribution validation must occur in an
   authorized test environment with synthetic data. This work made no
   purchases, submitted no forms, and transmitted no buyer data. Production
   workflow verification is still outstanding, not assumed successful.

Example aggregate report, for authorized read-only use after deployment:

```sql
select
  date_trunc('day', created_at at time zone 'America/Chicago') as reporting_day,
  page, event, product, utm_source, utm_medium, utm_campaign,
  count(*) as accepted_actions
from public.funnel_events
where measurement_version = 2
  and product = 'toolkit'
  and event in ('store_product_click', 'checkout_click')
group by 1, 2, 3, 4, 5, 6, 7
order by 1, 2, 3;
```

This query counts only its anonymous observations; it is not a buyer report,
a deduplicated cross-property funnel, or a HighLevel attribution verification.
No production query was run to prepare this document.

## Validation and references

Synthetic tests cover store-versus-checkout semantics, canonical IDs and
price, source/destination allowlists, public/private/preview contexts,
primary/middle clicks and repeat suppression, end-to-end label forwarding,
expiry and query-only changes, unsafe values, migration/version contracts,
and the existing privacy/purchase exclusions. All network/storage endpoints
used by unit tests are mocked. The normal test, build, paid-bundle and
TypeScript checks remain the release gates; no tests or gates are disabled.

- [PR #43](https://github.com/jeremiahvanwagner-droid/purpose-activation-toolkit/pull/43)
- [PR #42](https://github.com/jeremiahvanwagner-droid/purpose-activation-toolkit/pull/42)
- [Google ecommerce event definitions](https://developers.google.com/analytics/devguides/collection/ga4/ecommerce)
- [Meta Pixel standard events](https://developers.facebook.com/documentation/meta-pixel/reference)
- [HighLevel attribution definitions](https://help.gohighlevel.com/support/solutions/articles/48001219997-understanding-attribution-traffic-sources)
- [HighLevel Payment Links](https://help.gohighlevel.com/support/solutions/articles/155000002177-payment-links)
