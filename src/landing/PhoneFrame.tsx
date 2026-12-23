import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { phoneBezel, srcSet, type AppCapture, type ProductLoop } from '../assets/kit';
import { prefersReducedMotion } from './motion';
import './PhoneFrame.css';

const percent = (part: number, whole: number) => `${(part / whole) * 100}%`;

/** A box in the bezel's own pixels, as percentages of the frame. */
function box(x: number, y: number, width: number, height: number): CSSProperties {
  return {
    left: percent(x, phoneBezel.width),
    top: percent(y, phoneBezel.height),
    width: percent(width, phoneBezel.width),
    height: percent(height, phoneBezel.height),
  };
}

function corners(radius: number, width: number, height: number): string {
  return `${percent(radius, width)} / ${percent(radius, height)}`;
}

const { cutout, plate } = phoneBezel;
const plateWidth = cutout.width + 2 * plate.grow;
const plateHeight = cutout.height + 2 * plate.grow;

const FRAME_STYLE = { aspectRatio: `${phoneBezel.width} / ${phoneBezel.height}` };
const PLATE_STYLE = {
  ...box(cutout.x - plate.grow, cutout.y - plate.grow, plateWidth, plateHeight),
  borderRadius: corners(plate.radius, plateWidth, plateHeight),
};
const SCREEN_STYLE = {
  ...box(cutout.x, cutout.y, cutout.width, cutout.height),
  borderRadius: corners(cutout.radius, cutout.width, cutout.height),
};
const BEZEL_STYLE = box(0, 0, phoneBezel.width, phoneBezel.height);
const { pad } = phoneBezel.sticker;
const STICKER_STYLE = box(-pad, -pad, phoneBezel.width + 2 * pad, phoneBezel.height + 2 * pad);
const FILL_STYLE: CSSProperties = { width: '100%', height: '100%' };
const HIDDEN_STYLE: CSSProperties = { ...FILL_STYLE, visibility: 'hidden' };

const DEFAULT_SIZES = '(max-width: 599px) 62vw, 340px';

export interface PhoneFrameProps {
  /** What the phone shows: a kit capture, the kit's product loop, or any markup (`<MessagesThread>`, your own `<video>`). */
  screen: AppCapture | ProductLoop | ReactNode;
  /** Laid over the phone and positioned against it: `<Callout>`s, stickers. */
  children?: ReactNode;
  /** The white die-cut outline and soft shadow. Drawn outside the frame's box, so it moves nothing. */
  sticker?: boolean;
  /** How wide the phone is drawn, as an `<img sizes>` value. */
  sizes?: string;
  /** For a phone in the first viewport: loads its images at once instead of lazily. */
  eager?: boolean;
  /** Replaces the capture's or loop's own alt text. `''` if the page already says what it shows. */
  alt?: string;
  /** Names of the loop's pause control. */
  pauseLabel?: string;
  playLabel?: string;
  className?: string;
  style?: CSSProperties;
}

function isLoop(screen: PhoneFrameProps['screen']): screen is ProductLoop {
  return typeof screen === 'object' && screen !== null && 'webm' in screen;
}

function isCapture(screen: PhoneFrameProps['screen']): screen is AppCapture {
  return typeof screen === 'object' && screen !== null && 'captured' in screen;
}

/**
 * A real iPhone 17 Pro, holding any screen. Everything is a percentage of the
 * frame's width, so give it a width (it takes 100% of its container's by default)
 * and nothing else. It is a size container: `cqw` inside it is 1% of its width.
 */
