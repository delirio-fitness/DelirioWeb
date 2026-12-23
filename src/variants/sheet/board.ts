/**
 * Where a thrown sticker comes to rest. Pure geometry, in viewport pixels.
 *
 * The rule: a sticker lands at the closest place to where it was thrown that covers nothing
 * a visitor has to read or tap, and never leaves the board. Its own place on the sheet always
 * counts as such a place unless another sticker has since been parked on it.
 */
export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface Offset {
  x: number;
  y: number;
}

export const HOME: Offset = { x: 0, y: 0 };

/** Clear space left around words and links, in pixels. */
const MARGIN = 6;
const STEP = 18;

const shift = (box: Box, { x, y }: Offset): Box => ({ left: box.left + x, top: box.top + y, right: box.right + x, bottom: box.bottom + y });

const touches = (a: Box, b: Box, margin = 0) => a.left < b.right + margin && a.right > b.left - margin
  && a.top < b.bottom + margin && a.bottom > b.top - margin;

/** The nearest offset to `wanted` that keeps `home` inside `board`. */
export function keepOnBoard(home: Box, wanted: Offset, board: Box): Offset {
  const clamp = (value: number, low: number, high: number) => Math.min(Math.max(value, Math.min(low, 0)), Math.max(high, 0));
  return {
    x: clamp(wanted.x, board.left - home.left, board.right - home.right),
    y: clamp(wanted.y, board.top - home.top, board.bottom - home.bottom),
  };
}

/**
 * The offset from home at which a sticker lands when thrown to `wanted`.
 * `keep` are the words, links and buttons of everything else on the page.
 */
export function restingPlace(home: Box, wanted: Offset, board: Box, keep: readonly Box[]): Offset {
  const aim = keepOnBoard(home, wanted, board);
  const clear = (offset: Offset) => {
    const box = shift(home, offset);
    return !keep.some((other) => touches(box, other, MARGIN));
  };
  if (clear(aim)) return aim;

  // Rings around the landing point, out to home, which is where it goes if nothing nearer is free.
  const reach = Math.hypot(aim.x, aim.y);
  for (let radius = STEP; radius < reach; radius += STEP) {
    const spots = Math.max(8, Math.round((2 * Math.PI * radius) / (STEP * 2)));
    for (let spot = 0; spot < spots; spot += 1) {
      const angle = (spot / spots) * 2 * Math.PI;
      const wish = { x: aim.x + Math.cos(angle) * radius, y: aim.y + Math.sin(angle) * radius };
      const offset = keepOnBoard(home, wish, board);
      if (offset.x === wish.x && offset.y === wish.y && clear(offset)) return offset;
    }
  }
  return HOME;
}

/** Whether something else has been parked over a sticker's own place, where only its resident may cover things. */
export function homeIsTaken(home: Box, parked: readonly Box[]): boolean {
  return parked.some((box) => touches(home, box));
}
