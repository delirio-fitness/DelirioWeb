import { useEffect, useState, type RefObject } from 'react';

/** Whether the visitor asks for reduced motion. False where `matchMedia` is missing (tests, prerender). */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener?.('change', update);
    return () => query.removeEventListener?.('change', update);
  }, []);

  return reduced;
}

/** Whether an element is on screen. False where `IntersectionObserver` is missing. */
export function useInView(ref: RefObject<Element>, rootMargin = '0px'): boolean {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      rootMargin,
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, rootMargin]);

  return inView;
}

/**
 * Where the hero's download button leaves the screen, as the fraction of a
 * viewport height `usePastHeroCta` wants: the button's bottom edge, less the
 * sticky header that covers it. Measured, not guessed, because the hero is a
 * different height on every phone. Stays at the hook's default until measured.
 */
export function useHeroCtaFraction(cta: RefObject<Element>, header: RefObject<Element>): number {
  const [fraction, setFraction] = useState(0.5);

  useEffect(() => {
    const measure = () => {
      // The ref is the wrapper AppStoreLink sits in (it takes no ref); measure the link itself.
      const button = (cta.current?.querySelector('a') ?? cta.current)?.getBoundingClientRect();
      const bar = header.current?.getBoundingClientRect();
      if (!button || !button.height || !window.innerHeight) return;
      const leaves = button.bottom + window.scrollY - (bar?.height ?? 0);
      if (leaves > 0) setFraction(leaves / window.innerHeight);
    };
    measure();
    // Headline fonts arriving can move the button; measure again once they have.
    document.fonts?.ready.then(measure).catch(() => {});
    window.addEventListener('resize', measure, { passive: true });
    window.addEventListener('load', measure);
    return () => {
      window.removeEventListener('resize', measure);
      window.removeEventListener('load', measure);
    };
  }, [cta, header]);

  return fraction;
}
