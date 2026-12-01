// Truth J Blue store — HighLevel order webhook -> Meta Purchase (Conversions API).
//
// The store's checkout opens HighLevel in a new tab (CheckoutButton uses
// target="_blank"), so the buyer never comes back to this site and the browser
// pixel cannot see the sale. Purchase has to be reported server-side, from the
// moment HighLevel knows the money moved. That moment arrives here.
//
// Wiring (the two halves outside this file):
//   HighLevel  -> Automation -> trigger on the order/payment event
//              -> Custom Webhook action -> POST this URL
//              -> header  x-tjb-webhook-secret: <GHL_ORDER_WEBHOOK_SECRET>
//                 (or, if custom headers are unavailable, a top-level body
//                  field "secret" with the same value)
//   Vercel     -> META_CAPI_ACCESS_TOKEN (Events Manager -> Settings ->
//                 Conversions API -> Generate access token)
//              -> GHL_ORDER_WEBHOOK_SECRET (any long random string, same value
//                 pasted into the HighLevel action)
//
// The notification identifies the order. HighLevel supplies the confirmed payment,
// amount, currency and timestamp. Access reconciliation runs independently.

import { toolkitAccessFromOrder } from "@/lib/access/orderWebhookAccess";
import { sha256Hex } from "@/lib/eosMeasurement";
import { verifyMetaPurchase } from "@/lib/verifiedMetaPurchase";
import { META_PIXEL_ID } from "@/lib/metaPixel";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const META_GRAPH_VERSION = process.env.META_GRAPH_VERSION || "v23.0";

type Json = Record<string, unknown>;

/** Length-independent comparison so a forged secret cannot be guessed a
 *  character at a time from response timing. Same shape as the Stripe route's. */
function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function asObject(v: unknown): Json | null {
  return v && typeof v === "object" && !Array.isArray(v) ? (v as Json) : null;
}

function firstString(obj: Json | null, keys: string[]): string | null {
  if (!obj) return null;
  for (const k of keys) {
    const v = obj[k];
    if (typeof v === "string" && v.trim()) return v.trim();
    if (typeof v === "number" && Number.isFinite(v)) return String(v);
  }
  return null;
}

function firstNumber(obj: Json | null, keys: string[]): number | null {
  if (!obj) return null;
  for (const k of keys) {
    const v = obj[k];
    if (typeof v === "number" && Number.isFinite(v)) return v;
    if (typeof v === "string" && v.trim() && Number.isFinite(Number(v))) return Number(v);
  }
  return null;
}

/** HighLevel nests the buyer under `contact` on most webhooks, but flattens it
 *  on some. Look in both places. */
function buyer(body: Json): Json | null {
  return asObject(body.contact) ?? asObject(body.customer) ?? body;
}

/** True when the payload says this charge is a renewal rather than the first
 *  payment. Any positive signal wins; absence of all signals means first. */
function isRenewal(body: Json): boolean {
  const sub = asObject(body.subscription);
  const flags = [body.isRenewal, body.renewal, body.is_renewal, sub?.isRenewal, sub?.renewal];
  if (flags.some((f) => f === true || f === "true")) return true;

  const idx = firstNumber(body, ["chargeNumber", "paymentNumber", "cycle"])
    ?? firstNumber(sub, ["chargeNumber", "paymentNumber", "cycle"]);
  if (idx !== null && idx > 1) return true;

  const kind = (firstString(body, ["paymentType", "type", "eventType", "event"]) ?? "").toLowerCase();
  return kind.includes("renew") || kind.includes("recurring_payment") || kind.includes("invoice.paid.recurring");
}

export async function POST(req: Request): Promise<Response> {
  const secret = process.env.GHL_ORDER_WEBHOOK_SECRET?.trim();
  if (!secret) {
    return Response.json({ ok: false, error: "Webhook not configured." }, { status: 503 });
  }

  let body: Json;
  try {
    const parsed: unknown = await req.json();
    const obj = asObject(parsed);
    if (!obj) throw new Error("not an object");
    body = obj;
  } catch {
    return Response.json({ ok: false, error: "Malformed JSON." }, { status: 400 });
  }

  const presented = req.headers.get("x-tjb-webhook-secret")?.trim() || firstString(body, ["secret"]) || "";
  if (!timingSafeEqual(presented, secret)) {
    return Response.json({ ok: false, error: "Invalid secret." }, { status: 401 });
  }

  // --- Toolkit access (Nov 20, 2026) ---------------------------------------
  // Before any Meta logic, so a $0 coupon order or an odd payload still
  // unlocks a real buyer. The email only names whom to look up; access comes
  // from HighLevel's own transaction record (lib/access/orderWebhookAccess).
  const access = await toolkitAccessFromOrder(firstString(buyer(body), ["email", "emailAddress", "email_address"]));
  console.log(JSON.stringify({ event: "ghl-order-webhook-access", access }));

  // --- first payment only ---------------------------------------------------
  if (isRenewal(body)) {
    return Response.json({ ok: true, ignored: "renewal", access });
  }

  const verified = await verifyMetaPurchase(body);
  if (verified.kind !== "confirmed") {
    const retry = verified.kind === "unavailable";
    return Response.json({ ok: !retry, sent: false, reason: verified.reason, access }, { status: retry ? 503 : 200 });
  }

  const token = process.env.META_CAPI_ACCESS_TOKEN?.trim();
  if (!token) return Response.json({ ok: false, sent: false, reason: "meta-not-configured", access }, { status: 503 });

  const { eventId, eventTime, value, currency, sourceUrl, email, contentIds } = verified.purchase;
  const payload: Record<string, unknown> = {
    data: [{
      event_name: "Purchase",
      event_time: eventTime,
      event_id: eventId,
      action_source: "website",
      event_source_url: sourceUrl,
      user_data: { em: [await sha256Hex(email)] },
      custom_data: { value, currency, content_type: "product", content_ids: contentIds },
    }],
    access_token: token,
  };
  const testCode = process.env.META_TEST_EVENT_CODE?.trim();
  if (testCode) payload.test_event_code = testCode;

  try {
    const res = await fetch(`https://graph.facebook.com/${META_GRAPH_VERSION}/${META_PIXEL_ID}/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      cache: "no-store",
    });
    const receipt = res.ok ? await res.json() : null;
    if (res.ok && receipt?.events_received === 1) {
      return Response.json({ ok: true, sent: true, outcome: "sent", eventId, access });
    }
    console.error("[ghl-order-webhook] Meta did not accept the event", res.status);
  } catch {
    console.error("[ghl-order-webhook] Meta delivery failed");
  }
  // Reuse the ledger's event ID and timestamp if HighLevel redelivers.
  return Response.json({ ok: false, sent: false, reason: "meta-delivery-failed", eventId, access }, { status: 503 });
}
