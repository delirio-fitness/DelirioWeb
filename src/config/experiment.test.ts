import {
  DEFAULT_LANDING_VARIANT,
  LANDING_PENDING_ATTRIBUTE,
  LANDING_VARIANTS,
  isLandingVariant,
  landingPendingHeadMarkup,
  publishLandingVariant,
  resolveLandingVariant,
} from './experiment';

describe('landing variant assignment', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    delete window.delirioLandingVariant;
    window.history.replaceState({}, '', '/');
  });

  it('defaults an untagged visit to the shipped design', () => {
    expect(resolveLandingVariant()).toBe(DEFAULT_LANDING_VARIANT);
    expect(DEFAULT_LANDING_VARIANT).toBe('classic');
  });

  it.each(['classic', 'sticker', 'screen', 'thread'] as const)('assigns the design named by ?v=%s', (variant) => {
    expect(resolveLandingVariant(`?v=${variant}`)).toBe(variant);
  });

  // These pin `sticker`, an opt-in design, on purpose: `classic` is the
  // default, so a test that asked for it and got it would pass just as happily
  // with the URL and the store both ignored.
  it('reads the design from the live URL when no search is passed', () => {
    window.history.replaceState({}, '', '/?v=sticker');
    expect(resolveLandingVariant()).toBe('sticker');
  });

  it('keeps the assigned design after navigating away from the tagged URL', () => {
    resolveLandingVariant('?v=sticker');
    expect(resolveLandingVariant('')).toBe('sticker');
  });

  it('lets a later tagged URL move the visitor to a new design', () => {
    resolveLandingVariant('?v=thread');
    expect(resolveLandingVariant('?v=sticker')).toBe('sticker');
    expect(resolveLandingVariant('')).toBe('sticker');
  });

  it.each(['?v=nonsense', '?v=', '?variant=sticker', '?v=Sticker', '?v=STICKER'])('falls back to the default for %s', (search) => {
    expect(resolveLandingVariant(search)).toBe(DEFAULT_LANDING_VARIANT);
  });

  /**
   * The cells were letters until the experiment moved to whole pages. Nothing
   * ever ran on them, but a pasted link may still carry one, and it has to land
   * on the default rather than on nothing — or on a stored design it would
   * otherwise have overridden.
   */
  it.each(['a', 'b', 'c'])('sends a retired ?v=%s to the default rather than nowhere', (letter) => {
    expect(isLandingVariant(letter)).toBe(false);
    expect(resolveLandingVariant(`?v=${letter}`)).toBe(DEFAULT_LANDING_VARIANT);
  });

  it('ignores a stored value that is no longer a known design', () => {
    window.sessionStorage.setItem('delirio:landing-variant', 'b');
    expect(resolveLandingVariant('')).toBe(DEFAULT_LANDING_VARIANT);
  });

  it('survives a session store that refuses to answer', () => {
    const getItem = jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied');
    });
    const setItem = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('denied');
    });

    expect(resolveLandingVariant('?v=sticker')).toBe('sticker');
    expect(resolveLandingVariant('')).toBe(DEFAULT_LANDING_VARIANT);

    getItem.mockRestore();
    setItem.mockRestore();
  });

  it('publishes the design for ad tracking to pick up', () => {
    publishLandingVariant('screen');
    expect(window.delirioLandingVariant).toBe('screen');
  });

  it('recognises exactly the four designs', () => {
    expect(LANDING_VARIANTS).toEqual(['classic', 'sticker', 'screen', 'thread']);
    expect(LANDING_VARIANTS.every(isLandingVariant)).toBe(true);
    expect([undefined, null, '', 'a', 'b', 'c', 'Classic', 1].some(isLandingVariant)).toBe(false);
  });
});

/**
 * The prerendered `/` is always the default design. The inline head script
 * hides it for a visit bound for another design, so it never flashes first. It
 * re-implements `resolveLandingVariant` in plain JavaScript, so it is run here
 * against the real thing.
 */
describe('landing pending head script', () => {
  const script = /<script>([\s\S]*)<\/script>/.exec(landingPendingHeadMarkup())?.[1] ?? '';
  const pending = () => document.documentElement.hasAttribute(LANDING_PENDING_ATTRIBUTE);

  beforeEach(() => {
    window.sessionStorage.clear();
    window.history.replaceState({}, '', '/');
    document.documentElement.removeAttribute(LANDING_PENDING_ATTRIBUTE);
  });
  afterEach(() => jest.useRealTimers());

  it('hides the root while the flag is set', () => {
    expect(landingPendingHeadMarkup()).toContain(`<style>html[${LANDING_PENDING_ATTRIBUTE}] #root{visibility:hidden}</style>`);
    expect(script.length).toBeGreaterThan(0);
  });

  it.each([
    ['', null],
    ['?v=classic', null],
    ['?v=sticker', null],
    ['?v=screen', null],
    ['?v=thread', null],
    ['?v=b', null],
    ['?v=nonsense', null],
    ['', 'thread'],
    ['?v=classic', 'thread'],
    ['?v=nonsense', 'screen'],
    ['', 'b'],
  ])('agrees with resolveLandingVariant for search %p and stored %p', (search, stored) => {
    if (stored) window.sessionStorage.setItem('delirio:landing-variant', stored);
    window.history.replaceState({}, '', `/${search}`);

    new Function(script)();
    const hidden = pending();
    // The script must not record anything itself.
    expect(window.sessionStorage.getItem('delirio:landing-variant')).toBe(stored);

    expect(hidden).toBe(resolveLandingVariant(search) !== DEFAULT_LANDING_VARIANT);
  });

  it('shows the prerendered page anyway if the app never boots', () => {
    jest.useFakeTimers();
    window.history.replaceState({}, '', '/?v=sticker');
    new Function(script)();
    expect(pending()).toBe(true);
    jest.advanceTimersByTime(6000);
    expect(pending()).toBe(false);
  });
});
