import {
  captureHomeIris,
  captureHomeReed,
  captureProgramFullBodyIris,
  captureProgramPushReed,
  captureRestReed,
  captureWorkoutSetReedCamera,
  captureWorkoutSetReedReverseFly,
  irisCallingOut,
  irisCheckingPhone,
  irisHandOnHipAnklesCrossed,
  irisLedgeCallout,
  irisLedgePhone,
  irisWaistUp,
  loopWorkoutSetIris,
  propDumbbell,
  propTrophy,
  reedArmsFoldedLegsCrossed,
  reedClipboard,
  reedLedgeWatching,
  reedLedgeWriting,
  reedPointing,
  reedWaistUp,
  srcSet,
  type AppCapture,
  type CoachArt,
  type LedgeArt,
  type ProductLoop,
  type StickerArt,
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
}

/**
 * Every figure has to touch, use or react to something in its scene. One that only
 * stands beside a phone does not belong here, and none appears twice on a host's page.
 */
export type FigureSlot = 'form' | 'logging';

export const figures: Record<FigureSlot, Record<CoachId, FigurePlace>> = {
  /** Big, and cut off by the tile's bottom edge: calling the cue across to the lifter, or pointing at them. Both face the viewer's right, so the phone is always there. */
  form: {
    iris: { art: irisCallingOut, x: 21, y: 25, w: 62 },
    reed: { art: reedPointing, x: 22, y: 25, w: 62 },
  },
  /** Standing on the card with the numbers you said, taking them down: feet at 94% of the file's height. */
  logging: {
    iris: { art: irisCheckingPhone, x: 19, y: 1, w: 30 },
    reed: { art: reedClipboard, x: 19, y: 0.5, w: 30 },
  },
};

export interface LedgePlace {
  art: LedgeArt;
  /** Centre and width, in percent of the width of the phone it is on. */
  x: number;
  w: number;
  sizes: string;
}

export type LedgeSlot = 'hero' | 'plan';

/** Figures on a phone's top edge: placed by the art's own `contactY`, never by eye. */
export const ledges: Record<LedgeSlot, Record<CoachId, LedgePlace>> = {
  /** Leaning. The widths give both the same head size. */
  hero: {
    iris: { art: irisLedgeCallout, x: 47, w: 70, sizes: sizesFor(33) },
    reed: { art: reedLedgeWatching, x: 50, w: 80, sizes: sizesFor(38) },
  },
  /** Sitting on the plan: Reed is writing it, Iris has it on her phone. */
  plan: {
    iris: { art: irisLedgePhone, x: 62, w: 40, sizes: sizesFor(25) },
    reed: { art: reedLedgeWriting, x: 62, w: 40, sizes: sizesFor(25) },
  },
};

/** The one without the page, waiting in the hero's button. */
export const waiting: Record<CoachId, CoachArt> = { iris: irisHandOnHipAnklesCrossed, reed: reedArmsFoldedLegsCrossed };

/** Stands on the far end of the logging card. */
export const trophies: Record<CoachId, StickerArt> = { iris: propTrophy, reed: propDumbbell };

/** `#coaches`: waist-up, standing on the bottom edge of each half. The same whoever hosts. */
export const portraits: Record<CoachId, CoachArt> = { iris: irisWaistUp, reed: reedWaistUp };

export type PhoneSlot = 'hero' | 'plan' | 'voice' | 'form';

export const phones: Record<PhoneSlot, Record<CoachId, Place & { screen: AppCapture | ProductLoop }>> = {
  hero: {
    iris: { screen: captureHomeIris, x: 36, y: 33, w: 47, r: -3 },
    reed: { screen: captureHomeReed, x: 64, y: 33, w: 47 },
  },
  plan: {
    iris: { screen: captureProgramFullBodyIris, x: 60, y: 31, w: 61, r: 3 },
    reed: { screen: captureProgramPushReed, x: 60, y: 31, w: 61 },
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
  const sticker = (art: StickerArt, sizes: string): Picture => ({ src: art.sticker.lg.src, srcSet: srcSet(art.sticker), sizes });
  const screens = Object.values(phones).map((slot) => slot[host]).map(({ screen, w }): Picture => ('webm' in screen
    ? { src: screen.poster.src }
    : { src: screen.lg.src, srcSet: srcSet(screen), sizes: sizesFor(w) }));
  const waiter = waiting[host === 'iris' ? 'reed' : 'iris'];
  return [
    ...Object.values(ledges).map((slot) => sticker(slot[host].art, slot[host].sizes)),
    ...Object.values(figures).map((slot) => sticker(slot[host].art, sizesFor(slot[host].w))),
    sticker(trophies[host], sizesFor(18)),
    { src: waiter.sm.src },
    ...screens,
  ];
}
