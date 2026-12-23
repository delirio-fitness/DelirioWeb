import { createContext, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { srcSet, type CoachArt } from '../../assets/kit';
import { coaches, type CoachId } from '../../content';
import { Callout, PhoneFrame, type CalloutProps } from '../../landing';
import { labels, type Lines } from './copy';
import { figures, phones, sizesFor, type FigureSlot, type PhoneSlot, type Place } from './figures';

export const HostContext = createContext<CoachId>('iris');
export const useHost = () => useContext(HostContext);

const HOSTS: readonly CoachId[] = ['iris', 'reed'];

/**
 * A line both hosts have a version of. Both are in the document, one on top of
 * the other, and only the current host's shows: so the box is always the size of
 * the longer one, and handing the page over moves nothing below it.
 */
export function Says({ lines }: { lines: Lines }) {
  const host = useHost();
  return (
    <span className="duo-says">
      {HOSTS.map((id) => (
        <span key={id} className="duo-voice" data-voice={id} {...(id === host ? {} : { 'aria-hidden': true, 'data-away': '' })}>
          {lines[id]}
        </span>
      ))}
    </span>
  );
}

const place = ({ x, y, w, r = 0 }: Place) => ({ '--x': x, '--y': y, '--w': w, '--r': `${r}deg` }) as CSSProperties;

/**
 * A speech bubble. `by` is who says it: the host, the other coach, or `you`. It
 * takes its speaker's lettering and corners, whoever has the page.
 */
export function Bubble({ by, lines, tail, className = '', children }: {
  by: 'host' | 'other' | 'you' | CoachId;
  lines: Lines | string;
  /** Which corner of the bubble its tail hangs from, or none. */
  tail?: 'bottom-left' | 'bottom-right' | 'top-left' | 'top-right';
  className?: string;
  children?: ReactNode;
}) {
  const host = useHost();
  const other = host === 'iris' ? 'reed' : 'iris';
  const speaker = by === 'host' ? host : by === 'other' ? other : by;
  return (
    <div className={`duo-bubble ${className}`.trim()} data-voice={speaker} data-tail={tail} data-slap="">
      <p>
        <span className="duo-sr">{speaker === 'you' ? labels.you : coaches[speaker].name}: </span>
        {typeof lines === 'string' ? <span className="duo-voice" data-voice={speaker}>{lines}</span> : <Says lines={lines} />}
      </p>
      {children}
    </div>
  );
}

export function Sticker({ art, sizes, eager = false, className = '', alt = art.alt }: {
  art: CoachArt;
  sizes: string;
  eager?: boolean;
  className?: string;
  alt?: string;
}) {
  return (
    <img
      className={className}
      src={art.sticker.lg.src}
      srcSet={srcSet(art.sticker)}
      sizes={sizes}
      width={art.sticker.lg.width}
      height={art.sticker.lg.height}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding={eager ? 'sync' : 'async'}
      {...(eager ? { fetchpriority: 'high' } : {})}
    />
  );
}

/** The host's figure for a slot. Remounts when the page changes hands, so a figure never shows under the other's name. */
export function Figure({ slot, eager }: { slot: FigureSlot; eager?: boolean }) {
  const host = useHost();
  const spot = figures[slot][host];
  return (
    <div className="duo-figure" key={host} data-by={host} data-layer={spot.layer} style={place(spot)}>
      <Sticker art={spot.art} sizes={sizesFor(spot.w)} eager={eager} />
    </div>
  );
}

/** The host's phone for a slot, with the labels that name what is on it. */
export function Phone({ slot, children }: { slot: PhoneSlot; children?: ReactNode }) {
  const host = useHost();
  const spot = phones[slot][host];
  return (
    <div className="duo-phone" key={host} data-by={host} style={place(spot)}>
      <PhoneFrame screen={spot.screen} sizes={sizesFor(spot.w)} sticker>{children}</PhoneFrame>
    </div>
  );
}

type Aim = Pick<CalloutProps, 'x' | 'y' | 'point'>;

export function Label({ lines, at }: { lines: Lines; at: Record<CoachId, Aim> }) {
  const host = useHost();
  return <Callout {...at[host]} className="duo-callout"><span className="duo-voice" data-voice={host} data-slap="">{lines[host]}</span></Callout>;
}

/**
 * One scene: everything in it is placed in percent of its width, so it is one
 * picture that scales. `ratio` is height over width.
 *
 * Its labels and bubbles slap on when it scrolls into view. They are only ever
 * taken off once the scene is known to be off screen, so without JavaScript, or
 * under reduced motion, it is simply complete.
 */
export function Stage({ ratio, className = '', children }: { ratio: number; className?: string; children: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  const [waiting, setWaiting] = useState(false);
  useEffect(() => {
    const element = stage.current;
    if (!element || typeof IntersectionObserver === 'undefined' || typeof window.matchMedia !== 'function'
      || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let first = true;
    const observer = new IntersectionObserver((entries) => {
      const entry = entries[entries.length - 1];
      if (first && !entry.isIntersecting) setWaiting(true);
      else if (entry.isIntersecting && (first || entry.intersectionRatio >= 0.35)) {
        setWaiting(false);
        observer.disconnect();
      }
      first = false;
    }, { threshold: [0, 0.35] });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return (
    <div className={`duo-stage ${className}`.trim()} style={{ '--ratio': ratio } as CSSProperties} ref={stage} {...(waiting ? { 'data-waiting': '' } : {})}>
      {children}
    </div>
  );
}
