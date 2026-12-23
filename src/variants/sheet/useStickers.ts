import { useEffect, type RefObject } from 'react';
import { homeIsTaken, HOME, keepOnBoard, restingPlace, type Box, type Offset } from './board';

/** Everything a sticker may not be left on top of. */
const KEEP = 'h1, h2, h3, p, li, a, button, summary, [data-sheet-keep]';
const CONTROLS = 'a, button, summary';

/** Pixels a mouse, or a finger moving sideways, travels before the sticker lifts off. */
const MOUSE_SLACK = 4;
const TOUCH_SLACK = 8;
/** How far a throw carries: this many milliseconds at the speed it left the hand. */
const CARRY_MS = 220;
const CARRY_MAX = 420;
/** The length of the `translate` transition in sheet.css. */
const FLIGHT_MS = 420;

/** Page coordinates, so scrolling mid-drag changes nothing. */
const boxOf = (element: Element): Box => {
  const { left, top, right, bottom } = element.getBoundingClientRect();
  return { left: left + window.scrollX, top: top + window.scrollY, right: right + window.scrollX, bottom: bottom + window.scrollY };
};

/** Where a sticker is right now, which is not where it is going if it was caught mid-flight. */
const offsetOf = (sticker: HTMLElement): Offset => {
  const lift = sticker.querySelector('.sheet-lift');
  const [x = 0, y = 0] = (lift ? getComputedStyle(lift).translate ?? '' : '').split(' ').map((part) => Number.parseFloat(part) || 0);
  return { x, y };
};

/** What a sticker covers, with the coach on its edge: its `[data-grab]` parts, since art is narrower than its file. */
const bodyOf = (sticker: HTMLElement): Box => {
  const parts = Array.from(sticker.querySelectorAll('[data-grab]'), boxOf);
  return {
    left: Math.min(...parts.map((part) => part.left)),
    top: Math.min(...parts.map((part) => part.top)),
    right: Math.max(...parts.map((part) => part.right)),
    bottom: Math.max(...parts.map((part) => part.bottom)),
  };
};

/** Ends entrances and other stickers' flights at once, so what is measured next is where things will be. */
const settle = (root: HTMLElement, held?: HTMLElement) => {
  for (const animation of root.getAnimations?.({ subtree: true }) ?? []) {
    const { target } = (animation.effect ?? {}) as KeyframeEffect;
    const entrance = 'animationName' in animation && animation.animationName === 'sheet-slap';
    const flight = 'transitionProperty' in animation && target?.classList.contains('sheet-lift');
    if (entrance || (held && flight && !held.contains(target))) animation.finish();
  }
};

const stillness = () => typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Lets a visitor pick up any `[data-sheet-sticker]` in `page` and throw it, within the
 * `[data-sheet-board]` around it.
 *
 * - Moves with `translate` only, so nothing on the page is laid out again.
 * - A finger moving up or down scrolls the page: stickers are `touch-action: pan-y`, so the browser
 *   takes that gesture and cancels ours. Only a sideways pull picks a sticker up.
 * - A press that starts on a link or button is never a drag, and the click that ends a drag is dropped.
 * - It comes to rest where `restingPlace` says, so it cannot bury words, a link or a button.
 * - Resizing the page, Escape, or a cancelled gesture puts things back.
 * - Off under reduced motion. Nothing on the page depends on it.
 */
