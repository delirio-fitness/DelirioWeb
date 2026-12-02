import {
  irisFlex,
  irisHandOnHip,
  irisHandOnHipAnklesCrossed,
  irisStreetCropHoodie,
  irisThumbsUp,
  irisWaistUp,
  reedArmsFolded,
  reedArmsFoldedAnkleCrossed,
  reedHeadListening,
  reedStanding,
  reedStreetBomber,
  reedThreeQuarter,
  reedWaistUp,
  type CoachArt,
  type CoachHead,
} from '../../assets/kit';

/**
 * Which coach figure stands in each spot of the page, by role. Swap a spot by
 * changing one line here; the page reads nothing else.
 *
 * Six poses are commissioned and may arrive after this design: when one lands
 * in the kit, point the role named beside it at the new export.
 *
 * Rules kept here (see the kit README): one Reed folded-arm pose per view; the
 * waist-up figures only appear together, never beside a full body or a head;
 * every full-body figure is on the same box, so equal CSS heights are equal scale.
 */
export const figures = {
  /** Hero, left. Store frame 01's Reed. */
  heroReed: reedArmsFolded,
  /** Hero, right. Store frame 01's Iris. */
  heroIris: irisThumbsUp,
  /** "Coached through every set". New pose: Iris, hand cupped to her mouth, calling out. */
  voiceFigure: irisHandOnHip,
  /** "Form checks on camera". New pose: Reed pointing to one side (at the phone). */
  formFigure: reedThreeQuarter,
  /** "Every lift and record tracked". New pose: Iris with both arms raised, celebrating. */
  trackingFigure: irisFlex,
  /** "A plan built around you". Reed in street clothes: the plan fits a life outside the gym. */
  planFigure: reedStreetBomber,
  /** iMessage. New pose: Iris texting on a phone. */
  textsFigure: irisStreetCropHoodie,
  /** Calls. New pose: Reed holding a phone to his ear. */
  callsFigure: reedStanding,
  /** Coach cards: waist-up, sitting on the bottom edge of each card. */
  coachIris: irisWaistUp,
  coachReed: reedWaistUp,
  /** Closing ask, left. New pose: Reed with a thumbs-up and an open smile. */
  closingReed: reedArmsFoldedAnkleCrossed,
  /** Closing ask, right. */
  closingIris: irisHandOnHipAnklesCrossed,
} as const satisfies Record<string, CoachArt>;

/** Heads, used small inside speech bubbles. */
export const heads = {
  /** Reed saying a logged set back. */
  logEcho: reedHeadListening,
} as const satisfies Record<string, CoachHead>;
