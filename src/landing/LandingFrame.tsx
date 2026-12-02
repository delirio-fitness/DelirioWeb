import { Component, Suspense, useEffect, useLayoutEffect, type ComponentType, type ReactNode } from 'react';
import { LANDING_PENDING_ATTRIBUTE, type LandingVariant } from '../config/experiment';
import { useLandingPageView } from './useLandingPageView';
import { useSectionHashJump } from './useSectionHashJump';

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * What every design gets without asking: the page view and the hash jump.
 *
 * Rendered as the design's sibling inside the same `Suspense` boundary, so for a
 * lazily loaded design both run in the commit that first shows it — the hash
 * jump then finds its target, and a design that never arrives reports nothing.
 */
function LandingEffects() {
  useLandingPageView();
  useSectionHashJump();
  return null;
}

/**
 * Renders `fallback` instead of a design that failed to load — a chunk that
 * 404s after a deploy, say — so the visitor gets the default page rather than a
 * blank one. Only the production switch passes a fallback; the contract tests
 * render without one, so a design that throws fails its tests.
 */
class FallbackOnError extends Component<{ fallback?: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed && this.props.fallback !== undefined) return this.props.fallback;
    return this.props.children;
  }
}

/**
 * The page root every landing design is rendered inside, in production (from
 * `src/pages/Landing.tsx`) and in the contract tests alike.
 *
 * - Carries `data-landing-variant`, which is where ad tracking and session
 *   replay read the assignment from. It is `display: contents`, so it adds no
 *   box and the design's own root lays out as if it were the page's.
 * - Reports the page view and lands on `#section` once the design is in the DOM.
 * - Waits for a lazily loaded design with nothing on screen (`fallback={null}`):
 *   a brief blank is acceptable, showing another design first is not. In
 *   production `main.tsx` preloads the design, so this is rarely reached.
 * - Clears the prerendered document's pending flag (see
 *   `landingPendingHeadMarkup`) on its first commit, which is when React has
 *   replaced the prerendered markup.
 */
export function LandingFrame({
  variant,
  Page,
  Fallback,
}: {
  variant: LandingVariant;
  Page: ComponentType;
  /** Rendered if `Page` fails to load or render. Production only. */
  Fallback?: ComponentType;
}) {
  useIsomorphicLayoutEffect(() => {
    document.documentElement.removeAttribute(LANDING_PENDING_ATTRIBUTE);
  }, []);

  return (
    <div data-landing-variant={variant} style={{ display: 'contents' }}>
      <FallbackOnError
        fallback={Fallback ? (
          <>
            <Fallback />
            <LandingEffects />
          </>
        ) : undefined}
      >
        <Suspense fallback={null}>
          <Page />
          <LandingEffects />
        </Suspense>
      </FallbackOnError>
    </div>
  );
}
