/** Resolve a signed workflow notification to the actual payment in the TJB ledger. */
import { rowsFromTransactionsBody } from "./entitlementMatch";
import { TOOLKIT_PAYMENT_LINK_ID, TOOLKIT_GHL_PRODUCT_ID } from "./links";

type Fields = Record<string, unknown>;
type Fetcher = (url: string, init?: RequestInit) => Promise<Response>;
const REPORT_WINDOW_MS = 48 * 60 * 60 * 1000;

function record(value: unknown): Fields {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Fields : {};
}

function id(...values: unknown[]): string | undefined {
  return values.find((v): v is string => typeof v === "string" && /^[a-zA-Z0-9_-]{1,128}$/.test(v));
}

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export type ConfirmedPurchase = {
  eventId: string;
  eventTime: number;
  value: number;
  currency: string;
  sourceUrl: string;
  email: string;
  contentIds?: string[];
};
type Result = { kind: "confirmed"; purchase: ConfirmedPurchase } | { kind: "skip" | "unavailable"; reason: string };

function confirmed(tx: Fields, locationId: string, now: number): Result {
  const orderId = id(tx.entityId);
  const source = record(tx.entitySource);
  const sourceType = tx.entitySourceType ?? source.type;
  const sourceId = id(tx.entitySourceId ?? source.id);
  if (sourceId === TOOLKIT_PAYMENT_LINK_ID) return { kind: "skip", reason: "toolkit-first-party-only" };
  // Only a hosted checkout or a store order has a known web source. Manual
  // payments, invoices and subscriptions don't establish a website purchase.
  if (tx.altId !== locationId || tx.entityType !== "order" || !orderId || tx.liveMode !== true ||
      tx.status !== "succeeded" || (tx.amountRefunded != null && tx.amountRefunded !== 0) ||
      tx.subscriptionId || tx.subscription || typeof tx.amount !== "number" || !Number.isFinite(tx.amount) || tx.amount <= 0) {
    return { kind: "skip", reason: "not-a-completed-live-order" };
  }
  const charge = record(tx.chargeSnapshot);
  const invoice = record(charge.invoice);
  if (invoice.billing_reason === "subscription_cycle" || charge.billing_reason === "subscription_cycle") {
    return { kind: "skip", reason: "renewal" };
  }
  let sourceUrl: string;
  if (sourceType === "payment_link" && sourceId) {
    sourceUrl = "https://site.truthjblue.com/payment-link/" + sourceId;
  } else if (sourceType === "store" || tx.entitySourceSubType === "store" || source.subType === "store") {
    sourceUrl = "https://store.truthjblue.com/";
  } else {
    return { kind: "skip", reason: "unverified-web-source" };
  }
  const currency = text(tx.currency).toUpperCase();
  const paidAt = Date.parse(text(tx.createdAt));
  const email = text(tx.contactEmail || record(tx.contactSnapshot).email).toLowerCase();
  if (!/^[A-Z]{3}$/.test(currency) || !email || !Number.isFinite(paidAt)) {
    return { kind: "skip", reason: "incomplete-payment-record" };
  }
  // Keep redeliveries inside the existing Meta event-ID deduplication window.
  // A delayed notification never restamps an old payment as a new sale.
  if (paidAt > now || now - paidAt >= REPORT_WINDOW_MS) return { kind: "skip", reason: "outside-reporting-window" };
  return { kind: "confirmed", purchase: {
    eventId: "ghl:" + orderId, eventTime: Math.floor(paidAt / 1000),
    value: tx.amount, currency, sourceUrl, email,
  } };
}

/** A different payment link, bundle or store cart can contain the same Toolkit.
 * Use the order's actual line items. Never infer the product from its price.
 */
async function checkOrderItems(result: Result, orderId: string, locationId: string, init: RequestInit, fetcher: Fetcher): Promise<Result> {
  if (result.kind !== "confirmed") return result;
  const query = new URLSearchParams({ altType: "location", altId: locationId });
  const response = await fetcher("https://services.leadconnectorhq.com/payments/orders/" + encodeURIComponent(orderId) + "?" + query, init);
  if (!response.ok) return { kind: "unavailable", reason: "order-items-unavailable" };
  const json: unknown = await response.json();
  const value = record(json).data ?? json;
  const order = record(Array.isArray(value) ? value.find(item => record(item)._id === orderId) : value);
  if (order._id !== orderId || (order.altId && order.altId !== locationId) || !Array.isArray(order.items) || !order.items.length) {
    return { kind: "unavailable", reason: "unverified-order-items" };
  }
  if (/refund|cancel|fail|pending|unpaid|partial/i.test(text(order.paymentStatus) + " " + text(order.status))) {
    return { kind: "skip", reason: "order-not-settled" };
  }
  const productIds = new Set<string>();
  for (const raw of order.items) {
    const item = record(raw);
    const product = record(item.product);
    const productId = id(product._id, item.product, item.productId, record(item.price).product);
    if (productId === TOOLKIT_GHL_PRODUCT_ID || product.parentId === TOOLKIT_GHL_PRODUCT_ID ||
        /purpose activation toolkit/i.test(text(product.name) + " " + text(item.name))) {
      return { kind: "skip", reason: "toolkit-first-party-only" };
    }
    if (!productId) return { kind: "skip", reason: "unverified-order-items" };
    productIds.add(productId);
  }
  return { kind: "confirmed", purchase: { ...result.purchase, contentIds: [...productIds] } };
}

