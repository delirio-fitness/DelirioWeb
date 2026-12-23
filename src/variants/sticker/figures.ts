import {
  duoHighFive,
  irisCelebrating,
  irisHandOnHip,
  irisHandOnHipAnklesCrossed,
  irisLedgeCallout,
  irisLedgePhone,
  irisThumbsUp,
  propStopwatch,
  propTrophy,
  reedArmsFolded,
  reedArmsFoldedLegsCrossed,
  reedClipboard,
  reedFistBump,
  reedLedgeWatching,
  reedLedgeWriting,
  reedPointing,
  type LedgeArt,
  type StickerArt,
} from '../../assets/kit';

/**
 * Where a figure stands in its scene. Every number is a percentage of the
 * scene's WIDTH, `y` included, so a scene keeps its composition at any size.
 * `x`/`y` are the image file's top-left corner and `w` its width (a full-body
 * file is 2.06 times as tall as wide). `turn` is in degrees.
 */
export interface Place {
  x: number;
  y: number;
  w: number;
  turn?: number;
}

export interface Slot {
  art: StickerArt;
  /** Portrait: the scene is about the width of the screen. */
  stack: Place;
  /** Landscape: see each scene's width in `sticker.css`. */
  split: Place;
  /** Drawn behind the scene's phone or cards rather than in front of them. */
  behind?: boolean;
}

/**
 * Every sticker on the page. To swap one, change its line here: the art, and the
 * two placements fitted to that art's silhouette. Nothing else knows them.
 *
 * One folded-arms Reed per view, and no waist-up art beside full bodies (see the
 * kit README).
 */
export const figures = {
  /** Leaning in from behind the phone's left side. */
  heroReed: {
    art: reedArmsFoldedLegsCrossed,
    stack: { x: -7, y: 9, w: 45, turn: 3 },
    split: { x: -3, y: 3, w: 44, turn: 3 },
    behind: true,
  },
  /** Beside the phone's right side, thumb clear of it. */
  heroIris: {
    art: irisThumbsUp,
    stack: { x: 63, y: 14, w: 42 },
    split: { x: 60.5, y: 5, w: 43 },
  },
  /** Beside the countdown on the rest screen. */
  voiceStopwatch: {
    art: propStopwatch,
    stack: { x: 73, y: 90, w: 22, turn: 9 },
    split: { x: 39.5, y: 43, w: 13.5, turn: 10 },
  },
  /** Pointing at the lifter on the screen. He points to the viewer's right only. */
  formReed: {
    art: reedPointing,
    stack: { x: -6, y: 30, w: 47 },
    split: { x: -5, y: 32, w: 58 },
  },
  /** Standing on top of the phone. */
  trackingIris: {
    art: irisCelebrating,
    stack: { x: 47, y: 0, w: 25 },
    split: { x: 49, y: 0, w: 24 },
  },
  /** Beside her, on the same edge. */
  trackingTrophy: {
    art: propTrophy,
    stack: { x: 27, y: 29.6, w: 19 },
    split: { x: 30, y: 28.4, w: 18 },
  },
  /** Ticking off the plan on the phone beside him. */
  planReed: {
    art: reedClipboard,
    stack: { x: -8, y: 26, w: 48 },
    split: { x: 0, y: 14.5, w: 41 },
  },
  /** The two answers, cut at the thigh by the wave. */
  coachIris: {
    art: irisHandOnHip,
    stack: { x: -3, y: 39.5, w: 54 },
    split: { x: 1, y: 2, w: 31 },
  },
  coachReed: {
    art: reedArmsFolded,
    stack: { x: 49, y: 37, w: 54 },
    split: { x: 68, y: 0, w: 31 },
  },
  /** Under the FAQ's headline, where landscape has the room. Portrait leaves them out. */
  faqDuo: {
    art: duoHighFive,
    stack: { x: 0, y: 0, w: 0 },
    split: { x: 2, y: 0, w: 56 },
  },
  /** On either side of the last ask, feet on the wave. */
  closingReed: {
    art: reedFistBump,
    stack: { x: 9, y: 0, w: 42 },
    split: { x: 0, y: 0, w: 22 },
  },
  closingIris: {
    art: irisHandOnHipAnklesCrossed,
    stack: { x: 49, y: 1, w: 42 },
    split: { x: 78, y: 0.5, w: 22 },
  },
} as const satisfies Record<string, Slot>;

export interface Perch {
  art: LedgeArt;
  /** Left edge and width, in percent of the phone or card. Its height on the edge comes from `art.contactY`. */
  x: number;
  w: number;
  /** The same, in landscape, where it differs. */
  split?: { x: number; w: number };
  /** Its legs hang over text on purpose (told to the layout audit). */
  overlaps?: boolean;
}

/**
 * Figures that lean or sit on the top edge of a phone or a card. Each is a child
 * of what it sits on, so it tilts and scales with it and can never come off.
 */
export const ledges = {
  /** Iris calling over the top of the rest screen. */
  voiceIris: { art: irisLedgeCallout, x: 17, w: 62, split: { x: 20, w: 58 } },
  /** Reed on the first set card, pencil on what was just said. */
  loggingReed: { art: reedLedgeWriting, x: 0, w: 32 },
  /** Iris on the iMessage phone, laughing at the thread. Her legs hide its clock, never the name or a message. */
  textsIris: { art: irisLedgePhone, x: 1, w: 50, overlaps: true },
  /** Reed on the other phone, watching his own call. */
  callsReed: { art: reedLedgeWatching, x: 13, w: 74, split: { x: 19, w: 62 } },
} as const satisfies Record<string, Perch>;
