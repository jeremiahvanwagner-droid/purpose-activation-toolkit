import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const bootstrap = readFileSync("public/tjb-meta.js", "utf8");
function page(href: string, referrer = "") {
  const location = new URL(href);
  const scripts: string[] = [];
  const win: any = {};
  win.self = win.top = win;
  const context = vm.createContext({
    window: win, location, URL, document: {
      referrer, createElement: () => ({}),
      head: { appendChild(script: { src: string }) { scripts.push(script.src); } },
    },
  });
  vm.runInContext(bootstrap, context);
  return { win, scripts, location, events: () => Array.from(win.fbq?.queue ?? [], (a: any) => [...a]) };
}

test("private routes, sign-in callbacks and private referrers never load the Meta SDK", () => {
  const site = "https://toolkit.truthjblue.com";
  for (const path of ["/toolkit", "/module/decision-making", "/workbook/", "/gift", "/store/audit",
      "/store/blueprint", "/course-access", "/created-to-serve/purchase-support", "/created-to-serve/purchase-support/index.html", "/?email=sample%40example.org", "/#access_token=example",
      "/?utm_content=sample%40example.org", "/?answer=Often", "/%74oolkit"]) {
    assert.deepEqual(page(site + path).scripts, [], path);
  }
  assert.deepEqual(page(site, site + "/workbook?code=example").scripts, []);
  assert.deepEqual(page("https://preview.vercel.app/").scripts, []);
  assert.match(readFileSync("app/page.tsx", "utf8"), /<a href="\/toolkit"/);
  assert.doesNotMatch(readFileSync("app/page.tsx", "utf8"), /<Link href="\/toolkit"/);
});

test("public campaign arrivals and SPA page views reuse one pixel and one view per path", () => {
  const p = page("https://toolkit.truthjblue.com/?utm_source=fb&utm_campaign=ebook-nov&fbclid=opaque-click");
  p.win.tjbMeta.pageView();
  p.location.pathname = "/store";
  p.win.tjbMeta.pageView();
  assert.equal(p.scripts.length, 1);
  assert.deepEqual(p.events().map(e => e.slice(0, 2)), [
    ["set", "autoConfig"], ["init", "815130848255492"], ["track", "PageView"], ["track", "PageView"],
  ]);
  p.location.pathname = "/workbook";
  assert.equal(p.win.tjbMeta.canTrack(), false);
  p.win.tjbMeta.pageView();
  assert.equal(p.events().length, 4);
});
