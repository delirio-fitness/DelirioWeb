/**
 * Every string the `thread` design authors itself, in one place for review.
 *
 * Product facts, prices, the FAQ and every claim come from `src/content`; what
 * is here is (1) structural labels and headings that make no claim, and (2) the
 * scripted example conversation. The conversation illustrates the content
 * layer's statements and never goes beyond them:
 *
 * - coaches change the plan (and reminders) only in the chat, never on a call
 *   or mid-workout; setup happens in the app's screens, not in a conversation;
 * - the plan is a cycle, not a calendar: a missed session waits, nothing is
 *   moved, and the coach follows up only because a reminder was set;
 * - nobody texts from Messages in the scripted thread (iMessage is a Delirio
 *   Plus feature, described in words only);
 * - the one call is the visitor calling the coach; the page never says when the
 *   coach calls;
 * - form feedback comes from short clips, a few seconds behind, so no line has
 *   the coach confirming a rep the moment it is asked about;
 * - no coach states a price, claims credentials or a personal experience, or
 *   says anything medical; no promised results.
 *
 * The week is one consistent story told against the captures beside it: the
 * plan is two full-body workouts and a rest day on repeat (the Program capture),
 * trained Monday (A: split squats, the loop), Tuesday (B: back squats, the
 * camera capture), Thursday (A again: bench, the history capture, dated a
 * Thursday) and missed on Friday. Bench is only ever 102.5 lb.
 */
import type { CoachId } from '../../content';

export type Speaker = CoachId | 'you';

export interface Line {
  from: Speaker;
  text: string;
}

/** Where an exchange happens, which decides how it is drawn. */
export type Medium = 'chat' | 'voice' | 'call';

export interface Exchange {
  coach: CoachId;
  medium: Medium;
  /** The divider at the top of the exchange: when it happens. */
  when: string;
  /** Where it happens, said plainly beside `when`. */
  where: string;
  /** Lines before the app screen opens out in the thread. */
  before: readonly Line[];
  /** Lines after it (may be empty). */
  after: readonly Line[];
}

