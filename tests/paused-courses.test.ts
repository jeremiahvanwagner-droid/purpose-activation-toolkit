/**
 * Legacy links and the old First Step product stay retired. The new offers
 * require a verified live GHL price before the storefront can show them.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import sitemap from "../app/sitemap.ts";
import { selectStorePrice } from "../lib/store/price.ts";
import type { StorePrice } from "../lib/store/ghl.ts";
import { COLLECTIONS, PRODUCTS } from "../lib/store/overlay.ts";

const RETIRED = [
  {
    id: "699f939f4346b061ac834235",
    slug: "inner-work-integration-course-47",
    name: "Inner-Work Integration Course",
    amount: 47,
    paymentLink: "69909e6c35e5ef228f37e300",
  },
  {
    id: "6a4eb9eb6630447c7bd80f0d",
    slug: "first-step-through-the-veil",
    name: "First Step Through the Veil",
    amount: 247,
    paymentLink: "6a9bf241a7f78e147447f113",
  },
] as const;

type SnapPrice = { amount: number };
type Snap = {
  id: string;
  name: string;
  slug: string | null;
  availableInStore: boolean;
  prices?: SnapPrice[];
};

function snapshotCatalog(): Snap[] {
  return JSON.parse(readFileSync("lib/store/snapshot.json", "utf8")) as Snap[];
}

/** The same join getStore uses when the live catalog is missing. */
function fallbackShelf(catalog: Snap[]) {
  const byId = new Map(catalog.map((p) => [p.id, p]));
  return PRODUCTS.flatMap((meta) => {
    const product = byId.get(meta.id);
    if (!product || !product.availableInStore) return [];
    return [{ id: product.id, name: product.name, slug: meta.slug ?? product.slug ?? product.id }];
  });
}

test("the snapshot cannot sell the old course offers", () => {
  const catalog = snapshotCatalog();
  const shelf = fallbackShelf(catalog);
  const overlay = readFileSync("lib/store/overlay.ts", "utf8");

  for (const course of RETIRED) {
    const row = catalog.find((p) => p.id === course.id);
    assert.ok(row, course.id);
    assert.equal(row.availableInStore, false, course.name);
    assert.equal(row.prices?.[0]?.amount, course.amount, `${course.name} price`);
    if (course.name === "First Step Through the Veil") {
      assert.equal(PRODUCTS.some((p) => p.id === course.id), false, course.name);
    }
    assert.equal(overlay.includes(course.paymentLink), false, course.paymentLink);
    assert.equal(
      shelf.some((item) => item.id === course.id || item.slug === course.slug || item.name === course.name),
      false,
      course.name,
    );
  }

  assert.ok(shelf.some((item) => item.id === "696d7f574f705f240b0875fd"), "Purpose Activation Toolkit stays on the fallback shelf");
  assert.equal(
    catalog.find((p) => p.id === "696d7f574f705f240b0875fd")?.prices?.[0]?.amount,
    247,
  );
  assert.ok(shelf.some((item) => item.id === "699fa003a14ffb50139b4b55"), "Divine Alignment Blueprint stays on the fallback shelf");
});

test("the static sitemap omits legacy product addresses", () => {
  const urls = sitemap().map((entry) => entry.url);
  for (const course of RETIRED) {
    assert.equal(urls.some((url) => url.endsWith(`/product/${course.slug}`)), false, course.slug);
  }
  assert.ok(urls.includes("https://store.truthjblue.com/product/purpose-activation-toolkit"));
  assert.ok(urls.includes("https://store.truthjblue.com/courses-workbooks"));
  assert.ok(urls.includes("https://www.truthjblue.com/"));
});

test("the courses-workbooks description is unchanged", () => {
  const courses = COLLECTIONS.find((c) => c.key === "courses-workbooks");
  assert.ok(courses);
  assert.equal(
    courses.seo,
    "Self-paced courses and written workbooks from Truth J Blue: the Inner-Work Integration Course, the Divine Alignment Blueprint, and First Step Through the Veil.",
  );
  assert.equal(
    courses.blurb,
    "Self-paced work you can begin this week — short, guided, and built to be lived rather than read.",
  );
});

