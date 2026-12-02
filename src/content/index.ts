/**
 * Delirio's product facts and copy, as typed data.
 *
 * Everything a page needs to say about the product is here, written for a
 * reader who has never heard of the app, with no markup, class names or layout
 * assumptions. Any page design renders from these exports; none of them should
 * need to read another page's components to know what is true.
 *
 * Prices are never typed out in this folder: `pricing` derives every figure
 * from the constants in `src/config/product.ts`.
 */

export { brand, positioning, type Situation } from './positioning';
export { capabilities, getCapability, type Capability, type CapabilityId } from './capabilities';
export { coaches, coachIntro, coachOrder, type Coach, type CoachId } from './coaches';
export {
  coachChannels,
  coachContact,
  type ChannelAvailability,
  type CoachChannel,
  type CoachChannelId,
} from './coachContact';
export { freeWeek } from './freeWeek';
export { formatUsd, pricing, type BillingPeriod, type PlanPrice } from './pricing';
export { requirements } from './requirements';
export {
  allFaqItems,
  faqCategories,
  faqContact,
  faqIntro,
  getFaqCategory,
  structuredDataFaqItems,
  type FaqCategory,
  type FaqCategoryId,
  type FaqItem,
} from './faq';
export {
  calls,
  footerNav,
  legalNav,
  primaryNav,
  sections,
  type NavGroup,
  type NavLink,
  type Section,
  type SectionId,
} from './navigation';
export { coachProfiles, type CoachProfile } from './landingContent';
