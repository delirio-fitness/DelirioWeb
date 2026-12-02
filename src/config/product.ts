import { APP_STORE_URL_OVERRIDE } from './runtime';

// Site-relative on purpose: on delirio.fit this resolves to https://delirio.fit/app,
// and on a Netlify deploy preview it stays on the preview domain. The /app rewrite
// lives in `public/_redirects` — NOT `netlify.toml`, which production ignores — and
// serves `public/app.html`, the interstitial that holds the real Apple URL.
//
// Reach it through `AppStoreLink`, never by pasting this constant into an `<a>`:
// the component is what attaches the `store_click` conversion.
export const APP_STORE_URL = APP_STORE_URL_OVERRIDE || '/app';

// Delirio Plus prices on the US storefront, in US dollars. These are the only
// price figures in the site: the landing page, the FAQ, the FAQ structured data
// and the Terms all read them (the copy goes through `src/content/pricing.ts`).
//
// The founding rate is what the app sells. The standard (list) rate is what the
// app shows beside it, and the site states it in a plain sentence, never as a
// strikethrough or a "save" figure. Both pairs must match App Store Connect.
//
// This module is not mocked in Jest, so a test that asserts a price asserts the
// real one: the environment read lives in `./runtime`, which is.
export const FOUNDING_MONTHLY_PRICE_USD = 4.99;
export const FOUNDING_YEARLY_PRICE_USD = 29.99;
export const LIST_MONTHLY_PRICE_USD = 29.99;
export const LIST_YEARLY_PRICE_USD = 179.99;
