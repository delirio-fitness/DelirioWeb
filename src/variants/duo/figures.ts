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
  irisCheckingPhone,
  irisHandOnHip,
  irisHandOnHipAnklesCrossed,
  irisLedgeCallout,
  irisLedgePhone,
  irisThumbsUp,
  irisWaistUp,
  loopWorkoutSetIris,
  reedArmsFoldedLegsCrossed,
  reedClipboard,
  reedLedgeWatching,
  reedLedgeWriting,
  reedOnPhone,
  reedPointing,
  reedWaistUp,
  srcSet,
  type AppCapture,
  type CoachArt,
  type LedgeArt,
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
}

export type FigureSlot = 'plan' | 'form' | 'contact';

export const figures: Record<FigureSlot, Record<CoachId, FigurePlace>> = {
  plan: {
    iris: { art: irisThumbsUp, x: 21, y: 25, w: 34 },
    reed: { art: reedClipboard, x: 21, y: 25, w: 34 },
  },
  /** Big, and cut off by the tile's bottom edge. Reed points to the viewer's right only, so the phone is always there. */
  form: {
    iris: { art: irisHandOnHip, x: 22, y: 25, w: 62 },
    reed: { art: reedPointing, x: 22, y: 25, w: 62 },
  },
  contact: {
    iris: { art: irisCheckingPhone, x: 82, y: 50, w: 37 },
    reed: { art: reedOnPhone, x: 82, y: 50, w: 37 },
  },
};

export interface LedgePlace {
  art: LedgeArt;
  /** Centre and width, in percent of the width of the thing it is on. */
  x: number;
  w: number;
  sizes: string;
}

export type LedgeSlot = 'hero' | 'logging';

/** Figures on the top edge of something: placed by the art's own `contactY`, never by eye. */
export const ledges: Record<LedgeSlot, Record<CoachId, LedgePlace>> = {
  /** Leaning on the hero's phone. The widths give both the same head size. */
  hero: {
    iris: { art: irisLedgeCallout, x: 47, w: 70, sizes: sizesFor(33) },
    reed: { art: reedLedgeWatching, x: 50, w: 80, sizes: sizesFor(38) },
  },
  /** Sitting on the card with the numbers you said, taking them down. */
  logging: {
    iris: { art: irisLedgePhone, x: 40, w: 57, sizes: sizesFor(31) },
    reed: { art: reedLedgeWriting, x: 40, w: 57, sizes: sizesFor(31) },
  },
};

/** The one without the page, waiting in the hero's button. */
export const waiting: Record<CoachId, CoachArt> = { iris: irisHandOnHipAnklesCrossed, reed: reedArmsFoldedLegsCrossed };

/** `#coaches`: waist-up, standing on the bottom edge of each half. The same whoever hosts. */
export const portraits: Record<CoachId, CoachArt> = { iris: irisWaistUp, reed: reedWaistUp };

export type PhoneSlot = 'hero' | 'plan' | 'voice' | 'form' | 'logging';

export const phones: Record<PhoneSlot, Record<CoachId, Place & { screen: AppCapture | ProductLoop }>> = {
  hero: {
    iris: { screen: captureHomeIris, x: 36, y: 34, w: 47, r: -3 },
    reed: { screen: captureHomeReed, x: 64, y: 34, w: 47 },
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
    iris: { screen: captureWorkoutCallLoggedIris, x: 76.5, y: -26, w: 46, r: 3 },
    reed: { screen: captureWorkoutCallVoiceLogReed, x: 76.5, y: -26, w: 46 },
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
  const sticker = (art: CoachArt, sizes: string): Picture => ({ src: art.sticker.lg.src, srcSet: srcSet(art.sticker), sizes });
  const screens = Object.values(phones).map((slot) => slot[host]).map(({ screen, w }): Picture => ('webm' in screen
    ? { src: screen.poster.src }
    : { src: screen.lg.src, srcSet: srcSet(screen), sizes: sizesFor(w) }));
  const waiter = waiting[host === 'iris' ? 'reed' : 'iris'];
  return [
    ...Object.values(ledges).map((slot) => sticker(slot[host].art, slot[host].sizes)),
    ...Object.values(figures).map((slot) => sticker(slot[host].art, sizesFor(slot[host].w))),
    { src: waiter.sm.src },
    ...screens,
  ];
}
