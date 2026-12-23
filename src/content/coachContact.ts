/**
 * How the coach reaches you, and how you reach the coach, between workouts: a
 * name and at most eight words each. The section's headline and sentence are the
 * `contact` capability's.
 *
 * Texting is iMessage only and only for Delirio Plus members, so that channel
 * carries a tag wherever it is shown. Calls are in-app calls that ring like a
 * phone call. When the coach rings is deliberately not described here.
 */

export type CoachChannelId = 'chat' | 'notifications' | 'calls' | 'imessage';

export interface CoachChannel {
  id: CoachChannelId;
  name: string;
  /** At most eight words. */
  description: string;
  /** Printed beside a channel only Delirio Plus members get. */
  plusTag?: string;
}

export const coachChannels: readonly CoachChannel[] = [
  { id: 'chat', name: 'Chat in the app', description: 'Ask anything, or change your plan.' },
  { id: 'notifications', name: 'Notifications', description: 'Messages and reminders. Reply right there.' },
  { id: 'calls', name: 'Calls', description: 'They can call you. You can call them.' },
  {
    id: 'imessage',
    name: 'iMessage',
    description: 'Text your coach like you’d text anyone.',
    plusTag: 'With Delirio Plus',
  },
];

export function getCoachChannel(id: CoachChannelId): CoachChannel {
  const channel = coachChannels.find((item) => item.id === id);
  if (!channel) throw new Error(`Unknown channel: ${id}`);
  return channel;
}
