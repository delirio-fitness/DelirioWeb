import { act, fireEvent, render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { captureHomeReed, loopWorkoutSetIris, phoneBezel } from '../assets/kit';
import { Callout, PhoneFrame } from './index';

/** jsdom has no media playback; `paused` follows play() and pause() as a browser's does. */
function mockMedia() {
  let paused = true;
  Object.defineProperty(HTMLMediaElement.prototype, 'paused', { configurable: true, get: () => paused });
  jest.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => {});
  const play = jest.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(function (this: HTMLMediaElement) {
    paused = false;
    this.dispatchEvent(new Event('play'));
    return Promise.resolve();
  });
  const pause = jest.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(function (this: HTMLMediaElement) {
    if (!paused) {
      paused = true;
      this.dispatchEvent(new Event('pause'));
    }
  });
  return { play, pause };
}

describe('PhoneFrame', () => {
  afterEach(() => {
    jest.restoreAllMocks();
    Reflect.deleteProperty(globalThis, 'IntersectionObserver');
  });

  it('shows a capture with its alt text, and the bezel as decoration over it', () => {
    const { container } = render(<PhoneFrame screen={captureHomeReed} sizes="300px" />);
    const capture = screen.getByRole('img', { name: captureHomeReed.alt });
    expect(capture).toHaveAttribute('sizes', '300px');
    const images = Array.from(container.querySelectorAll('img'));
    expect(images).toHaveLength(2);
    expect(images[1]).toHaveAttribute('alt', '');
    expect(images[1]).toHaveClass('phone-frame-bezel');
  });

  it('puts the screen exactly in the bezel’s cutout, whatever the frame’s width', () => {
    const { container } = render(<PhoneFrame screen={captureHomeReed} />);
    const style = container.querySelector<HTMLElement>('.phone-frame-screen')!.style;
    expect(parseFloat(style.left)).toBeCloseTo((72 / 1350) * 100, 4);
    expect(parseFloat(style.top)).toBeCloseTo((69 / 2760) * 100, 4);
    expect(parseFloat(style.width)).toBeCloseTo((1206 / 1350) * 100, 4);
    expect(parseFloat(style.height)).toBeCloseTo((2622 / 2760) * 100, 4);
  });

  it('draws the sticker outline outside the frame’s box, with the phone in the same place', () => {
    const { container } = render(<PhoneFrame sticker screen={captureHomeReed} />);
    const { left, width } = container.querySelector<HTMLElement>('.phone-frame-bezel')!.style;
    const { pad } = phoneBezel.sticker;
    expect(parseFloat(left)).toBeCloseTo((-pad / 1350) * 100, 4);
    expect(parseFloat(width)).toBeCloseTo(((1350 + 2 * pad) / 1350) * 100, 4);
  });

  it('takes markup as a screen, and labels over the phone', () => {
    render(<PhoneFrame screen={<p>Hello</p>}><Callout x={60} y={20} point="right">You, on camera</Callout></PhoneFrame>);
    expect(screen.getByText('Hello').closest('.phone-frame-screen')).not.toBeNull();
    const label = screen.getByText('You, on camera').closest<HTMLElement>('.callout')!;
    expect(label.closest('.phone-frame-screen')).toBeNull();
    expect(label.style.getPropertyValue('--callout-x')).toBe('60%');
    expect(label).toHaveAttribute('data-callout', 'right');
  });

  it('fetches the loop only near the viewport, plays it in view, and stays paused once paused', () => {
    const observers: IntersectionObserverCallback[] = [];
    class Observer {
      constructor(callback: IntersectionObserverCallback) { observers.push(callback); }
      observe() {}
      disconnect() {}
    }
    Object.defineProperty(globalThis, 'IntersectionObserver', { configurable: true, value: Observer });
    const { play } = mockMedia();
    const { container } = render(<PhoneFrame screen={loopWorkoutSetIris} />);
    const report = (isIntersecting: boolean) => act(() => {
      observers.forEach((callback) => callback([{ isIntersecting } as IntersectionObserverEntry], {} as IntersectionObserver));
    });

    expect(screen.getByRole('img', { name: loopWorkoutSetIris.alt })).toBeInTheDocument();
    expect(container.querySelectorAll('source')).toHaveLength(0);
    report(true);
    expect(container.querySelectorAll('source')).toHaveLength(2);
    expect(play).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Pause video' }));
    expect(screen.getByRole('button', { name: 'Play video' })).toBeInTheDocument();
    report(false);
    report(true);
    expect(play).toHaveBeenCalledTimes(1);
  });

  it('prerenders the loop as its poster', () => {
    const html = renderToStaticMarkup(<PhoneFrame screen={loopWorkoutSetIris} />);
    expect(html).toContain(loopWorkoutSetIris.alt);
    expect(html).not.toContain('<source');
  });
});
