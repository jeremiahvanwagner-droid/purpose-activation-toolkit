import test from "node:test";
import assert from "node:assert/strict";
import { TOOLKIT_PAYMENT_LINK_ID, TOOLKIT_GHL_PRODUCT_ID } from "../lib/links.ts";
import { verifyMetaPurchase } from "../lib/verifiedMetaPurchase.ts";

const locationId = "test-location";
process.env.GHL_LOCATION_ID_TJB = locationId;
process.env.GHL_PRIVATE_INTEGRATION_TOKEN_TJB = "test-only";
const now = Date.UTC(2026, 10, 30, 16);
const tx = {
  _id: "tx-1", entityId: "order-1", entityType: "order", entitySourceType: "payment_link",
  entitySourceId: "link-1", altId: locationId, liveMode: true, status: "succeeded",
  amount: 247, amountRefunded: 0, currency: "usd", contactEmail: "test@example.invalid",
  createdAt: new Date(now - 60_000).toISOString(),
};
function verify(body: Record<string, unknown>, rows: unknown[] = [tx], items: unknown[] = [{ product: { _id: "other-product" } }]) {
  return verifyMetaPurchase(body, async url => {
    const u = new URL(url);
    assert.equal(u.searchParams.get("altId"), locationId);
    if (u.pathname === "/payments/orders/order-1") return Response.json({ _id: "order-1", items });
    if (u.pathname.endsWith("/tx-1")) return Response.json(rows);
    assert.equal(u.searchParams.get("entityId"), "order-1");
    return Response.json({ data: rows });
  }, now);
}

test("the ledger supplies the amount, currency, time, matching email and same event ID on redelivery", async () => {
  const byOrder = await verify({ order: { id: "order-1", amount: 999, currency: "CAD", description: "private note" } });
  const byTransaction = await verify({ transactionId: "tx-1", email: "different@example.invalid" });
  assert.deepEqual(byTransaction, byOrder);
  assert.deepEqual(byOrder, { kind: "confirmed", purchase: {
    eventId: "ghl:order-1", eventTime: now / 1000 - 60, value: 247, currency: "USD",
    sourceUrl: "https://site.truthjblue.com/payment-link/link-1", email: "test@example.invalid", contentIds: ["other-product"],
  } });
});

test("only a recent, positive, completed live payment qualifies", async () => {
  for (const invalid of [
    { status: "pending" }, { status: "failed" }, { status: "refunded" }, { amountRefunded: 1 },
    { amount: 0 }, { amount: -1 }, { liveMode: false }, { altId: "other-location" },
    { subscriptionId: "subscription" }, { chargeSnapshot: { invoice: { billing_reason: "subscription_cycle" } } },
    { currency: "" }, { entitySourceType: "manual" }, { createdAt: new Date(now - 48 * 3600_000).toISOString() },
  ]) {
    assert.equal((await verify({ orderId: "order-1" }, [{ ...tx, ...invalid }])).kind, "skip", JSON.stringify(invalid));
  }
  assert.equal((await verify({ transactionId: "tx-1", orderId: "other-order" })).kind, "skip");
  assert.equal((await verify({ orderId: "order-1" }, [tx, { ...tx, _id: "tx-2" }])).kind, "skip");
  assert.equal((await verify({ orderId: "order-1" }, [])).kind, "unavailable");
  assert.equal((await verify({ amount: 247 })).kind, "skip");
});

test("Toolkit buyer reporting stays in HighLevel for its checkout, other links and mixed carts", async () => {
  const skipped = { kind: "skip", reason: "toolkit-first-party-only" };
  assert.deepEqual(await verify({ transactionId: "tx-1" }, [{ ...tx, entitySourceId: TOOLKIT_PAYMENT_LINK_ID }]), skipped);
  assert.deepEqual(await verify({ orderId: "order-1" }, [tx], [{ product: { _id: "book" } }, { product: { _id: TOOLKIT_GHL_PRODUCT_ID } }]), skipped);
  assert.deepEqual(await verify({ orderId: "order-1" }, [tx], [{ product: { _id: "legacy", name: "Purpose Activation Toolkit – gift" } }]), skipped);
  assert.notEqual((await verify({ orderId: "order-1" }, [tx], [{}])).kind, "confirmed");
});

test("the signed order handler never posts Toolkit purchases to Meta, and only sends confirmed non-Toolkit catalog data", async () => {
  const { POST } = await import("../app/api/ghl/order-webhook/route.ts");
  const oldFetch = globalThis.fetch;
  process.env.GHL_ORDER_WEBHOOK_SECRET = "local-test-check";
  process.env.META_CAPI_ACCESS_TOKEN = "local-test-token";
  const sent: any[] = [];
  let sourceId = TOOLKIT_PAYMENT_LINK_ID;
  let status = "succeeded";
  globalThis.fetch = async (input, init) => {
    const url = new URL(String(input));
    if (url.hostname === "graph.facebook.com") {
      sent.push(JSON.parse(String(init?.body)).data[0]);
      return Response.json({ events_received: 1 });
    }
    assert.equal(url.hostname, "services.leadconnectorhq.com");
    if (url.pathname === "/payments/orders/order-1") {
      return Response.json({ _id: "order-1", items: [{ product: { _id: "other-product" } }] });
    }
    assert.equal(url.pathname, "/payments/transactions/tx-1");
    return Response.json([{ ...tx, status, createdAt: new Date(Date.now() - 60000).toISOString(), entitySourceId: sourceId }]);
  };
  const call = () => POST(new Request("https://www.truthjblue.com/api/ghl/order-webhook", {
    method: "POST", headers: { "x-tjb-webhook-secret": "local-test-check" },
    body: JSON.stringify({ transactionId: "tx-1", amount: 2000, description: "untrusted personal note" }),
  }));
  try {
    assert.equal((await (await call()).json()).reason, "toolkit-first-party-only");
    assert.equal(sent.length, 0);
    sourceId = "another-link";
    status = "pending";
    assert.equal((await (await call()).json()).sent, false);
    assert.equal(sent.length, 0);
    status = "succeeded";
    assert.equal((await (await call()).json()).sent, true);
    assert.equal(sent.length, 1);
    assert.equal(sent[0].event_id, "ghl:order-1");
    assert.equal(sent[0].event_name, "Purchase");
    assert.match(sent[0].user_data.em[0], /^[a-f0-9]{64}$/);
    assert.deepEqual(Object.keys(sent[0].user_data), ["em"]);
    assert.deepEqual(sent[0].custom_data, { value: 247, currency: "USD", content_type: "product", content_ids: ["other-product"] });
    assert.equal(JSON.stringify(sent).includes("example.invalid"), false);
    assert.equal(JSON.stringify(sent).includes("personal note"), false);
  } finally {
    globalThis.fetch = oldFetch;
    delete process.env.GHL_ORDER_WEBHOOK_SECRET;
    delete process.env.META_CAPI_ACCESS_TOKEN;
  }
});
