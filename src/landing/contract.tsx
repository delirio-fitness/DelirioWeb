/**
 * The landing contract: the behaviour every landing design must keep,
 * whatever it looks like. A design's own test file calls it:
 *
 * ```tsx
 * import { describeLandingContract } from '../../landing/contract';
 * import Page from './Page';
 *
 * describeLandingContract('sticker', Page);
 * ```
 *
 * Test files only — this module imports Testing Library and axe.
 *
 * Each rule below is one of the site's hard-won rules (see CLAUDE.md:
 * "Download, not waitlist", "The header CTA is hidden until the hero's is
 * gone", "No coaching from the website", "Ad conversion tracking", "Microsoft
 * Clarity runs here"), stated so that a design breaking it fails a test.
 *
 * The page is rendered through `LandingFrame`, exactly as `/` renders it, so
 * the page view and the hash jump a design gets for free are tested too.
 */
import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import type { ComponentType } from 'react';
import { MemoryRouter } from 'react-router-dom';
import type { LandingVariant } from '../config/experiment';
import {
  FOUNDING_MONTHLY_PRICE_USD,
  FOUNDING_YEARLY_PRICE_USD,
  LIST_MONTHLY_PRICE_USD,
  LIST_YEARLY_PRICE_USD,
} from '../config/product';
import { faqItems, formatUsd, pricing, type SectionId } from '../content';
import { LandingFrame } from './LandingFrame';

expect.extend(toHaveNoViolations);

/** Rule names, printed in each test's title. */
type LandingContractRule =
  | 'store-links'
  | 'conversions'
  | 'no-questions'
  | 'no-quiz'
  | 'anchors'
  | 'skip-link'
  | 'headings'
  | 'header-cta'
  | 'coaches-ask-nothing'
  | 'prices'
  | 'faq-in-document'
  | 'retired-claims'
  | 'no-disclaimers'
  | 'images'
  | 'axe'
  | 'root-class';

/** The section ids `public/_redirects` and off-site links point at. */
const SECTION_ANCHORS: readonly SectionId[] = ['product', 'how-it-works', 'coaches', 'pricing', 'faq'];

/** Claims the product does not make, or no longer makes. Each was on the live site once. */
const RETIRED_CLAIMS: readonly [string, RegExp][] = [
  ['SMS', /\bsms\b/i],
  ['WhatsApp', /whatsapp/i],
  ['pose estimation', /pose estimation/i],
  ['free trial', /free trial/i],
  ['switch coaches', /switch coaches/i],
];

/**
 * Small print and captions the owner retired on 2026-12-22: conditions, availability
 * notes, "this is an example" captions. A page prints none of them; what is worth
 * asking about is in the FAQ, whose answers this check leaves out. The claim or
 * picture beside them has to be true instead.
 */
