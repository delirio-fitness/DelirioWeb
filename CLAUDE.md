# Delirio Web

Production marketing site for Delirio, an AI fitness coaching iOS app. It explains the product,
introduces the two AI coaches, states the price, hosts the legal pages, and hands visitors to the
App Store. It addresses a United States audience; its prices are the US storefront's, in dollars.

The site has **no backend of its own and asks the visitor for nothing.** Its one server-side piece
is `netlify/functions/conversion.mts`, which reports two ad conversions to Meta. It runs no coaching
and collects no email.

Stack: React 18 + TypeScript (strict), Vite 6, `react-router-dom` v7, Jest + React Testing Library +
`jest-axe`, Netlify (publish directory `build/`). Every public route is prerendered to static HTML.
`docs/architecture.md` maps the directories.

## How a request becomes a page

Routes: `/` (the landing page), `/support`, `/terms-of-service`,
`/privacy-policy`, `/data-deletion`, and `/app` / `/app/<token>` (the static download interstitial
`public/app.html`, not React).

`npm run build` prerenders `build/index.html` (the default design), `build/<route>/index.html` for each
legal page, and `build/landing/<id>.html` for **every** design, the default included — each landing
document with `/`'s title and canonical URL, so search engines see one page. On Netlify, `public/_redirects` then
decides what file a URL gets, first match wins:

- `/app/*` and `/app` → `app.html` (200 rewrites).
- `/  v=<id>  /landing/<id>.html  200!`, one line per design, so a design's link is served its own
  markup and images. The match is literal, so an unknown or retired `?v=` falls through to `/` and the
  default.
  `200!` is required because `/` exists as a file.
- `/terms`, `/privacy` and the retired SEO-guide paths → 301s.

**There is no SPA catch-all**, so an unknown URL is a real 404 — and so is a route added to `App.tsx`
but not to the route lists in `scripts/prerender.mjs` and `scripts/test-seo.mjs`. `npm run test:seo`
fails if a design has no rewrite line or a line has no document.

In the browser, `src/main.tsx` captures attribution, starts Clarity and GA4, preloads the assigned
design's chunk, then renders `App.tsx → pages/Landing.tsx → LandingFrame → variants/<id>/Page.tsx`.
Wherever the rewrite does not apply (`npm run dev`, `vite preview`, a rule that fails, a tab that
remembers another design), `/` is served; its inline head script (`landingPendingHeadMarkup` in
`src/config/experiment.ts`) sees the visit belongs to another design and hides `#root` until React has
rendered it — a brief blank rather than a flash of the wrong page.

**`_redirects` does not run under `npm run dev` or `vite preview`.** Rewrites and redirects can only
be verified on a Netlify-served deploy; `docs/deployment.md` has the checks.

## Product facts come from `src/content`, and nowhere else

Every word, price and fact a page states about the product lives in `src/content/` as typed data —
positioning, capabilities, coaches, contact channels, the free week, pricing, FAQ, navigation, button
labels. Pages render it and never restate it. The FAQPage structured data in `src/config/seo.ts` is
generated from the same FAQ items, all of them.

