import { DEFAULT_LANDING_VARIANT } from '../config/experiment';
import { useLandingVariant } from '../hooks/useLandingVariant';
import { LandingFrame } from '../landing/LandingFrame';
import { DefaultLandingPage, landingPageFor } from '../variants/registry';

/**
 * `/`: renders the landing design this visit is assigned (`?v=<id>`, remembered
 * for the tab; see `config/experiment`). The designs live in `src/variants`.
 *
 * A non-default design that fails to load falls back to the default page
 * rather than leaving the visitor on a blank one.
 */
export default function Landing() {
  const variant = useLandingVariant();
  return (
    <LandingFrame
      variant={variant}
      Page={landingPageFor(variant)}
      Fallback={variant === DEFAULT_LANDING_VARIANT ? undefined : DefaultLandingPage}
    />
  );
}
