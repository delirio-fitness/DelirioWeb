import {
  DEFAULT_LANDING_VARIANT,
  LANDING_PENDING_ATTRIBUTE,
  LANDING_VARIANTS,
  isLandingVariant,
  landingPendingHeadMarkup,
  publishLandingVariant,
  resolveLandingVariant,
  type LandingVariant,
} from './experiment';

/**
 * `sticker` is the only design and the default, so a test that asked for it and
 * got it would pass just as happily with the URL and the store both ignored.
 * A stand-in second design joins the real list while these tests run.
 */
const OTHER = 'other' as LandingVariant;
const SHIPPED = [...LANDING_VARIANTS];
const listed = LANDING_VARIANTS as unknown as LandingVariant[];
beforeAll(() => { listed.push(OTHER); });
afterAll(() => { listed.pop(); });

/** Every id that ever selected a page and no longer does (docs/retired-designs.md). */
const RETIRED = ['a', 'b', 'c', 'classic', 'screen', 'thread', 'duo', 'sheet'];

describe('landing variant assignment', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    delete window.delirioLandingVariant;
    window.history.replaceState({}, '', '/');
  });

  it('defaults an untagged visit to the shipped design', () => {
    expect(resolveLandingVariant()).toBe(DEFAULT_LANDING_VARIANT);
    expect(DEFAULT_LANDING_VARIANT).toBe('sticker');
  });

  it.each(['sticker', OTHER] as const)('assigns the design named by ?v=%s', (variant) => {
    expect(resolveLandingVariant(`?v=${variant}`)).toBe(variant);
  });

  it('reads the design from the live URL when no search is passed', () => {
    window.history.replaceState({}, '', '/?v=other');
    expect(resolveLandingVariant()).toBe(OTHER);
  });

  it('keeps the assigned design after navigating away from the tagged URL', () => {
    resolveLandingVariant('?v=other');
    expect(resolveLandingVariant('')).toBe(OTHER);
  });

  it('lets a later tagged URL move the visitor to a new design', () => {
    resolveLandingVariant('?v=other');
    expect(resolveLandingVariant('?v=sticker')).toBe('sticker');
    expect(resolveLandingVariant('')).toBe('sticker');
  });

  it.each(['?v=nonsense', '?v=', '?variant=other', '?v=Other', '?v=OTHER'])('falls back to the default for %s', (search) => {
    expect(resolveLandingVariant(search)).toBe(DEFAULT_LANDING_VARIANT);
  });

  /**
   * The cells were letters until the experiment moved to whole pages, `classic`
   * was the page the redesign replaced, and the last four were its designs.
   * Nothing ever ran on them, but a pasted link may still carry one, and it has
   * to land on the default rather than on nothing.
   */
  it.each(RETIRED)('sends a retired ?v=%s to the default rather than nowhere', (retired) => {
    expect(isLandingVariant(retired)).toBe(false);
    expect(resolveLandingVariant(`?v=${retired}`)).toBe(DEFAULT_LANDING_VARIANT);
  });

  it.each([...RETIRED, 'nonsense', ''])('sends ?v=%s to the default even in a tab that remembers another design', (id) => {
    window.sessionStorage.setItem('delirio:landing-variant', OTHER);
    expect(resolveLandingVariant(`?v=${id}`)).toBe(DEFAULT_LANDING_VARIANT);
    // And the page stays put once the query string is gone.
    expect(resolveLandingVariant('')).toBe(DEFAULT_LANDING_VARIANT);
  });

  it.each(RETIRED)('gives the default to a tab that remembers the retired %s', (retired) => {
    window.sessionStorage.setItem('delirio:landing-variant', retired);
    expect(resolveLandingVariant('')).toBe(DEFAULT_LANDING_VARIANT);
    expect(resolveLandingVariant(`?v=${retired}`)).toBe(DEFAULT_LANDING_VARIANT);
  });

  it('survives a session store that refuses to answer', () => {
    const getItem = jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied');
    });
    const setItem = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('denied');
    });

    expect(resolveLandingVariant('?v=other')).toBe(OTHER);
    expect(resolveLandingVariant('')).toBe(DEFAULT_LANDING_VARIANT);

    getItem.mockRestore();
    setItem.mockRestore();
  });

  it('publishes the design for ad tracking to pick up', () => {
    publishLandingVariant(OTHER);
    expect(window.delirioLandingVariant).toBe(OTHER);
  });

  it('ships exactly one design, and recognises nothing that is not listed', () => {
    expect(SHIPPED).toEqual(['sticker']);
    expect(LANDING_VARIANTS.every(isLandingVariant)).toBe(true);
    expect([undefined, null, '', ...RETIRED, 'Sticker', 1].some(isLandingVariant)).toBe(false);
  });
});

