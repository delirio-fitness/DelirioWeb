/**
 * What Delirio is, in the words the product uses about itself.
 *
 * "AI personal trainer" is the category label (it is the App Store name). The
 * two characters inside the app are always "coaches", never "trainers".
 */

export const brand = {
  name: 'Delirio',
  contactEmail: 'contact@delirio.fit',
} as const;

export const positioning = {
  /** The one-sentence answer to "what is this?". */
  statement: 'Delirio is your AI personal trainer.',
  /** The next sentence: what the coach does. Mirrors the App Store description. */
  summary:
    'Your coach builds your plan, talks you through every workout, and stays in touch between sessions.',
  /** The store's closing line, which heads the closing download section. */
  closingLine: 'Training alone is over.',
  /** The line under it. */
  closingSupport: 'Your coach. Ready when you are.',
} as const;
