/**
 * Every outbound destination, in one place.
 *
 * These URLs each appear on more than one page. While they lived inline, they
 * drifted: the community link pointed at Beyond the Veil on /audit and in the
 * gift claim, when it should have gone to the Skool community. Anything that
 * sends a reader off this app belongs here, so one edit fixes every surface.
 */

/** Divine Path Walkers on Skool — 7-day access ships with the free eBook. */
export const COMMUNITY_URL = "https://www.skool.com/divine-path-walkers-8031";

/** Beyond the Veil — the property the Inner Alignment Audit comes from.
 *  Deliberately NOT the community link; these are two different places.
 *  On this site since 2026-12-10 (public/beyond-the-veil, vendored from the
 *  Astro repo); the old Beyond the Veil domain expired and was not
 *  renewed. Same site, so link it without target="_blank". */
export const BEYOND_THE_VEIL_URL = "https://www.truthjblue.com/beyond-the-veil";

/** The GHL payment link the $247 Toolkit is sold through. This id is also how
 *  a transaction is recognised as a Toolkit purchase (it arrives on the payment
 *  record as `entitySourceId`), so the checkout URL and the entitlement matcher
 *  in /api/entitlement-sync can never drift apart. */
export const TOOLKIT_PAYMENT_LINK_ID = "696ec80453f21b434dfae38d";
export const TOOLKIT_GHL_PRODUCT_ID = "696d7f574f705f240b0875fd";

/** GHL payment link for the $247 Purpose Activation Toolkit. */
export const CHECKOUT_URL = `https://site.truthjblue.com/payment-link/${TOOLKIT_PAYMENT_LINK_ID}`;

/** The GHL payment link the $97 Inner Alignment Audit is sold through in the
 *  store. Like the Toolkit's, this id is how a transaction is recognised as an
 *  Audit purchase (`entitySourceId`) by /api/entitlement-sync. */
export const AUDIT_PAYMENT_LINK_ID = "696e9d90b112a056c6a3f6c5";
export const AUDIT_CHECKOUT_URL = `https://site.truthjblue.com/payment-link/${AUDIT_PAYMENT_LINK_ID}`;

/** The GHL payment link the $27 Divine Alignment Blueprint is sold through. */
export const BLUEPRINT_PAYMENT_LINK_ID = "6a9bf21cceb12d9fc1a8b419";
export const BLUEPRINT_CHECKOUT_URL = `https://site.truthjblue.com/payment-link/${BLUEPRINT_PAYMENT_LINK_ID}`;

/** Where a purchased Audit is taken. Always on www: sign-in sessions and saved
 *  answers live per origin, so store.truthjblue.com/audit redirects here. */
export const PAID_AUDIT_PATH = "/store/audit";

/** Where a purchased Blueprint is read. Same reasoning as the Audit — it is
 *  generated from the answers saved under their signed-in session. */
export const PAID_BLUEPRINT_PATH = "/store/blueprint";
export const PAID_AUDIT_URL = `https://www.truthjblue.com${PAID_AUDIT_PATH}`;

/** The complimentary 20-minute review call included with the paid Audit
 *  (HighLevel calendar "Complimentary Audit Review"). */
export const AUDIT_REVIEW_CALENDAR_URL = "https://site.truthjblue.com/widget/booking/JtOmJzP6DeLtF4XqRK2Q";

/** The free eBook is gated. These links open the access page, not a public file. */
export const EBOOK_ACCESS_PATH = "/created-to-serve/access";

/** @deprecated The public PDF path. Callers now send readers to the access page. */
export const EBOOK_PDF_PATH = EBOOK_ACCESS_PATH;

export function ebookDownloadUrl(url: string): string {
  if (!url) return "";
  return EBOOK_ACCESS_PATH;
}

/** The storefront's own hostname (served by this app; see middleware.ts). */
export const STORE_URL = "https://store.truthjblue.com";

/** The Audit as sold in the store. A same-host path on purpose: it resolves
 *  from www.truthjblue.com whether or not the store hostname has moved yet. */
export const STORE_AUDIT_PATH = "/store/product/inner-alignment-audit";

/**
 * HighLevel Affiliate Manager install snippet, copied verbatim.
 * Campaign links are https://www.truthjblue.com/?am_id=<id>. Do not append
 * am_id to the payment link — that page ignores it.
 */
export const HL_AFFILIATE_SCRIPT_URL = "https://site.truthjblue.com/js/am.js";
export const HL_AFFILIATE_LOCATION_ID = "TW8JsPW5NMnA3tfK2XLn";
export const HL_AFFILIATE_BRANDED_URL = "https://backend.leadconnectorhq.com";
export const HL_AFFILIATE_COOKIE_DOMAIN = ".www.truthjblue.com";
