import { useEffect } from 'react';
import { recordPageView } from '../services/conversionEvents';

/**
 * Reports that the landing page was seen: once per visit, on mount.
 *
 * Not a conversion and not a CTA — it is what tells Meta the visitors who
 * *didn't* convert exist, which is the bulk of what its optimizer runs on. It
 * goes through `recordPageView` and **never** through `recordQualifiedAction`:
 * that function's storage decides `firstOfVisit` by its length, so a page view
 * recorded there would mark every later `store_click` as not-first and the
 * standard `Lead` would silently stop reporting. See `conversionEvents`.
 *
 * `LandingFrame` calls this for every design, so a design does not.
 */
export function useLandingPageView(): void {
  useEffect(() => {
    recordPageView();
  }, []);
}