**It is short on purpose** (the owner's review, 2026-12-22): one headline and at most one short sentence
per section, one flat FAQ of at most ten, one line of small print under the price.
`src/content/content.test.ts` holds the lengths. Before adding a sentence, check that the picture does
not already say it.

**Prices are never typed out.** `src/config/product.ts` holds the four constants (founding and
standard, monthly and yearly), which must match App Store Connect; `src/content/pricing.ts` derives
every figure and sentence from them. Jest does not mock `config/product`, so a test that asserts a
price asserts the real one.

Decisions the owner made on 2026-12-01 and 2026-12-22:

- **The standard rate is stated in a plain sentence beside the founding price** ("The standard rate is
  $29.99 a month."). No strikethrough, no percent-off or "save" figure, no date or deadline.
- **The site addresses a United States audience.**
- **No disclaimers, conditions, availability notes, or "example"/"sample" captions** (2026-12-22) — not
  under a speech bubble, a capture, a conversation or a feature. The claim itself must be true instead.
  What a person would really ask (what it runs on, the camera, GLP-1, privacy) is answered in the FAQ.
  The contract's `no-disclaimers` fails a page that prints one outside it.

What the product does and does not do, and so what the site may not claim, is in
`docs/claims-ledger.md`. `src/content/content.test.ts` fails on a banned claim anywhere in the content
layer; the contract's `retired-claims` and `prices` rules fail a design that writes one around it.

**App captures and scripted conversations are claims too, and nothing beside them excuses a false one.**
A capture, bubble or conversation on the page must not show injury or pain talk, rescheduling, streaks, a
coach being switched, or anything else the product does not do, and every line a coach says must be one
the app's coach could say. They carry no "example" or "sample" caption; equally, no copy may call fixture
data, a preview conversation or a sample camera image "real", a member's, or a quote. The redesign's first
draft broke these and no test catches it, so look at every capture at full size before using it.

The FAQ, pricing and legal pages describe voice coaching, calls and texting. That is the *app*, and it
is correct — do not "fix" it because the website itself runs no coaching.

## Landing designs

`/` renders **`sticker`**, the design the owner chose on 2026-12-23. It is the only one today, and the
machinery for more is kept: a design is a directory under `src/variants/`, and any but the default is
opt-in by `?v=<id>`. `src/config/experiment.ts` resolves the design, remembers it in `sessionStorage` for
the tab, and publishes it as `window.delirioLandingVariant`; `LandingFrame` puts it on
`data-landing-variant` (a `display: contents` wrapper); every conversion carries it to Meta as
`content_category: landing_<id>`. A design whose chunk fails to load renders the default rather than a
blank page. Every fallback goes through `DEFAULT_LANDING_VARIANT`, never a literal.

**Every retired id gets the default**, in a link (whatever design the tab remembers) or remembered by a
tab: `a`, `b`, `c`, `classic`, `screen`, `thread`, `duo`, `sheet`, and anything else not listed.
`experiment.test.ts` and `Landing.test.tsx` hold that list. **`docs/retired-designs.md`** says what the
last four were, what is worth reusing from each, and how to view one or bring it back; read it before
starting a new design.

`experiment.ts` records that no ad had pointed here and no `landing_*` figure existed in Events
Manager when the ids were last reassigned. Once a design has carried real traffic, give a new design a
new id rather than reusing an old one.

- **`src/variants/README.md`** is the rulebook. In short: everything a design needs lives in its
  directory and **a design edits nothing outside it**; its CSS is scoped under `.<id>-page`, with an
  `<id>-` prefix on every class, keyframes and font family; it makes no third-party request; it imports
  only from `src/content`, `src/landing`, `src/assets/kit`, static assets and a few packages.
- **`src/variants/rules.test.ts`** checks the CSS, request and import rules against every design's
  source, and that no design names the App Store URL. Staying inside its own directory is on the
  author and the reviewer.
- **`src/landing/`** is what designs share: `AppStoreLink`, `useAskOnScreen`, `usePastHeroCta`,
  `headerCtaVisibility`, and `LandingFrame`, which reports the page view and lands on `#section` for
  every design.
- **`src/landing/contract.tsx`** is the suite each `Page.test.tsx` runs
  (`describeLandingContract('<id>', Page)`). Its rules cannot be skipped: a design that cannot pass one
  changes, the rule does not. Most rules in this file are enforced there, by the name given below.
- **`src/variants/registry.ts`** imports the default eagerly and the others lazily, each its own chunk;
  `registry.test.tsx` holds it to that and checks every design has a directory and runs the contract.

**To change the default:** `DEFAULT_LANDING_VARIANT` in `experiment.ts` plus the eager import in
`registry.ts` (`registry.test.tsx` fails until they agree). The prerender, head script, `_redirects` and
`test:seo` follow. Tests that prove a `?v=` was read must ask for a **non-default** design — asking for
the default and getting it passes with the URL and the session store both ignored — so they add a
stand-in, `other`, to the list.

**To add a design:** the id in `LANDING_VARIANTS` (and in the list `experiment.test.ts` pins), a loader
and lazy entry in `registry.ts`, `src/variants/<id>/Page.tsx` (default export, one root element with
class `<id>-page`), a `Page.test.tsx` running the contract, and `/  v=<id>  /landing/<id>.html  200!`
in `public/_redirects`. Preview at `http://localhost:3000/?v=<id>`.

## Download, not waitlist

The site's job is a handoff: explain the product, then send people to the App Store through `/app`.
**Every acquisition surface links there, and nothing on the site collects anything from a visitor.**

`/app` is the branded download link, for off-site use too. `app.html` paints, hands off to the App
Store, and sends the tab to `/` if the visitor returns (iOS intercepts the App Store navigation, and a
bare redirect left a white tab behind). The Apple URL lives in `public/app.html` and, as `downloadUrl`
in the structured data, in `src/config/seo.ts` — never in a link the page renders.

Per-source attribution for off-site links is Apple's own App Store Connect Campaigns, not tracking
in this repo: `/app/<token>` (e.g. `/app/iris`) and full `?pt=…&ct=…` links both work, and a campaign
must exist in App Store Connect before its link is handed out. How `app.html` expands them, and its
edge cases, are in `docs/deployment.md`.

### `AppStoreLink` is the only way to the store, and that is the point

Every store link renders through `src/components/landing/AppStoreLink.tsx` (designs import it from
`src/landing`). It sets `href="/app"`, `target="_blank"`, `rel="noopener noreferrer"` and
`data-cta="store"`, and after hydration rewrites the href to `/app/<campaign>` when the visit's
first-touch `utm_campaign` is a valid campaign token (`src/config/appStoreCampaigns.ts`). On click it
records Clarity's organic-search handoff, GA4's `app_store_handoff`, and the `store_click` conversion.

**Do not paste `APP_STORE_URL` into a bare `<a>`.** A store link with no conversion attached reports
nothing, which in Events Manager is indistinguishable from a link nobody clicked. Enforced by the
contract's `store-links` (every store link carries `data-cta="store"`, nothing else does, and only
`AppStoreLink` produces `/app/<campaign>`), by `rules.test.ts`, and by `LandingLegalShell.test.tsx`.

### No waitlist and no email field, without redoing the privacy work

A form that collects an email — a waitlist, a newsletter box, a "which coach suits you" quiz — is not a
component to add: it needs the Clarity mask and a test pinning it, a privacy-policy change, a decision
about the conversion payload (**What is in the payload**), and it puts every conversion after it under
the question rule. The contract's `no-questions` fails a design with any form, input, choice or
editable element; `no-quiz` and `content.test.ts` keep the word "quiz" off the site. Nothing on the
page interrupts the visitor either: no timed pop-up or gate.

Records from the waitlist the site once ran may still be in Firestore (`wishlist2`). The privacy policy
and `/data-deletion` say so, because nothing here has deleted them.

### The header CTA is hidden until the hero's is gone

Each design has three store links: header, hero and closing section. **The page shows exactly one
download ask at any scroll position, never two and never none**: the header's shows only while no part
of the hero's or the closing section's is on screen. `useAskOnScreen` decides that by measuring the hero
and closing links' boxes against the header bar's bottom edge on scroll, resize and page-height changes;
scroll depth and intersection observers lag the layout and
were what let two asks show at once. Fade the header link with `opacity` only: a transition on
`visibility` keeps it visible beside the in-page ask for the length of the fade.

The header link stays **mounted** and hides with `visibility`, because a `justify-content:
space-between` header slides its nav sideways when a child unmounts. Since it stays in the DOM, it also
carries `aria-hidden` and `tabIndex={-1}`, so no keyboard or screen-reader user reaches a control
nobody can see. **Change one of the three and the other two change with it** — which is why they come
only from `headerCtaVisibility`. The contract's `header-cta` checks them at the top and far down the
page; that there is never a second ask or none in between is something only a browser shows, by
sampling every 10 px of scroll at 390, 820 and 1440 wide and counting visible `[data-cta]` links.

The legal pages differ: one download link, always visible, and the privacy policy's "a download link
was chosen" depends on it going through `AppStoreLink`.

## No coaching from the website

The site does not run the product: no coach to pick, no voice or text session, nothing that connects to
a coaching backend. An earlier in-browser demo did not work reliably and was deleted.

Each design's `#coaches` introduces Reed and Iris and **contains no link, and no button but `VoiceButton`**
(the contract's `coaches-ask-nothing`), which plays a coach's recorded line from the app and starts
nothing. Adding any other interactive element there is a decision, not a tidy-up.

## Legal pages

`src/components/LandingLegalShell.tsx` frames Terms, Privacy, Support and Data deletion with its own
neutral skip link, header and footer, styled by `src/styles/legal.css` (everything under `.legal-page`,
tokens included). It depends on no landing design, so changing the default cannot unset a legal page.
Pages pass plain semantic markup, not Tailwind utilities (`LandingLegalShell.test.tsx` checks):
`src/index.css` is a pre-compiled Tailwind build holding only some of them. `docs/styling.md` covers
the global stylesheets.

## Ad conversion tracking

**There is no Meta pixel on this site, and one must not be added back.** `fbevents.js` is
closed-source, runs with full DOM access, reports the URL and title of every page it loads on, collects
the text of what visitors click, and — with one checkbox in Events Manager, *Automatic Advanced
Matching* — scrapes form fields and sends them hashed. None of that is controllable from this repo, and
Meta can change it server-side without us deploying anything.

Conversions go over the Conversions API instead. The browser posts a trigger slug to
`/.netlify/functions/conversion`; the function looks up everything else and builds the payload. Meta
learns a conversion happened on a given ad click and nothing else about the site or the visitor.

| Trigger | Standard event | `value` | `Delirio*` twin | Fired from |
|---|---|---|---|---|
| `page_view` | `PageView` | — | **no** | `useLandingPageView`, via `LandingFrame`. `/` only |
| `store_click` | `Lead` | 4 | `DelirioStoreClick` | `AppStoreLink`, every store link on the site |

The table lives **on the server** (`TRIGGERS` in `conversion.mts`), so the public endpoint cannot be
told what a conversion is worth. A normal visit sends both triggers, in that order.

**`store_click` is where this site's funnel ends.** Everything after it — the install and what happens
in the app — is reported by the Meta SDK inside the iOS app, against the same dataset; do not try to
reconstruct any of it here. `Lead`
because that is what this honestly is: an intent signal from a web page, not an install. It is also the
only place a download intent is attributable to a creative.

**`page_view` is the deliberate exception.** No twin: `PageView` is unambiguous, and a twin would double
the noisiest row in the dataset. No `value`, and so no `currency`: a page load carries no intent. It is
model input, not a target — pointing an ad set at it buys traffic and nothing else — and it is the one
signal that survives Meta's health-and-wellness restrictions.

**`page_view` must never go through `recordQualifiedAction`.** That function's
`delirio:qualified-actions` storage decides `firstOfVisit` by its *length*, and the server sends `Lead`
only when that is true. A page view precedes every CTA, so sharing the key would mark `store_click`
not-first and `Lead` would silently stop — the twin climbing while the optimizable event sits at zero.
Hence the separate `delirio:page-view` key and the hard-coded `firstOfVisit: false`, pinned by
`conversionEvents.test.ts` and the contract's `conversions`.

### The rule that shapes the table

**No conversion may fire at or after a question about the visitor.** An event that only fires for
people who answered such a question discloses health through its *timing* — the payload need not carry
the answer, and renaming the event changes nothing, because the correlation is the disclosure. This is
the GoodRx/BetterHelp fact pattern, and Washington's My Health My Data Act carries a private right of
action. Nothing asks a question today; anything that asks the visitor about themselves inherits the
rule from the moment it is added. `conversionEvents.test.ts` pins `quiz_completed`,
`questionnaire_email_submitted` and the retired triggers as names the union must keep refusing.

- The trigger union has exactly one member. A second needs a reason beyond "we could measure it", and
  this rule is the first thing it has to clear. Cheap actions (scroll depth, section views) stay out.
- **`Lead` counts qualified visitors, not actions**: only the visit's first qualifying action gets it.
  With one trigger that is always true; the guard is what makes a second trigger safe.
- **Each trigger fires at most once per visit** (`sessionStorage`, under the two separate keys), so the
  hero link then the closing link is one `Lead`. Both events of a trigger share one `event_id`.
- `DelirioStoreClick` buys readable reporting, never velocity: an ad set counts only the event it
  optimizes on (about 50 a week to leave learning), and Meta has priors for `Lead`, none for our name.
- `value` is an intent score, not revenue. Do not compute ROAS from it.

### What is in the payload

`user_data`: IP, user-agent, and `fbc` — the ad click ID, rebuilt server-side as
`fb.1.<clickTime>.<fbclid>` from what `src/utils/attribution.ts` stored on the landing URL.
`custom_data`: the trigger, its `value`, the design, the five `utm_*` fields. **No email, no name, no
phone, no external ID, no page path, no title, no referrer.** `event_source_url` is the bare origin.

**Changing the payload means changing the privacy policy in the same PR.** Its "Advertising,
Attribution, and Tracking" section lists this payload and says no email is sent "in any form"; a
published policy that is false in a checkable way is the FTC Section 5 hook the GoodRx and BetterHelp
orders turned on. Re-adding a hashed email in particular is a decision with three problems to solve:
Meta normalises by trim and lowercase only (stripping Gmail dots or `+suffixes` silently matches
nothing); the endpoint is public behind an `Origin` check a `curl` forges, so the function would have
to verify the address against a real record; and the policy has to name the practice.

Attribution is captured in `main.tsx` before render and held for the tab, first touch winning:
react-router drops the query string on internal navigation. `npm run dev` and Jest log every conversion
as `[delirio-ads] <trigger>` and post nothing.

### Google Analytics 4 runs here

`src/modules/googleAnalytics` loads GA4 from `main.tsx` on every page, Google Signals and ad
personalization off. It measures page visits and, once per tab, an `app_store_handoff` event (source,
medium, campaign key) from `AppStoreLink`. It is intended — it measures organic-search and Google Ads
handoffs — and the privacy policy discloses it.

Its ID is the Firebase web config's `measurementId`, which `vite.config.ts` defines into the bundle as
`__FIREBASE_WEB_CONFIG__` (from the `FIREBASE_*` build variables in production; from the gitignored
`secrets/firebase.js` in dev when it exists), unless `VITE_GA4_MEASUREMENT_ID` overrides it. **So those
defines are live, not dead weight.** Without a valid `G-…` ID, GA4 does not load.

### Microsoft Clarity runs here

`src/modules/clarity` loads Clarity from `main.tsx` for every visitor, dev included — session replay
and heatmaps. It sends nothing to Meta. `src/services/organicMeasurement.ts` adds a coarse
`acquisition_channel` tag and, for organic-search visitors, an `organic_search_app_store_handoff`
event, never the URL, campaign or referrer. The project ID is committed in
`src/modules/clarity/config.ts`, so turning Clarity off needs a deploy. Because it is third-party code
with full DOM access:

- **The site has no form, text box or choice control, so replay has nothing a visitor typed or chose.**
  Clarity masks input *contents* only; an option's `name`, `value` and label are ordinary DOM that replay
  reconstructs. **Anything that asks the visitor a question needs `data-clarity-mask="True"` on its
  subtree root, plus a test pinning it** — nothing else would notice its absence.
- **The privacy policy's "Analytics on this website" paragraph** says there is nothing typeable to
  record. Adding an input makes that false in a checkable way.

## Environment variables

```
VITE_APP_STORE_URL         # Where store links point (default /app). Read in config/runtime.ts.
VITE_GA4_MEASUREMENT_ID    # Optional GA4 override.
VITE_CLARITY_PROJECT_ID    # Optional override for the committed Clarity ID. Unset in the Netlify build.
FIREBASE_*                 # API_KEY, AUTH_DOMAIN, PROJECT_ID, STORAGE_BUCKET, MESSAGING_SENDER_ID,
                           # APP_ID, MEASUREMENT_ID: Firebase web config (public), read by vite.config.ts
                           # for production builds, and in dev when secrets/firebase.js is absent.
FIREBASE_APPCHECK_SITE_KEY # Optional; see App Check below.
```

Ad reporting is configured **server-side only**, and the names are deliberately not `VITE_`-prefixed:

```
META_DATASET_ID            # Meta dataset (pixel) ID. Unset = the function reports nothing.
META_CAPI_ACCESS_TOKEN     # System-user token from Events Manager. A SECRET.
META_TEST_EVENT_CODE       # Optional. Routes events to Test Events. UNSET IN PRODUCTION.
```

All three are read in `conversion.mts` and never reach the bundle. **Never prefix any of them with
`VITE_`** — Vite inlines every `VITE_*` variable into client JavaScript, which would publish a token
that can write to the live dataset to anyone who opens devtools.

`META_TEST_EVENT_CODE` is the only way to watch an event arrive: Test Events shows nothing for events
without a code, so from the browser a working integration and a broken one look identical. Take the
`TEST…` code from that panel, set it, redeploy, exercise the flow, then **unset it and redeploy again**
— Meta excludes test events from attribution and optimization, so a code left in place reports nothing
while the function still answers `reported: true`. It logs `[delirio-ads] META_TEST_EVENT_CODE is set`
on every request and adds `test: true` to its response, because the failure is otherwise invisible.

## Assets

**Brand and coach art comes from the shared asset catalog, not from this repo.** Every such file is
recorded in `.delirio-assets.lock` — that file, not this one, is the list — and `delirio-assets check`
reports when the catalog has moved on (see the `delirio-assets` skill). Do not hand-edit those files or
paste a replacement in; re-fetch, or re-derive and `pin`.

- **`src/assets/kit/`** is what the designs draw from: coach figures (plain and as stickers), coach
  heads, real app captures and a short product loop. Import it only through its manifest,
  `src/assets/kit/index.ts` (every file's sizes and alt text); its `README.md` says what is there and
  what must not be shown side by side. `scripts/assets/build_kit.py` generates it — rebuild, do not
  edit. **App captures are not catalog assets**: the lockfile does not track them, nothing will say when
  a screen goes stale, and `src/assets/kit/captures/README.md` is their only record.
  Much of it is on no page: the prerender leaves out of `build/` every file nothing uses, and
  `test:seo` checks that.
- **The site's identity is the app icon's violet, `#6A3CCD`.** The favicons, `public/logo.png`
  (apple-touch-icon), `public/icon-512.png` (structured-data logo), `public/og-image.png` (social card)
  and the wordmark in `src/assets/brand/` are catalog-derived and pinned; `scripts/assets/` derives
  them. `public/faviocn.svg`, an older mark under a misspelt name, is pinned too.
- The monograms inlined in `public/app.html` and `public/404.html` are **hand copies** of the catalog
  mark, so those static pages paint without a second request. Nothing tracks them; update both by hand
  when the mark changes. `404.html` deliberately has no link to `/app`: it sits outside React and
  cannot attach the conversion a store link must carry.

## Non-obvious things

- **`netlify.toml` is not applied in production** (found 2026-08-04): rules declared there returned
  `200` instead of redirecting, and `/terms` and `/privacy` were broken for months. Redirects go in
  `public/_redirects`. `netlify dev` honours `netlify.toml` locally, so it will not reproduce this.
  Write-up and suspected cause in `docs/deployment.md`.
- **Firestore rules are a separate deploy from the site**, and a mismatch is silent. Netlify never
  publishes `firestore.rules`; that is `npx firebase-tools deploy --only firestore:rules --project
  delirio-480110`, and the file governs the whole Delirio project (`users`, `workouts`, entitlements,
  messaging locks). **Diff against the live rules in the console before every deploy** and reconcile
  rather than overwrite — it has drifted once already, missing `lockedMessagingFields()`. The website
  writes nothing to Firestore; its old `wishlist2` block is still in the file, and pruning it is a
  separate, deliberate deploy.
- **`src/services/firebaseClient.ts` has no importer**; it is kept as the project's Firebase bootstrap.
  **App Check** is wired into it but inert until `FIREBASE_APPCHECK_SITE_KEY` is set (it is not, in the
  Netlify build). If it is ever wanted, set the key and redeploy **before** enabling enforcement in the
  console — enabling it first denies every write instantly.
- **A new route** goes in `App.tsx`, the route lists in `scripts/prerender.mjs` and
  `scripts/test-seo.mjs`, and `src/config/seo.ts`; in `public/sitemap.xml` only if it is indexed.
- Shared UI is added only when it has a live consumer; do not keep speculative component libraries.

## Commands

```
npm run dev           # vite dev server on :3000
npm run build         # client build, server build, prerender → build/
npm run test:seo      # after build: the documents, the ?v= rewrites, robots and sitemap
npm run preview       # serve build/ (no _redirects: every ?v= takes the head-script path)
npm run typecheck     # tsc --noEmit (strict)
npm run lint          # eslint src
npm run format        # prettier --write src
npm test              # Jest + React Testing Library + jest-axe
npm run test:watch
npm run test:coverage
npm run test:master   # scripts/test-master.sh <suite>: all, jest, ui, contracts, msw, unit, types, lint, build, seo, quality
```

Jest covers behaviour, the contract and accessibility semantics. Layout, scrolling (the one-ask rule),
images, motion and contrast still need a browser.

## Verifying changes

Before reporting any code change as done:

1. `npm run typecheck` — must pass.
2. `npm run lint` — no new errors or warnings (see **Lint and test state**).
3. `npm test` — must pass. If routes, the head, `_redirects`, the prerender or a design changed, also
   `npm run build && npm run test:seo`.
4. **Browser-test the change.** Start `npm run dev` and use the `playwright-cli` skill
   (`.claude/skills/playwright-cli/`) to drive a real browser against `http://localhost:3000`. Visit the
   affected route (for a design that is not the default, `/?v=<id>`; the choice sticks for the tab),
   exercise the change end-to-end, and check `playwright-cli console` for new errors or warnings.
   Typecheck and lint confirm code correctness; only the browser confirms feature correctness. If you cannot exercise the flow in a browser, say so
   rather than claiming success. On a machine without Google Chrome installed, `playwright-cli open`
   needs `--browser chromium` (the owner's machine was one such on 2026-12-01).
5. **Test mobile first.** Most real traffic lands on a phone. Check every UI change at a phone viewport;
   desktop alone is not enough. Add a tablet width if the change touches a breakpoint:
   ```
   playwright-cli resize 390 844    # iPhone-class — REQUIRED for any UI change
   playwright-cli resize 1440 900   # desktop
   playwright-cli resize 820 1180   # iPad-class — when touching responsive breakpoints
   ```
   Watch for text overflow, tap targets under 44 px, horizontal scroll, content hidden behind the sticky
   header, collapsing section padding, images overlapping copy, and any scroll position with two
   download asks on screen, or none.

All `playwright-cli` output must land inside `.playwright-cli/` (gitignored). Auto-named files already
go there; screenshots and PDFs **must** be given the path, or they fall into the repo root:

```
playwright-cli screenshot --filename=.playwright-cli/hero.png
playwright-cli pdf --filename=.playwright-cli/page.pdf
```

When done, run `playwright-cli close` and stop the `vite` process you started. Don't reuse a stale
browser session across tasks; if `playwright-cli` says "browser is not open", start fresh with
`playwright-cli open <url>`.

## Lint and test state

`npm run lint`: **0 errors, 2 warnings** — `react-hooks/set-state-in-effect` in
`src/components/landing/AppStoreLink.tsx`, and an unused eslint-disable directive in
`src/modules/clarity/clarity.ts`. Don't add to that count without reason.

`npm test`: all pass. Of 20 suites, **one skips itself**: `src/test/firebaseCredentials.msw.test.ts`
needs the gitignored `secrets/firebase.js`. `npm run build && npm run test:seo` pass.
