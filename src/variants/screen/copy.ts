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
    /** True of every screen on the page: all are the app's own, and the preview renders carry sample data. */
    intro: 'Every screen on this page is from the app. Some show sample data, including the camera view.',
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
      controls: 'In-call chat, microphone and camera, at the top',
      coach: 'Iris, talking you through the set',
      timer: 'The set timer',
    },
    form: {
      cameraOn: 'The camera, switched on',
      cameraView: 'Your camera view, here showing a sample image',
      coach: 'Reed, coaching the set',
    },
    logging: {
      next: 'The next set and its target',
      log: 'The set just done, ready to log or edit',
      rest: 'The rest timer',
    },
    tracking: {
      lastNext: 'Last time beside next time',
      unlock: 'What it takes to move up in weight',
      chart: 'The top set, charted over three months',
    },
  },

  contact: {
    callCaption: 'A call with Reed, in the app.',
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
