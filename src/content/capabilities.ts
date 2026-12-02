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
  /** One or two plain sentences for someone who has never seen the app. */
  description: string;
  /** A limit or condition worth stating next to the claim, when there is one. */
  condition?: string;
}

export const capabilities = [
  {
    id: 'plan',
    label: 'Your plan',
    headline: 'A plan built around you.',
    description:
      'Your coach builds your training plan from your goals, experience, schedule, and equipment. Want something changed? Ask your coach in the chat, or edit the plan yourself.',
    condition: 'Plan changes happen in the chat, not on a call or during a workout.',
  },
  {
    id: 'voice',
    label: 'Voice coaching',
    headline: 'Coached through every set.',
    description:
      'Your coach talks you through each workout out loud: what comes next, cues during the set, and when to rest. It is hands-free, and you can talk back.',
    condition: 'Voice coaching needs an internet connection and microphone access.',
  },
  {
    id: 'form',
    label: 'Form checks',
    headline: 'Form checks on camera.',
    description:
      'Prop your phone up where it can see you and switch the camera on during a workout. Your coach comments on your form from short video clips as you train.',
    condition:
      'The camera stays off unless you turn it on. Form feedback is fitness guidance, not an injury assessment.',
  },
  {
    id: 'logging',
    label: 'Voice logging',
    headline: 'Say it and it’s logged.',
    description:
      'Tell your coach the weight and reps, like “135 for 10,” and the set goes in your log. Your coach says the numbers back, so a mistake is easy to catch.',
    condition: 'Works during a workout. You can also log sets by hand.',
  },
  {
    id: 'tracking',
    label: 'Progress',
    headline: 'Every lift and record tracked.',
    description:
      'See what you lifted last time, a target for next time, a progress chart for each exercise, and your personal records. Finished workouts are saved to Apple Health.',
    condition: 'Saving to Apple Health is optional. Turn it on in the app’s settings.',
  },
  {
    id: 'contact',
    label: 'Texts and calls',
    headline: 'Your coach texts and calls.',
    description:
      'Between workouts your coach keeps in touch, and you can call each other in the app. Delirio Plus members can also text their coach on iMessage.',
    condition: 'During the free week, your coach’s messages arrive as notifications and in the app’s chat.',
  },
] as const satisfies readonly Capability[];

export function getCapability(id: CapabilityId): Capability {
  const capability = capabilities.find((item) => item.id === id);
  if (!capability) throw new Error(`Unknown capability: ${id}`);
  return capability;
}
