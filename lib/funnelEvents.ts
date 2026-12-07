// First-party action counter for the public website and approved Toolkit store.
//
// A store-product click is navigation; a checkout click is a HighLevel handoff,
// not proof that checkout loaded or a purchase occurred. These are action counts,
// never unique people or buyer records. Version 1 preserves the legacy mixed
// definition; clients using the corrected definition explicitly send version 2.
// Only the fields below are kept; contact data, IPs and raw user agents are not.

import campaign from "../public/tjb-campaign.js";

export const FUNNEL_PAGES = ["created-to-serve", "toolkit", "audit", "resource", "access", "purchase-support", "community", "home", "store-toolkit"] as const;
export const FUNNEL_EVENTS = ["view", "checkout_click", "store_product_click"] as const;
const PRODUCTS = ["toolkit", "audit"] as const;
const UTM_FIELDS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;
const UTM_PATTERN = /^[a-zA-Z0-9 _.-]{1,100}$/;
const HOST_PATTERN = /^[a-z0-9.-]{1,255}$/;
const STORE_ORIGIN = "https://store.truthjblue.com";
export const FUNNEL_ORIGINS = new Set(["https://www.truthjblue.com", "https://truthjblue.com", STORE_ORIGIN]);

export type FunnelEventRow = {
  event: (typeof FUNNEL_EVENTS)[number];
  page: (typeof FUNNEL_PAGES)[number];
  measurement_version: 1 | 2;
  product?: (typeof PRODUCTS)[number];
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  referrer_host?: string;
  device: "mobile" | "desktop";
};

function oneOf<T extends string>(list: readonly T[], value: unknown): T | undefined {
  return typeof value === "string" && (list as readonly string[]).includes(value) ? (value as T) : undefined;
}

/** Validates a beacon body. Returns null for anything that is not a known event. */
export function parseFunnelEvent(raw: string, userAgent: string | null): FunnelEventRow | null {
  if (!raw || raw.length > 2000) return null;
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const source = body as Record<string, unknown>;
  const event = oneOf(FUNNEL_EVENTS, source.event);
  const page = oneOf(FUNNEL_PAGES, source.page);
  if (!event || !page) return null;
  const version = source.measurement_version === undefined ? 1 : source.measurement_version;
  if (version !== 1 && version !== 2) return null;
  if (version !== 2 && (event === "store_product_click" || page === "home" || page === "store-toolkit")) return null;
  const row: FunnelEventRow = {
    event,
    page,
    measurement_version: version,
    device: /Mobi|Android|iPhone|iPad|iPod/i.test(userAgent ?? "") ? "mobile" : "desktop",
  };
  if (event !== "view" || page === "store-toolkit") {
    const product = oneOf(PRODUCTS, source.product);
    if (!product) return null;
    if ((event === "store_product_click" || page === "store-toolkit") && product !== "toolkit") return null;
    row.product = product;
  }
  const labels: Partial<Pick<FunnelEventRow, (typeof UTM_FIELDS)[number]>> = {};
  let validCampaign = true;
  for (const field of UTM_FIELDS) {
    const value = source[field];
    if (value === undefined) continue;
    const valid = typeof value === "string" && (version === 1 ? UTM_PATTERN.test(value) : campaign.validLabel(value));
    if (valid) labels[field] = value as string;
    else if (version === 2) validCampaign = false;
  }
  // Corrected clients treat a campaign as one tuple; do not salvage a source
  // from an invalid campaign. Version 1 retains its historical field filters.
  if (validCampaign) Object.assign(row, labels);
  const host = typeof source.referrer_host === "string" ? source.referrer_host.toLowerCase() : "";
  if (HOST_PATTERN.test(host)) row.referrer_host = host;
  return row;
}

/** Origin is a routing boundary, not an identity or proof of a real conversion. */
export function isFunnelOriginForPage(origin: string | null, page: FunnelEventRow["page"]): boolean {
  if (!origin || !FUNNEL_ORIGINS.has(origin)) return false;
  return (origin === STORE_ORIGIN) === (page === "store-toolkit");
}
