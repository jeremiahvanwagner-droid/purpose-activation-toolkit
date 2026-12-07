import test from "node:test";
import assert from "node:assert/strict";
import { toolkitDestinationHref, trackToolkitAction } from "../lib/toolkitMeasurement.ts";
import { CHECKOUT_URL, TOOLKIT_GHL_PRODUCT_ID } from "../lib/links.ts";

const STORE = "https://store.truthjblue.com/product/purpose-activation-toolkit";
const flush = () => new Promise((resolve) => setTimeout(resolve, 20));

async function withWindow(url: string, run: (s: ReturnType<typeof fixture>) => Promise<void>, metaAllowed = true) {
  const prior = Object.getOwnPropertyDescriptor(globalThis, "window");
  const s = fixture(url, metaAllowed);
  Object.defineProperty(globalThis, "window", { configurable: true, value: s.win });
  try { await run(s); }
  finally {
    if (prior) Object.defineProperty(globalThis, "window", prior);
    else Reflect.deleteProperty(globalThis, "window");
  }
}

function fixture(url: string, metaAllowed: boolean) {
  const ga: any[][] = [], meta: any[][] = [], beacons: { path: string; body: any }[] = [];
  const storage = new Map<string, string>();
  const win: any = {
    location: new URL(url),
    document: { referrer: "" },
    navigator: { sendBeacon(path: string, body: string) { beacons.push({ path, body: JSON.parse(body) }); return true; } },
    sessionStorage: {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
      removeItem: (key: string) => storage.delete(key),
    },
    gtag: (...args: any[]) => ga.push(args),
    fbq: (...args: any[]) => meta.push(args),
    tjbMeta: { canTrack: () => metaAllowed },
  };
  win.self = win.top = win;
  return { win, ga, meta, beacons, storage };
}

test("the homepage's approved store navigation is separate from checkout", async () => {
  await withWindow("https://www.truthjblue.com/?utm_source=email&utm_medium=campaign&utm_campaign=toolkit-launch", async (s) => {
    const href = toolkitDestinationHref(STORE);
    const destination = new URL(href);
    assert.equal(destination.origin + destination.pathname, STORE);
    assert.equal(destination.searchParams.get("utm_source"), "email");
    assert.equal(destination.searchParams.get("utm_campaign"), "toolkit-launch");
    trackToolkitAction(href);
    await flush();
    assert.deepEqual(s.ga.map((call) => call[1]), ["store_product_click"]);
    assert.equal(s.ga[0][2].send_to, "G-4TF57DLDBH");
    assert.equal(s.ga[0][2].value, 247);
    assert.equal("checkout_observation" in s.ga[0][2], false);
    assert.equal(s.ga[0][2].items[0].item_id, "696d7f574f705f3755087612");
    assert.equal(s.meta.length, 0);
    assert.deepEqual(s.beacons, [{ path: "/api/funnel-event", body: {
      event: "store_product_click", page: "home", product: "toolkit", measurement_version: 2,
      utm_source: "email", utm_medium: "campaign", utm_campaign: "toolkit-launch",
    } }]);
  });
});

test("one store checkout activation has three representations of the same handoff", async () => {
  for (const path of ["purpose-activation-toolkit", TOOLKIT_GHL_PRODUCT_ID]) {
    await withWindow(`https://store.truthjblue.com/product/${path}?utm_source=chatgpt&utm_medium=paid&utm_campaign=toolkit`, async (s) => {
      const href = toolkitDestinationHref(CHECKOUT_URL);
      const destination = new URL(href);
      assert.equal(destination.origin + destination.pathname, CHECKOUT_URL);
      assert.equal(destination.searchParams.get("utm_source"), "chatgpt");
      trackToolkitAction(href);
      await flush();
      assert.deepEqual(s.ga.map((call) => call[1]), ["begin_checkout"]);
      assert.equal(s.ga[0][2].send_to, "G-JP0HS6X4S8");
      assert.equal(s.ga[0][2].value, 247);
      assert.equal(s.ga[0][2].checkout_observation, "handoff");
      assert.equal(s.ga[0][2].items[0].item_id, "696d7f574f705f3755087612");
      assert.deepEqual(s.meta, [["track", "InitiateCheckout", {
        content_ids: [TOOLKIT_GHL_PRODUCT_ID], content_name: "Purpose Activation Toolkit",
        content_type: "product", value: 247, currency: "USD", num_items: 1,
      }]]);
      assert.equal(s.beacons.length, 1);
      assert.deepEqual(s.beacons[0].body, {
        event: "checkout_click", page: "store-toolkit", product: "toolkit", measurement_version: 2,
        utm_source: "chatgpt", utm_medium: "paid", utm_campaign: "toolkit",
      });
      assert.doesNotMatch(JSON.stringify([s.ga, s.meta, s.beacons]), /Purchase|purchase|event_id|user_id|contact_id|email/);
    });
  }
});

