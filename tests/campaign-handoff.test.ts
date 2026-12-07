import test from "node:test";
import assert from "node:assert/strict";
import campaign from "../public/tjb-campaign.js";

const HOME = "https://www.truthjblue.com/";
const STORE = "https://store.truthjblue.com/product/purpose-activation-toolkit";
const PAY = "https://site.truthjblue.com/payment-link/696ec80453f21b434dfae38d";
const LABELS = "utm_source=chatgpt&utm_medium=paid&utm_campaign=toolkit-launch&utm_content=cover-20261115&utm_term=purpose";

function browser(href: string, storage = new Map<string, string>()) {
  const win: any = {
    location: new URL(href),
    sessionStorage: {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
      removeItem: (key: string) => storage.delete(key),
    },
  };
  Object.defineProperty(win, "localStorage", { get() { throw new Error("first-touch storage must not be accessed"); } });
  win.top = win.self = win;
  return { win, storage };
}

test("campaign labels survive website -> store -> approved checkout, without click or buyer identifiers", () => {
  const start = browser(`${HOME}?${LABELS}&oppref=synthetic-click&fbclid=synthetic-meta&am_id=synthetic-partner`);
  const labels = campaign.current(start.win);
  const storeHref = campaign.withCampaign(STORE, start.win.location.href, labels);
  const store = browser(storeHref); // a different origin's empty storage
  const checkoutHref = campaign.withCampaign(PAY, store.win.location.href, campaign.current(store.win));
  assert.equal(new URL(storeHref).pathname, "/product/purpose-activation-toolkit");
  assert.equal(new URL(checkoutHref).pathname, "/payment-link/696ec80453f21b434dfae38d");
  assert.equal(new URL(checkoutHref).searchParams.toString(), LABELS);
  assert.deepEqual(campaign.current(store.win), labels);
  assert.equal(campaign.destinationKind(storeHref), "store");
  assert.equal(campaign.destinationKind(checkoutHref), "checkout");
  assert.doesNotMatch(JSON.stringify([...start.storage, ...store.storage]), /synthetic-click|synthetic-meta|synthetic-partner|https:|first_touch|email|contact|buyer/);
  const anonymous = browser(STORE);
  assert.equal(campaign.withCampaign(PAY, STORE, campaign.current(anonymous.win)), PAY);
});

test("tab fallback is short-lived, replaces a campaign atomically, and is independent of first-touch storage", (t) => {
  let now = 1_000_000;
  t.mock.method(Date, "now", () => now);
  const state = browser(`${HOME}?${LABELS}`);
  const first = campaign.current(state.win);
  state.win.location = new URL(`${HOME}created-to-serve/resource`);
  assert.deepEqual(campaign.current(state.win), first);
  state.win.location = new URL(`${HOME}?utm_source=email`);
  assert.deepEqual(campaign.current(state.win), { utm_source: "email" }, "new source never inherits old medium/campaign");
  state.win.location = new URL(HOME);
  now += 30 * 60 * 1000 + 1;
  assert.deepEqual(campaign.current(state.win), {});
  assert.equal(state.storage.size, 0);
});

test("invalid or identifier-only arrivals clear old labels instead of attributing a new touch to them", () => {
  for (const query of [
    "utm_source=private%40example.invalid", "utm_source=first%20last", "utm_source=email&utm_source=social",
    "utm_campaign=call-15555551234", "email=synthetic%40example.invalid", "gclid=synthetic-new-click", "oppref=synthetic-click", "am_id=synthetic-partner",
  ]) {
    const state = browser(`${HOME}?${LABELS}`);
    campaign.current(state.win);
    state.win.location = new URL(`${HOME}?${query}`);
    assert.deepEqual(campaign.current(state.win), {}, query);
    state.win.location = new URL(HOME);
    assert.deepEqual(campaign.current(state.win), {}, `old touch must not resurface after ${query}`);
  }
});

test("private, unsafe, preview and embedded sources never forward a campaign", () => {
  const labels = { utm_source: "email" };
  for (const source of [
    "https://www.truthjblue.com/toolkit", "https://toolkit.truthjblue.com/", "https://www.truthjblue.com/auth/callback",
    "https://www.truthjblue.com/store/audit", "https://www.truthjblue.com/workbook", "https://www.truthjblue.com/created-to-serve/purchase-support",
    "https://preview.vercel.app/", "http://localhost/", `${HOME}?email=synthetic%40example.invalid`, `${HOME}?utm_source=email&contact_id=synthetic`,
  ]) {
    const state = browser(source);
    assert.equal(campaign.isPublicPage(source), false, source);
    assert.deepEqual(campaign.current(state.win), {}, source);
    assert.equal(campaign.withCampaign(PAY, source, labels), PAY, source);
    assert.equal(state.storage.size, 0, source);
  }
  const embedded = browser(`${HOME}?${LABELS}`);
  embedded.win.top = {};
  assert.deepEqual(campaign.current(embedded.win), {});
  assert.equal(embedded.storage.size, 0);
});

