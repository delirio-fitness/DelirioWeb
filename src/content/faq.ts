import { coachContact } from './coachContact';
import { coachIntro } from './coaches';
import { freeWeek } from './freeWeek';
import { brand } from './positioning';
import { pricing } from './pricing';

/**
 * The full FAQ, grouped by category, in display order.
 *
 * Answers are plain text so the same string can be rendered on the page and
 * emitted as FAQPage structured data (`src/config/seo.ts`), which is generated
 * from the items marked `structuredData`. A test renders the landing page and
 * fails if any of those questions or answers is not on it verbatim.
 *
 * Health boundaries: nothing here makes a medical, medication, nutrition
 * treatment, or injury claim. Privacy answers say no more than the published
 * privacy policy and link to it.
 */

export type FaqCategoryId = 'ai' | 'coaching' | 'product' | 'price';

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  /** A page that carries the full answer, rendered after it. */
  link?: { label: string; href: string };
  /** Include in the FAQPage structured data. */
  structuredData?: boolean;
}

export interface FaqCategory {
  id: FaqCategoryId;
  label: string;
  items: readonly FaqItem[];
}

const { plans } = pricing;

export const faqIntro = {
  headline: 'Clear answers before you start.',
  description: 'What Delirio can do, where its limits are, and what stays in your control.',
} as const;

