import {
  FOUNDING_MONTHLY_PRICE_USD,
  FOUNDING_YEARLY_PRICE_USD,
  LIST_MONTHLY_PRICE_USD,
  LIST_YEARLY_PRICE_USD,
} from '../config/product';

/**
 * Delirio Plus pricing, derived from the price constants in `config/product`.
 * No figure is typed out here: every price string is built from those numbers.
 *
 * Presentation rules this data is shaped for: the founding rate is the price;
 * the standard rate is stated in a plain sentence beside it. No percent-off
 * badge, no "save $X", no strikethrough, and no date or deadline on the
 * founding rate.
 */

/** `4.99` → `$4.99`; `2.5` → `$2.50`. US dollars, always two decimals. */
export function formatUsd(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export type BillingPeriod = 'monthly' | 'annual';

export interface PlanPrice {
  period: BillingPeriod;
  /** "Monthly" / "Annual". */
  name: string;
  /** "month" / "year": the unit the price is billed per. */
  unit: 'month' | 'year';
  /** The founding rate, the price a new subscriber pays. */
  amount: number;
  /** `amount`, formatted. */
  price: string;
  /** The standard rate for the same period. */
  standardAmount: number;
  standardPrice: string;
  /** "$4.99 a month" */
  priceSentence: string;
  /** "The standard rate is $29.99 a month." */
  standardRateSentence: string;
  /** Annual only: the founding rate spread over twelve months, as an approximation. */
  approxMonthly?: string;
  /** "Billed monthly." / "Billed once a year." */
  billing: string;
}

function plan(period: BillingPeriod, amount: number, standardAmount: number): PlanPrice {
  const unit = period === 'monthly' ? 'month' : 'year';
  const price = formatUsd(amount);
  const standardPrice = formatUsd(standardAmount);
  return {
    period,
    name: period === 'monthly' ? 'Monthly' : 'Annual',
    unit,
    amount,
    price,
    standardAmount,
    standardPrice,
    priceSentence: `${price} a ${unit}`,
    standardRateSentence: `The standard rate is ${standardPrice} a ${unit}.`,
    approxMonthly: period === 'annual' ? `about ${formatUsd(Math.round((amount / 12) * 100) / 100)} a month` : undefined,
    billing: period === 'monthly' ? 'Billed monthly.' : 'Billed once a year.',
  };
}

const monthly = plan('monthly', FOUNDING_MONTHLY_PRICE_USD, LIST_MONTHLY_PRICE_USD);
const annual = plan('annual', FOUNDING_YEARLY_PRICE_USD, LIST_YEARLY_PRICE_USD);

export const pricing = {
  planName: 'Delirio Plus',
  rateName: 'Founding rate',
  plans: { monthly, annual },
  planOrder: ['monthly', 'annual'] as const,

  /** "Delirio Plus is $4.99 a month or $29.99 a year at the founding rate." */
  summary: `Delirio Plus is ${monthly.priceSentence} or ${annual.priceSentence} at the founding rate.`,
  /** "The standard rate is $29.99 a month or $179.99 a year." */
  standardRate: `The standard rate is ${monthly.standardPrice} a ${monthly.unit} or ${annual.standardPrice} a ${annual.unit}.`,
  /** What the founding rate is, without a deadline. Mirrors the Terms. */
  foundingRateNote:
    'Once you subscribe at the founding rate, your subscription renews at that same price for as long as it stays active. It does not step up to the standard rate.',

  /** What Delirio Plus includes, in the app paywall's own words. */
  includes: [
    'A training plan from your coach, changed whenever you ask in the chat.',
    'Live workouts coached by voice, with form feedback when your camera is on.',
    'Phone calls with your coach, and reminders before your workouts.',
    'Text your coach between workouts on iMessage.',
  ],

  currency: 'Prices are in US dollars. The App Store shows the price in your local currency.',
  purchase: 'You subscribe inside the app, through Apple. The subscription renews automatically until you cancel.',
  cancellation: 'Cancel any time in your Apple Account settings. There is no contract and no cancellation fee.',
} as const;