export const copy = {
  homeLabel: 'Delirio, back to the top',
  primaryNavLabel: 'Sections',

  hero: {
    exchangeNote: 'An example, written for this page.',
    exchange: {
      coach: 'iris',
      medium: 'chat',
      when: 'Monday, 7:30 am',
      where: 'in the app chat',
      before: [
        { from: 'iris', text: 'Morning! Full Body A today, under half an hour. Whenever suits you.' },
        { from: 'you', text: 'After work, around six?' },
        { from: 'iris', text: 'Six it is. I’ll be ready when you are.' },
      ],
      after: [],
    } satisfies Exchange,
  },

  product: {
    heading: 'Six things your coach does.',
    indexLabel: 'Jump to each one in the example week',
  },

  coaches: {
    quoteLabel: (name: string) => `${name}, in ${name === 'Iris' ? 'her' : 'his'} own words`,
  },

  week: {
    heading: 'A week with your coach.',
    intro: 'Here is how a week can go, from a change to your plan to a call with your coach.',
    note: 'An illustration written for this page, not real messages. You train with one coach; here you hear from both, Iris and Reed.',
    youName: 'You',
    /** On every exchange's divider, so a visitor who lands mid-page still knows. */
    exampleTag: 'Example',
    spokenTag: 'said out loud',
    callingLabel: (name: string) => `Calling ${name}`,
    /** Prefix for each exchange's accessible name. */
    exchangeLabel: (coachName: string, where: string, when: string) =>
      `Illustration: example exchange with ${coachName}, ${where}, ${when}`,
    captureLabel: 'The real app',
    videoPause: 'Pause the workout video',
    videoPlay: 'Play the workout video',
    videoPauseShort: 'Pause',
    videoPlayShort: 'Play',
  },

  /** The six chapters, keyed by capability id, plus the missed-workout chapter. */
  chapters: {
    plan: {
      anchor: 'thread-plan',
      exchange: {
        coach: 'iris',
        medium: 'chat',
        when: 'Sunday, 8:10 pm',
        where: 'in the app chat',
        before: [
          { from: 'iris', text: 'That’s setup done. Your plan is two full-body workouts and a rest day, on repeat.' },
          { from: 'you', text: 'The pulldown machine at my gym is always taken. Can we swap it?' },
        ],
        after: [
          { from: 'iris', text: 'Done. One-arm dumbbell rows instead, same sets and reps.' },
          { from: 'iris', text: 'Ask me here whenever something needs to change.' },
        ],
      } satisfies Exchange,
      captureCaption: 'Full Body A in the Program tab, before the swap.',
    },
    voice: {
      anchor: 'thread-voice',
      exchange: {
        coach: 'iris',
        medium: 'voice',
        when: 'Monday, 6:04 pm',
        where: 'out loud, mid-workout',
        before: [
          { from: 'iris', text: 'Bulgarian split squats, three sets. Set up when you’re ready.' },
          { from: 'iris', text: 'Stay tall. Drive through the front foot.' },
          { from: 'you', text: 'Can I rest a little longer after this one?' },
          { from: 'iris', text: 'Take your time. Tell me when you’re set.' },
        ],
        after: [],
      } satisfies Exchange,
      captureCaption: 'A set in the app, with Iris coaching. Six seconds, silent, looping.',
    },
    form: {
      anchor: 'thread-form',
      exchange: {
        coach: 'reed',
        medium: 'voice',
        when: 'Tuesday, 6:22 pm',
        where: 'out loud, camera on',
        before: [
          { from: 'reed', text: 'Good depth. Keep your chest up coming out of the bottom.' },
          { from: 'reed', text: 'Better over those last few. Chest is staying up. Keep it there.' },
        ],
        after: [],
      } satisfies Exchange,
      captureCaption: 'A back squat set with the camera on. The camera view shows a sample image.',
    },
    logging: {
      anchor: 'thread-logging',
      exchange: {
        coach: 'reed',
        medium: 'voice',
        when: 'Tuesday, 6:31 pm',
        where: 'out loud, between sets',
        before: [
          // The same back squat as the form chapter's capture (set 1 of 3, 10
          // reps), with the content layer's own example numbers.
          { from: 'reed', text: 'Back squat, set one. What did you get?' },
          { from: 'you', text: '135 for 10.' },
          { from: 'reed', text: '135 for 10, logged. Rest, then set two.' },
        ],
        after: [],
      } satisfies Exchange,
    },
    tracking: {
      anchor: 'thread-tracking',
      exchange: {
        coach: 'iris',
        medium: 'chat',
        when: 'Thursday, 7:12 pm',
        where: 'in the app chat',
        before: [
          { from: 'you', text: 'Bench felt easier today.' },
          { from: 'iris', text: 'It shows. 102.5 for 10, 10 and 9, all in your log.' },
          { from: 'iris', text: 'Next time we aim for 11, 11 and 10. Nice work today.' },
        ],
        after: [],
      } satisfies Exchange,
      captureCaption: 'Bench press history: last time, next time, and the chart.',
    },
    missed: {
      anchor: 'thread-missed',
      exchange: {
        coach: 'reed',
        medium: 'chat',
        when: 'Friday, 8:15 pm',
        where: 'by notification, then in the app chat',
        before: [
          { from: 'reed', text: 'Six o’clock came and went. Full Body B is still there when you’re ready.' },
          { from: 'you', text: 'Work ran late. Honestly, I might skip it this week.' },
          { from: 'reed', text: 'I’d rather you didn’t. Tomorrow morning?' },
          { from: 'you', text: 'Not this weekend. Monday.' },
          { from: 'reed', text: 'Monday, then. It’ll be waiting. Want a reminder at six?' },
          { from: 'you', text: 'Yes please.' },
          { from: 'reed', text: 'Done. Six on Monday.' },
        ],
        after: [],
      } satisfies Exchange,
    },
    contact: {
      anchor: 'thread-contact',
      call: {
        coach: 'reed',
        medium: 'call',
        when: 'Saturday, 12:40 pm',
        where: 'you call Reed, in the app',
        before: [
          // The call screen's own line.
          { from: 'reed', text: 'Hey, good to hear you. How did Thursday’s session feel?' },
          { from: 'you', text: 'Good. Bench felt easier.' },
          { from: 'reed', text: 'That’s what we want. Enjoy the weekend.' },
        ],
        after: [],
      } satisfies Exchange,
      callCaption: 'A call with Reed in the app.',
      imessageHeading: 'Texting on iMessage, with Delirio Plus.',
      channelsHeading: 'Every way your coach keeps in touch.',
    },
  },

  pricing: {
    includesHeading: 'Delirio Plus includes',
    perUnit: (unit: string) => `a ${unit}`,
  },

  requirements: {
    heading: 'What you need.',
  },

  footer: {
    legalLabel: 'Site pages',
    contactHeading: 'Contact',
    followHeading: 'Follow',
    sectionsLabel: 'On this page',
  },
} as const;
