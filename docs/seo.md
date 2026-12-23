# SEO Operations

## What ships in the static build

`npm run build` prerenders the home page, the support page and the legal pages. Route metadata is
defined in `src/config/seo.ts`; the build emits the title, description, robots directive, canonical
URL, social tags (`/og-image.png`) and applicable JSON-LD. The home page carries Organization,
WebSite, SoftwareApplication and FAQPage data; the FAQPage is generated from every FAQ item
in `src/content/faq.ts`, and every design's contract test fails if those questions
and answers are not on the page verbatim.

The build also writes one document per landing design, `build/landing/<id>.html`. Each carries `/`'s
title, robots directive and canonical URL (`https://delirio.fit/`), so search engines see one home
page whichever design a visitor is served.

Run these checks before release:

```bash
npm run typecheck
npm run build
npm run test:seo
```

`npm run test:seo` checks every prerendered route for a single canonical URL, a robots directive, an
Open Graph title and prerendered markup; that `/` prerenders the default design and loads no other
design's code; that each `build/landing/<id>.html` holds its own design with `/`'s head and links its
own stylesheet and chunk; that `_redirects` has exactly one `/?v=<id>` rewrite per design; that the
build manifest was not published; that `build/assets/` holds no file nothing uses; and that `robots.txt` and `sitemap.xml` are right.

`public/robots.txt` and `public/sitemap.xml` are deliberately small static files. Add a route to both
`src/config/seo.ts` and the sitemap only when it is intended to be indexed. Never add `/app`,
`/landing/…`, the noindex legal pages or a redirecting path to the sitemap.

## Netlify routing

Public routes are static files after the build. `public/_redirects` holds three kinds of rule: the
`/app` rewrites to the download interstitial, the `/?v=<id>` rewrites to each design's document, and
301 redirects (`/terms`, `/privacy`, and the retired SEO-guide URLs, which now point at sections of the
landing page). It intentionally has no SPA fallback: serving every unknown URL with `index.html` would
create a soft 404 for search engines.

Do not add trailing-slash redirects for prerendered directory routes. Netlify normalizes their
no-slash form to a trailing slash, and an explicit slash-to-no-slash redirect loops on the deployed
site. Use trailing-slash canonical tags and sitemap entries for those routes.

Do not depend on `netlify.toml` until the production base-directory issue has been fixed and verified
on the deployed site (see `deployment.md`).

## Human checks after deployment

1. Verify each sitemap URL and `/robots.txt` directly on `https://delirio.fit`.
2. In Google Search Console, submit `https://delirio.fit/sitemap.xml`, inspect the homepage and support
   page, and confirm rendered HTML and the selected canonical match the URL.
3. Review Core Web Vitals after field data accumulates: LCP ≤2.5s, INP <200ms, and CLS <0.1.
4. Do not publish health- or GLP-1-specific editorial pages without qualified clinical and legal review.

## Organic conversion measurement

Two measurements cover organic visits, both separate from the Meta conversion endpoint and its
payload.

**Google Analytics 4** records page visits and, once per tab, an `app_store_handoff` event when a
visitor chooses an App Store link, with the first-touch source, medium and campaign key when present.
Filter by acquisition source to compare organic-search handoffs with organic sessions.

**Microsoft Clarity** receives a coarse `acquisition_channel` session tag on every visit. An
`organic_search_app_store_handoff` event is emitted once per visit only when the visitor arrived from a
recognized search engine and then chose an App Store link. Paid UTM and Meta-click (`fbclid`) visits
are labelled `paid_campaign` and excluded from it. Clarity receives only the coarse channel and, for
organic search, the search-engine name — not the URL, query, campaign values, or referrer. In Clarity,
filter recordings and heatmaps by `acquisition_channel = organic_search`, then review the custom event.

Both represent an App Store handoff, not a confirmed install. Do not call either an install conversion;
join it to app-side attribution only once that data is available.
