import { useEffect, useState, type CSSProperties } from 'react';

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
 * stylesheet says. Style the hidden state with `[aria-hidden='true']` (for a
 * fade, transition `opacity` and `visibility` there).
 */
export function headerCtaVisibility(visible: boolean): HeaderCtaVisibility {
  if (visible) return {};
  return { 'aria-hidden': true, tabIndex: -1, style: { visibility: 'hidden' } };
}
