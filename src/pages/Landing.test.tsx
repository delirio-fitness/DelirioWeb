import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { DEFAULT_LANDING_VARIANT, LANDING_PENDING_ATTRIBUTE } from '../config/experiment';
import Landing from './Landing';

/**
 * `/` renders whole designs, chosen by `?v=`. These are the experiment cells
 * that used to be `a` and `b` on one page. Tests that prove the URL was read
 * pin a non-default design: asking for the default and getting it would pass
 * with the URL and the session store both ignored.
 */
describe('landing switch', () => {
  let info: jest.SpyInstance;

  beforeEach(() => {
    window.sessionStorage.clear();
    delete window.delirioLandingVariant;
    window.history.replaceState({}, '', '/');
    info = jest.spyOn(console, 'info').mockImplementation(() => {});
  });

  afterEach(() => {
    info.mockRestore();
    window.history.replaceState({}, '', '/');
  });

  const root = () => document.querySelector('[data-landing-variant]');
  // A design is recognised by its root class (`<id>-page`, which the contract
  // requires), never by its wording: the designs' copy is theirs to change.
  const designRoot = (variant: string) => document.querySelector(`.${variant}-page`);
  const designOnScreen = (variant: string) => waitFor(() => expect(designRoot(variant)).toBeInTheDocument());

  it('gives an untagged visit the default design, rendered at once', () => {
    render(<MemoryRouter><Landing /></MemoryRouter>);

    // Synchronously: the default is eager, which is what lets the build prerender it.
    expect(root()).toHaveAttribute('data-landing-variant', DEFAULT_LANDING_VARIANT);
    expect(designRoot(DEFAULT_LANDING_VARIANT)).toBeInTheDocument();
    expect(window.delirioLandingVariant).toBe(DEFAULT_LANDING_VARIANT);
  });

  it.each(['duo', 'sheet'] as const)('renders the %s design for ?v=%s, without showing the default first', async (variant) => {
    window.history.replaceState({}, '', `/?v=${variant}`);
    render(<MemoryRouter><Landing /></MemoryRouter>);

    // Lazily loaded: before it arrives the page is blank, never the default.
    expect(root()).toHaveAttribute('data-landing-variant', variant);
    expect(designRoot(DEFAULT_LANDING_VARIANT)).not.toBeInTheDocument();

    await designOnScreen(variant);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(designRoot(DEFAULT_LANDING_VARIANT)).not.toBeInTheDocument();
    expect(window.delirioLandingVariant).toBe(variant);
  });

  it.each(['?v=a', '?v=b', '?v=c', '?v=classic', '?v=screen', '?v=thread', '?v=nonsense'])('sends a stale or unknown %s to the default design', (search) => {
    window.history.replaceState({}, '', `/${search}`);
    render(<MemoryRouter><Landing /></MemoryRouter>);

    expect(root()).toHaveAttribute('data-landing-variant', DEFAULT_LANDING_VARIANT);
    expect(designRoot(DEFAULT_LANDING_VARIANT)).toBeInTheDocument();
  });

  it('keeps the design for the rest of the tab after the query string is gone', async () => {
    window.history.replaceState({}, '', '/?v=sheet');
    const first = render(<MemoryRouter><Landing /></MemoryRouter>);
    await designOnScreen('sheet');
    first.unmount();

    // An internal navigation (to a legal page and back) drops the query string.
    window.history.replaceState({}, '', '/');
    render(<MemoryRouter><Landing /></MemoryRouter>);
    expect(root()).toHaveAttribute('data-landing-variant', 'sheet');
    await designOnScreen('sheet');
  });

  it('reports the page view with the assigned design once it is on screen', async () => {
    window.history.replaceState({}, '', '/?v=duo');
    render(<MemoryRouter><Landing /></MemoryRouter>);
    await designOnScreen('duo');

    await waitFor(() => expect(info).toHaveBeenCalledWith('[delirio-ads] page_view', expect.objectContaining({ variant: 'duo' })));
  });

  it('lifts the prerender’s pending flag once the app has taken over', () => {
    document.documentElement.setAttribute(LANDING_PENDING_ATTRIBUTE, '');
    window.history.replaceState({}, '', '/?v=sheet');
    render(<MemoryRouter><Landing /></MemoryRouter>);

    expect(document.documentElement).not.toHaveAttribute(LANDING_PENDING_ATTRIBUTE);
  });
});
