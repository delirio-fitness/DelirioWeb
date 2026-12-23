# Landing designs

Each directory here is one complete design of the landing page `/`, selected by `?v=<id>`:

| id | What it is |
|---|---|
| `sticker` | Violet-and-cream, matching the App Store page's sticker look. **The default**, and what the build prerenders into `/`. |
| `duo` | A page hosted by one coach, who speaks its headlines. Tapping the other coach hands the whole page over: colour, shapes, lettering, screens, lines and voice. Opt-in. |
| `sheet` | The whole product as one sheet of stickers, about five phone screens long. Stickers peel, and can be picked up and thrown. Opt-in. |

The ids are fixed in `src/config/experiment.ts`; `registry.ts` maps them to pages. A visitor keeps the
design they arrived on for the rest of the tab, and any id not in that list (including the retired
`a`, `b`, `c`, `classic`, `screen` and `thread`) gets the default.

## The rules

1. **Everything a design needs lives in its directory**: `Page.tsx`, its sections, its stylesheet(s),
   its fonts, its images if they are its own, and its tests. A design edits nothing outside it.
2. **CSS is scoped under one root class with one prefix.** The page's root element has the class
   `<id>-page` (`sticker-page`). Every selector starts with `.<id>-page`; every class and keyframes
   name the design uses starts with `<id>-`; every `@font-face` family names the design
   (`"Sticker Grotesk"`). So two designs can never style each other, and neither can leak into the
   legal pages, which have their own frame and stylesheet (`src/styles/legal.css`). No `:root`, `html` or `body` rules — set
   `scroll-margin-top` on your sections instead of `scroll-padding` on `html`.
3. **No third-party requests.** No `@import`, no remote `url()`, no font CDN, no remote URL in the
   source at all: fonts are `woff2` files in the directory, and outbound links (social accounts) come
   from `src/content`. (Clarity and GA4 already run site-wide; a design adds nothing.)
4. **Imports come from four places only**:
   - `src/content` — every word, price and fact the page states. Prices are never typed out. A design's
     own strings are labels and lines the coaches say, and those have to be true of the app: **no
     "example" or "sample" caption, condition or availability note goes beside them** (the owner's
     decision, 2026-12-22).
   - `src/landing` — `AppStoreLink` (the only way to the store) and the shared hooks below.
   - `src/assets/kit` — the asset kit's manifest: coach figures (plain and sticker), heads, real app
     captures and the product loop, each with its dimensions and alt text. Its README lists what
     exists and what must not be shown side by side.
   - static assets (images, video, fonts) anywhere under `src/`, and `react`, `react-router-dom`,
     `lucide-react`.

   Not `src/components/*` (the legal pages, and the store link `src/landing` re-exports), not
   `src/config/*`, not `src/services/*`, not another design.
5. **The design draws its own header, footer and FAQ.** Nothing visual is shared.

Two global stylesheets load on every page, yours included: `src/index.css` (Tailwind's preflight:
headings at body size, no list bullets, zeroed margins) and `src/styles/base.css`
(`html { scroll-behavior: smooth; scroll-padding-top: 64px }` and zero margins on `html`, `body`,
`#root`, and nothing else). Style from that baseline rather than expecting browser defaults.

`rules.test.ts` checks rules 2–4 against the source of every design.

## What a design must export

`src/variants/<id>/Page.tsx` with a **default export**: a component that takes no props and renders the
whole page, with a single root element carrying `className="<id>-page"`. It is loaded with
`React.lazy`, so the default export is required.

`LandingFrame` (`src/landing/LandingFrame.tsx`) renders it, inside a `display: contents` wrapper that
carries `data-landing-variant`, and does two things for every design, so a design must **not** do
them itself:

- reports the page view once per visit (`recordPageView`, never `recordQualifiedAction`);
- jumps to the `#section` in the URL once the page has rendered, and again after `load`.

## Shared behaviour (`src/landing`)

