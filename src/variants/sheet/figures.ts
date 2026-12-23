import {
  irisCallingOut,
  irisCheckingPhone,
  irisHandOnHipAnklesCrossed,
  irisHeadHappy,
  irisHeadNeutral,
  reedArmsFoldedLegsCrossed,
  reedHeadListening,
  reedHeadNeutral,
  reedPointing,
  type CoachArt,
  type CoachHead,
} from '../../assets/kit';

/**
 * Every coach on the board, by the spot they stand in. Swap a spot by changing its entry here;
 * where the spot is and how big is in sheet.css, under the same name (`.sheet-at-iris-hero`).
 */
export interface Figure {
  art: CoachArt;
  /** The figure inside its file, as percent in from the top, right, bottom and left: what can be grabbed. */
  body: readonly [number, number, number, number];
  /** How far down the file's diagonal the figure reaches: (x + y) / (width + height) of its lowest right point. The corner peels from there. */
  corner: number;
}

export const figures = {
  /** Hero: Iris calling out over the phone's shoulder. */
  irisHero: { art: irisCallingOut, body: [4, 20, 6, 16], corner: 0.844 },
  /** Form checks: Reed pointing at the phone on his right. */
  reedForm: { art: reedPointing, body: [2, 14, 6, 15], corner: 0.878 },
  /** Logging: Reed behind the set cards. */
  reedLog: { art: reedArmsFoldedLegsCrossed, body: [2, 19, 5, 19], corner: 0.825 },
  /** Texts: Iris on her phone, beside the thread. */
  irisTexts: { art: irisCheckingPhone, body: [4, 24, 6, 23], corner: 0.847 },
  /** Closing ask. */
  irisClosing: { art: irisHandOnHipAnklesCrossed, body: [3, 22, 8, 15], corner: 0.785 },
  reedClosing: { art: reedArmsFoldedLegsCrossed, body: [2, 19, 5, 19], corner: 0.825 },
} as const satisfies Record<string, Figure>;

export type FigureSpot = keyof typeof figures;

/** The badges in the coaches section, still and while their voice plays; and the caller. */
export const heads = {
  iris: { still: irisHeadNeutral, talking: irisHeadHappy },
  reed: { still: reedHeadNeutral, talking: reedHeadListening },
  caller: { still: reedHeadListening, talking: reedHeadListening },
} as const satisfies Record<string, { still: CoachHead; talking: CoachHead }>;
