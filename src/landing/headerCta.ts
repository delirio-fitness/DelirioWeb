import { useEffect, useState, type CSSProperties, type RefObject } from 'react';

/**
 * Whether the visitor has scrolled past the hero's own download button — the
 * moment the header has to take the download over.
 *
 * The page shows exactly one download CTA at any scroll position, never two and
 * never none: the header's is hidden while the hero's is on screen. `fraction`
 * is where that happens, in viewport heights scrolled; the default, half a
 * viewport, is roughly where a centred hero's button leaves the screen. A design
 * whose hero button sits lower passes a larger number.
 *
 * Starts `false`, including in the prerender, so the header CTA is hidden in
 * the first paint.
 */
export function usePastHeroCta(fraction = 0.5): boolean {
  const [past, setPast] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setPast(window.scrollY > window.innerHeight * fraction);
    };
    const requestUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate, { passive: true });
    return () => {
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [fraction]);

  return past;
}

export interface HeaderCtaVisibility {
  'aria-hidden'?: true;
  tabIndex?: -1;
  style?: CSSProperties;
}

/**
 * The three props that hide the header's download link, which must always
 * change together. Spread them onto the header's `AppStoreLink`:
 *
 * ```tsx
 * const pastHeroCta = usePastHeroCta();
 * <AppStoreLink className="sticker-header-cta" {...headerCtaVisibility(pastHeroCta)}>…</AppStoreLink>
 * ```
 *
 * The link stays **mounted** the whole time and hides with `visibility`, so a
 * header laid out with `justify-content: space-between` does not slide its nav
 * sideways every time the link appears. Because it stays in the DOM, the hiding
 * cannot be left to a stylesheet either: `aria-hidden` keeps it from screen
 * readers and `tabIndex={-1}` keeps it off the keyboard. Change any one of the
 * three and the other two must change with it — which is why they come from one
 * function.
 *
 * The hiding is an inline `visibility: hidden` so it holds whatever the design's
 * stylesheet says. Style the hidden state with `[aria-hidden='true']`, and fade
 * with `opacity` only: a transition on `visibility` keeps the link visible beside
 * the in-page ask for the length of the fade, which is two asks at once.
 */
export function headerCtaVisibility(visible: boolean): HeaderCtaVisibility {
  if (visible) return {};
  return { 'aria-hidden': true, tabIndex: -1, style: { visibility: 'hidden' } };
}

/**
 * Whether any part of an in-page download ask (`hero`, `closing`: wrappers
 * around one store link each) is on screen: inside the viewport and not
 * hidden behind the fixed or sticky header `bar`. The header's own
 * link shows exactly when this is false, so the page shows one download ask at
 * every scroll position, never two and never none. More exact than
 * `usePastHeroCta`, which only knows the hero; every design uses this, with
 * `usePastHeroCta` as the fallback where it returns `null`.
 *
 * Measured from the links' boxes on every scroll and resize frame, and when the
 * page changes height (an FAQ answer opening moves the closing ask), against
 * the bar's real edge, which differs between phone and wider layouts. Starts
 * `true`, so the header's link is hidden in the prerender and first paint.
 * `null` where there is no layout to measure (the bar has no size, as under
 * jsdom), so a caller can fall back to something coarser.
 */
export function useAskOnScreen(
  bar: RefObject<HTMLElement>,
  hero: RefObject<HTMLElement>,
  closing: RefObject<HTMLElement>,
): boolean | null {
  const [onScreen, setOnScreen] = useState<boolean | null>(true);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const edge = bar.current?.getBoundingClientRect();
      if (!edge || edge.height === 0) {
        setOnScreen(null);
        return;
      }
      // On screen means at least a pixel of the link inside the viewport and not
      // behind the header bar. A floating bar leaves gaps around it, so a link
      // just past its top edge still shows there; only a link whose visible
      // part lies wholly within the bar's box counts as gone.
      const showing = (wrapper: HTMLElement | null) => {
        const link = wrapper?.querySelector('[data-cta]') ?? wrapper;
        const box = link?.getBoundingClientRect();
        if (!box || box.height === 0) return false;
        const top = Math.max(box.top, 0);
        const bottom = Math.min(box.bottom, window.innerHeight);
        if (bottom - top < 1) return false;
        const behindBar = top >= edge.top - 1 && bottom <= edge.bottom + 1
          && box.left >= edge.left - 1 && box.right <= edge.right + 1;
        return !behindBar;
      };
      setOnScreen(showing(hero.current) || showing(closing.current));
    };
    const requestUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate, { passive: true });
    const resize = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(requestUpdate);
    resize?.observe(document.body);
    return () => {
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
      resize?.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [bar, hero, closing]);
  return onScreen;
}
