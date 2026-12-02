import { getCapability, type CapabilityId } from '../../content';

/** The four capabilities the hero names above its download button. */
const HERO_CAPABILITIES: readonly CapabilityId[] = ['plan', 'voice', 'form', 'contact'];

export const heroCapabilityLine = HERO_CAPABILITIES
  .map((id) => getCapability(id).label.toUpperCase())
  .join(' / ');
