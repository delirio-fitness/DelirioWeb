import { useEffect, type RefObject } from 'react';

/**
 * Stickers below the first screen slap on as they scroll into view.
 *
 * They are taken off only here, in the browser, once each is known to be off screen: the prerendered
 * page, a reader without JavaScript or IntersectionObserver, and one who asked for less motion all have
 * every sticker in place from the start. The first screen's own entrance is plain CSS.
 */
export function useSlap(page: RefObject<HTMLElement>): void {
  useEffect(() => {
    const root = page.current;
    if (!root || typeof IntersectionObserver === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const waiting = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) {
          if (waiting.has(target)) continue;
          waiting.add(target);
          target.setAttribute('data-slap', 'waiting');
          continue;
        }
        observer.unobserve(target);
        if (waiting.delete(target)) target.setAttribute('data-slap', 'on');
      }
    }, { threshold: 0.12 });
    for (const sticker of root.querySelectorAll('.sheet-sticker')) observer.observe(sticker);

    return () => {
      observer.disconnect();
      for (const sticker of waiting) sticker.removeAttribute('data-slap');
    };
  }, [page]);
}
