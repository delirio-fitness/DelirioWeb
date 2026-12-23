import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe, toHaveNoViolations } from 'jest-axe';
import { MemoryRouter } from 'react-router-dom';
import { faqItems } from '../../content';
import { describeLandingContract } from '../../landing/contract';
import { bubbles, headlines, labels, threads } from './copy';
import Page from './Page';

expect.extend(toHaveNoViolations);

// axe reads every element's computed style: seconds in jsdom on this page, and more on a busy machine.
jest.setTimeout(20000);

describeLandingContract('duo', Page);

function setScroll(y: number) {
  Object.defineProperty(window, 'scrollY', { configurable: true, value: y });
  window.dispatchEvent(new Event('scroll'));
}

function open() {
  const { container } = render(<MemoryRouter><Page /></MemoryRouter>);
  const page = container.querySelector<HTMLElement>('.duo-page')!;
  const hero = within(container.querySelector<HTMLElement>('.duo-switch')!);
  return {
    container,
    page,
    iris: hero.getByRole('button', { name: labels.pages.iris }),
    reed: hero.getByRole('button', { name: labels.pages.reed }),
  };
}

/** A line as a reader gets it: only the current host's version is exposed. */
const spoken = (lines: { iris: string; reed: string }) => ({
  iris: screen.queryAllByText(lines.iris).some((element) => !element.closest('[aria-hidden]')),
  reed: screen.queryAllByText(lines.reed).some((element) => !element.closest('[aria-hidden]')),
});

