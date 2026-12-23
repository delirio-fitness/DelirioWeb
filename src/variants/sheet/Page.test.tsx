import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { capabilities, coachIntro, footerNav, freeWeek, legalNav, positioning } from '../../content';
import { describeLandingContract } from '../../landing/contract';
import { labels, thread } from './copy';
import Page from './Page';

// axe reads every element's computed style: seconds in jsdom on this page, and more on a busy machine.
jest.setTimeout(20000);

describeLandingContract('sheet', Page);

function renderPage() {
  return render(<MemoryRouter><Page /></MemoryRouter>);
}

describe('the sheet', () => {
  it('reads in order with no styles: what it is, what it does, who coaches, what it costs, questions, the ask', () => {
    renderPage();
    const headings = screen.getAllByRole('heading').map((heading) => heading.textContent);
    expect(headings[0]).toBe(positioning.statement);
    for (const { id, headline } of capabilities) {
      // Being talked through a set is the picture in the hero.
      if (id !== 'voice') expect(headings).toContain(headline);
    }
    const order = [capabilities[0].headline, coachIntro.headline, freeWeek.headline, positioning.closingLine].map((heading) => headings.indexOf(heading));
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(order).not.toContain(-1);
  });

  it('carries the whole iMessage exchange as text', () => {
    renderPage();
    const messages = within(screen.getByRole('list', { name: 'Messages with Iris' })).getAllByRole('listitem');
    expect(messages).toHaveLength(thread.length);
  });

  it('keeps all four accounts and every legal page in the footer', () => {
    renderPage();
    const hrefs = within(screen.getByRole('contentinfo')).getAllByRole('link').map((link) => link.getAttribute('href'));
    for (const { href } of [...(footerNav.find(({ title }) => title === 'Follow')?.links ?? []), ...legalNav]) expect(hrefs).toContain(href);
  });

  it('puts no link or question on a sticker that can be moved', () => {
    const { container } = renderPage();
    const controls = Array.from(container.querySelectorAll('[data-sheet-sticker] :is(a, button, summary)'));
    // The video's pause button and the call to pick up, neither of which starts a drag (below).
    expect(controls.map((control) => control.classList[control.classList.length - 1])).toEqual(['phone-frame-toggle', 'sheet-answer']);
  });

  it('keeps the invitation to peel one from screen readers', () => {
    renderPage();
    expect(screen.getByText(labels.peel.join('')).closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it('answers Reed’s call: his recording plays, the sticker shows it, and hanging up rings again', () => {
    const handlers: Record<string, () => void> = {};
    const audio = { play: jest.fn(() => Promise.resolve()), pause: jest.fn(), duration: 6.45, currentTime: 0, removeEventListener: jest.fn(), addEventListener: (type: string, run: () => void) => { handlers[type] = run; } };
    const { Audio } = window;
    window.Audio = jest.fn(() => audio) as unknown as typeof window.Audio;
    const { container } = renderPage();
    const call = container.querySelector<HTMLElement>('.sheet-call');
    if (!call) throw new Error('no call');
    expect(call).toHaveTextContent(labels.calling);

    fireEvent.click(within(call).getByRole('button', { name: 'Hear Reed' }));
    expect(audio.play).toHaveBeenCalledTimes(1);
    expect(call).toHaveAttribute('data-call', 'loading');
    act(() => handlers.playing());
    expect(call).toHaveAttribute('data-call', 'playing');
    expect(call).toHaveTextContent('Reed 0:00');

    fireEvent.click(within(call).getByRole('button', { name: 'Stop Reed' }));
    expect(audio.pause).toHaveBeenCalled();
    expect(call).toHaveTextContent(labels.calling);
    window.Audio = Audio;
  });
});

/**
 * jsdom has no layout and no PointerEvent, so boxes are given and the events are mouse events carrying the
 * pointer fields. What only a browser can show, that a vertical swipe scrolls the page, is `touch-action`
 * plus the `pointercancel` tested here.
 */
describe('picking a sticker up', () => {
  const point = (type: string, target: EventTarget, x: number, y: number, more: Record<string, unknown> = {}) => {
    const event = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0 });
    Object.assign(event, { pointerId: 1, isPrimary: true, pointerType: 'mouse', ...more });
    act(() => {
      target.dispatchEvent(event);
    });
    return event;
  };
  const touch = { pointerType: 'touch' };

  const { matchMedia } = window;
  let motion: string;
  beforeEach(() => {
    motion = '';
    Object.defineProperty(window, 'matchMedia', { configurable: true, value: (query: string) => ({ matches: query === motion }) });
    jest.spyOn(window.HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
    jest.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function box(this: Element) {
      const rect = (left: number, top: number, width: number, height: number) => ({ left, top, width, height, right: left + width, bottom: top + height, x: left, y: top, toJSON: () => '' });
      if (this.matches('[data-sheet-board]')) return rect(0, 0, 1000, 3000);
      if (this.closest('[data-sheet-sticker="kettlebell"]')) return rect(500, 500, 100, 100);
      if (this.matches('[data-cta]')) return rect(700, 500, 200, 60);
      return rect(0, 0, 0, 0);
    });
  });
  afterEach(() => {
    cleanup();
    jest.restoreAllMocks();
    Object.defineProperty(window, 'matchMedia', { configurable: true, value: matchMedia });
  });

  function kettlebell() {
    const { container } = renderPage();
    const sticker = container.querySelector<HTMLElement>('[data-sheet-sticker="kettlebell"]');
    const grip = sticker?.querySelector<HTMLElement>('[data-grab]');
    if (!sticker || !grip) throw new Error('no kettlebell');
    const offset = () => [sticker.style.getPropertyValue('--dx'), sticker.style.getPropertyValue('--dy')].map((value) => Number.parseFloat(value) || 0);
    return { sticker, grip, offset, container };
  }

  it('follows the pointer, and stays where it is put', () => {
    const { sticker, grip, offset } = kettlebell();
    point('pointerdown', grip, 550, 550);
    point('pointermove', window, 450, 650);
    expect(sticker).toHaveAttribute('data-held');
    expect(offset()).toEqual([-100, 100]);
    point('pointerup', window, 450, 650);
    expect(sticker).not.toHaveAttribute('data-held');
    expect(sticker).toHaveAttribute('data-moved');
  });

  it('does not land on the download link', () => {
    const { grip, offset } = kettlebell();
    point('pointerdown', grip, 550, 550);
    point('pointermove', window, 800, 550);
    point('pointerup', window, 800, 550);
    const [x, y] = offset();
    const clear = 600 + x <= 700 || 500 + x >= 900 || 600 + y <= 500 || 500 + y >= 560;
    expect(clear).toBe(true);
  });

  it('lands in view, however hard it is thrown', () => {
    const { grip, offset } = kettlebell();
    point('pointerdown', grip, 550, 550);
    point('pointermove', window, 400, 700);
    point('pointermove', window, 300, 1200);
    point('pointerup', window, 300, 1200);
    expect(offset()[1]).toBeLessThanOrEqual(window.innerHeight - 600);
  });

  it('leaves an up-and-down swipe to the page', () => {
    const { sticker, grip, offset } = kettlebell();
    point('pointerdown', grip, 550, 550, touch);
    point('pointermove', window, 553, 500, touch);
    point('pointermove', window, 600, 400, touch);
    expect(sticker).not.toHaveAttribute('data-held');
    expect(offset()).toEqual([0, 0]);
  });

  it('puts it back when the browser takes the gesture for scrolling', () => {
    const { sticker, grip, offset } = kettlebell();
    point('pointerdown', grip, 550, 550, touch);
    point('pointermove', window, 590, 552, touch);
    expect(sticker).toHaveAttribute('data-held');
    point('pointercancel', window, 590, 552, touch);
    expect(sticker).not.toHaveAttribute('data-moved');
    expect(offset()).toEqual([0, 0]);
  });

  it('drops the click that ends a drag, and no other', () => {
    const { grip, container } = kettlebell();
    const voice = container.querySelector<HTMLElement>('[data-voice-state]');
    if (!voice) throw new Error('no voice button');
    const clicked = jest.fn();
    voice.addEventListener('click', clicked);
    const play = jest.spyOn(window.HTMLMediaElement.prototype, 'play').mockResolvedValue();

    point('pointerdown', grip, 550, 550);
    point('pointermove', window, 450, 650);
    point('pointerup', window, 450, 650);
    fireEvent.click(voice); // where the drag happened to end
    expect(clicked).not.toHaveBeenCalled();
    expect(play).not.toHaveBeenCalled();

    point('pointerdown', voice, 10, 10);
    point('pointerup', window, 10, 10);
    fireEvent.click(voice);
    expect(clicked).toHaveBeenCalledTimes(1);
  });

  it('never starts from a button on a sticker', () => {
    const { container } = kettlebell();
    const buttons = container.querySelectorAll<HTMLElement>('[data-sheet-sticker] button');
    expect(buttons).toHaveLength(2);
    for (const button of buttons) {
      point('pointerdown', button, 100, 100);
      point('pointermove', window, 200, 100);
      expect(container.querySelector('[data-held], [data-pressed]')).toBeNull();
      point('pointerup', window, 200, 100);
    }
  });

  it('puts a held sticker back on Escape, under whatever was laid over it', () => {
    jest.useFakeTimers();
    const { sticker, grip, offset } = kettlebell();
    point('pointerdown', grip, 550, 550);
    point('pointermove', window, 450, 650);
    expect(sticker.style.getPropertyValue('--stack')).not.toBe('');
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(offset()).toEqual([0, 0]);
    jest.runOnlyPendingTimers();
    expect(sticker.style.getPropertyValue('--stack')).toBe('');
    jest.useRealTimers();
  });

  it('is off for someone who asked for less motion', () => {
    motion = '(prefers-reduced-motion: reduce)';
    const { sticker, grip } = kettlebell();
    point('pointerdown', grip, 550, 550);
    point('pointermove', window, 450, 650);
    expect(sticker).not.toHaveAttribute('data-pressed');
    expect(sticker).not.toHaveAttribute('data-held');
  });
});
