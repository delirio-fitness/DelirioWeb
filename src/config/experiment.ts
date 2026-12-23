/**
 * Landing page experiment: which whole page design `/` renders.
 *
 * Each cell is a complete page under `src/variants/<id>/`, picked by `?v=<id>`:
 *
 * - `sticker` — violet and cream, the App Store page's look. **This is what an
 *   untagged visit gets**, and what the build prerenders into `/`.
 *
 * It is the only design today. Everything here works for any number of them;
 * CLAUDE.md, "To add a design", lists the few lines another one takes.
 *
 * The cells used to be letters (`a`, `b`, before that `c`) choosing between two
 * heroes on the same page, and then included `classic`, the page the redesign
 * replaced, and `screen`, `thread`, `duo` and `sheet`, four of its designs
 * (docs/retired-designs.md). **Nothing ever ran on them** — no ad pointed here
 * and no `landing_*` figure exists in Events Manager — so they were free to
 * retire. A stale link to any of them, or a tab that remembers one, gets the
 * default rather than nothing, and so does any other value this file does not
 * list.
 *
 * Every fallback goes through `DEFAULT_LANDING_VARIANT`, never a literal, so
 * changing the default is that one constant (plus the eager import in
 * `src/variants/registry.ts`, which a test holds to it).
 *
 * The resolved cell is published on `window.delirioLandingVariant`, mirrored
 * onto `data-landing-variant` on the page root, and sent with every conversion
 * as `variant` (the function reports it to Meta as `content_category:
 * landing_<id>`), so ad tracking can segment by design without re-deriving the
 * assignment.
 */
export const LANDING_VARIANTS = ['sticker'] as const;

export type LandingVariant = (typeof LANDING_VARIANTS)[number];

/**
 * The design an untagged visit gets, that every unrecognised `?v=` lands on, and
 * that the build prerenders into `build/index.html`.
 *
 * **Changing the default design starts here.** `src/variants/registry.ts`
 * imports this design eagerly and the rest lazily; `registry.test.tsx` fails
 * until that import names the same design.
 */
export const DEFAULT_LANDING_VARIANT: LandingVariant = 'sticker';

export const LANDING_VARIANT_QUERY_PARAM = 'v';

export const LANDING_VARIANT_STORAGE_KEY = 'delirio:landing-variant';

/**
 * Set on `<html>` by the prerendered page's inline head script while a
 * non-default design is on its way, so the prerendered default never flashes
 * in front of it. `LandingFrame` clears it on its first commit.
 */
export const LANDING_PENDING_ATTRIBUTE = 'data-landing-pending';

export function isLandingVariant(value: unknown): value is LandingVariant {
  return typeof value === 'string' && (LANDING_VARIANTS as readonly string[]).includes(value);
}

function readStoredVariant(): LandingVariant | null {
  if (typeof window === 'undefined') return null;
  try {
    const stored = window.sessionStorage.getItem(LANDING_VARIANT_STORAGE_KEY);
    return isLandingVariant(stored) ? stored : null;
  } catch {
    // Private-mode storage denial costs us the cell on internal navigation only.
    return null;
  }
}

function persistVariant(variant: LandingVariant): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(LANDING_VARIANT_STORAGE_KEY, variant);
  } catch {
    // See readStoredVariant: an unavailable store is not worth failing a render.
  }
}

/**
 * Resolves the cell for this visit. An explicit `?v=` wins and is remembered for
 * the tab, so a visitor who reads the privacy policy and comes back to `/` stays
 * in the cell the ad sent them to instead of falling back to the default. One
 * that names no design (retired, misspelt, empty) means the default, whatever
 * the tab remembers, and that is remembered in the same way.
 */
export function resolveLandingVariant(search?: string): LandingVariant {
  const requested = new URLSearchParams(search ?? (typeof window === 'undefined' ? '' : window.location.search)).get(LANDING_VARIANT_QUERY_PARAM);
  if (requested === null) return readStoredVariant() ?? DEFAULT_LANDING_VARIANT;
  const variant = isLandingVariant(requested) ? requested : DEFAULT_LANDING_VARIANT;
  persistVariant(variant);
  return variant;
}

export function publishLandingVariant(variant: LandingVariant): void {
  if (typeof window === 'undefined') return;
  window.delirioLandingVariant = variant;
}

/** How long the pending page may stay hidden if the app never boots. */
const PENDING_TIMEOUT_MS = 6000;

/**
 * The `<head>` markup `scripts/prerender.mjs` puts into every prerendered
 * landing document: `/` itself, which is the default design, and
 * `/landing/<id>.html`, one per design, which Netlify serves for `/?v=<id>`
 * (`public/_redirects`).
 *
 * The browser paints a prerendered document before any JavaScript runs. When
 * the visit resolves to a design other than the one the document holds — `/`
 * for a visitor whose tab remembers another design, or any `?v=` the rewrite
 * did not catch (`vite dev`, `vite preview`, a rule that did not apply) — that
 * would show one page and then swap it for another. This blocking inline script
 * repeats `resolveLandingVariant`'s decision (without persisting anything) and,
 * when it differs from `documentVariant`, hides `#root` until React's first
 * commit replaces the prerendered markup: a brief blank instead of a flash of
 * the wrong page.
 *
 * If the app never boots, the attribute comes off after a timeout so the
 * visitor still gets the prerendered page and its working download links.
 * A test runs this script against `resolveLandingVariant` to keep them agreeing.
 */
export function landingPendingHeadMarkup(documentVariant: LandingVariant = DEFAULT_LANDING_VARIANT): string {
  const config = JSON.stringify({
    ids: LANDING_VARIANTS,
    fallback: DEFAULT_LANDING_VARIANT,
    doc: documentVariant,
    param: LANDING_VARIANT_QUERY_PARAM,
    key: LANDING_VARIANT_STORAGE_KEY,
    attr: LANDING_PENDING_ATTRIBUTE,
    timeout: PENDING_TIMEOUT_MS,
  });
  const script = `(function(c){try{var v=new URLSearchParams(location.search).get(c.param);if(v===null)try{v=sessionStorage.getItem(c.key)}catch(e){}if(c.ids.indexOf(v)<0)v=c.fallback;if(v===c.doc)return;var r=document.documentElement;r.setAttribute(c.attr,'');setTimeout(function(){r.removeAttribute(c.attr)},c.timeout)}catch(e){}})(${config});`;
  return `<style>html[${LANDING_PENDING_ATTRIBUTE}] #root{visibility:hidden}</style>\n<script>${script}</script>`;
}

declare global {
  interface Window {
    delirioLandingVariant?: LandingVariant;
  }
}
