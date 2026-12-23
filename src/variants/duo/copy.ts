import type { CoachId } from '../../content';
import type { MessageLine } from '../../landing';

/**
 * What the two hosts say. The facts stay in `src/content`; these are the same
 * facts in each coach's own mouth: Iris warm, patient, a little teasing; Reed
 * dry, direct, economical. Every line has to be true of the app and sayable by
 * the app's coach.
 *
 * Each pair shares one box (the page keeps room for the longer line), so keep
 * the two about the same length.
 */
export type Lines = Record<CoachId, string>;

export const labels = {
  home: 'Delirio, home',
  nav: 'Sections',
  you: 'You',
  follow: 'Follow',
  /** The two buttons. Never "choose your coach": the page is handed over, nothing is picked. */
  pages: { iris: 'Iris’s page', reed: 'Reed’s page' } satisfies Lines,
  pagesGroup: 'Whose page is it',
} as const;

/** The section headlines, said by whoever has the page. */
export const headlines = {
  plan: {
    iris: 'I’ll build a plan that fits your actual life.',
    reed: 'I’ll write your plan. Your job is turning up.',
  },
  voice: {
    iris: 'I’ll talk you through every single set.',
    reed: 'I’ll talk you through it. You lift it.',
  },
  form: {
    iris: 'Turn the camera on. I’ll watch your form.',
    reed: 'Turn the camera on. I’ll check your form.',
  },
  logging: {
    iris: 'Say it out loud. I’ll write it down.',
    reed: 'Say the numbers. I’ll log them all.',
  },
  contact: {
    iris: 'I’ll text you. Sometimes I even call.',
    reed: 'I’ll text you. Sometimes I call. Pick up.',
  },
} as const satisfies Record<string, Lines>;

/** Speech bubbles beside the figures. */
export const bubbles = {
  hello: {
    iris: 'Hi, I’m Iris. My page! Tap Reed if you like fewer feelings.',
    reed: 'Reed. My page now. Tap Iris if you came for the confetti.',
  },
  plan: {
    iris: 'Hate lunges? Tell me. I won’t cry.',
    reed: 'Hate lunges? Say so. They’re gone.',
  },
  /** The other one, from the edge of the picture. Keyed by who has the page, so said by the other. */
  heckle: {
    iris: 'She’s cried before.',
    reed: 'He’s fun at parties.',
  },
  form: {
    iris: 'Soft elbows. Yes! Just like that.',
    reed: 'Chest up. Sit back a little more.',
  },
  logged: {
    iris: 'Got it. One more than last time!',
    reed: 'One thirty-five for ten. Got it.',
  },
  call: {
    iris: 'Pick up! I have questions.',
    reed: 'Still ringing. I’ve got all day.',
  },
  price: {
    iris: 'Take the week. See if you like me!',
    reed: 'Seven days. No card. No speech either.',
  },
  faq: {
    iris: 'Ask me anything. There are no silly ones.',
    reed: 'Ten questions. I kept the answers short.',
  },
  closing: {
    iris: 'See you in there? I’ll save you a spot.',
    reed: 'That’s enough scrolling. Get your shoes.',
  },
} as const satisfies Record<string, Lines>;

/** What you say out loud to log a set: the figure standing on them is taking them down. */
export const spoken: Lines = { iris: '“20 for 11”', reed: '“135 for 10”' };

/** Arrow labels on the phones, naming what is on the screen. */
export const callouts = {
  today: { iris: 'Today’s workout', reed: 'Today’s workout' },
  edit: { iris: 'Change it', reed: 'Change it' },
  talking: { iris: 'Me, talking', reed: 'What’s next' },
  target: { iris: 'Reps to hit', reed: 'When to rest' },
  camera: { iris: 'You, on camera', reed: 'You, on camera' },
} as const satisfies Record<string, Lines>;

/** The iMessage threads. Iris's 24 minutes and Reed's 33 are the ones on their home screens. */
export const threads: Record<CoachId, readonly MessageLine[]> = {
  iris: [
    { from: 'coach', text: 'Full Body B is up next. You in?' },
    { from: 'you', text: 'its raining and my couch is SO comfortable' },
    { from: 'coach', text: 'The couch will still be there in 24 minutes.' },
    { from: 'you', text: 'ugh fine' },
    { from: 'coach', text: 'That’s the spirit. Kind of.' },
  ],
  reed: [
    { from: 'coach', text: 'Legs today. 33 minutes.' },
    { from: 'you', text: 'its raining and my couch is SO comfortable' },
    { from: 'coach', text: 'It’s dry in the gym.' },
    { from: 'you', text: 'ugh fine' },
    { from: 'coach', text: 'Good. The couch says bye.' },
  ],
};

export const threadStamp = 'Today 7:02 AM';
