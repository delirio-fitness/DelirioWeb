import { homeIsTaken, HOME, keepOnBoard, restingPlace, type Box, type Offset } from './board';

const box = (left: number, top: number, width: number, height: number): Box => ({ left, top, right: left + width, bottom: top + height });
const at = (home: Box, { x, y }: Offset): Box => ({ left: home.left + x, top: home.top + y, right: home.right + x, bottom: home.bottom + y });
const overlaps = (a: Box, b: Box) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
const inside = (a: Box, b: Box) => a.left >= b.left && a.top >= b.top && a.right <= b.right && a.bottom <= b.bottom;

const board = box(0, 0, 1000, 800);
const sticker = box(100, 100, 80, 80);

describe('where a thrown sticker comes to rest', () => {
  it('stays where it was thrown when nothing is there', () => {
    expect(restingPlace(sticker, { x: 300, y: 200 }, board, [])).toEqual({ x: 300, y: 200 });
  });

  it('stops at the edge of the board, however hard it was thrown', () => {
    for (const wanted of [{ x: 9000, y: 9000 }, { x: -9000, y: 50 }, { x: 0, y: -9000 }]) {
      const landing = restingPlace(sticker, wanted, board, []);
      expect(inside(at(sticker, landing), board)).toBe(true);
    }
  });

  it('lands beside words or a link thrown at, not on them, and close to where it was aimed', () => {
    const link = box(400, 300, 200, 50);
    const wanted = { x: 380, y: 190 }; // squarely over the link
    const landing = restingPlace(sticker, wanted, board, [link]);
    expect(overlaps(at(sticker, landing), link)).toBe(false);
    expect(landing).not.toEqual(HOME);
    expect(Math.hypot(landing.x - wanted.x, landing.y - wanted.y)).toBeLessThan(150);
  });

  it('never covers any of many things, wherever it is thrown', () => {
    const keep = [box(300, 0, 200, 300), box(0, 400, 600, 60), box(700, 500, 250, 200), box(550, 100, 120, 120)];
    for (let x = -200; x <= 1000; x += 90) {
      for (let y = -200; y <= 800; y += 90) {
        const landing = at(sticker, restingPlace(sticker, { x, y }, board, keep));
        expect(inside(landing, board)).toBe(true);
        expect(keep.some((other) => overlaps(landing, other))).toBe(false);
      }
    }
  });

  it('goes home when there is no room anywhere nearer', () => {
    expect(restingPlace(sticker, { x: 400, y: 300 }, board, [box(200, 0, 800, 800), box(0, 200, 1000, 600)])).toBe(HOME);
  });

  it('may go home even where it always overlapped something: the sheet was laid out that way', () => {
    expect(restingPlace(sticker, { x: 0, y: 0 }, board, [box(90, 90, 100, 100)])).toEqual(HOME);
  });

  it('knows when another sticker has been parked on its place', () => {
    expect(homeIsTaken(sticker, [box(150, 150, 50, 50)])).toBe(true);
    expect(homeIsTaken(sticker, [box(500, 150, 50, 50)])).toBe(false);
  });

  it('does not push a sticker that already hangs over the edge back in until it is moved', () => {
    const hanging = box(-20, 100, 80, 80);
    expect(keepOnBoard(hanging, { x: 0, y: 0 }, board)).toEqual({ x: 0, y: 0 });
    expect(keepOnBoard(hanging, { x: -50, y: 0 }, board)).toEqual({ x: 0, y: 0 });
  });
});
