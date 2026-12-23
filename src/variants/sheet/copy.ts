import type { MessageLine } from '../../landing';

/**
 * Every string this design writes itself. Facts, prices and headlines come from `src/content`;
 * what is here are labels that name what a picture shows, and lines the coaches say, each of which
 * matches the capture it sits beside.
 */
export const labels = {
  /** On the split squat loop: Iris's ring, and the reps. */
  voiceRing: 'Iris, in your ear',
  voiceReps: 'Reps to hit',
  planDays: 'Day by day',
  formCamera: 'You, on camera',
  formCoach: 'Reed, watching',
  logged: 'Logged',
  /** The bench history capture: 55, then 60, then 65 lb. */
  liftName: 'Bench press',
  lifts: ['55', '60', '65 lb'],
  record: 'New record',
  /** The call sticker, ringing, then answered (a timer follows the name). */
  calling: 'Reed is calling',
  onCall: 'Reed',
  /** On the loose sticker that shows the others can be picked up. */
  peel: ['Go on,', 'peel one.'],
  freeWeek: ['Free', 'for 7 days'],
  says: 'says:',
  youSay: 'You say:',
  home: 'Delirio home',
  footerFollow: 'Follow',
  footerSite: 'Site',
  pauseVideo: 'Pause video',
  playVideo: 'Play video',
} as const;

export const lines = {
  /** Iris, mid-set, over the loop. */
  voice: 'Two more. Drive through your front heel.',
  /** The chat with Reed about a short evening, cut down. */
  planYou: 'I’ve only got 20 minutes.',
  planReed: 'Done. Two exercises today.',
  logYou: '135 for 10',
} as const;

/** The set cards under "135 for 10". */
export const sets = [
  { name: 'Set 1', target: '135 lb × 10', logged: true },
  { name: 'Set 2', target: '135 lb × 10', logged: false },
  { name: 'Set 3', target: '135 lb × 10', logged: false },
] as const;

export const thread: readonly MessageLine[] = [
  { from: 'coach', text: 'Full Body B is up next. You in?' },
  { from: 'you', text: 'its raining and my couch is SO comfortable' },
  { from: 'coach', text: 'The couch will still be there in 24 minutes.' },
  { from: 'you', text: 'ugh fine' },
  { from: 'coach', text: 'That’s the spirit. Kind of.' },
];
