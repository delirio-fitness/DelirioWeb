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
 * The week is one consistent story told against the December captures beside
 * it, which are one profile's data: a plan of Full Body A, Full Body B and a
 * rest day on repeat (the Program capture), trained in the mornings (the
 * reminder is at 7 on weekdays). Sunday: a swap, asked for in the chat. Monday:
 * A, split squats at 20 lb each for 11 (the loop; bench that day was 60, the
 * chart's middle point). Tuesday: B, back squats at 135 for 10, logged out loud
 * (the in-call chat capture, whose lines the exchange repeats) and then checked
 * on camera. Wednesday: rest. Thursday: A missed; it waits, and the reminder
 * moves to 6:30 (the chat capture, repeated line for line). Saturday: A, bench
 * at 65 for 10, 9 and 8 (the history capture, dated Saturday, Nov 28), and a
 * call the user places. The call capture is not shown: it asks about a pull day,
 * which this plan does not have.
 */
import type { CoachId } from '../../content';

export type Speaker = CoachId | 'you';

export interface Line {
  from: Speaker;
  text: string;
  /** A line the visitor types during a call, rather than says. */
  typed?: boolean;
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
      when: 'Monday, 6:40 am',
      where: 'in the app chat',
      before: [
        { from: 'iris', text: 'Morning! Full Body A today, under half an hour.' },
        { from: 'you', text: 'Heading to the gym now.' },
        { from: 'iris', text: 'I’ll be ready when you are.' },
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
    typedTag: 'typed',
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

  /**
   * The six chapters, keyed by capability id, plus the missed-workout chapter,
   * in the order the week happens (Page.tsx renders them in this order).
   */
  chapters: {
    plan: {
      anchor: 'thread-plan',
      exchange: {
        coach: 'iris',
        medium: 'chat',
        when: 'Sunday, 7:40 pm',
        where: 'in the app chat',
        before: [
          { from: 'you', text: 'The pulldown machine at my gym is always taken. Can we swap it?' },
        ],
        after: [
          { from: 'iris', text: 'Done. One-arm dumbbell rows instead of lat pulldowns in Full Body A, same sets and reps.' },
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
        when: 'Monday, 7:04 am',
        where: 'out loud, mid-workout',
        before: [
          // The loop beside it: set 1 of 3, 11 reps at 20 lb each.
          { from: 'iris', text: 'Bulgarian split squats, three sets. Twenty pounds each.' },
          { from: 'iris', text: 'Eleven reps this time, one more than last time.' },
          { from: 'iris', text: 'Stay tall. Drive through the front foot.' },
          { from: 'you', text: 'Can I rest a little longer after this one?' },
          { from: 'iris', text: 'Take your time. Tell me when you’re set.' },
        ],
        after: [],
      } satisfies Exchange,
      captureCaption: 'A split squat set at 20 lb each for 11, with Iris coaching. Recorded silent, looping.',
    },
    logging: {
      anchor: 'thread-logging',
      exchange: {
        coach: 'reed',
        medium: 'voice',
        when: 'Tuesday, 7:03 am',
        where: 'out loud, first set',
        // Line for line the in-call chat capture beside it (a sample conversation).
        before: [
          { from: 'reed', text: 'Squats first. Feet about shoulder width, and take your time on the way down.' },
          { from: 'you', text: '135 for 10.' },
          { from: 'reed', text: 'One thirty-five for ten, got it.' },
        ],
        after: [
          { from: 'you', text: 'How deep should I go on these?', typed: true },
          { from: 'reed', text: 'Thighs about parallel. If your heels come up, stop a little.' },
        ],
      } satisfies Exchange,
      captureCaption: 'The same exchange in the app’s in-call chat, with what you say and Reed saying it back. The conversation is a sample, not a member’s.',
    },
    form: {
      anchor: 'thread-form',
      exchange: {
        coach: 'reed',
        medium: 'voice',
        when: 'Tuesday, 7:08 am',
        where: 'out loud, camera on',
        before: [
          { from: 'reed', text: 'Good depth. Keep your chest up coming out of the bottom.' },
          { from: 'reed', text: 'Better over those last few. Chest is staying up. Keep it there.' },
        ],
        after: [],
      } satisfies Exchange,
      captureCaption: 'A back squat set at 135 lb for 10 with the camera on. The camera view shows a sample image.',
    },
    missed: {
      anchor: 'thread-missed',
      exchange: {
        coach: 'iris',
        medium: 'chat',
        when: 'Thursday, 9:06 am',
        where: 'in the app chat',
        // Line for line the chat capture beside it (a sample conversation).
        before: [
          { from: 'you', text: 'Missed my workout this morning, work started early.' },
          { from: 'iris', text: 'That happens. Full Body A is still next and it’ll be right there when you get to it.' },
          { from: 'you', text: 'Can you make my reminder 6:30 instead of 7 on weekdays?' },
        ],
        after: [
          { from: 'iris', text: 'Changing your workout reminder to 6:30 am on weekdays. It repeats every week.' },
          { from: 'iris', text: 'Done. You’ll get it at 6:30 from now on.' },
        ],
      } satisfies Exchange,
      captureCaption: 'The same exchange in the app’s chat. The conversation is a sample, not a member’s messages.',
    },
    tracking: {
      anchor: 'thread-tracking',
      exchange: {
        coach: 'iris',
        medium: 'chat',
        when: 'Saturday, 7:52 am',
        where: 'in the app chat',
        before: [
          { from: 'you', text: 'Bench went up today.' },
          { from: 'iris', text: 'It did. 65 for 10, 9 and 8, up from 60 on Monday.' },
          { from: 'iris', text: 'Next time, stay at 65 and aim for 11, 10 and 9. Nice work.' },
        ],
        after: [],
      } satisfies Exchange,
      captureCaption: 'Bench press history: last time 65 lb for 10, 9 and 8, next time 11, 10 and 9, and the top set charted.',
    },
    contact: {
      anchor: 'thread-contact',
      call: {
        coach: 'reed',
        medium: 'call',
        when: 'Saturday, 12:40 pm',
        where: 'you call Reed, in the app',
        before: [
          { from: 'reed', text: 'Hey, good to hear you. How did this morning go?' },
          { from: 'you', text: 'Good. Bench went up.' },
          { from: 'reed', text: 'That’s what we want. Enjoy the weekend.' },
        ],
        after: [],
      } satisfies Exchange,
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
