import type { MetadataRoute } from "next";
import { STORE_URL } from "@/lib/links";
import { printBookUrl, publishedPrintBooks } from "@/lib/store/lulu-books";

const WWW = "https://www.truthjblue.com";

/**
 * One sitemap, two hosts, every page at its canonical address.
 *
 * The brand pages and the free Audit are canonical on www. The paid Audit
 * and Blueprint (/store/audit, /store/blueprint) are a buyer's own documents
 * and declare noindex, so they are not listed — a sitemap entry for a noindex
 * page is a contradiction Search Console reports as an error. The
 * storefront declares canonical on store.truthjblue.com (app/store/page.tsx,
 * product/[slug]/page.tsx, [collection]/page.tsx), so its pages are listed
 * there — listing them under www would have Google discard every one as a
 * duplicate of a URL it never got told about. A mixed-host sitemap is valid
 * here because truthjblue.com is verified as a Search Console Domain property,
 * which covers every subdomain: submit this file under that property, not a
 * URL-prefix one.
 *
 * Slugs are pinned rather than read from the catalog so the sitemap stays a
 * static file and never depends on HighLevel answering at build time. When a
 * product is added or retired, update the list. Every URL below returned 200
 * on its canonical host when this was written (2026-09-06).
 */
const BRAND_PAGES = [
  "/",
  "/about",
  "/books",
  "/start",
  "/connect",
  "/legal",
  // The free eBook opt-in, the main public entry since 2026-10-31. Static
  // HTML in public/created-to-serve, served at this clean URL by the rewrite
  // in next.config.mjs; canonical on www and indexable.
  "/created-to-serve",
  // The Beyond the Veil mentorship page, moved here from the expired
  // the old Beyond the Veil domain on 2026-12-10. Vendored static HTML, same rewrite.
  "/beyond-the-veil",
];

const STORE_COLLECTIONS = [
  "start-here",
  "courses-workbooks",
  "programs-mentorship",
  "work-with-jeremiah",
  "library",
];

const STORE_PRODUCTS = [
  "purpose-activation-toolkit",
  "inner-alignment-audit",
  "divine-alignment-blueprint",
  "three-mini-courses",
  "thrive-and-energy",
  "first-step-through-the-veil-self-study",
  "inner-work-integration-course",
  "mindset-labs-purpose-activation",
  "mindset-labs-daily-momentum",
  "mindset-labs-confident-identity",
  "mindset-labs-financial-rhythm",
  "mindset-labs-clear-message",
  "the-end-of-outsourced-authority-original",
  "agentic-ai-mastery",
  "eloquence-workshop-09-neuroplasticity",
  "eloquence-all-nine-self-study-workshops",
  "awakening-without-losing-your-mind",
  "consciousness-in-the-age-of-ai",
  "energy-emotion-and-self-leadership",
  "raising-conscious-humans",
  "the-end-of-outsourced-authority-self-study",
  "the-mystical-laws-made-simple",
  "thrive-with-purpose",
  // Nov 12, 2026: Deep Dive, Ascension, Private Coaching, BTV, VIP Mastermind
  // and Strategic Partnership were taken off the store (Page item 20); their
  // product pages now 404. /audit (the free Audit) now redirects to the store.
];

/**
 * The print books come from their own committed manifest rather than a pinned
 * list: it is a file in this repo, so reading it keeps the sitemap static and
 * asks nothing of HighLevel or Lulu at build time. Only published editions are
 * listed, and an invalid manifest stops the build here rather than shipping a
 * sitemap that disagrees with the shelf.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const printBooks = publishedPrintBooks();
  return [
    ...BRAND_PAGES.map((p) => ({ url: `${WWW}${p}` })),
    { url: `${STORE_URL}/` },
    ...STORE_COLLECTIONS.map((c) => ({ url: `${STORE_URL}/${c}` })),
    ...STORE_PRODUCTS.map((s) => ({ url: `${STORE_URL}/product/${s}` })),
    ...(printBooks.length ? [{ url: `${STORE_URL}/books` }] : []),
    // The Amazon storefront's lists (app/store/recommended). Canonical on the
    // store host; its links are rel="sponsored", the page itself is ours.
    { url: `${STORE_URL}/recommended` },
    { url: `${STORE_URL}/written-courses` },
    ...printBooks.map((b) => ({ url: printBookUrl(b) })),
  ];
}
