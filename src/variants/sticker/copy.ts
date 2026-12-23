/**
 * Every string the sticker design authors itself, in one place for review.
 *
 * Product claims, prices and facts are NOT here: they come from `src/content`.
 * What is here is small: the labels that name things on the app's screens, and
 * lines the coaches could really say. Each must agree with the screen it sits on.
 */

export const bubbles = {
  /** Iris between sets, on the rest screen: next is set 3, 20 lb each for 9. */
  voice: 'Breathe. One more set. You’ve got nine in you.',
  /** Reed, watching a back squat on camera. The store frame's own line. */
  form: 'Chest up. Sit back a little more.',
  /** The lifter, out loud. */
  logged: '135 for 10.',
  /** Reed on a push, pull, legs, rest cycle. */
  plan: 'Push, pull, legs, rest. Yes, rest.',
} as const;

/** Arrow labels: two to four words naming what the arrow touches. */
export const callouts = {
  /** The rest screen's "Next" card. */
  next: 'What’s next',
  /** The same screen's countdown. */
  rest: 'When to rest',
  /** The camera tile. */
  camera: 'You, on camera',
  /** Bench history: 10, 9 and 8 last time; 11, 10 and 9 next time. */
  target: 'One more rep',
  /** The Program tab's row of days. */
  days: 'Day by day',
  /** An exercise's row: 3 × 12, 1 min rest. */
  sets: 'Sets, reps, rest',
} as const;

/** The set cards, as the app words them. Set 1 is the one just said out loud. */
export const setCards = [
  { set: 'Set 1', load: '135 lb × 10', done: true },
  { set: 'Set 2', load: '135 lb × 10', done: false },
] as const;

/** The bench history's three top sets, as the steps Iris has climbed. The chart on the phone shows the same. */
export const steps = ['55 lb', '60 lb', '65 lb'] as const;

/** Written to be true; the app's home screen shows the same 24 minutes. */
export const thread = [
  { from: 'coach', text: 'Full Body B is up next. You in?' },
  { from: 'you', text: 'its raining and my couch is SO comfortable' },
  { from: 'coach', text: 'The couch will still be there in 24 minutes.' },
  { from: 'you', text: 'ugh fine' },
  { from: 'coach', text: 'That’s the spirit. Kind of.' },
] as const;

export const labels = {
  /** Prefixes for speech bubbles, read by screen readers only: "Iris says:". */
  says: 'says:',
  youSay: 'You say:',
  pauseVideo: 'Pause video',
  playVideo: 'Play video',
  headerNav: 'Sections',
  home: 'Delirio home',
  /** On set cards. */
  logged: 'Logged',
  log: 'Log',
  /** Starbursts: on the bench history's top set, and on the free week. */
  record: ['New', 'record'],
  free: ['7 days', 'free'],
  follow: 'Follow',
  /** Above the first message. */
  stamp: 'Today 7:02 AM',
} as const;