describe('duo: handing the page over', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    window.localStorage.clear();
    setScroll(0);
  });

  it('opens complete as Iris’s page', () => {
    const { page, iris, reed } = open();
    expect(page).toHaveAttribute('data-host', 'iris');
    expect(iris).toHaveAttribute('aria-pressed', 'true');
    expect(reed).toHaveAttribute('aria-pressed', 'false');
    for (const lines of [...Object.values(headlines), bubbles.hello, bubbles.closing]) expect(spoken(lines)).toEqual({ iris: true, reed: false });
    expect(screen.getByRole('button', { name: 'Hear Iris' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Hear Reed' })).toBeNull();
  });

  it('becomes Reed’s page, all of it, and goes back', async () => {
    const user = userEvent.setup();
    const { container, page, iris, reed } = open();
    await user.click(reed);
    expect(page).toHaveAttribute('data-host', 'reed');
    expect(reed).toHaveAttribute('aria-pressed', 'true');
    expect(iris).toHaveAttribute('aria-pressed', 'false');
    for (const lines of [...Object.values(headlines), bubbles.hello, bubbles.closing]) expect(spoken(lines)).toEqual({ iris: false, reed: true });
    expect(screen.getByRole('button', { name: 'Hear Reed' })).toBeInTheDocument();
    expect(within(screen.getByRole('list', { name: 'Messages with Reed' })).getAllByRole('listitem')).toHaveLength(threads.reed.length);
    // Every figure and phone outside `#coaches` is Reed's.
    const placed = Array.from(container.querySelectorAll('[data-by]'));
    expect(placed.length).toBeGreaterThan(5);
    expect(placed.filter((element) => element.getAttribute('data-by') !== 'reed')).toEqual([]);

    await user.click(iris);
    expect(page).toHaveAttribute('data-host', 'iris');
    expect(screen.getByRole('button', { name: 'Hear Iris' })).toBeInTheDocument();
  });

  it('works from the keyboard and keeps focus on the pressed button', async () => {
    const user = userEvent.setup();
    const { page, iris, reed } = open();
    reed.focus();
    await user.keyboard('{Enter}');
    expect(page).toHaveAttribute('data-host', 'reed');
    expect(reed).toHaveFocus();
    await user.tab({ shift: true });
    expect(iris).toHaveFocus();
    await user.keyboard(' ');
    expect(page).toHaveAttribute('data-host', 'iris');
    expect(iris).toHaveFocus();
  });

  it('keeps the header’s two buttons in step with the hero’s', async () => {
    // The header's appear once the hero's have scrolled away; here, they have.
    const original = window.IntersectionObserver;
    window.IntersectionObserver = class {
      constructor(private readonly report: (entries: { isIntersecting: boolean; intersectionRatio: number }[]) => void) {}
      observe() { this.report([{ isIntersecting: false, intersectionRatio: 0 }]); }
      disconnect() {}
    } as unknown as typeof IntersectionObserver;
    const user = userEvent.setup();
    const { container, page, reed } = open();
    window.IntersectionObserver = original;
    const mini = within(container.querySelector<HTMLElement>('.duo-mini')!);
    await user.click(mini.getByRole('button', { name: labels.pages.reed }));
    expect(page).toHaveAttribute('data-host', 'reed');
    expect(reed).toHaveAttribute('aria-pressed', 'true');
    expect(mini.getByRole('button', { name: labels.pages.reed })).toHaveAttribute('aria-pressed', 'true');
  });

  it('does nothing when the host’s own button is pressed', async () => {
    const user = userEvent.setup();
    const { page, iris } = open();
    await user.click(iris);
    expect(page).toHaveAttribute('data-host', 'iris');
    expect(page).not.toHaveAttribute('data-handed');
  });

  it('ends on the last one pressed when a view transition is still running', async () => {
    const calls: (() => Promise<void>)[] = [];
    const settled = Promise.resolve();
    Object.assign(document, {
      startViewTransition: (update: () => Promise<void>) => {
        calls.push(update);
        // As the browser does: the callback runs later, and `ready` rejects when skipped.
        return { ready: Promise.reject(new Error('skipped')), finished: settled };
      },
    });
    try {
      const { page, iris, reed } = open();
      fireEvent.click(reed);
      fireEvent.click(iris);
      fireEvent.click(reed);
      fireEvent.click(iris);
      expect(calls).toHaveLength(4);
      // All four promises settle, even though the changes cancel out in one render.
      let all: Promise<void[]> | undefined;
      act(() => { all = Promise.all(calls.map((update) => update())); });
      await all;
      expect(page).toHaveAttribute('data-host', 'iris');
      expect(iris).toHaveAttribute('aria-pressed', 'true');
    } finally {
      delete (document as unknown as Record<string, unknown>).startViewTransition;
    }
  });

  it('stores nothing, reports nothing, and leaves the address alone', async () => {
    const info = jest.spyOn(console, 'info').mockImplementation(() => {});
    const user = userEvent.setup();
    const { iris, reed } = open();
    const before = { url: window.location.href, session: { ...window.sessionStorage }, local: { ...window.localStorage } };
    info.mockClear();
    await user.click(reed);
    await user.click(iris);
    expect({ url: window.location.href, session: { ...window.sessionStorage }, local: { ...window.localStorage } }).toEqual(before);
    expect(info).not.toHaveBeenCalled();
    info.mockRestore();
  });

  it('is two plain buttons, outside #coaches', () => {
    const { container, iris, reed } = open();
    for (const button of [iris, reed, ...container.querySelectorAll('.duo-mini button')]) {
      expect(button.tagName).toBe('BUTTON');
      expect(button).not.toHaveAttribute('role');
      expect(button.closest('#coaches')).toBeNull();
    }
  });

  it('keeps the shape of the page, headings and download links the same for both hosts', async () => {
    const user = userEvent.setup();
    const { container, reed } = open();
    const shape = () => ({
      headings: Array.from(container.querySelectorAll('h1, h2, h3'), ({ tagName }) => tagName),
      asks: container.querySelectorAll('[data-cta]').length,
      text: container.querySelector('main')?.querySelectorAll('.duo-says').length,
    });
    const before = shape();
    await user.click(reed);
    expect(shape()).toEqual(before);
  });

  it('has no axe violations as Reed’s page', async () => {
    const user = userEvent.setup();
    const { container, reed } = open();
    await user.click(reed);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('puts the free week beside the hero’s button, for either host', async () => {
    const user = userEvent.setup();
    const { container, reed } = open();
    const offer = () => container.querySelector('.duo-offer')?.textContent;
    expect(offer()).toBe('Your first week is on us. No card needed.');
    await user.click(reed);
    expect(offer()).toBe('Your first week is on us. No card needed.');
  });

  it('shows no coach picture twice on one host’s page', async () => {
    const user = userEvent.setup();
    const { container, reed } = open();
    const pictures = () => Array.from(container.querySelectorAll('.duo-figure img, .duo-ledge img, .duo-window img, .duo-high-five'), (image) => image.getAttribute('src'));
    expect(new Set(pictures()).size).toBe(pictures().length);
    await user.click(reed);
    expect(new Set(pictures()).size).toBe(pictures().length);
  });

  it('counts the questions right, since Reed does', () => {
    expect(bubbles.faq.reed).toMatch(/^Ten questions/);
    expect(faqItems).toHaveLength(10);
  });
});
