import {
  irisCallingOut,
  irisCelebrating,
  irisCheckingPhone,
  irisHandOnHipAnklesCrossed,
  irisThumbsUp,
  irisWaistUp,
  reedArmsFolded,
  reedHeadListening,
  reedOnPhone,
  reedPointing,
  reedStreetBomber,
  reedThumbsUp,
  reedWaistUp,
  type CoachArt,
  type CoachHead,
} from '../../assets/kit';

/**
 * Which coach figure stands in each spot of the page, by role. Swap a spot by
 * changing one line here; the page reads nothing else.
 *
 * Six roles use the December gesture poses, which smile where the v3 set is
 * neutral; each stage's CSS is fitted to its figure's silhouette, so a swap
 * here needs a look at that stage too.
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
  /** "Coached through every set": Iris calling out, hand beside her mouth. */
  voiceFigure: irisCallingOut,
  /** "Form checks on camera": Reed pointing at the phone. He points to the viewer's right only. */
  formFigure: reedPointing,
  /** "Every lift and record tracked": Iris with both fists raised, celebrating. */
  trackingFigure: irisCelebrating,
  /** "A plan built around you". Reed in street clothes: the plan fits a life outside the gym. */
  planFigure: reedStreetBomber,
  /** iMessage: Iris looking at the phone in her hands. */
  textsFigure: irisCheckingPhone,
  /** Calls: Reed with a phone to his ear. */
  callsFigure: reedOnPhone,
  /** Coach cards: waist-up, sitting on the bottom edge of each card. */
  coachIris: irisWaistUp,
  coachReed: reedWaistUp,
  /** Closing ask, left: Reed with a thumbs-up and an open smile. */
  closingReed: reedThumbsUp,
  /** Closing ask, right. */
  closingIris: irisHandOnHipAnklesCrossed,
} as const satisfies Record<string, CoachArt>;

/** Heads, used small inside speech bubbles. */
export const heads = {
  /** Reed saying a logged set back. */
  logEcho: reedHeadListening,
} as const satisfies Record<string, CoachHead>;
