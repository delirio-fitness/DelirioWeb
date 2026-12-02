/**
 * How the coach reaches you, and how you reach the coach, between workouts.
 *
 * Texting is iMessage only and only for Delirio Plus members. Calls are in-app
 * calls that ring like a phone call. When the coach rings is deliberately not
 * described here: "your coach can call you, and you can call your coach" is the
 * whole claim.
 */

export type CoachChannelId = 'chat' | 'notifications' | 'calls' | 'imessage';

/** Who gets a channel: everyone with the app, the free week and members, or members only. */
export type ChannelAvailability = 'everyone' | 'free-week-and-plus' | 'plus';

export interface CoachChannel {
  id: CoachChannelId;
  name: string;
  description: string;
  availability: ChannelAvailability;
  /** The availability in words. */
  availabilityNote: string;
}

export const coachChannels = [
  {
    id: 'chat',
    name: 'Chat in the app',
    description:
      'One ongoing conversation with your coach, open from any screen. It is where you ask questions and ask for changes to your plan.',
    availability: 'everyone',
    availabilityNote: 'For everyone.',
  },
  {
    id: 'notifications',
    name: 'Notifications',
    description:
      'Messages from your coach and the workout reminders you set arrive as notifications. You can reply straight from the notification.',
    availability: 'free-week-and-plus',
    availabilityNote: 'During the free week and with Delirio Plus.',
  },
  {
    id: 'calls',
    name: 'Calls',
    description:
      'Your coach can call you, and you can call your coach. Calls happen in the app and ring on your iPhone like a phone call.',
    availability: 'free-week-and-plus',
    availabilityNote: 'During the free week and with Delirio Plus. You can turn coach calls off in the app’s settings.',
  },
  {
    id: 'imessage',
    name: 'iMessage',
    description:
      'Text your coach between workouts from the Messages app, like texting anyone else. Setting it up is optional.',
    availability: 'plus',
    availabilityNote: 'For Delirio Plus members.',
  },
] as const satisfies readonly CoachChannel[];

export const coachContact = {
  headline: 'Your coach texts and calls.',
  summary:
    'Between workouts your coach keeps in touch in the app chat and by notification. You can call each other, and Delirio Plus members can also text their coach on iMessage.',
  /** The two ways to message the coach, in one line. */
  messagingShort: 'Chat with your coach in the app. Delirio Plus members can also text on iMessage.',
  /** What changes during the free week. */
  freeWeekNote: 'During the free week, your coach’s messages arrive as notifications and in the app’s chat.',
  /** The off switch. */
  control: 'You can turn coach messages and coach calls off in the app’s settings.',
} as const;
