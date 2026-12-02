/**
 * Every string the `screen` design writes itself, in one place for review.
 *
 * Product claims, prices and facts are NOT here: they come from `src/content`.
 * What is here is the page's own furniture: section labels, captions that say
 * what a capture shows, the labels on the numbered pins, control labels and alt
 * text the kit does not already carry. Captions describe what is on the screen;
 * none of them adds a claim. House style follows the app's copy rules: sentence
 * case, no em dashes.
 */
export const copy = {
  nav: {
    primaryLabel: 'Primary',
    footerLabel: 'Site',
    followLabel: 'Follow Delirio',
  },

  hero: {
    /** Under the hero phone. The loop is real but silent; say both. */
    caption:
      'Recorded in the app: a Bulgarian split squat set with Iris coaching. Shown without sound.',
    pins: {
      progress: 'How far through the workout you are',
      coach: 'Iris, coaching the set',
      exercise: 'The exercise, set 1 of 3',
    },
  },

  video: {
    pause: 'Pause',
    play: 'Play',
    pauseLabel: 'Pause the workout video',
    playLabel: 'Play the workout video',
  },

  product: {
    title: 'What Delirio does',
  },

  how: {
    /**
     * True of every screen on the page, the hero loop, the chat and the coach
     * picker included: all are the app's own screens, every workout, number and
     * conversation on them is sample data, and the camera tile holds a sample image.
     */
    intro:
      'Every screen on this page is from the app. The workouts, numbers and conversations on them are samples, and so is the camera view.',
    pinsLabel: 'What the numbers point to',
  },

  /** Pin labels for each capability's capture. Each names something visible on that screen. */
  plates: {
    plan: {
      days: 'The days of your plan',
      edit: 'Edit Plan, to change it yourself',
      exercises: 'Each exercise with its sets, reps and rest',
    },
    voice: {
      next: 'What comes next: set 3, 20 lb each for 9',
      coach: 'Iris, talking you through the workout',
      rest: 'The rest timer, counting down',
    },
    form: {
      cameraOn: 'The camera, switched on',
      cameraView: 'Your camera view, here showing a sample image',
      coach: 'Reed, coaching the set',
    },
    logging: {
      chat: 'The call’s conversation, written out',
      said: 'What you said: 135 for 10',
      readBack: 'Reed saying it back, so a mistake is easy to catch',
    },
    tracking: {
      lastNext: 'Last time, 65 lb for 10, 9 and 8, beside next time',
      unlock: 'What it takes to move up to 70 lb',
      chart: 'The top set, charted: 55 lb up to 65',
    },
  },

  coaches: {
    /** Under the picker capture: product copy, not sample data. */
    pickerCaption: 'The coach picker, where you choose during setup.',
  },

  contact: {
    callCaption: 'A call with Reed, in the app.',
    /** The chat capture is a preview render of a fixture conversation: say so. */
    chatCaption:
      'The chat with Iris, in the app. The conversation is a sample, not a member’s messages.',
    /** Names the list of channels shown as text beside the call. */
    moreLabel: 'More ways to keep in touch',
  },

  pricing: {
    includesTitle: 'What Delirio Plus includes',
    requirementsTitle: 'What you need',
    /** Wraps the content layer's "about $2.50 a month" into a sentence. */
    approxMonthly: (approx: string) => `That is ${approx}.`,
  },
} as const;
