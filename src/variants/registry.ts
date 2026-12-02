import { lazy, type ComponentType } from 'react';
import { DEFAULT_LANDING_VARIANT, type LandingVariant } from '../config/experiment';

// The default design, imported eagerly: it is in the main bundle, its CSS is
// in the stylesheet `index.html` links, it renders without waiting, and it is
// what the build prerenders. This import must name the design
// `DEFAULT_LANDING_VARIANT` (src/config/experiment.ts) names; `registry.test.tsx`
// fails until it does.
import DefaultLandingPage from './classic/Page';

/**
 * Every design, loaded on demand. Vite splits each into its own chunk (JS and
 * CSS), so a visitor to the default design never downloads the others.
 *
 * The default's entry here is never used — `landingPageFor` returns the eager
 * import for it — but listing every design keeps this table unchanged when the
 * default moves. Vite notes at build time that the default's dynamic import
 * cannot be split out; that note is expected.
 */
const lazyPages: Record<LandingVariant, ComponentType> = {
  classic: lazy(() => import('./classic/Page')),
  sticker: lazy(() => import('./sticker/Page')),
  screen: lazy(() => import('./screen/Page')),
  thread: lazy(() => import('./thread/Page')),
};

export { DefaultLandingPage };

/** The page component for a cell: the eager default, or a lazy design. */
export function landingPageFor(variant: LandingVariant): ComponentType {
  return variant === DEFAULT_LANDING_VARIANT ? DefaultLandingPage : lazyPages[variant];
}