test("the released Education Center entries use their verified checkout and price", () => {
  const paymentLinks = [
    ["6b11e9ab50e0ed3fd5d4cdde", 75, "6b120bb121a48a3872d2bea6"],
    ["6b11e9ac424aac86b5a10878", 69, "6b120cb421a48a3872d2bead"],
    ["6b14b5ecf1bb972072ad3b0c", 59, "6b14b68f4f5353fbf32c9ccc"],
    ["699f939f4346b061ac834235", 47, "6b14acd9f1ebd38419e7a9b7"],
    ["6b12ea46e36cd5923ad3f9ae", 47, "6b12eb27906a8b62055dc8a2"],
    ["6b12eae5d961ae166f52aa02", 47, "6b12eb3f906a8b62055dc8a4"],
    ["6b12ea278b91e2b47913081b", 47, "6b12eb7321a48a3872d2c148"],
    ["6b12eae1594efff123e4e92e", 47, "6b12ebac21a48a3872d2c14c"],
    ["6997298cfc435545eac68911", 97, "699729c144f21f4ebed80e8d"],
    ["69a3401907d78cf14e80912a", 297, "69d19164a6c96e61a845fb14"],
    ["6b12eb00594efff123e4edd3", 47, "6b12ebda21a48a3872d2c151"],
  ] as const;
  const expected = [
    ...paymentLinks.map(([productId, amount, link]) => ({
      productId, amount, href: `https://site.truthjblue.com/payment-link/${link}`,
    })),
    {
      productId: "6b11e9a2d46dcaf7f1b3cb8a", amount: 45,
      href: "https://truthjblue.app.clientclub.net/courses/offers/0c540c1d-935d-4560-97ec-dffb79bc2ac1",
    },
    {
      productId: "6b11e9a1032426f2105f1a83", amount: 179,
      href: "https://truthjblue.app.clientclub.net/courses/offers/0d102583-a453-42c4-befa-b45a483f6e0c",
    },
    {
      productId: "6b11e97a032426f2105f169d", amount: 29,
      href: "https://truthjblue.app.clientclub.net/courses/offers/0ca0bb71-cca6-481a-8583-b07811247800",
    },
    {
      productId: "6b14cef2a33718cb71f95ee0", amount: 29,
      href: "https://truthjblue.app.clientclub.net/courses/offers/b9b199ea-7641-4fff-ba7f-77bb7deb2d1c",
    },
    {
      productId: "6b11e97b5d627486b1649c6c", amount: 29,
      href: "https://truthjblue.app.clientclub.net/courses/offers/ccf21817-fb08-41f8-96ac-55fc3a30ddca",
    },
    {
      productId: "6b11e974d46dcaf7f1b3c623", amount: 29,
      href: "https://truthjblue.app.clientclub.net/courses/offers/342149a0-5c39-4f2e-9c15-0847aba429af",
    },
    {
      productId: "6b11e97b5d627486b1649c67", amount: 29,
      href: "https://truthjblue.app.clientclub.net/courses/offers/02fe1767-99f2-443b-a3d7-3997e82519c0",
    },
    {
      productId: "6b11e985ecc43bb97a56c648", amount: 29,
      href: "https://truthjblue.app.clientclub.net/courses/offers/b9df4b4e-5aa9-431b-aef2-f0bc797d9c26",
    },
    {
      productId: "6b11e97385489e9b5cf026b8", amount: 59,
      href: "https://truthjblue.app.clientclub.net/courses/offers/91f7918c-f77f-4be8-81a3-4ec2d3f05839",
    },
  ];
  const urls = sitemap().map((entry) => entry.url);
  for (const { productId, amount, href } of expected) {
    const rows = PRODUCTS.filter((product) => product.id === productId);
    assert.equal(rows.length, 1, productId);
    const [course] = rows;
    assert.equal(course.collection, "courses-workbooks");
    assert.ok(!course.hidden && !course.tagline.includes("COPY NEEDED"));
    assert.equal(course.checkoutUsd, amount);
    assert.equal(course.excludeFromMetaFeed, true);
    assert.equal(course.checkout.kind, "buy");
    assert.ok("href" in course.checkout);
    assert.equal(course.checkout.href, href);
    assert.ok(urls.includes(`https://store.truthjblue.com/product/${course.slug}`));

    const price: StorePrice = { id: course.priceId ?? "live-id", name: course.checkoutPriceName ?? "One learner", type: "one_time", amount, compareAt: null };
    assert.equal(selectStorePrice([price], course), price);
    assert.equal(selectStorePrice([], course), null);
    assert.equal(selectStorePrice([{ ...price, amount: 247 }], course), null);
    assert.equal(selectStorePrice([{ ...price, type: "recurring" }], course), null);
    if (course.priceId) {
      assert.equal(selectStorePrice([{ ...price, id: "another-price" }], course), null);
    } else {
      assert.equal(selectStorePrice([{ ...price, name: "another-price" }], course), null);
      assert.equal(selectStorePrice([price, { ...price, id: "second-option" }], course), null);
    }
  }
});
