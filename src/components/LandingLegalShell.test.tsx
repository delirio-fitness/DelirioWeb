import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { axe, toHaveNoViolations } from 'jest-axe';
import type { ComponentType } from 'react';
import DataDeletion from './DataDeletion';
import PrivacyPolicy from './PrivacyPolicy';
import Support from './Support';
import TermsServices from './TermsServices';

expect.extend(toHaveNoViolations);

const pages: [string, ComponentType][] = [
  ['/privacy-policy', PrivacyPolicy],
  ['/terms-of-service', TermsServices],
  ['/support', Support],
  ['/data-deletion', DataDeletion],
];

describe.each(pages)('legal page %s', (path, Page) => {
  function renderPage() {
    return render(
      <MemoryRouter initialEntries={[path]}>
        <Page />
      </MemoryRouter>,
    );
  }

  /** One skip link, first in the tab order, and it stays on this page. */
  it('skips to its own main content', () => {
    const { container } = renderPage();
    const skip = screen.getByRole('link', { name: /skip to main content/i });
    expect(skip).toHaveAttribute('href', '#main-content');
    expect(skip).toHaveClass('legal-skip');
    expect(container.querySelector('a[href]')).toBe(skip);
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main-content');
  });

  /**
   * The frame is the shell's own: it must not depend on any landing design,
   * whichever is the default.
   */
  it('frames the page with its own header and footer, borrowing no landing design', () => {
    const { container } = renderPage();
    expect(container.querySelector('[class*="d3-"], [class*="sticker-"], [class*="screen-"], [class*="thread-"]')).toBeNull();

    const header = container.querySelector('header.legal-header');
    expect(header).not.toBeNull();
    expect(header!.querySelector('a[href="/"]')).toHaveAccessibleName('Delirio home');

    const footer = screen.getByRole('contentinfo');
    for (const name of ['Home', 'Support', 'Privacy', 'Terms', 'Data deletion']) {
      expect(within(footer).getByRole('link', { name })).toBeInTheDocument();
    }
    expect(within(footer).getByRole('link', { name: 'contact@delirio.fit' })).toHaveAttribute('href', 'mailto:contact@delirio.fit');
    expect(within(footer).getByRole('img', { name: 'Delirio' })).toBeInTheDocument();
    expect(within(footer).getByRole('link', { current: 'page' })).toHaveAttribute('href', path);
  });

  /**
   * The privacy policy says the website records "that a download link was
   * chosen", so these pages keep exactly one, and it goes through AppStoreLink
   * (which is what sets data-cta and reports the click).
   */
  it('offers one download link, through AppStoreLink', () => {
    const { container } = renderPage();
    const store = container.querySelectorAll('a[href^="/app"]');
    expect(store).toHaveLength(1);
    expect(store[0]).toHaveAttribute('href', '/app');
    expect(store[0]).toHaveAttribute('data-cta', 'store');
    expect(store[0]).toHaveAttribute('target', '_blank');
    expect(container.querySelectorAll('[data-cta]')).toHaveLength(1);
    expect(store[0].closest('header')).not.toBeNull();
  });

  it('has no axe violations', async () => {
    const { container } = renderPage();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('has one h1 and every in-page link has a target', () => {
    const { container } = renderPage();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);

    const ids = [...container.querySelectorAll('[id]')].map((element) => element.id);
    expect(new Set(ids).size).toBe(ids.length);

    for (const link of container.querySelectorAll<HTMLAnchorElement>('.legal-prose a[href^="#"]')) {
      expect(container.querySelector(link.getAttribute('href')!)).not.toBeNull();
    }
  });

  /** The compiled Tailwind file lacks most utilities; the body is set by legal.css. */
  it('does not set its body with utility classes', () => {
    const { container } = renderPage();
    const prose = container.querySelector('.legal-prose');
    expect(prose).not.toBeNull();
    const classes = [...prose!.querySelectorAll('[class]')].flatMap((element) => [...element.classList]);
    expect(classes.filter((name) => !name.startsWith('legal-'))).toEqual([]);
  });
});

describe('legal shell fragment handling', () => {
  // `/privacy-policy#%` used to throw a URIError inside the scroll effect and
  // blank the page. A malformed fragment is an unknown one: render, start at top.
  it('renders the page when the fragment is not valid percent-encoding', () => {
    const scrollTo = jest.spyOn(window, 'scrollTo').mockImplementation(() => {});
    render(
      <MemoryRouter initialEntries={['/privacy-policy#%']}>
        <PrivacyPolicy />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(scrollTo).toHaveBeenCalledWith(0, 0);
    scrollTo.mockRestore();
  });
});