```ts
import { AppStoreLink, useAskOnScreen, usePastHeroCta, headerCtaVisibility } from '../../landing';

AppStoreLink(props: { children; className?; label?; tabIndex?; style?; 'aria-hidden'? }): JSX.Element
useAskOnScreen(bar, hero, closing): boolean | null  // any part of an in-page ask below the header bar; null without layout
usePastHeroCta(fraction = 0.5): boolean    // scrolled past fraction × viewport height
headerCtaVisibility(visible: boolean): { 'aria-hidden'?: true; tabIndex?: -1; style?: { visibility: 'hidden' } }
```

The header's download link shows exactly while no in-page download ask (the hero's, the closing
section's) has any part on screen below the header, so the page never shows two download asks and
never none. `useAskOnScreen` measures that; where it returns `null` (no layout, as in jsdom), fall back
to `usePastHeroCta`:

```tsx
const pastHeroCta = usePastHeroCta(0.6); // the fallback: pass where your hero's button has gone
const askOnScreen = useAskOnScreen(headerBarRef, heroAskRef, closingAskRef); // wrappers around one AppStoreLink each
const showHeaderCta = askOnScreen === null ? pastHeroCta : !askOnScreen;
<AppStoreLink className="sticker-header-cta" {...headerCtaVisibility(showHeaderCta)}>Download</AppStoreLink>
```

Keep it mounted; style the hidden state with `.sticker-page .sticker-header-cta[aria-hidden='true']`.
Fade it with `opacity` only: a transition on `visibility` keeps the link visible for the length of the
fade, beside the in-page ask that replaced it.

## The contract

`src/variants/<id>/Page.test.tsx`:

```tsx
import { describeLandingContract } from '../../landing/contract';
import Page from './Page';

describeLandingContract('sticker', Page);
```

It renders the page through `LandingFrame` and fails if the design breaks a site rule: store links
not through `AppStoreLink`; more than one `store_click` or page view per visit; any form, input, choice
or editable element; the word "quiz"; a missing `#product`, `#how-it-works`, `#coaches`, `#pricing`,
`#faq` or `<main id="main-content">`; a skip link that is not the first focusable element; anything but
one `h1` and unbroken heading levels; a header download link that is not hidden by all three props
until the hero is scrolled past; a button or link in `#coaches`; a missing founding or standard price,
or any dollar figure not derived from the price constants; an FAQ question or answer not
in the document without interaction (use `<details>`, not click-to-mount); SMS, WhatsApp, pose
estimation, "free trial" or switching coaches; a condition, availability note or "example" caption
outside the FAQ; an image without alt text or an explicit decorative
marking; any `jest-axe` violation; a root element without `<id>-page`. Add your own tests beside it.

## Previewing

`npm run dev`, then `http://localhost:3000/?v=duo` (or `sheet`). The choice sticks for the tab;
`?v=sticker` goes back to the default.

## How a design is served

The build prerenders the default into `/` (`build/index.html`) and every design, the default included,
into a document of its own, `build/landing/<id>.html`, with `/`'s SEO head and canonical URL
(`scripts/prerender.mjs`). On Netlify, `public/_redirects` serves that document for `/?v=<id>`, so a
visit sent to a design paints that design's markup and fetches its images, not the default's. Its CSS
is linked and its chunk modulepreloaded from the document's head, and `main.tsx` waits for the chunk
before the first render, so the prerendered page stays up until React replaces it with the same page.

Anywhere the rewrite does not run (`npm run dev`, `vite preview`, or a rule that does not apply), `/`
is served for every `?v=`; its head script sees the visit is assigned another design and hides the
page until the app has rendered the right one. The same happens on `/` for a tab that remembers a
design. `npm run test:seo` checks every document and that `_redirects` has one line per design.

## Changing the default

`DEFAULT_LANDING_VARIANT` in `src/config/experiment.ts`, plus the eager import in `registry.ts`, which
must name the same design (`registry.test.tsx` fails until it does). Nothing else: the prerender, the
head script and `npm run test:seo` follow the constant. The tests that prove a `?v=` was read pin an
opt-in design rather than the default (asking for the default and getting it proves nothing), so they
name designs explicitly; when the default moves, move them off it.
