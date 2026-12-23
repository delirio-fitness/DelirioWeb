import { brand } from './positioning';
import { pricing } from './pricing';
import { requirements } from './requirements';

/**
 * The FAQ: one flat list of at most ten, in display order, all collapsed. Only
 * what a real person would ask and the page does not already show, answered in
 * two or three sentences. `content.test.ts` holds the length limits.
 *
 * Answers are plain text, so the same string is rendered on the page and emitted
 * as FAQPage structured data (`src/config/seo.ts`). Every item is in both, and
 * the landing contract fails a design that does not carry them verbatim.
 *
 * Health boundaries: nothing here makes a medical, medication, nutrition
 * treatment, or injury claim. The privacy answer says no more than the published
 * privacy policy and links to it.
 */

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  /** A page that carries the full answer, rendered after it. */
  link?: { label: string; href: string };
}

const { monthly, annual } = pricing.plans;

export const faqIntro = {
  headline: 'Good questions.',
} as const;

export const faqItems: readonly FaqItem[] = [
  {
    id: 'real-person',
    question: 'Is my coach a real person?',
    answer:
      'No. Iris and Reed are AI coaches, and they’ll tell you so if you ask. They can get things wrong, so you always have the last word.',
  },
  {
    id: 'beginner',
    question: 'What if I’m a complete beginner?',
    answer:
      'You don’t need to know a single exercise. Your plan fits your experience, every exercise has a demo video, and your coach walks you through your first workout.',
  },
  {
    id: 'gym-or-home',
    question: 'Does it work at home, or do I need a gym?',
    answer:
      'Home is fine, and so is a gym. Your coach plans around whatever you have, from a bit of floor to a full weight room.',
  },
  {
    id: 'camera',
    question: 'Do I have to use the camera?',
    answer:
      'No. It stays off unless you turn it on, and your coach talks you through every set either way.',
  },
  {
    id: 'missed-workout',
    question: 'What if I miss a workout?',
    answer:
      'Nothing breaks. Your plan is a cycle, not a calendar, so the workout just waits for you. If you had a reminder set, your coach follows up.',
  },
  {
    id: 'texting',
    question: 'Can I text my coach?',
    answer:
      'Yes. Everyone can message their coach in the app, and with Delirio Plus you can text them on iMessage too.',
  },
  {
    id: 'after-free-week',
    question: 'What happens after the free week?',
    answer: `It simply ends, and nothing is charged. To keep training with your coach, ${pricing.planName} is ${monthly.priceSentence} or ${annual.priceSentence} at the founding rate, and you can cancel any time. ${pricing.standardRate}`,
  },
  {
    id: 'glp1',
    question: 'Can I use it while taking a GLP-1?',
    answer:
      'Yes. Setup asks about it, and your coach takes it into account in your strength training. Your coach doesn’t give advice about the medication itself, like doses or side effects, so take those questions to your prescriber: Delirio is fitness coaching, not medical or nutrition treatment.',
  },
  {
    id: 'privacy',
    question: 'Is my data private?',
    answer:
      'We do not sell your personal information for money, and we do not share your health, workout, voice, camera, photo, conversation, or profile information for advertising. We do share information with service providers who run features such as AI coaching, and a limited set of advertising and attribution data with Meta, which some U.S. state privacy laws may treat as a “sale” or “sharing.” The Privacy Policy explains how to opt out.',
    link: { label: 'Read the Privacy Policy', href: '/privacy-policy' },
  },
  {
    id: 'requirements',
    question: 'What do I need to run it?',
    answer: `${requirements.needs} ${requirements.limits}`,
  },
];

export const faqContact = {
  email: brand.contactEmail,
  prompt: `Still have a question? Email ${brand.contactEmail}.`,
} as const;
