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

  it('gives an untagged visit the default design, rendered at once', () => {
    render(<MemoryRouter><Landing /></MemoryRouter>);

    // Synchronously: the default is eager, which is what lets the build prerender it.
    expect(root()).toHaveAttribute('data-landing-variant', DEFAULT_LANDING_VARIANT);
    expect(document.querySelector('.d3-page')).toBeInTheDocument();
    expect(window.delirioLandingVariant).toBe(DEFAULT_LANDING_VARIANT);
  });

  it.each([
    ['sticker', /sticker design/i],
    ['screen', /screen design/i],
    ['thread', /thread design/i],
  ] as const)('renders the %s design for ?v=%s, without showing the default first', async (variant, heading) => {
    window.history.replaceState({}, '', `/?v=${variant}`);
    render(<MemoryRouter><Landing /></MemoryRouter>);

    // Lazily loaded: before it arrives the page is blank, never the default.
    expect(root()).toHaveAttribute('data-landing-variant', variant);
    expect(document.querySelector('.d3-page')).not.toBeInTheDocument();

    expect(await screen.findByRole('heading', { level: 1, name: heading })).toBeInTheDocument();
    expect(document.querySelector(`.${variant}-page`)).toBeInTheDocument();
    expect(document.querySelector('.d3-page')).not.toBeInTheDocument();
    expect(window.delirioLandingVariant).toBe(variant);
  });

  it.each(['?v=a', '?v=b', '?v=c', '?v=nonsense'])('sends a stale or unknown %s to the default design', (search) => {
    window.history.replaceState({}, '', `/${search}`);
    render(<MemoryRouter><Landing /></MemoryRouter>);

    expect(root()).toHaveAttribute('data-landing-variant', DEFAULT_LANDING_VARIANT);
    expect(document.querySelector('.d3-page')).toBeInTheDocument();
  });

  it('keeps the design for the rest of the tab after the query string is gone', async () => {
    window.history.replaceState({}, '', '/?v=thread');
    const first = render(<MemoryRouter><Landing /></MemoryRouter>);
    await screen.findByRole('heading', { level: 1, name: /thread design/i });
    first.unmount();

    // An internal navigation (to a legal page and back) drops the query string.
    window.history.replaceState({}, '', '/');
    render(<MemoryRouter><Landing /></MemoryRouter>);
    expect(root()).toHaveAttribute('data-landing-variant', 'thread');
    expect(await screen.findByRole('heading', { level: 1, name: /thread design/i })).toBeInTheDocument();
  });

  it('reports the page view with the assigned design once it is on screen', async () => {
    window.history.replaceState({}, '', '/?v=screen');
    render(<MemoryRouter><Landing /></MemoryRouter>);
    await screen.findByRole('heading', { level: 1, name: /screen design/i });

    await waitFor(() => expect(info).toHaveBeenCalledWith('[delirio-ads] page_view', expect.objectContaining({ variant: 'screen' })));
  });

  it('lifts the prerender’s pending flag once the app has taken over', () => {
    document.documentElement.setAttribute(LANDING_PENDING_ATTRIBUTE, '');
    window.history.replaceState({}, '', '/?v=sticker');
    render(<MemoryRouter><Landing /></MemoryRouter>);

    expect(document.documentElement).not.toHaveAttribute(LANDING_PENDING_ATTRIBUTE);
  });
});
