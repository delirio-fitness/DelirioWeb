import { useEffect } from 'react';

/**
 * Lands a visitor on the `#section` their URL names, after render and again
 * after `load`.
 *
 * A hash that arrives with the document — `#coaches` from a legal page's nav, or
 * one of the retired SEO URLs `public/_redirects` sends to `/#faq` — is resolved
 * by the browser before React has rendered, so the target may not exist yet and
 * the jump is silently dropped. This repeats it once the section is in the DOM,
 * and again after `load`, because a late image can move the target out from
 * under the first jump. Once the visitor has scrolled for themselves, it stops
 * moving the page.
 *
 * A hash with no matching element (`#wishlist`, from a link that predates the
 * waitlist being scrapped) resolves to nothing and leaves the visitor at the
 * top of the page, which is where a download CTA is anyway.
 *
 * `LandingFrame` calls this for every design, after the design has committed,
 * so a design does not.
 */
export function useSectionHashJump(): void {
  useEffect(() => {
    let targetId: string;
    try {
      targetId = decodeURIComponent(window.location.hash.slice(1));
    } catch {
      return; // A malformed escape names no section.
    }
    if (!targetId) return;

    let landedAt: number | null = null;
    const jump = () => {
      if (landedAt !== null && Math.abs(window.scrollY - landedAt) > 2) return;
      document.getElementById(targetId)?.scrollIntoView({ behavior: 'instant', block: 'start' });
      landedAt = window.scrollY;
    };
    const frame = window.requestAnimationFrame(jump);
    window.addEventListener('load', jump);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('load', jump);
    };
  }, []);
}
