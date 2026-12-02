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
    expect(strings.length).toBeGreaterThan(100);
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
    // "not a medical diagnosis" / "not an injury assessment" are the boundary itself.
    const allowed = hits.filter(([, text]) => !/not (an injury assessment or )?a medical diagnosis|does not diagnose|not medical or nutrition treatment/i.test(text));
    expect(allowed).toEqual([]);
  });

  /** Reed and Iris are coaches. "Trainer" belongs to the category label and to human trainers. */
  it('never calls a coach a trainer', () => {
    const hits = strings.filter(([, text]) => /\btrainers?\b/i.test(text)
      && !/ai personal trainer|human trainer|your trainer|replace a personal trainer/i.test(text));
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
    const imessage = content.coachChannels.find(({ id }) => id === 'imessage');
    expect(imessage?.availability).toBe('plus');
  });

  it('keeps every section anchor the redirects point at', () => {
    expect(Object.keys(content.sections).sort()).toEqual(['coaches', 'faq', 'how-it-works', 'pricing', 'product']);
  });

  it('gives every FAQ item a unique id and a question', () => {
    const ids = content.allFaqItems.map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const item of content.allFaqItems) {
      expect(item.question).toMatch(/\?$/);
      expect(item.answer.length).toBeGreaterThan(0);
    }
  });

  it('still exports the coach avatars under their original name', () => {
    expect(content.coachProfiles.iris).toEqual(expect.objectContaining({ id: 'iris', name: 'Iris' }));
    expect(content.coachProfiles.reed.avatar).toBe(content.coaches.reed.avatar);
  });
});
