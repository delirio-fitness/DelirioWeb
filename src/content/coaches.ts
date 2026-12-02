import { irisHeadNeutral, reedHeadNeutral } from '../assets/kit';

// Through the kit's manifest, not by file name: the manifest is what records each
// file's size and description, and what `build_kit.py` regenerates.
const irisAvatar = irisHeadNeutral.lg.src;
const reedAvatar = reedHeadNeutral.lg.src;

/**
 * Reed and Iris, characterised the way the app characterises them (the coach
 * picker's taglines, descriptions and voice lines). They are "coaches", never
 * "trainers", and both are AI.
 */

export type CoachId = 'reed' | 'iris';

export interface Coach {
  id: CoachId;
  name: string;
  /** Three words, from the app's coach picker. */
  tagline: string;
  /** The picker's one-line description. */
  summary: string;
  /** A slightly longer, plain description of how this coach works with you. */
  description: string;
  /** What the coach says in their own voice on the picker. */
  quote: string;
  /** Square, transparent-background character art: the coach's neutral head from the asset kit, 640 px. */
  avatar: string;
  /** Alt text for `avatar`. */
  avatarAlt: string;
}

export const coaches: Record<CoachId, Coach> = {
  reed: {
    id: 'reed',
    name: 'Reed',
    tagline: 'Steady. Direct. Dependable.',
    summary: 'Your workout buddy. Practical, consistent, no drama.',
    description:
      'Reed thinks you can do more than you expect. He will push back on a limit once, then respect your call, and he keeps things simple and consistent.',
    quote: 'Show up, do the work, and I’ll make sure you’re doing it right.',
    avatar: reedAvatar,
    avatarAlt: 'Reed, a Delirio AI coach',
  },
  iris: {
    id: 'iris',
    name: 'Iris',
    tagline: 'Warm. Patient. No judgement.',
    summary: 'Empathetic encourager. Warm, patient, celebrates every win.',
    description:
      'Iris pays attention to how training feels and keeps it sustainable. If you need an easier day, she works with you on it, and she celebrates every win.',
    quote: 'I pay attention to how things feel. If something’s off, I want to know.',
    avatar: irisAvatar,
    avatarAlt: 'Iris, a Delirio AI coach',
  },
};

/** The order the page introduces them in. */
export const coachOrder: readonly CoachId[] = ['iris', 'reed'];

export const coachIntro = {
  headline: 'Meet Iris and Reed.',
  description:
    'Two AI coaches with the same app behind them and different ways of talking to you. You choose one when you set up Delirio.',
  /** The pair, in one line. */
  pair: 'Iris and Reed are the two AI coaches you choose between.',
  /** Both coaches are AI and say so. */
  aiNote: 'Reed and Iris are AI coaches, and they will tell you so if you ask.',
  /** How choosing works, stated plainly. */
  choosing:
    'You choose your coach during setup, after hearing each of them. The app has no setting to switch coach afterwards.',
} as const;
