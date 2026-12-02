import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import type { ComponentType } from 'react';
import DataDeletion from './DataDeletion';
import PrivacyPolicy from './PrivacyPolicy';
import Support from './Support';
import TermsServices from './TermsServices';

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

  /**
   * The header's own skip link points at `/#main-content` (the landing page)
   * and legal.css hides it here, so the first one in the document must be the
   * shell's, and it must stay on this page.
   */
  it('skips to its own main content', () => {
    const { container } = renderPage();
    const skip = screen.getAllByRole('link', { name: /skip to main content/i })[0];
    expect(skip).toHaveAttribute('href', '#main-content');
    expect(skip).toHaveClass('legal-skip');
    expect(container.querySelector('a[href]')).toBe(skip);
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main-content');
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
