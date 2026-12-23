# Deployment

## Netlify

- Build command: `npm run build` (Vite client build, server build of `src/entry-server.tsx`, then
  `scripts/prerender.mjs`). Publish directory: `build/`.
- The build prerenders the five routes and writes `build/landing/<id>.html` for every landing design,
  then deletes from `build/assets/` the kit images that no document, script or stylesheet names.
- **All redirect and rewrite rules live in `public/_redirects`**, which Vite copies to
  `build/_redirects`. They do **not** live in `netlify.toml` — read "netlify.toml is not applied" below
  before you move or add any.
- Rules apply in file order and the first match wins. There is no SPA catch-all: public routes are
  prerendered, and an unknown URL must stay a genuine 404 (`public/404.html`) rather than a soft-404
  landing shell. If a catch-all is ever added it must stay last.
- `public/_headers` sets `nosniff`, a referrer policy, a `Permissions-Policy` that denies camera,
  microphone and geolocation, and long-lived caching for `/assets/*`.
- `netlify/functions/conversion.mts` is the only function. Its environment variables are in
  `CLAUDE.md` (**Environment variables**).

### netlify.toml is not applied

As found on 2026-08-04, the production site ignores `netlify.toml`: redirect rules declared there
returned `200` instead of redirecting. (At the time that `200` was the SPA catch-all, which no longer
exists.)

This is not rule precedence. Serving `build/` locally with an identical `_redirects` present,
`netlify.toml` won and its rules fired correctly:

```
npx netlify-cli dev --offline --dir build --port 8899
curl -sI http://localhost:8899/app     # honours netlify.toml locally
curl -sI https://delirio.fit/app       # ignored it in production
```

So `netlify dev` **cannot** confirm that a `netlify.toml` rule works in production. Verify against
the deployed site.

`/terms` and `/privacy` were declared in `netlify.toml` in commit `2fbd77ac` and never worked in
production; it surfaced when `/app` failed the same way. Deploys themselves were healthy; only this
file was ignored.

**Suspected cause, unconfirmed:** a stale **base directory** in the site's Netlify build settings
(Site configuration → Build & deploy → Build settings). Netlify reads `netlify.toml` from the base
directory, so a base directory other than the repository root silently ignores the root file.
Confirming this requires the Netlify UI.

`netlify.toml` now holds only `[functions] directory = "netlify/functions"`. That is also Netlify's
default functions directory, so the conversion function should not depend on the file being read —
but that is Netlify's documented behaviour, not something verified here; the release checklist below
checks the function answers. Custom headers, build plugins and edge functions declared in
`netlify.toml` would fail the same silent way as the redirects did. Fix the root cause before relying
on that file for anything.

### /app — the branded download link

`https://delirio.fit/app` is the acquisition link. Use it anywhere the raw App Store URL would
otherwise be pasted: bio links, ads, QR codes, email.

It is a `200` rewrite to `public/app.html`, not a `302` straight to Apple. On iOS the OS intercepts an
`apps.apple.com` navigation to open the App Store app and cancels it in the browser, so with a bare
`302` the tab never rendered anything, and switching back showed a white page. `app.html` paints
first, hands off with `location.replace` after two animation frames, and sends the tab to `/` when the
visitor comes back.

- **The App Store URL lives in `public/app.html`** — the `<a id="store">` href, the `STORE` constant,
  and the `<noscript>` meta-refresh — plus `downloadUrl` in the structured data in
  `src/config/seo.ts`. `APP_STORE_URL` in `src/config/product.ts` is just `/app`.
- **Query strings are forwarded untouched.** A full App Store Connect link,
  `/app?pt=…&ct=…&mt=8`, reaches Apple as is; so does anything else (`/app?src=tiktok`), though Apple
  reports only its own `pt`/`ct`/`mt` campaign parameters.
