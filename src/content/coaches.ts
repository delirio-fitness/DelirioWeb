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
  /** One short sentence on how this coach works with you. */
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
    description: 'Reed pushes back once, then respects your call.',
    quote: 'Show up, do the work, and I’ll make sure you’re doing it right.',
    avatar: reedAvatar,
    avatarAlt: 'Reed, a Delirio AI coach',
  },
  iris: {
    id: 'iris',
    name: 'Iris',
    tagline: 'Warm. Patient. No judgement.',
    description: 'Iris goes by how training feels, and celebrates every win.',
    quote: 'I pay attention to how things feel. If something’s off, I want to know.',
    avatar: irisAvatar,
    avatarAlt: 'Iris, a Delirio AI coach',
  },
};

/** The order the page introduces them in. */
export const coachOrder: readonly CoachId[] = ['iris', 'reed'];

export const coachIntro = {
  headline: 'Meet Iris and Reed.',
  description: 'They’re both AI, they’re nothing alike, and you pick one when you set up.',
} as const;

export interface CoachReply {
  id: string;
  /** What you tell your coach. */
  you: string;
  /** How each of them answers it. */
  replies: Record<CoachId, string>;
}

/** The same thing said to both coaches: the difference between them, shown rather than explained. */
export const coachReplies: readonly CoachReply[] = [
  {
    id: 'not-today',
    you: 'I really don’t feel like it today.',
    replies: {
      iris: 'That’s okay. Give me ten minutes, then decide.',
      reed: 'Noted. Shoes on anyway.',
    },
  },
  {
    id: 'hard-set',
    you: 'That set was horrible.',
    replies: {
      iris: 'And you finished it anyway. Breathe. Be a little proud.',
      reed: 'Horrible still counts. Rest up, then we go again.',
    },
  },
  {
    id: 'two-weeks-off',
    you: 'I haven’t trained in two weeks.',
    replies: {
      iris: 'I’m just glad you’re back. Let’s start with one workout.',
      reed: 'Your plan waited. So did I. Let’s go.',
    },
  },
];