export async function verifyMetaPurchase(body: Fields, fetcher: Fetcher = fetch, now = Date.now()): Promise<Result> {
  const order = record(body.order);
  const transaction = record(body.transaction);
  const payment = record(body.payment);
  const transactionId = id(body.transactionId, body.transaction_id, transaction._id, transaction.id, transaction.transactionId, payment.transactionId, order.transactionId);
  const orderId = id(body.orderId, body.order_id, order._id, order.id, order.orderId, transaction.entityId, payment.orderId);
  // Older workflows sent one untyped "id". Try it as a transaction, then an order.
  const legacyId = id(body.id, payment._id, payment.id, body.paymentId, body.invoiceId);
  if (!orderId && !transactionId && !legacyId) return { kind: "skip", reason: "no-payment-reference" };
  const locationId = process.env.GHL_LOCATION_ID_TJB?.trim() || process.env.GHL_TJB_LOCATION_ID?.trim();
  const token = process.env.GHL_PRIVATE_INTEGRATION_TOKEN_TJB?.trim() || process.env.GHL_TJB_PIT?.trim();
  if (!locationId || !token) return { kind: "unavailable", reason: "ledger-not-configured" };
  const query = new URLSearchParams({ altId: locationId, altType: "location" });
  const init: RequestInit = {
    headers: { Authorization: "Bearer " + token, Version: process.env.GHL_API_VERSION_TJB || "2021-07-28", Accept: "application/json" },
    cache: "no-store",
  };
  const base = "https://services.leadconnectorhq.com/payments/transactions";
  try {
    const lookupId = transactionId || (!orderId && legacyId);
    if (lookupId) {
      const response = await fetcher(base + "/" + encodeURIComponent(lookupId) + "?" + query, init);
      if (!response.ok && response.status !== 404) return { kind: "unavailable", reason: "ledger-request-failed" };
      if (response.ok) {
        const json: unknown = await response.json();
        const value = record(json).data ?? json;
        const rows = Array.isArray(value) ? value : [value];
        const matching = rows.map(record).find(row => row._id === lookupId);
        if (matching) {
          if (orderId && matching.entityId !== orderId) return { kind: "skip", reason: "payment-reference-mismatch" };
          return await checkOrderItems(confirmed(matching, locationId, now), text(matching.entityId), locationId, init, fetcher);
        }
      }
      if (transactionId) return { kind: "unavailable", reason: "transaction-not-available" };
    }
    const lookupOrder = orderId || legacyId;
    if (!lookupOrder) return { kind: "skip", reason: "no-order-reference" };
    query.set("entityId", lookupOrder);
    query.set("paymentMode", "live");
    query.set("limit", "100");
    const response = await fetcher(base + "?" + query, init);
    if (!response.ok) return { kind: "unavailable", reason: "ledger-request-failed" };
    const json: unknown = await response.json();
    const page = rowsFromTransactionsBody(json);
    if (!page.ok || page.rows.length >= 100) return { kind: "unavailable", reason: "incomplete-ledger-response" };
    const matched = page.rows.filter(tx => tx.entityId === lookupOrder);
    if (!matched.length) return { kind: "unavailable", reason: "order-not-available" };
    const results = matched.map(tx => confirmed(record(tx), locationId, now));
    const settled = results.filter(result => result.kind === "confirmed");
    if (settled.length > 1) return { kind: "skip", reason: "ambiguous-payment" };
    if (results.some(r => r.kind === "skip" && r.reason === "toolkit-first-party-only")) {
      return { kind: "skip", reason: "toolkit-first-party-only" };
    }
    return await checkOrderItems(settled[0] ?? results[0], lookupOrder, locationId, init, fetcher);
  } catch {
    return { kind: "unavailable", reason: "ledger-request-failed" };
  }
}
