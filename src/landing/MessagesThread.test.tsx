import { act, render, screen, within } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import { renderToStaticMarkup } from 'react-dom/server';
import { MessagesThread, type MessageLine } from './index';

expect.extend(toHaveNoViolations);

const LINES: MessageLine[] = [
  { from: 'coach', text: 'Full Body A today.' },
  { from: 'you', text: 'bench is taken' },
  { from: 'you', text: 'swap it?' },
  { from: 'coach', text: 'Done. Reverse lunges.' },
];

let report: ((ratio: number) => void) | null = null;

function mockObserver() {
  class Observer {
    constructor(callback: IntersectionObserverCallback) {
      report = (ratio) => act(() => callback([{
        isIntersecting: ratio > 0,
        intersectionRatio: ratio,
        intersectionRect: { height: 0 },
      } as IntersectionObserverEntry], {} as IntersectionObserver));
    }
    observe() {}
    disconnect() { report = null; }
  }
  Object.defineProperty(globalThis, 'IntersectionObserver', { configurable: true, value: Observer });
}

const states = () => screen.getAllByRole('listitem').map((item) => item.getAttribute('data-state'));

describe('MessagesThread', () => {
  afterEach(() => {
    jest.useRealTimers();
    Reflect.deleteProperty(globalThis, 'IntersectionObserver');
    report = null;
  });

  it('is a list of messages that names each speaker, with no control or input', async () => {
    const { container } = render(<MessagesThread coach="iris" lines={LINES} stamp="Today 7:02 AM" />);
    const items = within(screen.getByRole('list', { name: 'Messages with Iris' })).getAllByRole('listitem');
    expect(items.map((item) => item.textContent)).toEqual([
      'Iris: Full Body A today.', 'You: bench is taken', 'You: swap it?', 'Iris: Done. Reverse lunges.',
    ]);
    expect(container.querySelector('input, textarea, button, a, [contenteditable], [role="textbox"]')).toBeNull();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('puts a tail on the last bubble of each run', () => {
    render(<MessagesThread coach="reed" lines={LINES} />);
    expect(screen.getAllByRole('listitem').map((item) => item.hasAttribute('data-last'))).toEqual([true, false, true, true]);
  });

  it('is whole in the server’s HTML, animated or not', () => {
    const html = renderToStaticMarkup(<MessagesThread animate coach="iris" lines={LINES} />);
    for (const { text } of LINES) expect(html).toContain(text);
    expect(html).not.toContain('data-state');
  });

  it('arrives line by line once scrolled into view, the coach typing first', () => {
    jest.useFakeTimers();
    mockObserver();
    render(<MessagesThread animate coach="iris" lines={LINES} />);
    expect(states()).toEqual([null, null, null, null]);
    report?.(0);
    expect(states()).toEqual(['waiting', 'waiting', 'waiting', 'waiting']);
    // Waiting bubbles are only transparent, so a screen reader always has the words.
    expect(screen.getByText('bench is taken')).toBeInTheDocument();
    report?.(0.5);
    act(() => { jest.advanceTimersByTime(200); });
    expect(states()).toEqual(['typing', 'waiting', 'waiting', 'waiting']);
    act(() => { jest.advanceTimersByTime(1000); });
    expect(states()[0]).toBeNull();
    for (let i = 0; i < 20; i += 1) act(() => { jest.advanceTimersByTime(500); });
    expect(states()).toEqual([null, null, null, null]);
  });

  it('keeps the lines before startAt in place, and brings in the rest', () => {
    jest.useFakeTimers();
    mockObserver();
    render(<MessagesThread animate startAt={2} coach="iris" lines={LINES} />);
    report?.(0);
    expect(states()).toEqual([null, null, 'waiting', 'waiting']);
    report?.(0.5);
    for (let i = 0; i < 20; i += 1) act(() => { jest.advanceTimersByTime(500); });
    expect(states()).toEqual([null, null, null, null]);
  });

  it('leaves a thread that is already on screen alone', () => {
    mockObserver();
    render(<MessagesThread animate coach="iris" lines={LINES} />);
    report?.(0.3);
    expect(states()).toEqual([null, null, null, null]);
    expect(report).toBeNull();
  });

  it('does not animate under reduced motion', () => {
    mockObserver();
    const { matchMedia } = window;
    Object.defineProperty(window, 'matchMedia', { configurable: true, value: () => ({ matches: true }) });
    render(<MessagesThread animate coach="iris" lines={LINES} />);
    Object.defineProperty(window, 'matchMedia', { configurable: true, value: matchMedia });
    expect(report).toBeNull();
    expect(states()).toEqual([null, null, null, null]);
  });
});
