/**
 * What Delirio is, in the words the product uses about itself.
 *
 * "AI personal trainer" is the category label (it is the App Store name). The
 * two characters inside the app are always "coaches", never "trainers".
 */

export const brand = {
  name: 'Delirio',
  /** The App Store listing name. */
  appStoreName: 'Delirio: AI Personal Trainer',
  /** The category, as a noun phrase: "Delirio is your AI personal trainer." */
  category: 'AI personal trainer',
  platform: 'iPhone',
  contactEmail: 'contact@delirio.fit',
} as const;

export interface Situation {
  /** A moment when training usually stalls, said from the visitor's side. */
  title: string;
  /** What Delirio does about it, concretely. */
  description: string;
}

export const positioning = {
  /** The one-sentence answer to "what is this?". */
  statement: 'Delirio is your AI personal trainer.',
  /** The next sentence: what the coach does. Mirrors the App Store description. */
  summary:
    'Your coach builds your plan, talks you through every workout, and stays in touch between sessions.',
  /** The store's closing line. */
  closingLine: 'Training alone is over.',
  /** Where it runs, as a short reassurance line. */
  availability: 'On iPhone.',

  /** Headlines in use on the page. Each is a complete sentence. */
  headlines: {
    /** The shipped hero. */
    withoutThePlanning: 'Get fit and stay fit without the planning.',
    /** Written for the retired `?v=a` hero (`HeroV3`, deleted); unused on the page now. */
    coachAdapts: 'Your energy shifts. Your coach adapts, so you can get fit, stay fit, and keep going.',
    /** The download section that closes every page. */
    readyWhenYouAre: 'Your coach. Ready when you are.',
  },

  /** Support line for the "coach adapts" headline. */
  adaptsSupport:
    'When your energy, time, or motivation changes, tell your coach, and your plan changes with you.',

  /** The problem band: four moments where training usually stalls. */
  situationsTitle: 'When staying fit feels harder...',
  situations: [
    {
      title: 'Energy and strength change.',
      description: 'Tell your coach in the chat how you feel today, and your coach changes the plan to match.',
    },
    {
      title: 'Motivation drops.',
      description: 'Set reminders for your workouts, and your coach follows up when you miss one.',
    },
    {
      title: 'Time gets squeezed.',
      description: 'Ask your coach to fit the workout into the time you actually have.',
    },
    {
      title: 'Getting back into it feels overwhelming.',
      description: 'Every exercise has a target for next time, so you always know the next step.',
    },
  ] satisfies readonly Situation[],

  /** Missing a day, and coming back to it. */
  continuity: {
    headline: 'A missed workout. Not an abandoned plan.',
    description:
      'Your plan is a cycle, not a calendar, so a missed day just waits for you. If you had a reminder set, your coach follows up, and you pick up with the next workout.',
  },
} as const;
