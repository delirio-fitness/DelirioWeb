import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { publishLandingVariant, resolveLandingVariant, type LandingVariant } from '../config/experiment';

/**
 * Resolves the landing experiment cell once per mount. Holding it in state
 * keeps the visitor on the design they landed on for the whole visit.
 *
 * In the browser the cell comes from the page's own URL and the tab's session
 * store. The build's prerender has neither, so there it comes from the URL the
 * router is rendering (`/?v=screen` for `build/landing/screen.html`; see
 * `scripts/prerender.mjs`).
 */
export function useLandingVariant(): LandingVariant {
  const { search } = useLocation();
  const [variant] = useState(() => resolveLandingVariant(typeof window === 'undefined' ? search : undefined));

  useEffect(() => {
    publishLandingVariant(variant);
  }, [variant]);

  return variant;
}
