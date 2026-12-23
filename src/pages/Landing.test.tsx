import { act, render, screen, waitFor } from '@testing-library/react';
import { lazy } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { DEFAULT_LANDING_VARIANT, LANDING_PENDING_ATTRIBUTE, LANDING_VARIANTS } from '../config/experiment';
import * as registry from '../variants/registry';
import Landing from './Landing';

jest.mock('../variants/registry', () => ({ __esModule: true, ...jest.requireActual<object>('../variants/registry') }));

/**
 * `/` renders whole designs, chosen by `?v=`. One design ships and it is the
 * default, so asking for it and getting it would pass with the URL and the
 * session store both ignored. Tests that prove either was read use a stand-in
 * second design, `other`, listed and loaded lazily as a real one would be.
 */
const OTHER = 'other';
const OtherPage = () => <div className="other-page"><main><h1>The other design</h1></main></div>;
const listed = LANDING_VARIANTS as unknown as string[];

/** Every id that ever selected a page and no longer does (docs/retired-designs.md). */
const RETIRED = ['a', 'b', 'c', 'classic', 'screen', 'thread', 'duo', 'sheet'];

describe('landing switch', () => {
  let info: jest.SpyInstance;

  beforeAll(() => { listed.push(OTHER); });
  afterAll(() => { listed.pop(); });

  beforeEach(() => {
    const { landingPageFor } = jest.requireActual<typeof registry>('../variants/registry');
    const LazyOther = lazy(async () => ({ default: OtherPage }));
    jest.spyOn(registry, 'landingPageFor').mockImplementation((variant) => (
      (variant as string) === OTHER ? LazyOther : landingPageFor(variant)
    ));
    window.sessionStorage.clear();
    delete window.delirioLandingVariant;
    window.history.replaceState({}, '', '/');
    info = jest.spyOn(console, 'info').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
    window.history.replaceState({}, '', '/');
  });

  const root = () => document.querySelector('[data-landing-variant]');
  // A design is recognised by its root class (`<id>-page`, which the contract
  // requires), never by its wording: the designs' copy is theirs to change.
  const designRoot = (variant: string) => document.querySelector(`.${variant}-page`);
  const designOnScreen = (variant: string) => waitFor(() => expect(designRoot(variant)).toBeInTheDocument());
  const expectDefault = () => {
    expect(root()).toHaveAttribute('data-landing-variant', DEFAULT_LANDING_VARIANT);
    expect(designRoot(DEFAULT_LANDING_VARIANT)).toBeInTheDocument();
    expect(window.delirioLandingVariant).toBe(DEFAULT_LANDING_VARIANT);
  };

  it('gives an untagged visit the default design, rendered at once', () => {
    render(<MemoryRouter><Landing /></MemoryRouter>);

    // Synchronously: the default is eager, which is what lets the build prerender it.
    expectDefault();
  });

  it('renders the design ?v= names, without showing the default first', async () => {
    window.history.replaceState({}, '', `/?v=${OTHER}`);
    render(<MemoryRouter><Landing /></MemoryRouter>);

    // Lazily loaded: before it arrives the page is blank, never the default.
    expect(root()).toHaveAttribute('data-landing-variant', OTHER);
    expect(designRoot(DEFAULT_LANDING_VARIANT)).not.toBeInTheDocument();

    await designOnScreen(OTHER);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(designRoot(DEFAULT_LANDING_VARIANT)).not.toBeInTheDocument();
    expect(window.delirioLandingVariant).toBe(OTHER);
  });

  it.each([...RETIRED, 'nonsense'])('sends a stale or unknown ?v=%s to the default design', (id) => {
    window.history.replaceState({}, '', `/?v=${id}`);
    render(<MemoryRouter><Landing /></MemoryRouter>);
    expectDefault();
  });

  it.each(RETIRED)('gives a tab that remembers the retired %s the default design', (id) => {
    window.sessionStorage.setItem('delirio:landing-variant', id);
    render(<MemoryRouter><Landing /></MemoryRouter>);
    expectDefault();
  });

  it('keeps the design for the rest of the tab after the query string is gone', async () => {
    window.history.replaceState({}, '', `/?v=${OTHER}`);
    const first = render(<MemoryRouter><Landing /></MemoryRouter>);
    await designOnScreen(OTHER);
    first.unmount();

    // An internal navigation (to a legal page and back) drops the query string.
    window.history.replaceState({}, '', '/');
    render(<MemoryRouter><Landing /></MemoryRouter>);
    expect(root()).toHaveAttribute('data-landing-variant', OTHER);
    await designOnScreen(OTHER);
  });

  it('reports the page view with the assigned design once it is on screen', async () => {
    window.history.replaceState({}, '', `/?v=${OTHER}`);
    render(<MemoryRouter><Landing /></MemoryRouter>);
    await designOnScreen(OTHER);

    await waitFor(() => expect(info).toHaveBeenCalledWith('[delirio-ads] page_view', expect.objectContaining({ variant: OTHER })));
  });

  it('lifts the prerender’s pending flag once the app has taken over', async () => {
    document.documentElement.setAttribute(LANDING_PENDING_ATTRIBUTE, '');
    window.history.replaceState({}, '', `/?v=${OTHER}`);
    await act(async () => { render(<MemoryRouter><Landing /></MemoryRouter>); });

    expect(document.documentElement).not.toHaveAttribute(LANDING_PENDING_ATTRIBUTE);
  });
});