export function PhoneFrame({
  screen,
  children,
  sticker = false,
  sizes = DEFAULT_SIZES,
  eager = false,
  alt,
  pauseLabel = 'Pause video',
  playLabel = 'Play video',
  className = '',
  style,
}: PhoneFrameProps) {
  const bezel = sticker ? phoneBezel.sticker : phoneBezel;
  const loading = eager ? 'eager' : 'lazy';
  const { frame, video, loaded, playing, toggle, onPlay, onPause } = useLoop(isLoop(screen));

  let content: ReactNode;
  if (isLoop(screen)) {
    content = (
      <>
        <img src={screen.poster.src} width={screen.width} height={screen.height} style={FILL_STYLE} alt={alt ?? screen.alt} loading={loading} decoding="async" />
        {/* Sources arrive only near the viewport; until a frame is decoded the poster shows through. Hidden
            until then, or a browser with scripting off draws its own dark controls over the poster. */}
        <video ref={video} style={loaded ? FILL_STYLE : HIDDEN_STYLE} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} onPlay={onPlay} onPause={onPause}>
          {loaded && <source src={screen.webm} type="video/webm" />}
          {loaded && <source src={screen.mp4} type="video/mp4" />}
        </video>
      </>
    );
  } else if (isCapture(screen)) {
    content = (
      <img
        src={screen.lg.src}
        srcSet={srcSet(screen)}
        sizes={sizes}
        width={screen.lg.width}
        height={screen.lg.height}
        style={FILL_STYLE}
        alt={alt ?? screen.alt}
        loading={loading}
        decoding="async"
        {...(eager ? { fetchpriority: 'high' } : {})}
      />
    );
  } else {
    content = screen;
  }

  return (
    <div className={`phone-frame ${className}`.trim()} style={{ ...FRAME_STYLE, ...style }} ref={frame}>
      <div className="phone-frame-plate" style={PLATE_STYLE} />
      <div className="phone-frame-screen" style={SCREEN_STYLE}>{content}</div>
      <img
        className="phone-frame-bezel"
        src={bezel.lg.src}
        srcSet={srcSet(bezel)}
        sizes={sizes}
        width={bezel.lg.width}
        height={bezel.lg.height}
        style={sticker ? STICKER_STYLE : BEZEL_STYLE}
        alt=""
        loading={loading}
        decoding="async"
      />
      {isLoop(screen) && (
        <button type="button" className="phone-frame-toggle" onClick={toggle} aria-label={playing ? pauseLabel : playLabel}>
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d={playing ? 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z' : 'M8 5l11 7-11 7z'} />
          </svg>
        </button>
      )}
      {children}
    </div>
  );
}

/**
 * Plays the loop only while it is on screen, never on its own under reduced
 * motion, and keeps it paused once the visitor pauses it. Fetches nothing until
 * the phone is within 400 px of the viewport or play is pressed.
 */
function useLoop(enabled: boolean) {
  const frame = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const held = useRef(false);
  const [loaded, setLoaded] = useState(false);
  const [visible, setVisible] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const element = frame.current;
    if (!enabled || !element || typeof IntersectionObserver === 'undefined') return;
    held.current = prefersReducedMotion();
    const near = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      setLoaded(true);
      near.disconnect();
    }, { rootMargin: '400px 0px' });
    const inView = new IntersectionObserver((entries) => setVisible(entries[entries.length - 1].isIntersecting));
    near.observe(element);
    inView.observe(element);
    return () => {
      near.disconnect();
      inView.disconnect();
    };
  }, [enabled]);

  // A <video> does not notice sources added after it mounted.
  useEffect(() => {
    if (loaded) video.current?.load();
  }, [loaded]);

  useEffect(() => {
    const element = video.current;
    if (!element || !loaded) return;
    if (visible && !held.current) element.play().catch(() => setPlaying(false));
    else element.pause();
  }, [visible, loaded]);

  const toggle = () => {
    const element = video.current;
    if (!element) return;
    held.current = !element.paused;
    if (!element.paused) element.pause();
    else if (loaded) element.play().catch(() => setPlaying(false));
    else {
      // Only without IntersectionObserver: the effect above starts it once the sources are in.
      setVisible(true);
      setLoaded(true);
    }
  };

  return { frame, video, loaded, playing, toggle, onPlay: () => setPlaying(true), onPause: () => setPlaying(false) };
}