test("destination matching rejects unsafe queries and lookalikes without rewriting existing links", () => {
  for (const href of [
    "http://site.truthjblue.com/payment-link/696ec80453f21b434dfae38d", PAY + "/extra", PAY + "#payment",
    PAY.replace("site.", "site.truthjblue.com.attacker."), PAY.replace("https://", "https://synthetic@"),
    PAY + "?email=synthetic%40example.invalid", PAY + "?am_id=synthetic", PAY + "?redirectUrl=https%3A%2F%2Fexample.org",
    PAY + "?utm_source=email&utm_source=social", PAY + "?utm_source=first%20last", PAY + "?utm_content=call-15555551234",
    STORE.replace("purpose-activation-toolkit", "inner-alignment-audit"),
  ]) {
    assert.equal(campaign.destinationKind(href), null, href);
    assert.equal(campaign.withCampaign(href, HOME, { utm_source: "email" }), href, href);
  }
  assert.equal(campaign.destinationKind(STORE + "/"), "store");
  assert.equal(campaign.destinationKind("https://store.truthjblue.com/product/696d7f574f705f240b0875fd"), "store");
  assert.equal(campaign.destinationKind(PAY + "/"), "checkout");
  const authored = STORE + "?utm_campaign=intentional-partner-campaign";
  assert.equal(campaign.withCampaign(authored, HOME, { utm_source: "email", utm_campaign: "old-campaign" }), authored);
  assert.equal(campaign.withCampaign(PAY, HOME, { ...{ email: "synthetic@example.invalid" }, utm_source: "email" } as any), PAY);
});

test("link decoration refreshes from the authored URL on new campaigns and expiry, including native new-tab actions", (t) => {
  let now = 2_000_000;
  t.mock.method(Date, "now", () => now);
  const state = browser(`${HOME}?utm_source=email&utm_campaign=old-campaign`);
  const anchor = (href: string) => ({
    href,
    getAttribute() { return this.href; },
    setAttribute(_name: string, value: string) { this.href = value; },
    closest() { return this; },
  });
  const carried = anchor(STORE);
  const authored = anchor(STORE + "?utm_campaign=authored");
  const listeners = new Map<string, Function>();
  state.win.document = {
    querySelectorAll: () => [carried, authored],
    addEventListener: (name: string, cb: Function, capture: boolean) => { assert.equal(capture, true); listeners.set(name, cb); },
    removeEventListener: (name: string) => listeners.delete(name),
  };
  const cleanup = campaign.install(state.win);
  assert.equal(new URL(carried.href).searchParams.get("utm_campaign"), "old-campaign");
  state.win.location = new URL(`${HOME}?utm_source=social&utm_campaign=new-campaign`);
  listeners.get("auxclick")!({ target: carried });
  assert.equal(new URL(carried.href).searchParams.get("utm_campaign"), "new-campaign");
  assert.equal(new URL(carried.href).searchParams.get("utm_source"), "social");
  listeners.get("click")!({ target: authored });
  assert.equal(authored.href, STORE + "?utm_campaign=authored");
  state.win.location = new URL(HOME);
  now += 30 * 60 * 1000 + 1;
  listeners.get("contextmenu")!({ target: carried });
  assert.equal(carried.href, STORE, "expiry removes automatic labels before native open");
  cleanup();
  assert.equal(listeners.size, 0);
  assert.equal(carried.href, STORE);
  assert.equal(authored.href, STORE + "?utm_campaign=authored");
});

test("unavailable or tampered storage cannot block navigation or forward unvalidated fields", () => {
  const state = browser(`${HOME}?${LABELS}`);
  state.win.sessionStorage = { getItem() { throw new Error("disabled"); }, setItem() { throw new Error("disabled"); } };
  assert.equal(campaign.withCampaign(STORE, state.win.location.href, campaign.current(state.win)), STORE + "?" + LABELS);
  state.win.location = new URL(HOME);
  assert.deepEqual(campaign.current(state.win), {});
  state.win.sessionStorage = { getItem() { return JSON.stringify({ expires: Date.now() + 5000, campaign: { utm_source: "email", contact_id: "synthetic" } }); }, removeItem() {} };
  assert.deepEqual(campaign.current(state.win), {});
});

test("install itself clears invalid arrivals and handles a later safe query on the same public path", () => {
  const state = browser(`${HOME}?utm_source=email&utm_campaign=old-campaign`);
  campaign.current(state.win);
  state.win.location = new URL(`${HOME}?utm_source=invalid%20label`);
  const anchor = {
    href: STORE,
    getAttribute() { return this.href; },
    setAttribute(_key: string, value: string) { this.href = value; },
    closest() { return this; },
  };
  const listeners = new Map<string, Function>();
  state.win.document = {
    querySelectorAll: () => [anchor],
    addEventListener: (name: string, cb: Function) => listeners.set(name, cb),
    removeEventListener: (name: string) => listeners.delete(name),
  };
  const cleanup = campaign.install(state.win);
  assert.equal(state.storage.size, 0);
  assert.equal(anchor.href, STORE);
  state.win.location = new URL(HOME);
  listeners.get("click")!({ target: anchor });
  assert.equal(anchor.href, STORE, "clean continuation must not resurrect the old campaign");
  state.win.location = new URL(`${HOME}?utm_source=social&utm_campaign=fresh-campaign`);
  listeners.get("contextmenu")!({ target: anchor });
  assert.equal(anchor.href, STORE + "?utm_source=social&utm_campaign=fresh-campaign");
  cleanup();
});
