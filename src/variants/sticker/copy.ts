/**
 * Every string the sticker design authors itself, in one place for review.
 *
 * Product claims, prices and facts are NOT here: they come from `src/content`.
 * What is here is small: labels and illustrative lines in the coaches' voices
 * for speech bubbles. (Every image's alt text is the kit's own; the page needs
 * no composition alt of its own, since each sticker and capture is a separate
 * image with its own description.) Those lines illustrate a
 * moment; they never claim a result, a price, a credential, or a personal
 * experience, and they say nothing medical or about nutrition or medication.
 */

/** Lines spoken in speech bubbles. Each names who says it, for screen readers. */
export const bubbles = {
  /** Iris, mid-set, over the real split squat loop. The store frame's own line. */
  voice: { coach: 'iris', text: 'Two more. Drive through your front heel.' },
  /** Reed, watching the camera on the bent-over reverse fly beside him. */
  form: { coach: 'reed', text: 'Keep your back flat. Lead with the elbows.' },
  /**
   * The lifter, out loud: the content layer's own example, beside a back squat
   * set of 10 reps whose weight is not entered yet, so nothing on screen disagrees.
   */
  logSaid: { text: '135 for 10.' },
  /** Reed saying the numbers back, which is what the app does. */
  logEcho: { coach: 'reed', text: '135 for 10. Logged.' },
  /** Iris on the next session, matching the history capture's "stay at 102.5 lb" target. */
  tracking: { coach: 'iris', text: 'Same weight as last time. Go for one more rep.' },
  /** Reed explaining the plan beside him: a push-pull-legs split with a rest day, as a cycle. */
  plan: { coach: 'reed', text: 'Push, pull, legs, rest. Then round again.' },
} as const;

export const labels = {
  /** Prefix for a speech bubble, read by screen readers only: "Iris says:". */
  says: 'says:',
  /** Prefix for the visitor's own spoken line, screen readers only. */
  youSay: 'You say:',
  /** The video's control. */
  pauseVideo: 'Pause video',
  playVideo: 'Play video',
  /** The landmark labels. */
  headerNav: 'Sections',
  footerNav: 'Footer',
  /** Home link on the wordmark. */
  home: 'Delirio home',
  /** Under a capture whose camera tile holds the preview's fixture photo. */
  sampleCamera: 'In the app screen shown here, the camera view is a sample image.',
  /** Under every beat that carries a speech bubble: the lines in them are written, not quoted. */
  exampleBubble: 'Speech bubbles show example lines, written for this page.',
  /** Subheading in the pricing section above requirements. */
  whatYouNeed: 'What you need',
  /** Copyright line in the footer, after the year and the brand name. */
  rights: 'All rights reserved.',
} as const;