/**
 * Every prerendered landing document holds one design: `/` the default, and
 * `/landing/<id>.html` (served for `/?v=<id>`) its own. The inline head script
 * hides a document for a visit assigned another design, so the wrong one never
 * flashes first. It re-implements `resolveLandingVariant` in plain JavaScript,
 * so it is run here against the real thing, for every document.
 */
describe('landing pending head script', () => {
  const scriptFor = (documentVariant?: LandingVariant) =>
    /<script>([\s\S]*)<\/script>/.exec(landingPendingHeadMarkup(documentVariant))?.[1] ?? '';
  const pending = () => document.documentElement.hasAttribute(LANDING_PENDING_ATTRIBUTE);

  beforeEach(() => {
    window.sessionStorage.clear();
    window.history.replaceState({}, '', '/');
    document.documentElement.removeAttribute(LANDING_PENDING_ATTRIBUTE);
  });
  afterEach(() => jest.useRealTimers());

  it('hides the root while the flag is set', () => {
    expect(landingPendingHeadMarkup()).toContain(`<style>html[${LANDING_PENDING_ATTRIBUTE}] #root{visibility:hidden}</style>`);
    expect(scriptFor().length).toBeGreaterThan(0);
  });

  it('treats the document as the default design unless told otherwise', () => {
    expect(landingPendingHeadMarkup()).toBe(landingPendingHeadMarkup(DEFAULT_LANDING_VARIANT));
  });

  const visits: [string, string | null][] = [
    ['', null],
    ['?v=sticker', null],
    ['?v=other', null],
    ['?v=other&fbclid=abc', null],
    ['?v=nonsense', null],
    ['', 'other'],
    ['?v=sticker', 'other'],
    ['?v=other', 'sticker'],
    ['?v=nonsense', 'other'],
    ...RETIRED.flatMap((retired): [string, string | null][] => [[`?v=${retired}`, null], [`?v=${retired}`, 'other'], ['', retired]]),
  ];
  const cases = [...SHIPPED, OTHER].flatMap((documentVariant) => visits.map(([search, stored]) => [documentVariant, search, stored] as const));

  it.each(cases)('in the %s document, agrees with resolveLandingVariant for search %p and stored %p', (documentVariant, search, stored) => {
    if (stored) window.sessionStorage.setItem('delirio:landing-variant', stored);
    window.history.replaceState({}, '', `/${search}`);

    new Function(scriptFor(documentVariant))();
    const hidden = pending();
    // The script must not record anything itself.
    expect(window.sessionStorage.getItem('delirio:landing-variant')).toBe(stored);

    expect(hidden).toBe(resolveLandingVariant(search) !== documentVariant);
  });

  it('shows the prerendered page anyway if the app never boots', () => {
    jest.useFakeTimers();
    window.history.replaceState({}, '', '/?v=other');
    new Function(scriptFor())();
    expect(pending()).toBe(true);
    jest.advanceTimersByTime(6000);
    expect(pending()).toBe(false);
  });
});
