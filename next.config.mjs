import { inlineHlAffiliateFlag } from "./scripts/inline-hl-affiliate-flag.mjs";

// Rewrites the static funnel's flag during `next build` only. Dev and lint
// leave the committed `false` alone.
inlineHlAffiliateFlag();

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  // The resource page is a function so the eBook gate can cover both the clean
  // URL and the static index.html. The HTML file is read at request time.
  outputFileTracingIncludes: {
    "/api/ebook-resource": ["./public/created-to-serve/resource/index.html"],
  },

  /**
   * Storefront product images live on HighLevel's media CDNs. The originals
   * are multi-megabyte PNGs; next/image resizes and re-encodes them on the
   * way through, which is the only reason the store can use them at all.
   */
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'storage.googleapis.com', pathname: '/msgsndr/**' },
      { protocol: 'https', hostname: 'assets.cdn.filesafe.space' },
      // Lulu's own cover image for each print edition (lib/store/lulu-books).
      { protocol: 'https', hostname: 'assets.lulu.com', pathname: '/cover_thumbs/**' },
    ],
  },

  /**
   * The brand-site pages (/start, /books, /about, /connect, /legal,
   * /beyond-the-veil) are
   * static HTML built by the Astro repo (truthjblue-website) and vendored
   * into public/. That repo has no Vercel project of its own, and this
   * project owns truthjblue.com — so this is how those pages get a URL.
   *
   * Next serves public/ files by exact path only: /start/index.html works,
   * /start 404s. These rewrites map each clean URL onto its index.html.
   * beforeFiles so they can't be shadowed by anything added to app/ later.
   * None of these paths exist as app routes today (verified 2026-08-13),
   * and the root sales page plus /audit, /toolkit, /module/*, /api/* are
   * deliberately untouched.
   *
   * To update the brand pages: build tjb-website (npm run build), re-copy
   * dist/{about,books,connect,legal,start,beyond-the-veil,_astro} into
   * public/, commit. Diff first: the vendored pages have been edited here
   * since the Astro repo's last build (legal, start), so a blind re-copy
   * rolls those edits back.
   */
  /**
   * The Divine Alignment Scorecard was a real offer roughly six months ago.
   * It has no page on the current site, but an AI responder on IG and FB DMs
   * is still sending the link, and old DMs still carry it — so real people
   * land on a 404 as their first experience of the brand.
   *
   * The Inner Alignment Audit is the current offer that does what that link
   * promises ("see where you're in alignment"), so send them there rather
   * than to a homepage where they'd have to hunt for it.
   *
   * 307, not 308: browsers cache permanent redirects hard, so if the bot is
   * fixed and this path is ever repurposed, a 308 would be unfixable for
   * anyone who clicked once. Next preserves the query string, so UTMs survive.
   *
   * Remove this once the responder's prompt no longer emits the URL AND the
   * old messages have aged out of people's inboxes — not before.
   */
  async redirects() {
    return [
      {
        source: '/divine-alignment-scorecard',
        destination: 'https://store.truthjblue.com/product/inner-alignment-audit',
        permanent: false,
      },
      // Nov 12, 2026 (Truth's approval, Page item 4): the Audit is $97 only.
      // The free "our gift" /audit page is taken down; send readers to the
      // paid Audit in the store. 307 so the path can be reused later. The
      // paid Audit (/store/audit) and the store hostname's own /audit
      // handling in middleware are unaffected.
      {
        source: '/audit',
        missing: [{ type: 'host', value: 'store\\.truthjblue\\.com' }],
        destination: 'https://store.truthjblue.com/product/inner-alignment-audit',
        permanent: false,
      },
    ];
  },

  async rewrites() {
    return {
      beforeFiles: [
        ...['start', 'books', 'about', 'connect', 'legal', 'beyond-the-veil'].map(
          (p) => ({ source: `/${p}`, destination: `/${p}/index.html` })
        ),
        // The public eBook funnel uses the native HighLevel form and checkout.
        // Exact routes keep its assets and existing application routes intact.
        // /resource is a function (see app/api/ebook-resource) so a direct request
        // for index.html cannot skip the gate. With EBOOK_GATE_ENFORCE unset the
        // function returns this same HTML, including the public download links.
        ...['', '/toolkit', '/audit', '/community', '/purchase-support'].map(
          (step) => ({ source: `/created-to-serve${step}`, destination: `/created-to-serve${step}/index.html` })
        ),
        { source: '/created-to-serve/resource', destination: '/api/ebook-resource' },
        { source: '/created-to-serve/resource/index.html', destination: '/api/ebook-resource' },
        { source: '/workshop', destination: '/workshop/index.html' },
      ],
    };
  },
};

export default nextConfig;
