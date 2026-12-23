import * as content from '.';
import {
  FOUNDING_MONTHLY_PRICE_USD,
  FOUNDING_YEARLY_PRICE_USD,
  LIST_MONTHLY_PRICE_USD,
  LIST_YEARLY_PRICE_USD,
} from '../config/product';
import { formatUsd } from './pricing';

/** Every string reachable from the content layer's exports, with where it came from. */
function collectStrings(value: unknown, path: string, out: [string, string][] = []): [string, string][] {
  if (typeof value === 'string') out.push([path, value]);
  else if (Array.isArray(value)) value.forEach((item, index) => collectStrings(item, `${path}[${index}]`, out));
  else if (value && typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) {
      // Image imports resolve to file paths, and ids are keys, not copy.
      if (key === 'avatar' || key === 'id') continue;
      collectStrings(item, `${path}.${key}`, out);
    }
  }
  return out;
}

const strings = collectStrings(
  Object.fromEntries(Object.entries(content).filter(([, value]) => typeof value !== 'function')),
  'content',
);

describe('content layer', () => {
  it('has copy to check', () => {
    expect(strings.length).toBeGreaterThan(80);
  });

  /**
   * Claims the product does not make, or no longer makes. Each one was on the
   * live site at some point.
   */
  it.each([
    ['SMS, which is switched off', /\bsms\b/i],
    ['WhatsApp, which was removed', /whatsapp/i],
    ['pose estimation or rep counting, which the camera does not do', /pose|rep count|counts? (your )?reps/i],
    ['streaks, which are not confirmed on any screen', /streak/i],
    ['nutrition tracking or a health dashboard', /nutrition track|track(s|ing)? (your )?nutrition|dashboard|widget|apple watch/i],
    ['a "quiz"', /\bquiz/i],
    ['an App Store trial or "one per person"', /free trial|app store trial|per person|introductory offer/i],
    ['a discount against the standard rate', /\bsave\b|% off|\bpercent\b|strikethrough|was \$/i],
    ['a deadline on the founding rate', /limited time|\bends on\b|until \w+ \d|while it lasts|for now/i],
    ['"private by design" or "never share"', /private by design|never share/i],
    ['medical or treatment claims', /\b(cures?|heals?|prescrib(es|ing)|diagnos(es|ing))\b|treats? (your )?(injur|pain|condition|symptom)/i],
  ])('never mentions %s', (_label, pattern) => {
    const hits = strings.filter(([, text]) => pattern.test(text));
    expect(hits).toEqual([]);
  });

  /** Reed and Iris are coaches. "Trainer" belongs to the category label. */
  it('never calls a coach a trainer', () => {
    const hits = strings.filter(([, text]) => /\btrainers?\b/i.test(text)
      && !/ai personal trainer/i.test(text));
    expect(hits).toEqual([]);
  });

  /** Every dollar figure in the copy is one of the price constants, formatted, or derived from one. */
  it('quotes only prices derived from config/product', () => {
    const allowed = new Set([
      FOUNDING_MONTHLY_PRICE_USD,
      FOUNDING_YEARLY_PRICE_USD,
      LIST_MONTHLY_PRICE_USD,
      LIST_YEARLY_PRICE_USD,
      Math.round((FOUNDING_YEARLY_PRICE_USD / 12) * 100) / 100,
    ].map(formatUsd));
    const quoted = strings.flatMap(([, text]) => text.match(/\$\d[\d,]*(\.\d+)?/g) ?? []);
    expect(quoted.length).toBeGreaterThan(0);
    for (const figure of quoted) expect(allowed).toContain(figure);
  });

  it('formats money to two decimals', () => {
    expect(formatUsd(2.5)).toBe('$2.50');
    expect(content.pricing.plans.annual.approxMonthly).toBe('about $2.50 a month');
    expect(content.pricing.plans.monthly.price).toBe('$4.99');
    expect(content.pricing.standardRate).toBe('The standard rate is $29.99 a month or $179.99 a year.');
  });

  it('keeps the six capabilities in the store order', () => {
    expect(content.capabilities.map(({ headline }) => headline)).toEqual([
      'A plan built around you.',
      'Coached through every set.',
      'Form checks on camera.',
      'Say it and it’s logged.',
      'Every lift and record tracked.',
      'Your coach texts and calls.',
    ]);
  });

  it('keeps iMessage a Delirio Plus channel', () => {
    expect(content.coachChannels.filter(({ plusTag }) => plusTag).map(({ id, plusTag }) => [id, plusTag]))
      .toEqual([['imessage', 'With Delirio Plus']]);
    const texting = content.faqItems.find(({ id }) => id === 'texting');
    expect(texting?.answer).toMatch(/with Delirio Plus you can text them on iMessage/);
  });

  it('keeps every section anchor the redirects point at', () => {
    expect(Object.keys(content.sections).sort()).toEqual(['coaches', 'faq', 'how-it-works', 'pricing', 'product']);
  });

  it('gives every FAQ item a unique id and a question', () => {
    const ids = content.faqItems.map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const item of content.faqItems) {
      expect(item.question).toMatch(/\?$/);
      expect(item.answer.length).toBeGreaterThan(0);
    }
  });

  it('keeps the health boundary and the privacy substance in the FAQ', () => {
    const answer = (id: string) => content.faqItems.find((item) => item.id === id)?.answer ?? '';
    expect(answer('glp1')).toMatch(/doesn’t give advice about the medication itself/);
    expect(answer('glp1')).toMatch(/prescriber/);
    expect(answer('glp1')).toMatch(/not medical or nutrition treatment/);
    expect(answer('privacy')).toMatch(/do not sell your personal information for money/);
    expect(answer('privacy')).toMatch(/Meta.*“sale” or “sharing.”.*opt out/);
    expect(content.faqItems.find(({ id }) => id === 'privacy')?.link?.href).toBe('/privacy-policy');
    expect(answer('after-free-week')).toContain(content.pricing.standardRate);
  });

  /** The site was cut on 2026-12-22 because nobody read it. These keep it cut. */
  describe('stays short', () => {
    const words = (text: string) => text.split(/\s+/).length;
    const tooLong = <T,>(items: readonly T[], fits: (item: T) => boolean) => items.filter((item) => !fits(item));

    it('has at most ten FAQ items', () => {
      expect(content.faqItems.length).toBeLessThanOrEqual(10);
    });

    // Privacy is the exception: its substance is the policy's and is not to be trimmed.
    it('answers every question but privacy in under 320 characters', () => {
      expect(tooLong(content.faqItems, ({ id, answer }) => id === 'privacy' || answer.length < 320)).toEqual([]);
    });

    it('describes each capability in at most 90 characters', () => {
      expect(tooLong(content.capabilities, ({ description }) => description.length <= 90)).toEqual([]);
    });

    it('describes each contact channel in at most eight words', () => {
      expect(tooLong(content.coachChannels, ({ description }) => words(description) <= 8)).toEqual([]);
    });
  });
});
