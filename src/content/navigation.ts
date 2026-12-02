import { brand } from './positioning';

/**
 * Section anchors and the labels that point at them.
 *
 * The ids are load-bearing: `public/_redirects` sends retired SEO URLs to
 * `/#product`, `/#how-it-works`, `/#coaches` and `/#faq`, and links off-site may
 * carry any of them. A redesign can rename a label freely, never an id.
 */
export type SectionId = 'product' | 'how-it-works' | 'coaches' | 'pricing' | 'faq';

export interface Section {
  id: SectionId;
  /** Short label for navigation. */
  label: string;
}

export const sections: Record<SectionId, Section> = {
  product: { id: 'product', label: 'Product' },
  'how-it-works': { id: 'how-it-works', label: 'How it works' },
  coaches: { id: 'coaches', label: 'Coaches' },
  pricing: { id: 'pricing', label: 'Pricing' },
  faq: { id: 'faq', label: 'FAQ' },
};

/** The primary navigation, in order. */
export const primaryNav: readonly SectionId[] = ['product', 'how-it-works', 'coaches', 'pricing'];

export interface NavLink {
  label: string;
  /** `#section` for an on-page anchor, otherwise an absolute URL or `mailto:`. */
  href: string;
}

export interface NavGroup {
  title: string;
  links: readonly NavLink[];
}

/** Footer link groups. Anchor hrefs are page-relative; prefix them with `/` off the landing page. */
export const footerNav: readonly NavGroup[] = [
  {
    title: 'Product',
    links: [
      { label: 'How it works', href: '#how-it-works' },
      { label: 'Pricing', href: '#pricing' },
      { label: 'FAQ', href: '#faq' },
    ],
  },
  {
    title: 'Coaches',
    links: [
      { label: 'Iris', href: '#coaches' },
      { label: 'Reed', href: '#coaches' },
    ],
  },
  {
    title: 'Info',
    links: [
      { label: 'About', href: '#product' },
      { label: 'Contact', href: `mailto:${brand.contactEmail}` },
    ],
  },
  {
    title: 'Follow',
    links: [
      { label: 'Instagram', href: 'https://www.instagram.com/delirio.fitness/' },
      { label: 'Iris', href: 'https://www.instagram.com/iris.from.delirio/' },
      { label: 'Reed', href: 'https://www.instagram.com/reed.from.delirio.fit/' },
      { label: 'TikTok', href: 'https://www.tiktok.com/@delirio__official' },
    ],
  },
];

/** Site pages outside the landing page. */
export const legalNav: readonly NavLink[] = [
  { label: 'Support', href: '/support' },
  { label: 'Privacy', href: '/privacy-policy' },
  { label: 'Terms', href: '/terms-of-service' },
  { label: 'Data deletion', href: '/data-deletion' },
];

export const calls = {
  /** The download call to action. It always goes through `AppStoreLink`. */
  download: 'Download the app',
  downloadShort: 'Download',
  appStore: 'Download Delirio on the App Store',
  skipToContent: 'Skip to main content',
} as const;
