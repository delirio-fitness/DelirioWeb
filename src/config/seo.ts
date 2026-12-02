import { structuredDataFaqItems } from '../content/faq';
import { freeWeek } from '../content/freeWeek';
import { positioning } from '../content/positioning';

export type SeoDefinition = {
  title: string;
  description: string;
  canonicalPath: string;
  robots: string;
  imagePath: string;
  schema: Record<string, unknown>[];
};

const SITE_URL = 'https://delirio.fit';

const HOME_TITLE = 'Delirio | AI Personal Trainer for iPhone';
/** What it is, what the coach does, and the free week, in about 160 characters. */
const HOME_DESCRIPTION = `${positioning.statement} ${positioning.summary} ${freeWeek.headline}`;
const DEFAULT_IMAGE_PATH = '/og-image.png';

const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Delirio',
  url: SITE_URL,
  logo: `${SITE_URL}/icon-512.png`,
};

const softwareApplicationSchema = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'Delirio',
  applicationCategory: 'HealthApplication',
  operatingSystem: 'iOS',
  downloadUrl: 'https://apps.apple.com/us/app/delirio-ai-personal-trainer/id6756231078',
  description: `${positioning.statement} ${positioning.summary}`,
};

const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Delirio',
  url: SITE_URL,
};

/**
 * FAQPage structured data, generated from the FAQ items marked `structuredData`
 * in `src/content/faq.ts`, which is also what the page renders. Nothing is
 * typed out twice, so the two cannot drift; `seo.test.ts` renders the landing
 * page and checks every question and answer here is on it verbatim.
 */
export const faqPageSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: structuredDataFaqItems.map((item) => ({
    '@type': 'Question',
    name: item.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: item.answer,
    },
  })),
};

const definitions: Record<string, SeoDefinition> = {
  '/': {
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    canonicalPath: '/',
    robots: 'index,follow',
    imagePath: DEFAULT_IMAGE_PATH,
    schema: [organizationSchema, websiteSchema, softwareApplicationSchema, faqPageSchema],
  },
  '/support': {
    title: 'Delirio Support | Subscriptions, Accounts, and Help',
    description: 'Find help with Delirio subscriptions, accounts, data, and support contacts.',
    canonicalPath: '/support/',
    robots: 'index,follow',
    imagePath: DEFAULT_IMAGE_PATH,
    schema: [organizationSchema],
  },
  '/terms-of-service': {
    title: 'Terms of Service | Delirio',
    description: 'Delirio terms of service.',
    canonicalPath: '/terms-of-service/',
    robots: 'noindex,follow',
    imagePath: DEFAULT_IMAGE_PATH,
    schema: [],
  },
  '/privacy-policy': {
    title: 'Privacy Policy | Delirio',
    description: 'Delirio privacy policy and data practices.',
    canonicalPath: '/privacy-policy/',
    robots: 'noindex,follow',
    imagePath: DEFAULT_IMAGE_PATH,
    schema: [],
  },
  '/data-deletion': {
    title: 'Data Deletion | Delirio',
    description: 'How to request deletion of your Delirio account and data.',
    canonicalPath: '/data-deletion/',
    robots: 'noindex,follow',
    imagePath: DEFAULT_IMAGE_PATH,
    schema: [],
  },
};

export const seoPaths = Object.keys(definitions);

export function getSeoDefinition(pathname: string): SeoDefinition {
  const normalizedPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  return definitions[normalizedPath] ?? definitions['/'];
}

export function absoluteUrl(path: string): string {
  return new URL(path, SITE_URL).toString();
}
