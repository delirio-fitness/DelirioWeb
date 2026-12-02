import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { srcSet, type AppCapture, type CoachArt, type CoachHead } from '../../assets/kit';
import { coaches, type CoachId } from '../../content';
import { labels } from './copy';

/**
 * Renders a headline from `src/content` with its last few words in the accent
 * colour: yellow on violet, violet on cream. The words are the content's own;
 * only where the colour starts is chosen here.
 */
export function Accent({ text, words }: { text: string; words: number }) {
  const parts = text.split(' ');
  const head = parts.slice(0, -words).join(' ');
  const tail = parts.slice(-words).join(' ');
  return (
    <>
      {head && `${head} `}
      <span className="sticker-accent">{tail}</span>
    </>
  );
}

/** A die-cut coach sticker from the kit (outline and shadow are baked in). */
export function Figure({
  art,
  sizes,
  eager = false,
  className = '',
}: {
  art: CoachArt;
  sizes: string;
  eager?: boolean;
  className?: string;
}) {
  const { lg } = art.sticker;
  return (
    <img
      className={`sticker-figure ${className}`.trim()}
      src={lg.src}
      srcSet={srcSet(art.sticker)}
      sizes={sizes}
      width={lg.width}
      height={lg.height}
      alt={art.alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding={eager ? 'sync' : 'async'}
      {...(eager ? { fetchpriority: 'high' } : {})}
    />
  );
}

/** A real app capture inside a phone body drawn in CSS. */
export function Phone({
  capture,
  sizes = '(max-width: 899px) 230px, 300px',
  className = '',
  eager = false,
}: {
  capture: AppCapture;
  sizes?: string;
  className?: string;
  eager?: boolean;
}) {
  return (
    <div className={`sticker-phone ${className}`.trim()}>
      <img
        src={capture.lg.src}
        srcSet={srcSet(capture)}
        sizes={sizes}
        width={capture.lg.width}
        height={capture.lg.height}
        alt={capture.alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
      />
    </div>
  );
}

/**
 * A speech bubble. `coach` bubbles are white and name the speaker for screen
 * readers; the visitor's own line (`coach` omitted) is yellow.
 */
export function Bubble({
  text,
  coach,
  head,
  className = '',
}: {
  text: string;
  coach?: CoachId;
  head?: CoachHead;
  className?: string;
}) {
  return (
    <p className={`sticker-bubble ${coach ? 'sticker-bubble--coach' : 'sticker-bubble--you'} ${className}`.trim()}>
      {head && (
        <img
          className="sticker-bubble-head"
          src={head.sm.src}
          width={head.sm.width}
          height={head.sm.height}
          alt=""
          loading="lazy"
          decoding="async"
        />
      )}
      <span className="sticker-sr">{coach ? `${coaches[coach].name} ${labels.says}` : labels.youSay} </span>
      <span>{text}</span>
    </p>
  );
}

const WAVES = [
  'M0 120V74C190 18 430 2 720 34s520 86 720 22v64Z',
  'M0 120V36c240 80 520 96 820 52S1290 6 1440 46v74Z',
  'M0 120V96C320 18 1120 18 1440 96v24Z',
] as const;

/** The soft edge where one ground gives way to the next. Filled by CSS with the next ground's colour. */
export function Wave({ into, shape = 0, flip = false }: { into: 'violet' | 'cream' | 'ink'; shape?: 0 | 1 | 2; flip?: boolean }) {
  return (
    <svg
      className={`sticker-wave sticker-wave--${into}${flip ? ' sticker-wave--flip' : ''}`}
      viewBox="0 0 1440 120"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <path d={WAVES[shape]} />
    </svg>
  );
}

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Lets stickers peel in and settle as their stage scrolls into view. Marks the
 * root `data-sticker-motion` only when it can actually run (an
 * IntersectionObserver and no reduced-motion preference), so without it every
 * sticker is simply in place.
 */
export function useStickerReveal(root: RefObject<HTMLElement>) {
  useEffect(() => {
    const element = root.current;
    if (!element || typeof IntersectionObserver === 'undefined' || prefersReducedMotion()) return;
    const targets = Array.from(element.querySelectorAll('[data-sticker-reveal]'));
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute('data-sticker-revealed', '');
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.2, rootMargin: '0px 0px -6% 0px' },
    );
    element.setAttribute('data-sticker-motion', '');
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [root]);
}

/** Whether `ref` is on screen. False where IntersectionObserver does not exist. */
export function useInView(ref: RefObject<HTMLElement>, rootMargin = '0px', once = false, threshold = 0): boolean {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => {
      const visible = entry.isIntersecting && entry.intersectionRatio >= threshold;
      setInView(visible);
      if (once && visible) observer.disconnect();
    }, { rootMargin, threshold });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, rootMargin, once, threshold]);
  return inView;
}