const RETIRED_DISCLAIMERS: readonly [string, RegExp][] = [
  ['a device requirement', /\bios \d+|\bandroid\b/i],
  ['a connection or permission condition', /internet connection|microphone access/i],
  ['an example or sample caption', /\b(?:example|sample|scripted|illustrative)\s+(?:\w+\s+)?(?:lines?|conversations?|messages?|images?|photos?|chats?|threads?|texts?|exchanges?)\b|written for this page|not a (?:real )?member[’']s/i],
  ['a camera condition', /camera (?:stays|is) off unless|not an injury assessment/i],
  ['where a plan change or a log works', /not on a call or during a workout|works during a workout/i],
  ['who gets a channel', /during the free week|for delirio plus members|for everyone\./i],
  ['that a coach cannot be changed', /no setting to switch|switch(?:ing)? coach/i],
  ['a currency note', /prices are in us dollars|local currency/i],
];

/** Every dollar figure the page may show: the four price constants and the annual plan's monthly equivalent. */
const ALLOWED_PRICES = new Set(
  [
    FOUNDING_MONTHLY_PRICE_USD,
    FOUNDING_YEARLY_PRICE_USD,
    LIST_MONTHLY_PRICE_USD,
    LIST_YEARLY_PRICE_USD,
    Math.round((FOUNDING_YEARLY_PRICE_USD / 12) * 100) / 100,
  ].map(formatUsd),
);

const STORE_HREF = /^\/app(?:\/[^/?#]+)?(?:[?#].*)?$/;
const APPLE_HREF = /apps\.apple\.com|itms-apps:/i;
const CAMPAIGN = 'contract_check';

const ASKING_CONTROLS = [
  'form',
  'input',
  'textarea',
  'select',
  '[contenteditable]:not([contenteditable="false"])',
  '[role="textbox"]',
  '[role="searchbox"]',
  '[role="combobox"]',
  '[role="listbox"]',
  '[role="radio"]',
  '[role="radiogroup"]',
  '[role="checkbox"]',
  '[role="switch"]',
  '[role="slider"]',
  '[role="spinbutton"]',
].join(', ');

const FOCUSABLE = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'iframe',
  'summary',
  '[tabindex]',
  '[contenteditable]:not([contenteditable="false"])',
].join(', ');

/** Collapses whitespace the way a reader sees it, so line breaks in markup do not matter. */
function normalise(text: string | null | undefined): string {
  return (text ?? '').replace(/\s+/g, ' ').trim();
}

/** Text a visitor or a screen reader can encounter: content plus the attributes that carry words. */
function readableText(root: HTMLElement): string {
  const attributes = Array.from(root.querySelectorAll('[alt], [aria-label], [title], [placeholder]'))
    .flatMap((element) => ['alt', 'aria-label', 'title', 'placeholder'].map((name) => element.getAttribute(name) ?? ''));
  return normalise([root.textContent, ...attributes].join(' '));
}

/**
 * Every dollar figure on the page, read the way it renders: a `$` split from
 * its digits by markup (`<sup>$</sup>4.99`) is read from the nearest ancestor
 * that holds both.
 */
function dollarFigures(root: HTMLElement): string[] {
  const figures: string[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const seen = new Set<Element>();
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.textContent?.includes('$')) continue;
    let element = node.parentElement;
    while (element && element !== root && !/\$\s*\d/.test(element.textContent ?? '')) element = element.parentElement;
    if (!element || seen.has(element)) continue;
    seen.add(element);
    for (const match of normalise(element.textContent).matchAll(/\$\s*(\d[\d,]*(?:\.\d+)?)/g)) {
      figures.push(`$${match[1]}`);
    }
  }
  const attributeText = Array.from(root.querySelectorAll('[alt], [aria-label], [title]'))
    .map((element) => ['alt', 'aria-label', 'title'].map((name) => element.getAttribute(name) ?? '').join(' '))
    .join(' ');
  for (const match of attributeText.matchAll(/\$\s*(\d[\d,]*(?:\.\d+)?)/g)) figures.push(`$${match[1]}`);
  return figures;
}

function hasElementWithText(root: HTMLElement, text: string): boolean {
  const wanted = normalise(text);
  return Array.from(root.querySelectorAll<HTMLElement>('*')).some((element) => normalise(element.textContent) === wanted);
}

function headingLevel(element: Element): number {
  const tag = /^H([1-6])$/.exec(element.tagName);
  if (tag) return Number(tag[1]);
  return Number(element.getAttribute('aria-level') ?? 2);
}

function setScroll(y: number): void {
  Object.defineProperty(window, 'scrollY', { configurable: true, value: y });
  Object.defineProperty(window, 'pageYOffset', { configurable: true, value: y });
  window.dispatchEvent(new Event('scroll'));
}

/** Conversion beacons sent so far. `npm test` runs with `IS_DEV`, where the beacon logs instead of posting. */
function beacons(info: jest.SpyInstance, trigger: string): Record<string, unknown>[] {
  return info.mock.calls
    .filter(([label]) => label === `[delirio-ads] ${trigger}`)
    .map(([, body]) => body as Record<string, unknown>);
}

export function describeLandingContract(id: LandingVariant, Page: ComponentType): void {
  async function renderPage() {
    const result = render(
      <MemoryRouter initialEntries={['/']}>
        <LandingFrame variant={id} Page={Page} />
      </MemoryRouter>,
    );
    // Let mount effects settle: the page view, and `AppStoreLink` reading attribution.
    await act(async () => {});
    return result;
  }

  // No rule can be skipped: a design that cannot pass one changes, the rule does not.
  function rule(name: LandingContractRule, title: string, test: () => Promise<void>) {
    it(`[${name}] ${title}`, test);
  }

  describe(`landing contract: ${id}`, () => {
    let info: jest.SpyInstance;
    const preventNavigation = (event: MouseEvent) => event.preventDefault();

    beforeEach(() => {
      window.sessionStorage.clear();
      window.history.replaceState({}, '', '/');
      setScroll(0);
      info = jest.spyOn(console, 'info').mockImplementation(() => {});
      // jsdom cannot follow a link; React's handlers still run.
      document.addEventListener('click', preventNavigation);
    });

    afterEach(() => {
      cleanup();
      info.mockRestore();
      document.removeEventListener('click', preventNavigation);
      setScroll(0);
      window.sessionStorage.clear();
    });

    rule('store-links', 'sends every store link through AppStoreLink, and nothing else carries data-cta', async () => {
      // Without a campaign every store link is the bare interstitial…
      await renderPage();
      const storeLinks = () => Array.from(document.querySelectorAll<HTMLAnchorElement>('a[href], area[href]'))
        .filter((link) => STORE_HREF.test(link.getAttribute('href') ?? '') || APPLE_HREF.test(link.getAttribute('href') ?? ''));
      const bare = storeLinks();
      expect(bare.length).toBeGreaterThan(0);
      for (const link of bare) {
        expect(link).toHaveAttribute('href', '/app');
        expect(link).toHaveAttribute('data-cta', 'store');
        expect(link).toHaveAttribute('target', '_blank');
        expect(link.getAttribute('rel')).toMatch(/noopener/);
      }
      expect(document.querySelectorAll('[data-cta]')).toHaveLength(bare.length);
      expect(document.querySelectorAll('[data-cta]:not([data-cta="store"])')).toHaveLength(0);
      // The Apple URL lives in public/app.html, never in the page.
      expect(document.querySelector('[href*="apps.apple.com"], [href^="itms-apps:"]')).toBeNull();
      // The hero makes the ask, so at least one store link is in the main content.
      expect(document.querySelector('main [data-cta="store"]')).not.toBeNull();
      cleanup();

      // …and with one, every store link becomes `/app/<campaign>`. Only
      // `AppStoreLink` does that, so a hand-made `<a href="/app" data-cta>`
      // fails here.
      window.sessionStorage.setItem('delirio:attribution', JSON.stringify({ campaign: CAMPAIGN, capturedAt: Date.now() }));
      await renderPage();
      const rewritten = storeLinks();
      expect(rewritten).toHaveLength(bare.length);
      for (const link of rewritten) expect(link).toHaveAttribute('href', `/app/${CAMPAIGN}`);
    });

    rule('conversions', 'reports one page view under its own key, and one store_click however many links are clicked', async () => {
      // Arrive the way an ad would send a visitor, so the beacons carry this design's id.
      window.history.replaceState({}, '', `/?v=${id}`);
      await renderPage();
      expect(beacons(info, 'page_view')).toHaveLength(1);
      expect(beacons(info, 'page_view')[0]).toEqual(expect.objectContaining({ firstOfVisit: false, variant: id }));
      expect(window.sessionStorage.getItem('delirio:page-view')).toBe('1');
      // A page view must never land in the qualified-actions record: its length
      // is what makes the first store click `firstOfVisit`, and so a `Lead`.
      expect(window.sessionStorage.getItem('delirio:qualified-actions')).toBeNull();

      const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-cta="store"]'));
      for (const link of links) fireEvent.click(link);
      for (const link of links) fireEvent.click(link);

      expect(beacons(info, 'store_click')).toHaveLength(1);
      expect(beacons(info, 'store_click')[0]).toEqual(expect.objectContaining({ firstOfVisit: true, variant: id }));
      expect(JSON.parse(window.sessionStorage.getItem('delirio:qualified-actions') ?? '[]')).toEqual(['store_click']);
      // Nothing but these two triggers exists.
      const triggers = info.mock.calls.map(([label]) => String(label)).filter((label) => label.startsWith('[delirio-ads]'));
      expect(new Set(triggers)).toEqual(new Set(['[delirio-ads] page_view', '[delirio-ads] store_click']));

      // Coming back to the page in the same visit reports no second page view.
      cleanup();
      await renderPage();
      expect(beacons(info, 'page_view')).toHaveLength(1);
    });

    rule('no-questions', 'asks the visitor nothing: no form, input, choice, or editable element', async () => {
      await renderPage();
      // Clarity records the page. Anything that asks a question would need a
      // replay mask, a privacy-policy change, and would put any conversion that
      // fires after it under the health-disclosure rule. Designs have none.
      expect(Array.from(document.querySelectorAll(ASKING_CONTROLS)).map((element) => element.outerHTML.slice(0, 80))).toEqual([]);
    });

    rule('no-quiz', 'never says "quiz"', async () => {
      const { container } = await renderPage();
      expect(readableText(container)).not.toMatch(/quiz/i);
    });

    rule('anchors', 'keeps every section anchor the redirects point at, once each, and a <main id="main-content">', async () => {
      await renderPage();
      for (const anchor of SECTION_ANCHORS) {
        expect({ anchor, count: document.querySelectorAll(`[id="${anchor}"]`).length }).toEqual({ anchor, count: 1 });
      }
      expect(document.querySelectorAll('main')).toHaveLength(1);
      expect(document.querySelector('main')).toHaveAttribute('id', 'main-content');
    });

    rule('skip-link', 'starts the tab order with a skip link to #main-content', async () => {
      await renderPage();
      const first = Array.from(document.querySelectorAll<HTMLElement>(FOCUSABLE))
        .find((element) => element.getAttribute('tabindex') !== '-1' && !element.closest('[hidden], [inert]'));
      expect(first?.tagName).toBe('A');
      expect(first).toHaveAttribute('href', '#main-content');
    });

    rule('headings', 'has exactly one h1, first, and never skips a heading level', async () => {
      await renderPage();
      const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6, [role="heading"]'));
      expect(headings.filter((heading) => headingLevel(heading) === 1)).toHaveLength(1);
      const skips: string[] = [];
      let previous = 0;
      for (const heading of headings) {
        const level = headingLevel(heading);
        if (level > previous + 1) skips.push(`h${level} after h${previous}: "${normalise(heading.textContent).slice(0, 60)}"`);
        previous = level;
      }
      expect(skips).toEqual([]);
    });

    rule('header-cta', 'hides the header download link with all three props until the hero is scrolled past', async () => {
      const { container } = await renderPage();
      // The page's banner: a `<header>` not inside sectioning content or
      // `main` (Testing Library's role query counts those too), or role="banner".
      const banners = Array.from(container.querySelectorAll('header, [role="banner"]'))
        .filter((element) => element.getAttribute('role') === 'banner'
          || (!element.hasAttribute('role') && !element.parentElement?.closest('article, aside, main, nav, section')));
      expect(banners).toHaveLength(1);
      const headerLinks = banners[0].querySelectorAll<HTMLAnchorElement>('[data-cta="store"]');
      expect(headerLinks).toHaveLength(1);
      const cta = headerLinks[0];

      const expectHidden = () => {
        expect(cta).toHaveAttribute('aria-hidden', 'true');
        expect(cta).toHaveAttribute('tabindex', '-1');
        expect(cta.style.visibility).toBe('hidden');
      };
      const expectShown = () => {
        expect(cta.getAttribute('aria-hidden')).not.toBe('true');
        expect(cta.getAttribute('tabindex')).not.toBe('-1');
        expect(cta.style.visibility).not.toBe('hidden');
      };

      expectHidden();
      setScroll(window.innerHeight * 10);
      await waitFor(expectShown);
      setScroll(0);
      await waitFor(expectHidden);
    });

    rule('coaches-ask-nothing', 'introduces the coaches with no link and no control but the voice buttons', async () => {
      await renderPage();
      const anchor = document.getElementById('coaches');
      expect(anchor).not.toBeNull();
      // An empty marker element (`<span id="coaches">`) stands for its section.
      const region = anchor && (anchor.children.length === 0 && !normalise(anchor.textContent) ? anchor.closest('section') : anchor);
      expect(region).not.toBeNull();
      // Hearing a coach is the one thing to do here (decided 2026-12-22). `VoiceButton`
      // plays a recorded line; it starts no session and selects nothing.
      const controls = Array.from(region?.querySelectorAll('a[href], button, [role="button"], [role="link"], summary, [tabindex]:not([tabindex="-1"])') ?? [])
        .filter((element) => !element.matches('button[data-voice-state]'));
      expect(controls).toEqual([]);
    });

    rule('prices', 'shows both founding and both standard prices, and no dollar figure not derived from config/product', async () => {
      const { container } = await renderPage();
      const text = readableText(container);
      for (const period of pricing.planOrder) {
        const plan = pricing.plans[period];
        expect(text).toContain(plan.price);
        expect(text).toContain(plan.standardPrice);
      }
      const figures = dollarFigures(container);
      expect(figures.filter((figure) => !ALLOWED_PRICES.has(figure))).toEqual([]);
    });

    rule('faq-in-document', 'renders every FAQ question and answer verbatim, without interaction', async () => {
      const { container } = await renderPage();
      expect(faqItems.length).toBeGreaterThan(0);
      const missing = faqItems.flatMap(({ id: faqId, question, answer }) => [
        ...(hasElementWithText(container, question) ? [] : [`${faqId}: question`]),
        ...(hasElementWithText(container, answer) ? [] : [`${faqId}: answer`]),
      ]);
      expect(missing).toEqual([]);
    });

    rule('retired-claims', 'mentions no SMS, WhatsApp, pose estimation, free trial, or switching coaches', async () => {
      const { container } = await renderPage();
      const text = readableText(container);
      for (const [label, pattern] of RETIRED_CLAIMS) {
        expect({ label, found: pattern.test(text) }).toEqual({ label, found: false });
      }
    });

    rule('no-disclaimers', 'prints no condition, availability note, or "example" caption outside the FAQ', async () => {
      const { container } = await renderPage();
      let text = normalise(container.textContent);
      for (const { answer } of faqItems) text = text.split(normalise(answer)).join(' ');
      for (const [label, pattern] of RETIRED_DISCLAIMERS) {
        expect({ label, found: pattern.exec(text)?.[0] ?? null }).toEqual({ label, found: null });
      }
      // A bare tag ("Example") beside a bubble or a capture is the same caption.
      const tags = Array.from(container.querySelectorAll('*'))
        .map((element) => normalise(element.textContent))
        .filter((content) => /^(?:an? )?(?:example|sample)s?[.:]?$/i.test(content));
      expect(tags).toEqual([]);
    });

    rule('images', 'gives every image alt text or marks it decorative, and sets loading, sizes, srcSet and src in that order', async () => {
      const { container } = await renderPage();
      const problems: string[] = [];
      for (const image of container.querySelectorAll('img')) {
        if (!image.hasAttribute('alt')) problems.push(`img without alt: ${image.getAttribute('src')}`);
        // React sets attributes in the order they are written, and Safari starts downloading at the first
        // `srcset` or `src` it sees. Written any other way round, it fetches a second size, and art that
        // is many screens down.
        const names = image.getAttributeNames().filter((name) => ['loading', 'sizes', 'srcset', 'src'].includes(name));
        const wanted = ['loading', 'sizes', 'srcset', 'src'].filter((name) => names.includes(name));
        if (names.join() !== wanted.join()) problems.push(`img sets ${names.join(', ')}; write ${wanted.join(', ')}: ${image.getAttribute('src')}`);
      }
      for (const svg of container.querySelectorAll('svg')) {
        if (svg.closest('[aria-hidden="true"]')) continue;
        const named = svg.getAttribute('role') === 'img'
          && (svg.hasAttribute('aria-label') || svg.hasAttribute('aria-labelledby') || svg.querySelector('title'));
        if (!named) problems.push(`svg neither aria-hidden nor role="img" with a name: ${svg.outerHTML.slice(0, 80)}`);
      }
      for (const element of container.querySelectorAll('[role="img"]:not(svg)')) {
        if (!element.hasAttribute('aria-label') && !element.hasAttribute('aria-labelledby')) {
          problems.push(`role="img" without a name: ${element.outerHTML.slice(0, 80)}`);
        }
      }
      expect(problems).toEqual([]);
    });

    rule('axe', 'has no axe violations', async () => {
      const { container } = await renderPage();
      expect(await axe(container)).toHaveNoViolations();
    });

    rule('root-class', `renders one root element with the class "${id}-page"`, async () => {
      const { container } = await renderPage();
      const frame = container.querySelector(`[data-landing-variant="${id}"]`);
      expect(frame?.children).toHaveLength(1);
      expect(frame?.children[0]).toHaveClass(`${id}-page`);
    });
  });
}