export const faqCategories: readonly FaqCategory[] = [
  {
    id: 'ai',
    label: 'About the AI',
    items: [
      {
        id: 'real-ai',
        question: 'Is this actually AI or a set of canned responses?',
        answer:
          'It is live AI. Your coach responds to what you actually say rather than picking from a script, and it knows your plan. Like any AI, it can misunderstand or get something wrong, so you stay in charge of your training decisions.',
        structuredData: true,
      },
      {
        id: 'camera',
        question: 'How do form checks on camera work?',
        answer:
          'During a workout, prop your phone up where it can see you and switch the camera on. Your coach then comments on your form from short video clips while you train. Camera angle, lighting, and whether you are fully in view all affect what your coach can see. The camera stays off unless you turn it on, and form feedback is fitness guidance, not an injury assessment or a medical diagnosis.',
        structuredData: true,
      },
      {
        id: 'voice',
        question: 'How does voice coaching work?',
        answer:
          'Once you start a workout, your coach talks you through it out loud: what comes next, cues during each set, and when to rest. The microphone stays open, so you can simply talk back, whether that is a question, a request for more rest, or your numbers for the set. You can mute your coach at any point. Voice coaching needs an internet connection and microphone access.',
        structuredData: true,
      },
      {
        id: 'voice-logging',
        question: 'Can I log my sets by voice?',
        answer:
          'Yes. Tell your coach the weight and reps, like “135 for 10,” and the set goes in your log. Your coach says the numbers back, so you can correct a mistake straight away. You can also log sets by hand.',
        structuredData: true,
      },
      {
        id: 'unfamiliar',
        question: 'What if talking to an AI coach feels unfamiliar?',
        answer:
          'Start however you are comfortable. You can type to your coach instead of talking, mute your coach during a workout, and leave the camera off. None of it is required.',
      },
      {
        id: 'real-person',
        question: 'Is my coach a real person?',
        answer: `No. ${coachIntro.aiNote} They don’t hold certifications and they are not medical professionals.`,
      },
    ],
  },
  {
    id: 'coaching',
    label: 'About the coaching',
    items: [
      {
        id: 'reed-or-iris',
        question: 'What’s the difference between Reed and Iris?',
        answer:
          'Reed is steady, direct, and dependable: he thinks you can do more than you expect, pushes back on a limit once, then respects your call. Iris is warm and patient, with no judgement: she pays attention to how training feels and keeps it sustainable. Both have the same app and the same features behind them; what differs is how they talk to you.',
        structuredData: true,
      },
      {
        id: 'switch-coach',
        question: 'Can I switch coaches later?',
        answer: coachIntro.choosing,
        structuredData: true,
      },
      {
        id: 'personal-trainer',
        question: 'Does Delirio replace a personal trainer?',
        answer:
          'Delirio is an AI personal trainer: your coach plans your training, talks you through your workouts, and keeps in touch between them. It is not a person, it cannot physically spot you, and it does not diagnose pain or injury. You can also use it alongside a human trainer.',
        structuredData: true,
      },
      {
        id: 'between-workouts',
        question: 'What happens between workouts?',
        answer: `${coachContact.summary} You set your own workout reminders. ${coachContact.control}`,
        structuredData: true,
      },
      {
        id: 'change-plan',
        question: 'Can my coach change my plan if something comes up?',
        answer:
          'Yes. Tell your coach in the chat about a busy week, different equipment, or low energy, and your coach can change the plan or swap a day’s workout. You can also edit the plan yourself. Changes happen in the chat, not on a call or during a workout.',
        structuredData: true,
      },
      {
        id: 'check-ins',
        question: 'What is a check-in?',
        answer:
          'Every two weeks, unless you change it, the app asks a few quick questions about how training has been, with room for a note and optional progress photos. Your coach reviews your answers and replies in the chat. You can make check-ins weekly or turn them off in the app’s settings.',
      },
      {
        id: 'every-day',
        question: 'Do I need to work out every day for this to be worth it?',
        answer:
          'No. You choose how many days a week you train. Your plan is a cycle rather than a calendar, so the next workout is there whenever you train, and a missed day just waits.',
      },
      {
        id: 'too-hard',
        question: 'Will my coach push me too hard?',
        answer:
          'You stay in control. Take more rest, end a set, or tell your coach how it feels, and ask in the chat for changes to the plan. Your coach will not encourage you to train through pain.',
      },
      {
        id: 'typical-app',
        question: 'How is this different from a typical fitness app?',
        answer:
          'Most fitness apps hand you plans, videos, and timers and leave the rest to you. In Delirio a coach builds the plan, talks you through each workout, logs what you did, and keeps in touch between sessions.',
      },
      {
        id: 'online-coaching',
        question: 'How is this different from online coaching?',
        answer:
          'There is no appointment to book and no waiting for a person to reply: your coach is there whenever you train. A human coach can offer judgement, hands-on help, and expertise that AI cannot, so the right choice depends on the support you need.',
      },
      {
        id: 'outside-workouts',
        question: 'Can I talk to my coach about things outside of workouts?',
        answer:
          'You can tell your coach about anything that affects your training, like travel, stress, or a busy week, and your coach will take it into account. It is fitness coaching, not therapy or medical advice.',
      },
    ],
  },
  {
    id: 'product',
    label: 'About the product',
    items: [
      {
        id: 'texting',
        question: 'Can I text my coach or do I have to use the app?',
        answer: `Everyone can message their coach in the app’s chat. Delirio Plus members can also text their coach on iMessage, if they choose to set it up. ${coachContact.freeWeekNote}`,
        structuredData: true,
      },
      {
        id: 'calls',
        question: 'Can my coach call me?',
        answer:
          'Yes. Your coach can call you, and you can call your coach. Calls happen in the app and ring on your iPhone like a phone call. Calls are part of the free week and Delirio Plus, and you can turn coach calls off in the app’s settings.',
        structuredData: true,
      },
      {
        id: 'requirements',
        question: 'What do I need to use Delirio?',
        answer:
          'An iPhone with iOS 18 or later and an internet connection. Voice coaching uses your microphone, and form checks use your camera if you choose to turn it on. The app is in English, and there is no Android version.',
        structuredData: true,
      },
      {
        id: 'gym-or-home',
        question: 'Does this work at a gym or only at home?',
        answer:
          'Both. Your coach plans around where you train and the equipment you have, whether that is a living room, a garage, or a full gym. For form checks, you need somewhere to prop your phone up.',
      },
      {
        id: 'equipment',
        question: 'Do I need special equipment?',
        answer:
          'No. You need your iPhone and space to move. Your coach builds your plan around what you have, from bodyweight only to a full gym.',
      },
      {
        id: 'camera-every-time',
        question: 'Do I have to use the camera?',
        answer:
          'No. The camera stays off unless you switch it on during a workout. Without it, your coach still talks you through every set with spoken cues.',
      },
      {
        id: 'workout-types',
        question: 'What kind of workouts can I do?',
        answer:
          'Strength training is the core. Your coach builds a cycle of training days, such as push, pull, and legs, with a target for each exercise next time. Your plan can also include walks, runs, rides, and other activities, which you start from that day in your plan.',
      },
      {
        id: 'workout-length',
        question: 'How long are the workouts?',
        answer:
          'You choose your session length during setup, and your coach builds around it. To change it later, ask your coach in the chat.',
      },
      {
        id: 'apple-health',
        question: 'Does Delirio work with Apple Health?',
        answer: 'Yes. Turn on Apple Health in the app’s settings, and your finished workouts are saved there.',
      },
      {
        id: 'existing-plan',
        question: 'What if I already have a workout plan?',
        answer:
          'You can paste your existing program during setup, and your coach takes it into account when building your plan.',
      },
      {
        id: 'beginner',
        question: 'What if I’m a complete beginner?',
        answer:
          'You don’t need to know every exercise. Your coach builds a plan for your experience, every exercise comes with a demo video and instructions, and your first workout is a guided walkthrough with your coach.',
      },
      {
        id: 'experienced',
        question: 'What if I already know what I’m doing?',
        answer:
          'Your coach handles the programming, sets a target for each exercise next time, and keeps track of your lifts and records, so you can focus on training. You can edit the plan yourself whenever you want.',
      },
      {
        id: 'come-back',
        question: 'What happens if I stop for a while and come back?',
        answer:
          'Your plan, your workout history, and your conversation with your coach are saved, and your plan picks up with the next workout. If your free week or your subscription has ended by then, you need Delirio Plus to keep training.',
      },
      {
        id: 'human-trainer',
        question: 'Can I use this alongside a human trainer?',
        answer: 'Yes. Tell your coach about your sessions with your trainer, and your coach can plan around them.',
      },
      {
        id: 'privacy',
        question: 'Is my data private?',
        answer:
          'We do not sell your personal information for money. We share information with service providers who run features such as AI coaching, and a limited set of advertising and attribution data with Meta, which some U.S. state privacy laws may treat as a “sale” or “sharing”; the Privacy Policy explains how to opt out. We do not share your health, workout, voice, camera, photo, conversation, or profile information for advertising.',
        link: { label: 'Read the Privacy Policy', href: '/privacy-policy' },
      },
      {
        id: 'nothing-sticks',
        question: 'I’ve tried a bunch of things and nothing sticks. Why would this be different?',
        answer:
          'Delirio is built for the moments when consistency usually breaks: a busy week, a missed workout, not knowing what to do next. Your plan waits for you, your coach follows up if you had a reminder set, and the next workout is always ready. Nothing can guarantee a habit, but coming back is easier.',
      },
      {
        id: 'glp1',
        question: 'Can Delirio support strength training while I use a GLP-1 medication?',
        answer:
          'Yes. Setup asks whether you take a GLP-1 medication, and your coach takes that into account when coaching your strength training. Your coach does not give advice about the medication itself, such as doses or side effects; those questions belong with your prescriber. Delirio is fitness coaching, not medical or nutrition treatment.',
      },
    ],
  },
  {
    id: 'price',
    label: 'About the price',
    items: [
      {
        id: 'free-week',
        question: 'How does the free week work?',
        answer: `${freeWeek.headline} ${freeWeek.terms} ${freeWeek.details.join(' ')}`,
        structuredData: true,
      },
      {
        id: 'price',
        question: 'How much is Delirio Plus?',
        answer: `${pricing.planName} is ${plans.monthly.priceSentence} or ${plans.annual.priceSentence} (${plans.annual.approxMonthly}) at the founding rate. ${pricing.standardRate} ${pricing.currency}`,
        structuredData: true,
      },
      {
        id: 'includes',
        question: 'What does Delirio Plus include?',
        answer: pricing.includes.join(' '),
        structuredData: true,
      },
      {
        id: 'founding-rate',
        question: 'What is the founding rate?',
        answer: `It is the price new subscribers are offered: ${plans.monthly.priceSentence} or ${plans.annual.priceSentence}. ${pricing.foundingRateNote}`,
      },
      {
        id: 'subscribe',
        question: 'How do I subscribe?',
        answer: `Inside the app, through Apple, either during your free week or after it ends. Payment goes through your Apple Account, and the subscription renews automatically until you cancel. You cannot subscribe on this website.`,
      },
      {
        id: 'cancel',
        question: 'Can I cancel anytime?',
        answer: `Yes. ${pricing.cancellation} To avoid being charged for the next period, turn off auto-renew at least 24 hours before the current one ends.`,
        structuredData: true,
      },
    ],
  },
];

export function getFaqCategory(id: FaqCategoryId): FaqCategory {
  const category = faqCategories.find((item) => item.id === id);
  if (!category) throw new Error(`Unknown FAQ category: ${id}`);
  return category;
}

/** Every FAQ item, in display order. */
export const allFaqItems: readonly FaqItem[] = faqCategories.flatMap((category) => category.items);

/** The items emitted as FAQPage structured data. */
export const structuredDataFaqItems: readonly FaqItem[] = allFaqItems.filter((item) => item.structuredData);

export const faqContact = {
  email: brand.contactEmail,
  prompt: `Still have a question? Email ${brand.contactEmail}.`,
} as const;