/**
 * Whether any part of an in-page download ask (`hero`, `closing`: wrappers
 * around one store link each) is on screen: below the fixed header `bar`'s
 * bottom edge and above the bottom of the viewport. The header's own link
 * shows exactly when this is false, so the page shows one download ask at
 * every scroll position, never two and never none.
 *
 * Measured from the links' boxes on every scroll and resize frame, and when the
 * page changes height (an FAQ answer opening moves the closing ask), against
 * the bar's real edge, which differs between phone and wider layouts. Starts
 * `true`, so the header's link is hidden in the prerender and first paint.
 * `null` where there is no layout to measure (the bar has no size, as under
 * jsdom), so a caller can fall back to something coarser.
 */
export function useAskOnScreen(
  bar: RefObject<HTMLElement>,
  hero: RefObject<HTMLElement>,
  closing: RefObject<HTMLElement>,
): boolean | null {
  const [onScreen, setOnScreen] = useState<boolean | null>(true);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const edge = bar.current?.getBoundingClientRect();
      if (!edge || edge.height === 0) {
        setOnScreen(null);
        return;
      }
      const showing = (wrapper: HTMLElement | null) => {
        const link = wrapper?.querySelector('[data-cta]') ?? wrapper;
        const box = link?.getBoundingClientRect();
        return !!box && box.height > 0 && box.bottom > edge.bottom && box.top < window.innerHeight;
      };
      setOnScreen(showing(hero.current) || showing(closing.current));
    };
    const requestUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate, { passive: true });
    const resize = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(requestUpdate);
    resize?.observe(document.body);
    return () => {
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
      resize?.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [bar, hero, closing]);
  return onScreen;
}

/**
 * The real coached-set loop in a phone body, with a visible pause control.
 * Nothing is fetched until the phone is near the viewport; it plays only while
 * on screen, never under reduced motion, and a pause sticks.
 */
export function LoopPhone({
  loop,
  pauseLabel,
  playLabel,
  className = '',
  children,
}: {
  loop: { alt: string; width: number; height: number; mp4: string; webm: string; poster: { src: string } };
  pauseLabel: string;
  playLabel: string;
  className?: string;
  children: (playing: boolean) => ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const near = useInView(box, '400px 0px', true);
  const visible = useInView(box);
  const [requested, setRequested] = useState(false);
  const [playing, setPlaying] = useState(false);
  const userPaused = useRef(prefersReducedMotion());
  const loaded = near || requested;

  // Sources are added after mount, which a <video> does not notice on its own.
  useEffect(() => {
    if (loaded) video.current?.load();
  }, [loaded]);

  useEffect(() => {
    const element = video.current;
    if (!element || !loaded) return;
    if (visible && !userPaused.current) element.play().catch(() => setPlaying(false));
    else element.pause();
  }, [visible, loaded]);

  const toggle = () => {
    const element = video.current;
    if (!element) return;
    if (element.paused) {
      userPaused.current = false;
      if (!loaded) setRequested(true);
      element.play().catch(() => setPlaying(false));
    } else {
      userPaused.current = true;
      element.pause();
    }
  };

  return (
    <div className={`sticker-phone sticker-phone--loop ${className}`.trim()} ref={box}>
      <video
        ref={video}
        muted
        loop
        playsInline
        preload="none"
        width={loop.width}
        height={loop.height}
        poster={loaded ? loop.poster.src : undefined}
        aria-label={loop.alt}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      >
        {loaded && <source src={loop.webm} type="video/webm" />}
        {loaded && <source src={loop.mp4} type="video/mp4" />}
      </video>
      <button
        type="button"
        className="sticker-loop-toggle"
        onClick={toggle}
        aria-label={playing ? pauseLabel : playLabel}
      >
        {children(playing)}
      </button>
    </div>
  );
}
