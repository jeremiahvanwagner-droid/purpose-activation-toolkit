/** Public Toolkit actions. These are navigation attempts, never purchases. */
import campaign from "../public/tjb-campaign.js";
import { TOOLKIT_GHL_PRODUCT_ID } from "./links";
import { CURRENCY, TOOLKIT_PRICE, track } from "./metaPixel";
import { trackGoogleEcommerce } from "./ga4Ecommerce";

const PRODUCT = {
  id: TOOLKIT_GHL_PRODUCT_ID,
  name: "Purpose Activation Toolkit",
  category: "Start Here",
  amount: TOOLKIT_PRICE,
};
const REPEAT_WINDOW_MS = 750;
// Per-page memory only: no visitor, buyer, session, or cross-domain identifier.
const recent = new WeakMap<object, { page: string; actions: Map<string, number> }>();

function publicWindow(): Window | null {
  if (typeof window === "undefined" || window.top !== window.self) return null;
  return campaign.isPublicPage(window.location.href) ? window : null;
}

/** Safe href decoration also runs on mount, so native open-in-new-tab works. */
export function toolkitDestinationHref(href: string): string {
  const win = publicWindow();
  if (!win) return href;
  return campaign.withCampaign(href, win.location.href, campaign.current(win));
}

/**
 * One activation can have a GA, Meta, and anonymous-counter representation.
 * They must never be summed as separate checkouts. A payment-link activation
 * is a handoff attempt; only HighLevel knows whether checkout loaded or paid.
 */
export function trackToolkitAction(href: string): void {
  const win = publicWindow();
  const kind = campaign.destinationKind(href);
  if (!win || !kind) return;

  const source = new URL(win.location.href);
  const path = source.pathname.replace(/\/+$/, "") || "/";
  const pageKey = source.origin + path;
  let state = recent.get(win);
  if (!state || state.page !== pageKey) {
    state = { page: pageKey, actions: new Map() };
    recent.set(win, state);
  }
  const now = Date.now();
  const last = state.actions.get(kind);
  if (last !== undefined && now - last >= 0 && now - last < REPEAT_WINDOW_MS) return;
  state.actions.set(kind, now);

  const event = kind === "store" ? "store_product_click" : "checkout_click";
  trackGoogleEcommerce(kind === "store" ? "store_product_click" : "begin_checkout", PRODUCT);
  if (kind === "checkout") {
    // PR #42's canTrack guard remains authoritative for Meta.
    track("InitiateCheckout", {
      content_ids: [TOOLKIT_GHL_PRODUCT_ID],
      content_name: PRODUCT.name,
      content_type: "product",
      value: TOOLKIT_PRICE,
      currency: CURRENCY,
      num_items: 1,
    });
  }

  const page = (source.hostname === "www.truthjblue.com" || source.hostname === "truthjblue.com") && path === "/"
    ? "home"
    : source.hostname === "store.truthjblue.com"
      && new RegExp(`^/(?:store/)?product/(?:purpose-activation-toolkit|${TOOLKIT_GHL_PRODUCT_ID})$`).test(path)
      ? "store-toolkit" : null;
  if (!page) return;
  try {
    win.navigator?.sendBeacon?.("/api/funnel-event", JSON.stringify({
      event,
      page,
      product: "toolkit",
      measurement_version: 2,
      ...campaign.current(win),
    }));
  } catch {
    // An unavailable counter cannot delay or prevent the handoff.
  }
}
