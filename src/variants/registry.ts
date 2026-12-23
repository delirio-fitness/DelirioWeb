import { lazy, type ComponentType } from 'react';
import { DEFAULT_LANDING_VARIANT, type LandingVariant } from '../config/experiment';

// The default design, imported eagerly: it is in the main bundle, its CSS is
// in the stylesheet `index.html` links, it renders without waiting, and it is
// what the build prerenders into `/`. This import must name the design
// `DEFAULT_LANDING_VARIANT` (src/config/experiment.ts) names; `registry.test.tsx`
// fails until it does.
import DefaultLandingPage from './sticker/Page';

type PageModule = { default: ComponentType };

/**
 * Every design, loaded on demand. Vite splits each into its own chunk (JS and
 * CSS), so a visitor to the default design never downloads the others.
 *
 * The default's entry here is never used — `landingPageFor` returns the eager
 * import for it — but listing every design keeps this table unchanged when the
 * default moves. Vite notes at build time that the default's dynamic import
 * cannot be split out; that note is expected.
 */
const loaders: Record<LandingVariant, () => Promise<PageModule>> = {
  sticker: () => import('./sticker/Page'),
};

const lazyPages: Record<LandingVariant, ComponentType> = {
  sticker: lazy(loaders.sticker),
};

/** A function, not an inline comparison, which with one design listed would narrow every other to `never`. */
const isDefault = (variant: LandingVariant): boolean => variant === DEFAULT_LANDING_VARIANT;

/** Designs whose chunk `preloadLandingPage` has already fetched. */
const loadedPages: Partial<Record<LandingVariant, ComponentType>> = {};

export { DefaultLandingPage };

/**
 * Fetches a design's chunk before the first render, so `landingPageFor` can
 * hand back the component itself rather than a lazy one that renders nothing
 * for a moment. `main.tsx` waits on it before rendering `/`, which keeps a
 * prerendered page on screen until its replacement is ready instead of
 * blanking it; the build's prerender waits on it so a non-default design
 * renders into its own document. Rejects if the chunk cannot load; the lazy
 * path (and `LandingFrame`'s fallback to the default) still applies then.
 */
export async function preloadLandingPage(variant: LandingVariant): Promise<void> {
  if (isDefault(variant) || loadedPages[variant]) return;
  loadedPages[variant] = (await loaders[variant]()).default;
}

/** The page component for a cell: the eager default, a preloaded design, or a lazy one. */
export function landingPageFor(variant: LandingVariant): ComponentType {
  if (isDefault(variant)) return DefaultLandingPage;
  return loadedPages[variant] ?? lazyPages[variant];
}
