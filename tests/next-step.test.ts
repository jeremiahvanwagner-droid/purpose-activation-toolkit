import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync("public/created-to-serve/next-step.js", "utf8");
const MESSAGE = ["set-sticky-contacts", "embedded_iframe_inline-ABcYghQi26TIMoynS0YC", "inline-ABcYghQi26TIMoynS0YC", "TW8JsPW5NMnA3tfK2XLn"];

function setup(options: { narrow?: boolean; reduce?: boolean; tall?: number | "throw"; innerWidth?: number } = {}) {
  const ga: unknown[][] = [];
  const meta: unknown[][] = [];
  const scrolls: Array<{ behavior: string; block: string }> = [];
  const scrollTos: Array<{ top: number; behavior: string }> = [];
  const timers: Array<{ fn: () => void; ms: number }> = [];
  const resizeListeners: Array<() => void> = [];
  const sender = {};
  const block = {
    hidden: true,
    scrollIntoView(opts: { behavior: string; block: string }) {
      scrolls.push(opts);
    },
  };
  const frame: Record<string, unknown> = { id: "inline-ABcYghQi26TIMoynS0YC", contentWindow: sender };
  if (options.tall) {
    const style = { minHeight: "540px", marginTop: "", marginBottom: "", clipPath: "" };
    frame.style = style;
    frame.getBoundingClientRect = () => {
      if (options.tall === "throw") throw new Error("unmeasurable");
      // Negative margin-top pulls the border box up by the same amount.
      const shift = parseFloat(style.marginTop) || 0;
      return { height: options.tall, top: 100 + shift };
    };
  }
  let onMessage: ((event: { origin: string; source: unknown; data: unknown }) => void) | null = null;
  let innerWidth = options.innerWidth ?? 390;
  const win: {
    gtag: (...args: unknown[]) => void;
    fbq: (...args: unknown[]) => void;
    matchMedia: (query: string) => { matches: boolean };
    scrollTo: (opts: { top: number; behavior: string }) => void;
    pageYOffset: number;
    innerWidth: number;
    addEventListener: (type: string, cb: (...args: unknown[]) => void) => void;
    removeEventListener: (type: string, cb: (...args: unknown[]) => void) => void;
    self: unknown;
    top: unknown;
  } = {
    gtag(...args: unknown[]) {
      ga.push(args);
    },
    fbq(...args: unknown[]) {
      meta.push(args);
    },
    scrollTo(opts) {
      scrollTos.push(opts);
    },
    pageYOffset: 3000,
    get innerWidth() {
      return innerWidth;
    },
    matchMedia(query: string) {
      if (query === "(max-width: 760px)") return { matches: options.narrow === true };
      if (query === "(prefers-reduced-motion: reduce)") return { matches: options.reduce === true };
      return { matches: false };
    },
    addEventListener(type, cb) {
      if (type === "message") onMessage = cb as typeof onMessage;
      if (type === "resize") resizeListeners.push(cb as () => void);
    },
    removeEventListener(type, cb) {
      if (type !== "resize") return;
      const index = resizeListeners.indexOf(cb as () => void);
      if (index >= 0) resizeListeners.splice(index, 1);
    },
    self: null,
    top: null,
  };
  win.self = win;
  win.top = win;
  vm.runInContext(
    source,
    vm.createContext({
      window: win,
      document: { getElementById: (id: string) => (id === frame.id ? frame : id === "ywcts-next-step" ? block : null) },
      setTimeout(fn: () => void, ms: number) {
        timers.push({ fn, ms });
        return timers.length;
      },
    }),
  );
  return {
    ga,
    meta,
    scrolls,
    scrollTos,
    frame,
    timers,
    resizeListeners,
    block,
    resize(next: number) {
      innerWidth = next;
      for (const listener of [...resizeListeners]) listener();
    },
    send(data: unknown = MESSAGE, origin = "https://site.truthjblue.com", source: unknown = sender) {
      onMessage?.({ origin, source, data });
    },
  };
}

test("the next-step block stays hidden and sends nothing for any other message", () => {
  const page = setup();
  page.send(["set-sticky-contacts", "embedded_iframe_other", "inline-ABcYghQi26TIMoynS0YC", "TW8JsPW5NMnA3tfK2XLn"]);
  page.send(MESSAGE, "https://evil.example");
  page.send(MESSAGE, "https://site.truthjblue.com", {});
  assert.equal(page.block.hidden, true);
  assert.equal(page.ga.length, 0);
  assert.equal(page.meta.length, 0);
  assert.equal(page.timers.length, 0);
});