- **`/app/<campaign token>`** (e.g. `/app/iris`) is the short form handed out in bios. `app.html`
  expands it with a hardcoded `PROVIDER_TOKEN` — Apple's provider token is fixed per developer account
  and is not a secret — into `?pt=<provider>&ct=<token>&mt=8`. The path match requires the slash
  (`/^\/app\/(.+)$/`) so a direct hit on `/app.html` itself, which Netlify serves as a literal static
  file matching neither rule, cannot be misread as a token.
- On the site, `AppStoreLink` turns a first-touch `utm_campaign` that is a valid token
  (`src/config/appStoreCampaigns.ts`) into `/app/<campaign>`, so Google Ads campaigns reach App Store
  Connect without a code change per campaign.
- **A campaign token must exist in App Store Connect before the link is used.** Results live in App
  Store Connect → Analytics → Campaigns; a new campaign needs 5 first-time downloads and up to 24 hours
  before it shows data.
- The handoff depends on JavaScript. The `<noscript>` fallback goes to the bare Apple URL, so a visitor
  with JavaScript disabled loses attribution — accepted, since that is essentially never true in the
  browsers these links are opened in.
- Keep `app.html` self-contained. It must paint before it hands off, so it must not wait on a
  stylesheet, a webfont, or the app bundle. Its monogram is a hand copy of the catalog mark.

## Landing designs on a deploy preview

`/?v=<id>` is served `build/landing/<id>.html` by one rule per design in `_redirects`
(`/  v=<id>  /landing/<id>.html  200!`). With one design, its document and `/` are the same page, so only
checks 3, 4 and 6 can fail; do 1, 2 and 5 when a second design is added, with its id. Nothing local runs those rules — `npm run dev` and `vite
preview` serve `/` for every `?v=` and fall back to the head script — so check them on a deploy
preview before the change reaches production:

1. Each design is served its own document:
   ```
   curl -s 'https://<preview>/?v=<id>' | grep -o 'data-landing-variant="[a-z]*"' | head -1
   ```
   prints `data-landing-variant="<id>"`.
2. Ad parameters do not stop the match: the same request with
   `&fbclid=test&utm_source=facebook&utm_campaign=x` appended still prints `<id>`. Netlify's
   documentation suggests extra parameters might prevent a match; its own matcher library says they do
   not. If it prints `sticker`, ad visits fall back to the hide-and-replace path and extra rule lines
   are needed.
3. `/?v=nonsense`, bare `/` and every retired id (`a`, `b`, `c`, `classic`, `screen`, `thread`, `duo`,
   `sheet`) print `sticker`, with status 200.
4. Each of those responses has exactly one `<link rel="canonical" href="https://delirio.fit/">`.
5. In a phone browser, `/?v=<id>` requests none of the default page's images and paints at once.
6. `/app` and `/app/iris` still hand off, `/terms` 301s, and an unknown path 404s.

## Release checklist

- Run `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` and `npm run test:seo`.
- **Verify redirects against the deployed site, not `netlify dev`** — see above. Check `/app`,
  `/app/<token>`, `/terms`, `/privacy`, and the retired SEO-guide paths (`/ai-fitness-coach`,
  `/adaptive-workout-planner`, `/voice-workout-coach`, `/workout-form-feedback`), which 301 to landing
  anchors.
- On a real iPhone, confirm `/app` opens the App Store and that returning to the browser shows the
  landing page rather than a blank tab.
- Verify `/`, `/support`, `/terms-of-service`, `/privacy-policy` and `/data-deletion`, and the
  deploy-preview checks for the landing designs above.
- Verify `/robots.txt` and `/sitemap.xml` on the deployed site, and confirm a made-up path returns 404.
- Confirm the conversion function is deployed without reporting anything:
  `curl -sI https://delirio.fit/.netlify/functions/conversion` answers `405` with `allow: POST`. (A
  POST with a real trigger would report a real conversion to Meta.)
- Confirm every store link on the page points at `/app` (or `/app/<campaign>` on a visit with a valid
  `utm_campaign`) and that `/app` reaches the live listing.
- Check 390×844, 820×1180, 1440×900 and 320 px reflow, scrolling each design top to bottom for a
  position with two download asks on screen, or none.
