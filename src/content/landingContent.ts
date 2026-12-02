import { coaches, type CoachId } from './coaches';

export type { CoachId } from './coaches';

export interface CoachProfile {
  id: CoachId;
  name: string;
  avatar: string;
}

/**
 * Coach identity and avatar, kept under its original name for existing
 * importers. The full coach content (taglines, descriptions, quotes) lives in
 * `./coaches`; prefer `coaches` from there in new code.
 */
export const coachProfiles: Record<CoachId, CoachProfile> = {
  reed: { id: 'reed', name: coaches.reed.name, avatar: coaches.reed.avatar },
  iris: { id: 'iris', name: coaches.iris.name, avatar: coaches.iris.avatar },
};