test("a real success shows the block once and sends one GA4 impression, never Meta", () => {
  const page = setup();
  page.send();
  page.send();
  assert.equal(page.block.hidden, false);
  assert.equal(page.ga.length, 0);
  assert.equal(page.timers.length, 1);
  assert.equal(page.timers[0].ms, 0);
  page.timers[0].fn();
  assert.deepEqual(JSON.parse(JSON.stringify(page.ga)), [["event", "toolkit_next_step_view", { funnel_name: "ywcts" }]]);
  assert.equal(page.meta.length, 0);
});

test("phones scroll the block into view, and reduced motion is instant", () => {
  const phone = setup({ narrow: true });
  phone.send();
  const scroll = phone.timers.find((timer) => timer.ms === 400);
  assert.ok(scroll);
  scroll.fn();
  assert.deepEqual(JSON.parse(JSON.stringify(phone.scrolls)), [{ behavior: "smooth", block: "end" }]);

  const still = setup({ narrow: true, reduce: true });
  still.send();
  const reduced = still.timers.find((timer) => timer.ms === 400);
  assert.ok(reduced);
  reduced.fn();
  assert.deepEqual(JSON.parse(JSON.stringify(still.scrolls)), [{ behavior: "auto", block: "end" }]);

  const desktop = setup({ narrow: false, reduce: true });
  desktop.send();
  assert.equal(desktop.timers.some((timer) => timer.ms === 400), false);
  desktop.timers[0].fn();
  assert.equal(desktop.ga.length, 1);
});

test("phones trim the tall thank-you frame to a centred band and scroll to it", () => {
  const phone = setup({ narrow: true, tall: 1052, innerWidth: 390 });
  phone.send();
  const style = phone.frame.style as Record<string, string>;
  assert.equal(style.minHeight, "0");
  assert.equal(style.marginTop, "-316px");
  assert.equal(style.marginBottom, "-316px");
  assert.equal(style.clipPath, "inset(316px 0)");
  phone.resize(375);
  assert.equal(style.clipPath, "inset(316px 0)");
  phone.timers.find((timer) => timer.ms === 400)!.fn();
  // Border box sits 316px higher after the negative margin, so the scroll
  // target is the visible band (document y 3100) minus 16px.
  assert.deepEqual(JSON.parse(JSON.stringify(phone.scrollTos)), [{ top: 3084, behavior: "smooth" }]);
  assert.equal(phone.scrolls.length, 0);
  phone.timers.find((timer) => timer.ms === 0)!.fn();
  assert.equal(phone.ga.length, 1);
  assert.equal(phone.meta.length, 0);

  phone.resize(844);
  assert.equal(style.marginTop, "");
  assert.equal(style.marginBottom, "");
  assert.equal(style.clipPath, "");
  assert.equal(style.minHeight, "540px");
  assert.equal(phone.resizeListeners.length, 0);

  const turned = setup({ narrow: true, tall: 1052, innerWidth: 390 });
  turned.send();
  turned.resize(844);
  turned.timers.find((timer) => timer.ms === 400)!.fn();
  assert.equal((turned.frame.style as Record<string, string>).marginTop, "");
  assert.deepEqual(JSON.parse(JSON.stringify(turned.scrolls)), [{ behavior: "smooth", block: "end" }]);
  assert.equal(turned.scrollTos.length, 0);

  const still = setup({ narrow: true, reduce: true, tall: 1052 });
  still.send();
  still.timers.find((timer) => timer.ms === 400)!.fn();
  assert.equal((still.frame.style as Record<string, string>).clipPath, "inset(316px 0)");
  assert.deepEqual(JSON.parse(JSON.stringify(still.scrollTos)), [{ top: 3084, behavior: "auto" }]);

  const short = setup({ narrow: true, tall: 300 });
  short.send();
  assert.equal((short.frame.style as Record<string, string>).marginTop, "");
  assert.equal((short.frame.style as Record<string, string>).minHeight, "540px");
  short.timers.find((timer) => timer.ms === 400)!.fn();
  assert.equal(short.scrolls.length, 1);
  assert.equal(short.scrollTos.length, 0);

  const broken = setup({ narrow: true, tall: "throw" });
  broken.send();
  assert.equal((broken.frame.style as Record<string, string>).marginTop, "");
  broken.timers.find((timer) => timer.ms === 400)!.fn();
  assert.deepEqual(JSON.parse(JSON.stringify(broken.scrolls)), [{ behavior: "smooth", block: "end" }]);

  const desktop = setup({ narrow: false, tall: 1052, innerWidth: 1280 });
  desktop.send();
  assert.equal((desktop.frame.style as Record<string, string>).marginTop, "");
  assert.equal((desktop.frame.style as Record<string, string>).minHeight, "540px");
  assert.equal((desktop.frame.style as Record<string, string>).clipPath, "");
  assert.equal(desktop.timers.some((timer) => timer.ms === 400), false);
  assert.equal(desktop.resizeListeners.length, 0);
});
