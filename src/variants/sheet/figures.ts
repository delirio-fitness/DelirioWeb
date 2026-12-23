import {
  duoHighFive,
  irisHeadHappy,
  irisHeadNeutral,
  irisLedgeCallout,
  irisLedgePhone,
  propDumbbell,
  propKettlebell,
  propStopwatch,
  propTowel,
  propTrophy,
  propWaterBottle,
  reedHeadListening,
  reedHeadNeutral,
  reedLedgeWriting,
  type CoachHead,
  type LedgeArt,
  type StickerArt,
} from '../../assets/kit';

/**
 * Every figure and prop on the sheet, by spot. Where a spot is and how big is in sheet.css, under
 * the same name (`.sheet-at-<spot>`).
 */

/** How far in from each side of its file the art starts, in percent (top, right, bottom, left): what can be grabbed. */
type Body = readonly [number, number, number, number];

/**
 * Coaches on the top edge of something. Each is part of the sticker it sits or leans on, drawn inside
 * its tilt, so the two move together and never come apart. Its width is `--ledge-w` and its place
 * along the edge `--ledge-x`, both in percent of the sticker, in sheet.css.
 */
export const ledges = {
  /** Leaning on the workout, calling out: her bubble goes on her right. */
  loop: { art: irisLedgeCallout, body: [5, 8, 0, 8] },
  /** Sitting on the set cards, writing the set down. */
  sets: { art: reedLedgeWriting, body: [3, 8, 5, 8] },
  /** Sitting on the thread, laughing at her phone. */
  thread: { art: irisLedgePhone, body: [4, 8, 5, 7] },
} as const satisfies Record<string, { art: LedgeArt; body: Body }>;

export type LedgeSpot = keyof typeof ledges;

/** Stickers of their own. `corner` is how far down the file's diagonal the art reaches, which is where it peels from: (x + y) / (width + height). */
export const loose = {
  duo: { art: duoHighFive, body: [2, 5, 5, 4], corner: 0.885 },
  kettlebell: { art: propKettlebell, body: [10, 14, 14, 13], corner: 0.78 },
  bottle: { art: propWaterBottle, body: [10, 18, 13, 18], corner: 0.806 },
  stopwatch: { art: propStopwatch, body: [10, 13, 13, 12], corner: 0.769 },
  trophy: { art: propTrophy, body: [11, 11, 15, 11], corner: 0.774 },
  dumbbell: { art: propDumbbell, body: [11, 11, 15, 10], corner: 0.688 },
  towel: { art: propTowel, body: [12, 12, 16, 11], corner: 0.812 },
} as const satisfies Record<string, { art: StickerArt; body: Body; corner: number }>;

export type LooseSpot = keyof typeof loose;

/** The badges in the coaches section, still and while their voice plays; and the caller. */
export const heads = {
  iris: { still: irisHeadNeutral, talking: irisHeadHappy },
  reed: { still: reedHeadNeutral, talking: reedHeadListening },
  caller: { still: reedHeadListening, talking: reedHeadListening },
} as const satisfies Record<string, { still: CoachHead; talking: CoachHead }>;
