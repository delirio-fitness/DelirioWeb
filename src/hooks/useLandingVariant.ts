import { useEffect, useState } from 'react';
import { publishLandingVariant, resolveLandingVariant, type LandingVariant } from '../config/experiment';

/**
 * Resolves the landing experiment cell once per mount. Holding it in state
 * keeps the visitor on the design they landed on for the whole visit.
 */
export function useLandingVariant(): LandingVariant {
  const [variant] = useState(() => resolveLandingVariant());

  useEffect(() => {
    publishLandingVariant(variant);
  }, [variant]);

  return variant;
}
