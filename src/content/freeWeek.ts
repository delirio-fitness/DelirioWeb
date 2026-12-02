/**
 * The free week. Delirio grants it, not the App Store: it needs no payment
 * method, starts counting at the first finished workout, and simply ends. It is
 * never an App Store trial, never converts into a paid plan, and is not described
 * as "one per person".
 *
 * `headline` and `terms` are the app's own lines from its free-week screen.
 */
export const freeWeek = {
  name: 'Free week',
  days: 7,
  headline: 'Your first week is on us.',
  terms: 'Free for 7 days. No payment collected.',
  /** The mechanics, in the order a visitor asks about them. */
  details: [
    'The 7 days start when you finish your first workout, not when you download the app.',
    'You don’t need a payment method, and there is nothing to cancel. When the week is over, it simply ends.',
    'Everything in the app is included, except texting your coach on iMessage, which comes with Delirio Plus.',
  ],
  /** What happens next, without implying anything renews on its own. */
  afterwards: 'To keep training with your coach after that, you can subscribe to Delirio Plus in the app.',
} as const;
