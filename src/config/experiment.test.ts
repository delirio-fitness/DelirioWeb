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

  it.each(['sticker', 'duo', 'sheet'] as const)('assigns the design named by ?v=%s', (variant) => {
    expect(resolveLandingVariant(`?v=${variant}`)).toBe(variant);
  });

  // These pin `duo` and `sheet`, opt-in designs, on purpose: `sticker` is
  // the default, so a test that asked for it and got it would pass just as
  // happily with the URL and the store both ignored.
  it('reads the design from the live URL when no search is passed', () => {
    window.history.replaceState({}, '', '/?v=duo');
    expect(resolveLandingVariant()).toBe('duo');
  });

  it('keeps the assigned design after navigating away from the tagged URL', () => {
    resolveLandingVariant('?v=duo');
    expect(resolveLandingVariant('')).toBe('duo');
  });

  it('lets a later tagged URL move the visitor to a new design', () => {
    resolveLandingVariant('?v=sheet');
    expect(resolveLandingVariant('?v=duo')).toBe('duo');
    expect(resolveLandingVariant('')).toBe('duo');
  });

  it.each(['?v=nonsense', '?v=', '?variant=duo', '?v=Duo', '?v=DUO'])('falls back to the default for %s', (search) => {
    expect(resolveLandingVariant(search)).toBe(DEFAULT_LANDING_VARIANT);
  });

  /**
   * The cells were letters until the experiment moved to whole pages, `classic`
   * was the page the redesign replaced, and `screen` and `thread` were two of
   * its designs. Nothing ever ran on them, but a pasted link may still carry
   * one, and it has to land on the default rather than on nothing.
   */
  it.each(['a', 'b', 'c', 'classic', 'screen', 'thread'])('sends a retired ?v=%s to the default rather than nowhere', (retired) => {
    expect(isLandingVariant(retired)).toBe(false);
    expect(resolveLandingVariant(`?v=${retired}`)).toBe(DEFAULT_LANDING_VARIANT);
  });

  it('ignores a stored value that is no longer a known design', () => {
    for (const retired of ['b', 'thread']) {
      window.sessionStorage.setItem('delirio:landing-variant', retired);
      expect(resolveLandingVariant('')).toBe(DEFAULT_LANDING_VARIANT);
    }
  });

  it('survives a session store that refuses to answer', () => {
    const getItem = jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied');
    });
    const setItem = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('denied');
    });

    expect(resolveLandingVariant('?v=sheet')).toBe('sheet');
    expect(resolveLandingVariant('')).toBe(DEFAULT_LANDING_VARIANT);

    getItem.mockRestore();
    setItem.mockRestore();
  });

  it('publishes the design for ad tracking to pick up', () => {
    publishLandingVariant('duo');
    expect(window.delirioLandingVariant).toBe('duo');
  });

  it('recognises exactly the three designs', () => {
    expect(LANDING_VARIANTS).toEqual(['sticker', 'duo', 'sheet']);
    expect(LANDING_VARIANTS.every(isLandingVariant)).toBe(true);
    expect([undefined, null, '', 'a', 'b', 'c', 'classic', 'screen', 'thread', 'Sticker', 1].some(isLandingVariant)).toBe(false);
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
    ['?v=classic', null],
    ['?v=sticker', null],
    ['?v=duo', null],
    ['?v=sheet', null],
    ['?v=b', null],
    ['?v=screen', null],
    ['?v=thread', 'duo'],
    ['?v=nonsense', null],
    ['', 'sheet'],
    ['?v=classic', 'sheet'],
    ['?v=sheet', 'duo'],
    ['?v=nonsense', 'duo'],
    ['?v=duo&fbclid=abc', null],
    ['', 'b'],
    ['', 'thread'],
  ];
  const cases = LANDING_VARIANTS.flatMap((documentVariant) => visits.map(([search, stored]) => [documentVariant, search, stored] as const));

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
    window.history.replaceState({}, '', '/?v=sheet');
    new Function(scriptFor())();
    expect(pending()).toBe(true);
    jest.advanceTimersByTime(6000);
    expect(pending()).toBe(false);
  });
});