test("an accidental repeat is suppressed for 750ms without merging later deliberate actions", async () => {
  await withWindow(STORE, async (s) => {
    const originalNow = Date.now;
    let clock = 1000;
    Date.now = () => clock;
    try {
      trackToolkitAction(CHECKOUT_URL);
      clock = 1749;
      trackToolkitAction(CHECKOUT_URL);
      await flush();
      assert.equal(s.beacons.length, 1);
      assert.equal(s.meta.length, 1);
      assert.equal(s.ga.length, 1);
      clock = 1750;
      trackToolkitAction(CHECKOUT_URL);
      await flush();
      assert.equal(s.beacons.length, 2);
      assert.equal(s.meta.length, 2);
      assert.equal(s.ga.length, 2);
    } finally { Date.now = originalNow; }
  });
});

test("private, preview, embedded, and unsafe sources do not gain tracking or campaign forwarding", async () => {
  for (const url of [
    "https://www.truthjblue.com/toolkit?utm_source=email",
    "https://toolkit.truthjblue.com/toolkit?utm_source=email",
    "https://www.truthjblue.com/store/audit?utm_source=email",
    "https://www.truthjblue.com/created-to-serve/purchase-support?utm_source=email",
    "https://preview.vercel.app/?utm_source=email",
    "http://localhost:3000/?utm_source=email",
    STORE + "?utm_source=email&email=synthetic%40example.invalid",
  ]) {
    await withWindow(url, async (s) => {
      assert.equal(toolkitDestinationHref(CHECKOUT_URL), CHECKOUT_URL);
      trackToolkitAction(CHECKOUT_URL);
      trackToolkitAction(STORE);
      await flush();
      assert.deepEqual([s.ga, s.meta, s.beacons], [[], [], []]);
      assert.equal(s.storage.size, 0);
    });
  }
  await withWindow(STORE, async (s) => {
    s.win.top = {};
    trackToolkitAction(CHECKOUT_URL);
    await flush();
    assert.deepEqual([s.ga, s.meta, s.beacons], [[], [], []]);
  });
});

test("Meta's privacy denial remains authoritative at an otherwise public handoff", async () => {
  await withWindow(STORE, async (s) => {
    trackToolkitAction(CHECKOUT_URL);
    await flush();
    assert.equal(s.meta.length, 0);
    assert.equal(s.ga.length, 1);
    assert.equal(s.beacons.length, 1);
  }, false);
});

test("lookalikes, other products and buyer-prefill destinations cannot masquerade as Toolkit checkout", async () => {
  await withWindow(STORE, async (s) => {
    for (const destination of [
      CHECKOUT_URL.replace("site.truthjblue.com", "site.truthjblue.com.example.org"),
      CHECKOUT_URL.replace("https:", "http:"),
      CHECKOUT_URL.replace("https://", "https://user:pass@"),
      CHECKOUT_URL + "?email=synthetic%40example.invalid",
      CHECKOUT_URL + "?utm_source=email&utm_source=chatgpt",
      CHECKOUT_URL + "#unverified-return",
      "https://site.truthjblue.com/payment-link/696e9d90b112a056c6a3f6c5",
      "https://store.truthjblue.com/product/inner-alignment-audit",
    ]) trackToolkitAction(destination);
    await flush();
    assert.deepEqual([s.ga, s.meta, s.beacons], [[], [], []]);
  });
});

test("unavailable analytics and beacon facilities cannot prevent navigation", async () => {
  await withWindow(STORE + "?utm_source=email", async (s) => {
    s.win.gtag = () => { throw new Error("blocked tag"); };
    s.win.fbq = () => { throw new Error("blocked pixel"); };
    s.win.navigator.sendBeacon = () => { throw new Error("blocked beacon"); };
    assert.equal(new URL(toolkitDestinationHref(CHECKOUT_URL)).searchParams.get("utm_source"), "email");
    assert.doesNotThrow(() => trackToolkitAction(CHECKOUT_URL));
    await flush();
  });
});
