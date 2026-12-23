import {
  captureHomeIris,
  captureHomeReed,
  captureProgramFullBodyIris,
  captureProgramPushReed,
  captureRestReed,
  captureWorkoutCallLoggedIris,
  captureWorkoutCallVoiceLogReed,
  captureWorkoutSetReedCamera,
  captureWorkoutSetReedReverseFly,
  irisCallingOut,
  irisCelebrating,
  irisCheckingPhone,
  irisFlex,
  irisHandOnHip,
  irisHandOnHipAnklesCrossed,
  irisThreeQuarter,
  irisThumbsUp,
  irisWaistUp,
  loopWorkoutSetIris,
  reedArmsFolded,
  reedArmsFoldedLegsCrossed,
  reedOnPhone,
  reedPointing,
  reedStreetBomber,
  reedThreeQuarter,
  reedWaistUp,
  srcSet,
  type AppCapture,
  type CoachArt,
  type ProductLoop,
} from '../../assets/kit';
import type { CoachId } from '../../content';

/**
 * Every picture on the page that changes hands, in one table per kind.
 *
 * A place is measured in percent of its stage's WIDTH, vertical ones too: `x` is
 * the picture's centre, `y` its top, `w` its width, `r` its tilt in degrees. A
 * stage has one shape at every size, so the same numbers hold everywhere.
 * Reed's things stand straight; Iris's lean.
 */
export interface Place {
  x: number;
  y: number;
  w: number;
  r?: number;
}

export interface FigurePlace extends Place {
  art: CoachArt;
  /** In front of the stage's phone, or behind it (its lower half hidden, as if leaning on it). */
  layer: 'front' | 'behind';
}

export type FigureSlot = 'hero' | 'plan' | 'voice' | 'form' | 'logging' | 'contact';

export const figures: Record<FigureSlot, Record<CoachId, FigurePlace>> = {
  /** Stands behind the phone, elbows about level with its top edge. */
  hero: {
    iris: { art: irisCallingOut, x: 36, y: 0, w: 46, layer: 'behind' },
    reed: { art: reedArmsFolded, x: 64, y: 1, w: 46, layer: 'behind' },
  },
  plan: {
    iris: { art: irisHandOnHip, x: 21, y: 24, w: 35, layer: 'front' },
    reed: { art: reedStreetBomber, x: 21, y: 24, w: 35, layer: 'front' },
  },
  voice: {
    iris: { art: irisFlex, x: 78, y: 42, w: 27, layer: 'front' },
    reed: { art: reedThreeQuarter, x: 78, y: 42, w: 27, layer: 'front' },
  },
  /** Beside the phone. Reed points to the viewer's right only, so the phone is always there. */
  form: {
    iris: { art: irisThumbsUp, x: 23, y: 24, w: 35, layer: 'front' },
    reed: { art: reedPointing, x: 21, y: 24, w: 35, layer: 'front' },
  },
  /** On top of the bubble with the spoken numbers. */
  logging: {
    iris: { art: irisCelebrating, x: 24, y: 2, w: 29, layer: 'front' },
    reed: { art: reedArmsFoldedLegsCrossed, x: 24, y: 2, w: 29, layer: 'front' },
  },
  contact: {
    iris: { art: irisCheckingPhone, x: 82, y: 50, w: 37, layer: 'front' },
    reed: { art: reedOnPhone, x: 82, y: 50, w: 37, layer: 'front' },
  },
};

/** The one without the page, waiting in the hero's button. */
export const waiting: Record<CoachId, CoachArt> = { iris: irisHandOnHipAnklesCrossed, reed: reedArmsFoldedLegsCrossed };

/** `#coaches`: waist-up, standing on the bottom edge of each half. The same whoever hosts. */
export const portraits: Record<CoachId, CoachArt> = { iris: irisWaistUp, reed: reedWaistUp };

/** The closing pair, standing side by side. The host stands in front. */
export const closing: Record<CoachId, CoachArt> = { iris: irisCelebrating, reed: reedArmsFolded };

export type PhoneSlot = 'hero' | 'plan' | 'voice' | 'form' | 'logging';

export const phones: Record<PhoneSlot, Record<CoachId, Place & { screen: AppCapture | ProductLoop }>> = {
  hero: {
    iris: { screen: captureHomeIris, x: 36, y: 33, w: 47, r: -3 },
    reed: { screen: captureHomeReed, x: 64, y: 33, w: 47 },
  },
  plan: {
    iris: { screen: captureProgramFullBodyIris, x: 69, y: 3, w: 51, r: 3 },
    reed: { screen: captureProgramPushReed, x: 69, y: 3, w: 51 },
  },
  /** Hangs from the top: what matters is at the bottom of the screen. */
  voice: {
    iris: { screen: loopWorkoutSetIris, x: 30, y: -14, w: 50, r: -3 },
    reed: { screen: captureRestReed, x: 30, y: -14, w: 50 },
  },
  /** The reverse fly carries no coach's face, so it serves on Iris's page, which has no camera capture of its own. */
  form: {
    iris: { screen: captureWorkoutSetReedReverseFly, x: 69, y: 3, w: 51, r: 3 },
    reed: { screen: captureWorkoutSetReedCamera, x: 69, y: 3, w: 51 },
  },
  logging: {
    iris: { screen: captureWorkoutCallLoggedIris, x: 73, y: -26, w: 50, r: 3 },
    reed: { screen: captureWorkoutCallVoiceLogReed, x: 73, y: -26, w: 50 },
  },
};

/** An `<img sizes>` for something `w` percent of its stage wide. */
export function sizesFor(w: number): string {
  return `(max-width: 899px) ${Math.round(w)}vw, ${Math.round(w * 0.42)}vw`;
}

interface Picture {
  src: string;
  srcSet?: string;
  sizes?: string;
}

/** Everything a host's page shows, to fetch before they are handed it. */
export function picturesOf(host: CoachId): Picture[] {
  const sticker = ({ art, w }: FigurePlace): Picture => ({ src: art.sticker.lg.src, srcSet: srcSet(art.sticker), sizes: sizesFor(w) });
  const screens = Object.values(phones).map((slot) => slot[host]).map(({ screen, w }): Picture => ('webm' in screen
    ? { src: screen.poster.src }
    : { src: screen.lg.src, srcSet: srcSet(screen), sizes: sizesFor(w) }));
  const waiter = waiting[host === 'iris' ? 'reed' : 'iris'];
  return [
    ...Object.values(figures).map((slot) => sticker(slot[host])),
    { src: waiter.sm.src },
    ...screens,
  ];
}
