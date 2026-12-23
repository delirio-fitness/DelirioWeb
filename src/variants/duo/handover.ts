import { useCallback, useEffect, useRef, useState } from 'react';
import type { CoachId } from '../../content';
import { picturesOf } from './figures';

/** Who has the page when it opens: in the prerendered HTML, without JavaScript, always. */
export const FIRST_HOST: CoachId = 'iris';

export const otherHost = (host: CoachId): CoachId => (host === 'iris' ? 'reed' : 'iris');

function reducedMotion(): boolean {
  return typeof window.matchMedia !== 'function' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

const warmed = new Set<string>();

/** Fetches a host's pictures into the cache, once. */
export function warm(host: CoachId): void {
  for (const { src, srcSet, sizes } of picturesOf(host)) {
    if (warmed.has(src)) continue;
    warmed.add(src);
    const image = new Image();
    if (sizes) image.sizes = sizes;
    if (srcSet) image.srcset = srcSet;
    image.src = src;
  }
}

/**
 * Who has the page, and the way to hand it over.
 *
 * Handing it over is one React state change, wrapped in a view transition where
 * the browser has them: the new page floods in from the button that was pressed.
 * Iris's opens as a circle, Reed's as a slab that shoots across and then opens.
 * Without view transitions, or under reduced motion, the page simply changes.
 *
 * Nothing about it is stored, reported, or put in the URL.
 */
export function useHandover() {
  // `turn` counts handovers, so the effect below runs even when two quick taps cancel out.
  const [{ host, turn }, setPage] = useState({ host: FIRST_HOST, turn: 0 });
  const asked = useRef<CoachId>(FIRST_HOST);
  const committed = useRef<(() => void)[]>([]);

  useEffect(() => {
    for (const done of committed.current.splice(0)) done();
  }, [turn]);

  // The other host's pictures, once the page has nothing better to do.
  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData) return;
    const other = otherHost(FIRST_HOST);
    let idle = 0;
    let timer = 0;
    const whenIdle = () => {
      if (typeof window.requestIdleCallback === 'function') idle = window.requestIdleCallback(() => warm(other), { timeout: 6000 });
      else timer = window.setTimeout(() => warm(other), 2500);
    };
    if (document.readyState === 'complete') whenIdle();
    else window.addEventListener('load', whenIdle, { once: true });
    return () => {
      window.removeEventListener('load', whenIdle);
      if (idle) window.cancelIdleCallback(idle);
      window.clearTimeout(timer);
    };
  }, []);

  const hand = useCallback((next: CoachId, from: Element) => {
    if (asked.current === next) return;
    asked.current = next;
    warm(next);
    const change = () => setPage((page) => ({ host: next, turn: page.turn + 1 }));

    if (typeof document.startViewTransition !== 'function' || reducedMotion()) {
      change();
      return;
    }
    const origin = from.getBoundingClientRect();
    const transition = document.startViewTransition(() => new Promise<void>((resolve) => {
      committed.current.push(resolve);
      change();
    }));
    // Rejects when a quicker tap skips it; the page has changed all the same.
    transition.ready.then(() => flood(next, origin)).catch(() => {});
    const release = passTapsThrough(transition);
    transition.finished.then(release, release);
  }, []);

  return { host, handed: turn > 0, hand };
}

/** Uncovers the new page from the pressed button's box, in the new host's manner. */
function flood(host: CoachId, { left, top, width, height }: DOMRect) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const x = left + width / 2;
  const y = top + height / 2;
  const right = W - left - width;
  const bottom = H - top - height;
  const radius = Math.hypot(Math.max(x, W - x), Math.max(y, H - y));

  const [clipPath, timing] = host === 'iris'
    ? [
        [`circle(${Math.min(width, height) / 2}px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`],
        { duration: 620, easing: 'cubic-bezier(0.55, 0, 0.2, 1)' },
      ] as const
    : [
        [
          `inset(${top}px ${right}px ${bottom}px ${left}px)`,
          `inset(${top}px 0px ${bottom}px 0px)`,
          `inset(${top}px 0px ${bottom}px 0px)`,
          'inset(0px 0px 0px 0px)',
        ],
        { duration: 460, easing: 'cubic-bezier(0.7, 0, 0.1, 1)' },
      ] as const;

  const root = document.documentElement;
  const animate = (part: string, frames: PropertyIndexedKeyframes) => root.animate(frames, { ...timing, fill: 'both', pseudoElement: `::view-transition${part}` });
  // The browser's own cross-fade would show both pages at once.
  animate('-old(root)', { opacity: [1, 1], mixBlendMode: ['normal', 'normal'] });
  animate('-new(root)', { opacity: [1, 1], mixBlendMode: ['normal', 'normal'], clipPath: [...clipPath] });
}

/**
 * While a view transition runs, the browser gives every tap to the root element
 * instead of what is under the finger. Someone tapping back and forth would lose
 * every other tap, so a tap ends the flood and goes to the control it was meant for.
 */
function passTapsThrough(transition: { skipTransition: () => void }): () => void {
  const onClick = (event: MouseEvent) => {
    if (event.target !== document.documentElement) return;
    transition.skipTransition();
    window.requestAnimationFrame(() => {
      document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>('a, button, summary')?.click();
    });
  };
  window.addEventListener('click', onClick, true);
  return () => window.removeEventListener('click', onClick, true);
}
