import {
  irisCallingOut,
  irisCelebrating,
  irisCheckingPhone,
  irisHandOnHip,
  irisHandOnHipAnklesCrossed,
  irisThumbsUp,
  reedArmsFolded,
  reedArmsFoldedAnkleCrossed,
  reedArmsFoldedKneeForward,
  reedArmsFoldedLegsCrossed,
  reedOnPhone,
  reedPointing,
  type CoachArt,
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
  /** Percentage of the file's height to hide from the bottom, for a body that ends behind something. */
  cut?: number;
}

export interface Slot {
  art: CoachArt;
  /** Portrait: the scene is about the width of the screen. */
  stack: Place;
  /** Landscape: see each scene's width in `sticker.css`. */
  split: Place;
  /** Drawn behind the scene's phone or cards rather than in front of them. */
  behind?: boolean;
}

/**
 * Every coach on the page. To swap a sticker, change its line here: the art, and
 * the two placements fitted to that art's silhouette. Nothing else knows them.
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
  /** Head and shoulders over the phone's top edge, calling out. */
  voiceIris: {
    art: irisCallingOut,
    stack: { x: 18, y: 0, w: 44, turn: -4 },
    split: { x: 36, y: 0, w: 22, turn: -4 },
    behind: true,
  },
  /** Pointing at the lifter on the screen. He points to the viewer's right only. */
  formReed: {
    art: reedPointing,
    stack: { x: -6, y: 30, w: 47 },
    split: { x: -5, y: 34, w: 58 },
  },
  /** Folded arms resting on the top set card. */
  loggingReed: {
    art: reedArmsFolded,
    stack: { x: 4, y: 0, w: 41, cut: 50 },
    split: { x: 4, y: 0, w: 41, cut: 50 },
    behind: true,
  },
  /** Standing on top of the phone. */
  trackingIris: {
    art: irisCelebrating,
    stack: { x: 45, y: 0, w: 25 },
    split: { x: 48, y: 0, w: 24 },
  },
  /** One foot up, going through the plan beside him. */
  planReed: {
    art: reedArmsFoldedKneeForward,
    stack: { x: -5, y: 26, w: 48 },
    split: { x: 2, y: 12, w: 43 },
  },
  /** Reading the thread. */
  textsIris: {
    art: irisCheckingPhone,
    stack: { x: 14, y: 0, w: 32 },
    split: { x: 35.5, y: 26.5, w: 14.5 },
    behind: true,
  },
  /** On the other end of the call. */
  callsReed: {
    art: reedOnPhone,
    stack: { x: 62, y: 21, w: 38 },
    split: { x: 50, y: 26, w: 14.6 },
    behind: true,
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
  /** On either side of the last ask, feet on the wave. */
  closingReed: {
    art: reedArmsFoldedAnkleCrossed,
    stack: { x: 9, y: 0, w: 42 },
    split: { x: 0, y: 0, w: 22 },
  },
  closingIris: {
    art: irisHandOnHipAnklesCrossed,
    stack: { x: 49, y: 1, w: 42 },
    split: { x: 78, y: 0.5, w: 22 },
  },
} as const satisfies Record<string, Slot>;