export function useStickers(page: RefObject<HTMLElement>): void {
  useEffect(() => {
    const root = page.current;
    if (!root) return;

    const offsets = new Map<HTMLElement, Offset>();
    let top = 20;
    let swallowClick = false;
    let hold: {
      sticker: HTMLElement;
      pointer: number;
      touch: boolean;
      from: Offset;
      start: Offset;
      lifted: boolean;
      home: Box;
      bounds: Box;
      trail: { x: number; y: number; at: number }[];
    } | null = null;

    const place = (sticker: HTMLElement, offset: Offset) => {
      sticker.style.setProperty('--dx', `${offset.x.toFixed(1)}px`);
      sticker.style.setProperty('--dy', `${offset.y.toFixed(1)}px`);
    };
    const rest = (sticker: HTMLElement, offset: Offset) => {
      place(sticker, offset);
      sticker.style.setProperty('--tilt', '0deg');
      if (offset.x === 0 && offset.y === 0) {
        offsets.delete(sticker);
        sticker.removeAttribute('data-moved');
        // Back under whatever was laid over it, once it has flown home.
        window.setTimeout(() => {
          if (!offsets.has(sticker) && hold?.sticker !== sticker) sticker.style.removeProperty('--stack');
        }, FLIGHT_MS);
      } else {
        offsets.set(sticker, offset);
        sticker.setAttribute('data-moved', '');
      }
    };
    const tidy = () => {
      for (const sticker of Array.from(offsets.keys())) rest(sticker, HOME);
    };

    const letGo = () => {
      if (!hold) return null;
      const held = hold;
      hold = null;
      held.sticker.removeAttribute('data-pressed');
      held.sticker.removeAttribute('data-held');
      if (held.sticker.hasPointerCapture?.(held.pointer)) held.sticker.releasePointerCapture(held.pointer);
      return held;
    };
    const cancel = () => {
      const held = letGo();
      if (held?.lifted) rest(held.sticker, offsets.get(held.sticker) ?? HOME);
    };

    const down = (event: PointerEvent) => {
      swallowClick = false;
      if (hold || !event.isPrimary || event.button !== 0 || stillness()) return;
      const target = event.target as Element;
      const sticker = target.closest<HTMLElement>('[data-sheet-sticker]');
      if (!sticker || target.closest(CONTROLS)) return;
      settle(root);
      const from = offsetOf(sticker);
      const body = bodyOf(sticker);
      hold = {
        sticker,
        pointer: event.pointerId,
        touch: event.pointerType === 'touch',
        from,
        start: { x: event.pageX, y: event.pageY },
        lifted: false,
        home: { left: body.left - from.x, right: body.right - from.x, top: body.top - from.y, bottom: body.bottom - from.y },
        bounds: boxOf(sticker.closest('[data-sheet-board]') ?? root),
        trail: [],
      };
      sticker.setAttribute('data-pressed', '');
    };

    const move = (event: PointerEvent) => {
      if (!hold || event.pointerId !== hold.pointer) return;
      const dx = event.pageX - hold.start.x;
      const dy = event.pageY - hold.start.y;
      if (!hold.lifted) {
        if (Math.hypot(dx, dy) < (hold.touch ? TOUCH_SLACK : MOUSE_SLACK)) return;
        if (hold.touch && Math.abs(dy) >= Math.abs(dx)) {
          cancel();
          return;
        }
        hold.lifted = true;
        hold.sticker.setPointerCapture?.(hold.pointer);
        hold.sticker.setAttribute('data-held', '');
        hold.sticker.setAttribute('data-moved', '');
        top += 1;
        hold.sticker.style.setProperty('--stack', String(top));
      }
      const offset = keepOnBoard(hold.home, { x: hold.from.x + dx, y: hold.from.y + dy }, hold.bounds);
      hold.trail.push({ x: event.pageX, y: event.pageY, at: event.timeStamp });
      while (hold.trail.length > 2 && event.timeStamp - hold.trail[0].at > 90) hold.trail.shift();
      place(hold.sticker, offset);
      const [first] = hold.trail;
      const speed = (event.pageX - first.x) / Math.max(16, event.timeStamp - first.at);
      hold.sticker.style.setProperty('--tilt', `${Math.max(-14, Math.min(14, speed * 7)).toFixed(1)}deg`);
    };

    const up = (event: PointerEvent) => {
      if (!hold || event.pointerId !== hold.pointer) return;
      const held = letGo();
      if (!held?.lifted) return;
      swallowClick = true;
      window.setTimeout(() => {
        swallowClick = false;
      });

      const first = held.trail[0] ?? { x: event.pageX, y: event.pageY, at: event.timeStamp };
      // Held still before letting go: a drop, not a throw.
      const last = held.trail[held.trail.length - 1];
      const resting = !last || event.timeStamp - last.at > 80;
      const span = Math.max(16, event.timeStamp - first.at);
      const carryX = resting ? 0 : ((event.pageX - first.x) / span) * CARRY_MS;
      const carryY = resting ? 0 : ((event.pageY - first.y) / span) * CARRY_MS;
      const tame = Math.min(1, CARRY_MAX / Math.max(1, Math.hypot(carryX, carryY)));
      const wanted = {
        x: held.from.x + event.pageX - held.start.x + carryX * tame,
        y: held.from.y + event.pageY - held.start.y + carryY * tame,
      };
      // However hard it is thrown, it lands on the part of the board in view.
      const { bounds } = held;
      const view = {
        left: Math.max(bounds.left, window.scrollX),
        top: Math.max(bounds.top, window.scrollY),
        right: Math.min(bounds.right, window.scrollX + document.documentElement.clientWidth || Infinity),
        bottom: Math.min(bounds.bottom, window.scrollY + window.innerHeight),
      };
      settle(root, held.sticker);
      const own = (element: Element) => held.sticker.contains(element);
      const keep = Array.from(document.querySelectorAll(KEEP))
        .filter((element) => !own(element))
        .map(boxOf)
        .filter((box) => box.right - box.left > 2 && box.bottom - box.top > 2);
      const landing = restingPlace(held.home, wanted, view, keep);
      const others = Array.from(offsets.keys()).filter((sticker) => sticker !== held.sticker).map(bodyOf);
      if (landing === HOME && homeIsTaken(held.home, others)) tidy();
      rest(held.sticker, landing);
    };

    const click = (event: MouseEvent) => {
      if (!swallowClick) return;
      swallowClick = false;
      event.preventDefault();
      event.stopPropagation();
    };
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape') cancel();
    };
    const lost = (event: PointerEvent) => {
      if (hold && event.pointerId === hold.pointer) cancel();
    };
    // The browser's own picture drag and text selection would take the pointer away.
    const native = (event: Event) => {
      const target = event.target as Element;
      if (!stillness() && target.closest?.('[data-sheet-sticker]') && !target.closest(CONTROLS)) event.preventDefault();
    };

    root.addEventListener('pointerdown', down);
    root.addEventListener('mousedown', native);
    root.addEventListener('dragstart', native);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', lost);
    window.addEventListener('click', click, true);
    window.addEventListener('keydown', key);

    // For the sticker that invites a visitor to peel one: only where they can.
    root.setAttribute('data-play', '');

    const sheet = root.querySelector('[data-sheet-board]') ?? root;
    let width = sheet.clientWidth;
    const resize = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => {
      if (sheet.clientWidth === width) return;
      width = sheet.clientWidth;
      cancel();
      tidy();
    });
    resize?.observe(sheet);

    return () => {
      root.removeAttribute('data-play');
      cancel();
      root.removeEventListener('pointerdown', down);
      root.removeEventListener('mousedown', native);
      root.removeEventListener('dragstart', native);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', lost);
      window.removeEventListener('click', click, true);
      window.removeEventListener('keydown', key);
      resize?.disconnect();
    };
  }, [page]);
}
