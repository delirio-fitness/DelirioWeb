/**
 * Every string the `thread` design authors itself, in one place for review.
 *
 * Product facts, prices, the FAQ and every claim come from `src/content`; what
 * is here is (1) structural labels and headings that make no claim, and (2) the
 * scripted example conversation. The conversation illustrates the content
 * layer's statements and never goes beyond them:
 *
 * - coaches change the plan only in the chat, never on a call or mid-workout;
 * - nobody texts from Messages in the scripted thread (iMessage is a Delirio
 *   Plus feature, shown only through the real capture);
 * - a call simply comes in, with no reason given for it;
 * - no coach states a price, claims credentials or a personal experience, or
 *   says anything medical; no promised results.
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
  wordmark: 'Delirio',
  homeLabel: 'Delirio, back to the top',
  primaryNavLabel: 'Sections',

  hero: {
    /** Visible kicker of the h1; the h1 itself is `positioning.closingLine`. */
    exchangeLabel: 'Example messages from Iris, written for this page',
    exchangeNote: 'An example, written for this page.',
    exchange: {
      coach: 'iris',
      medium: 'chat',
      when: 'Monday, 7:30 am',
      where: 'in the app chat',
      before: [
        { from: 'iris', text: 'Morning! Lower body today, about thirty minutes. Whenever suits you.' },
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
    intro: 'Here is how a week goes, from the plan arriving to the phone ringing.',
    note: 'An illustration written for this page, not real messages. You train with one coach; here you hear from both, Iris and Reed.',
    workoutBandLabel: 'During a workout',
    youName: 'You',
    spokenTag: 'said out loud',
    callingLabel: (name: string) => `${name} is calling`,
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
          { from: 'you', text: 'Three days a week, about half an hour. I haven’t trained properly in years.' },
          { from: 'iris', text: 'Then we start where you are. Your plan is ready: three days, around thirty minutes each.' },
        ],
        after: [
          { from: 'you', text: 'Could the first week be a little gentler?' },
          { from: 'iris', text: 'Of course. I’ve eased the first week off. Ask me here whenever something needs to change.' },
        ],
      } satisfies Exchange,
      captureCaption: 'The plan, as it arrives in the app.',
    },
    voice: {
      anchor: 'thread-voice',
      exchange: {
        coach: 'iris',
        medium: 'voice',
        when: 'Monday, 6:04 pm',
        where: 'out loud, mid-workout',
        before: [
          { from: 'iris', text: 'Bulgarian split squats. Eleven reps. Set up when you’re ready.' },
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
        when: 'Wednesday, 6:22 pm',
        where: 'out loud, camera on',
        before: [
          { from: 'reed', text: 'Good depth. Keep your chest up coming out of the bottom.' },
          { from: 'you', text: 'Like that?' },
          { from: 'reed', text: 'That’s it. Two more just like it.' },
        ],
        after: [],
      } satisfies Exchange,
      captureCaption: 'A squat set with the camera on.',
    },
    logging: {
      anchor: 'thread-logging',
      exchange: {
        coach: 'reed',
        medium: 'voice',
        when: 'Wednesday, 6:31 pm',
        where: 'out loud, between sets',
        before: [
          { from: 'reed', text: 'Bench press. 135 for 10.' },
          { from: 'you', text: '135 for 10.' },
          { from: 'reed', text: '135 for 10, logged. Rest, then same again.' },
        ],
        after: [],
      } satisfies Exchange,
      captureCaption: 'The rest timer, with the next set’s target.',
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
        when: 'Tuesday, 8:15 pm',
        where: 'by notification, then in the app chat',
        before: [
          { from: 'reed', text: 'No session tonight. Want to do it tomorrow instead?' },
          { from: 'you', text: 'Work ran late. Honestly, I might skip this week.' },
          { from: 'reed', text: 'I’d rather we keep one. Same session, tomorrow at six?' },
          { from: 'you', text: 'Okay. Tomorrow at six.' },
          { from: 'reed', text: 'Good. It’s moved. Nothing’s lost.' },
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
        where: 'a call in the app',
        before: [
          { from: 'reed', text: 'Hey, good to hear you. How did Thursday’s session feel?' },
          { from: 'you', text: 'Harder than I expected. In a good way.' },
          { from: 'reed', text: 'That’s the right kind of hard. Talk soon.' },
        ],
        after: [],
      } satisfies Exchange,
      callCaption: 'A call with Reed in the app.',
      imessageHeading: 'Texting on iMessage, with Delirio Plus.',
      imessageKind: 'A real screenshot',
      imessageCaption: 'An iMessage thread with Iris, captured on an iPhone.',
      channelsHeading: 'Every way your coach keeps in touch.',
    },
  },

  pricing: {
    plansHeading: 'After your free week',
    includesHeading: 'Delirio Plus includes',
    perUnit: (unit: string) => `a ${unit}`,
  },

  requirements: {
    heading: 'What you need.',
  },

  faq: {
    contactLabel: 'Email us',
  },

  closing: {
    headsLabel: 'Iris and Reed',
  },

  footer: {
    legalLabel: 'Site pages',
    contactHeading: 'Contact',
    followHeading: 'Follow',
    sectionsLabel: 'On this page',
  },
} as const;
