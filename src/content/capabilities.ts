/**
 * The six things Delirio does, in the App Store's order and close to its approved
 * wording. Deliberately absent: workout streaks, nutrition tracking, a health
 * dashboard, widgets, a watch app, and ad-hoc "quick" workouts. None of those is
 * something the app offers today.
 */

export type CapabilityId = 'plan' | 'voice' | 'form' | 'logging' | 'tracking' | 'contact';

export interface Capability {
  id: CapabilityId;
  /** Two or three words, for a chip, a tab, or a list of features. */
  label: string;
  /** The capability as a short sentence. */
  headline: string;
  /** What the picture beside it does not say, in at most 90 characters. */
  description: string;
}

export const capabilities = [
  {
    id: 'plan',
    label: 'Your plan',
    headline: 'A plan built around you.',
    description: 'Your goals, your schedule, your equipment. Want something changed? Just ask.',
  },
  {
    id: 'voice',
    label: 'Voice coaching',
    headline: 'Coached through every set.',
    description: 'What’s next, cues while you lift, when to rest. Hands-free, and you can talk back.',
  },
  {
    id: 'form',
    label: 'Form checks',
    headline: 'Form checks on camera.',
    description: 'Prop up your phone and turn on the camera. Your coach watches your form while you train.',
  },
  {
    id: 'logging',
    label: 'Voice logging',
    headline: 'Say it and it’s logged.',
    description: 'Tell your coach the weight and reps. They write it down.',
  },
  {
    id: 'tracking',
    label: 'Progress',
    headline: 'Every lift and record tracked.',
    description: 'What you lifted last time, what to aim for next, and every record along the way.',
  },
  {
    id: 'contact',
    label: 'Texts and calls',
    headline: 'Your coach texts and calls.',
    description: 'Your coach checks in between workouts, by text or by phone.',
  },
] as const satisfies readonly Capability[];

export function getCapability(id: CapabilityId): Capability {
  const capability = capabilities.find((item) => item.id === id);
  if (!capability) throw new Error(`Unknown capability: ${id}`);
  return capability;
}
