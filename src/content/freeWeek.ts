/**
 * The free week. Delirio grants it, not the App Store: it needs no payment
 * method, starts counting at the first finished workout, and simply ends. It is
 * never an App Store trial, never converts into a paid plan, and is not described
 * as "one per person".
 *
 * `headline` and `terms` are the app's own lines from its free-week screen.
 */
export const freeWeek = {
  headline: 'Your first week is on us.',
  terms: 'Free for 7 days. No payment collected.',
  /** How it starts and ends, in one line. */
  how: 'It starts when you finish your first workout, and then it simply ends. Nothing to cancel.',
} as const;
