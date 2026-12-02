import { act, render, screen, waitFor } from '@testing-library/react';
import { lazy } from 'react';
import { headerCtaVisibility } from './headerCta';
import { LandingFrame } from './LandingFrame';

describe('LandingFrame', () => {
  let info: jest.SpyInstance;

  beforeEach(() => {
    window.sessionStorage.clear();
    window.history.replaceState({}, '', '/');
    info = jest.spyOn(console, 'info').mockImplementation(() => {});
    jest.mocked(Element.prototype.scrollIntoView).mockClear();
  });

  afterEach(() => {
    info.mockRestore();
    window.history.replaceState({}, '', '/');
  });

  const pageViews = () => info.mock.calls.filter(([label]) => label === '[delirio-ads] page_view');

  it('reports the page view only once a lazily loaded design is on screen', async () => {
    let arrive: (module: { default: () => JSX.Element }) => void = () => {};
    const Page = lazy(() => new Promise<{ default: () => JSX.Element }>((resolve) => { arrive = resolve; }));
    render(<LandingFrame variant="sticker" Page={Page} />);

    expect(pageViews()).toHaveLength(0);
    await act(async () => arrive({ default: () => <main><h1>Arrived</h1></main> }));
    expect(screen.getByRole('heading', { name: 'Arrived' })).toBeInTheDocument();
    expect(pageViews()).toHaveLength(1);
  });

  it('lands on the #section the URL names once the design has rendered it', async () => {
    window.history.replaceState({}, '', '/#faq');
    render(<LandingFrame variant="sticker" Page={() => <main><section id="faq">FAQ</section></main>} />);

    await waitFor(() => expect(Element.prototype.scrollIntoView).toHaveBeenCalled());
    expect(jest.mocked(Element.prototype.scrollIntoView).mock.contexts[0]).toBe(document.getElementById('faq'));
  });

  it('lands nowhere, and throws nothing, for a hash that names no section', async () => {
    window.history.replaceState({}, '', '/#wishlist');
    render(<LandingFrame variant="sticker" Page={() => <main>Page</main>} />);
    await act(async () => new Promise<void>((resolve) => window.requestAnimationFrame(() => resolve())));
    expect(Element.prototype.scrollIntoView).not.toHaveBeenCalled();
  });

  it('shows the fallback design, not a blank page, when a design fails to load', async () => {
    const error = jest.spyOn(console, 'error').mockImplementation(() => {});
    const Broken = lazy(() => Promise.reject(new Error('chunk 404')));
    render(<LandingFrame variant="sticker" Page={Broken} Fallback={() => <main><h1>Default</h1></main>} />);

    expect(await screen.findByRole('heading', { name: 'Default' })).toBeInTheDocument();
    expect(pageViews()).toHaveLength(1);
    error.mockRestore();
  });
});

describe('headerCtaVisibility', () => {
  it('hides with all three props at once', () => {
    expect(headerCtaVisibility(false)).toEqual({ 'aria-hidden': true, tabIndex: -1, style: { visibility: 'hidden' } });
  });

  it('shows by setting none of them', () => {
    expect(headerCtaVisibility(true)).toEqual({});
  });
});
