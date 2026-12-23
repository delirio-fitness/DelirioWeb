import { Fragment, useEffect, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { coachVoices, srcSet } from '../../assets/kit';
import { coaches, type CoachId } from '../../content';
import { VoiceButton, type VoiceState } from '../../landing';
import { labels } from './copy';
import type { Perch, Slot } from './figures';

const SPLIT = '(min-aspect-ratio: 1/1) and (min-width: 640px)';

/** `sizes` for something `stack` vw wide in portrait and `split` vw wide in landscape. */
export function sizesFor(stack: number, split: number): string {
  return `${SPLIT} ${Math.ceil(split)}vw, ${Math.ceil(stack)}vw`;
}

/** A headline with its last few words in the accent colour, on their own line. */
export function Accent({ text, words }: { text: string; words: number }) {
  const parts = text.split(' ');
  return (
    <>
      {parts.slice(0, -words).join(' ')}{' '}
      <span className="sticker-accent">{parts.slice(-words).join(' ')}</span>
    </>
  );
}

/**
 * One composition: a box of fixed proportions whose children are all placed in
 * `cqw`, so it scales as a single picture. `name` picks its proportions in CSS.
 */
export function Scene({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className={`sticker-scene sticker-scene--${name}`} data-sticker-reveal="">
      {children}
    </div>
  );
}

/** A die-cut figure from the table in `figures.ts` (outline and shadow are baked into the art). */
export function Figure({ slot, sceneVw = 50, className = '' }: { slot: Slot; sceneVw?: number; className?: string }) {
  const { art, stack, split, behind } = slot;
  const { lg } = art.sticker;
  const style = {
    '--x': stack.x, '--y': stack.y, '--w': stack.w, '--turn': `${stack.turn ?? 0}deg`,
    '--sx': split.x, '--sy': split.y, '--sw': split.w, '--sturn': `${split.turn ?? 0}deg`,
  } as CSSProperties;
  return (
    <img
      className={`sticker-figure${behind ? ' sticker-figure--behind' : ''} ${className}`.trim()}
      style={style}
      src={lg.src}
      srcSet={srcSet(art.sticker)}
      sizes={sizesFor(stack.w, (split.w * sceneVw) / 100)}
      width={lg.width}
      height={lg.height}
      alt={art.alt}
      loading="lazy"
      decoding="async"
    />
  );
}

/** A figure on the top edge of the phone or card it is a child of. `boxVw` is that box's width, portrait then landscape. */
export function OnEdge({ perch, boxVw }: { perch: Perch; boxVw: readonly [number, number] }) {
  const { art, x, w, split = { x, w }, overlaps } = perch;
  const { lg } = art.sticker;
  return (
    <img
      className="sticker-figure sticker-perch"
      style={{ '--perch-x': `${x}%`, '--perch-w': `${w}%`, '--perch-sx': `${split.x}%`, '--perch-sw': `${split.w}%`, '--perch-lift': `${-art.contactY}%` } as CSSProperties}
      src={lg.src}
      srcSet={srcSet(art.sticker)}
      sizes={sizesFor((boxVw[0] * w) / 100, (boxVw[1] * split.w) / 100)}
      width={lg.width}
      height={lg.height}
      alt={art.alt}
      loading="lazy"
      decoding="async"
      data-layout-overlap-ok={overlaps ? '' : undefined}
    />
  );
}

/** A speech bubble. A coach's is white; the visitor's own (`coach` omitted) is yellow. `tail` is the corner it grows from. */
export function Bubble({ children, coach, tail, className = '' }: {
  children: ReactNode;
  coach?: CoachId;
  tail: 'down-left' | 'down-right' | 'left' | 'right';
  className?: string;
}) {
  return (
    <p className={`sticker-bubble${coach ? '' : ' sticker-bubble--you'} ${className}`.trim()} data-tail={tail}>
      <span className="sticker-sr">{coach ? `${coaches[coach].name} ${labels.says}` : labels.youSay} </span>
      {children}
    </p>
  );
}

const BURST = Array.from({ length: 28 }, (_, i) => {
  const angle = (i * Math.PI) / 14;
  const radius = i % 2 ? 38.5 : 47;
  return `${(50 + radius * Math.sin(angle)).toFixed(1)} ${(50 - radius * Math.cos(angle)).toFixed(1)}`;
}).join('L');

/** The store frames' yellow starburst. Without words it is decoration. */
export function Burst({ lines, className = '' }: { lines?: readonly string[]; className?: string }) {
  if (!lines) {
    return (
      <span className={`sticker-burst ${className}`.trim()} aria-hidden="true">
        <svg viewBox="0 0 100 100" focusable="false"><path d={`M${BURST}Z`} /></svg>
      </span>
    );
  }
  return (
    <p className={`sticker-burst ${className}`.trim()}>
      {/* The words are printed on the star: the layout audit measures a tilted line by its upright box. */}
      <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false" data-layout-overlap-ok=""><path d={`M${BURST}Z`} /></svg>
      <span className="sticker-burst-words">
        {lines.map((line, index) => <Fragment key={line}>{index > 0 && <br />}{line} </Fragment>)}
      </span>
    </p>
  );
}

/**
 * One coach's answer, and their voice: while the recording plays, the bubble
 * holds the words being spoken instead.
 */
export function CoachAnswer({ coach, reply, slot }: { coach: CoachId; reply: string; slot: Slot }) {
  const [voice, setVoice] = useState<VoiceState>('idle');
  const speaking = voice !== 'idle';
  return (
    <div className={`sticker-answer sticker-answer--${coach}`} data-speaking={speaking ? '' : undefined}>
      <Figure slot={slot} sceneVw={88} />
      <Bubble coach={coach} tail={coach === 'iris' ? 'down-left' : 'down-right'} className="sticker-answer-bubble">
        {speaking ? coachVoices[coach].transcript : reply}
      </Bubble>
      <VoiceButton coach={coach} className="sticker-voice" onStateChange={setVoice} />
    </div>
  );
}

const WAVES = [
  'M0 120V74C190 18 430 2 720 34s520 86 720 22v64Z',
  'M0 120V36c240 80 520 96 820 52S1290 6 1440 46v74Z',
  'M0 120V96C320 18 1120 18 1440 96v24Z',
] as const;

/** The soft edge where one ground gives way to the next, in the next ground's colour. */
export function Wave({ into, shape = 0 }: { into: 'violet' | 'cream'; shape?: 0 | 1 | 2 }) {
  return (
    <svg className={`sticker-wave sticker-wave--${into}`} viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d={WAVES[shape]} />
    </svg>
  );
}

/**
 * Lets stickers slap on as their scene scrolls into view. Marks the root
 * `data-sticker-motion` only when that can really run, so without JavaScript or
 * with reduced motion every sticker is simply in place. A scene already on
 * screen when the page loads is left alone.
 */
export function useStickerReveal(root: RefObject<HTMLElement>) {
  useEffect(() => {
    const element = root.current;
    if (!element || typeof IntersectionObserver === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.setAttribute('data-sticker-revealed', '');
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.12 });
    for (const target of element.querySelectorAll('[data-sticker-reveal]')) {
      if (target.getBoundingClientRect().top < window.innerHeight) target.setAttribute('data-sticker-revealed', '');
      else observer.observe(target);
    }
    element.setAttribute('data-sticker-motion', '');
    return () => observer.disconnect();
  }, [root]);
}
