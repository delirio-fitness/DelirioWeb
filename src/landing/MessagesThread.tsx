import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { irisHeadNeutral, reedHeadNeutral } from '../assets/kit';
import { coaches, type CoachId } from '../content';
import { prefersReducedMotion } from './motion';
import './MessagesThread.css';

export interface MessageLine {
  /** `coach` is a grey bubble on the left, `you` a blue one on the right. */
  from: 'coach' | 'you';
  text: string;
}

export interface MessagesThreadProps {
  coach: CoachId;
  /** In order. Consecutive lines from one side group, with a tail on the last. Five or six short ones fill the screen. */
  lines: readonly MessageLine[];
  /** The small grey line above the first bubble, e.g. "Today 7:02 AM". */
  stamp?: string;
  /** Lets the bubbles arrive one by one, the coach typing first, when the thread scrolls into view. */
  animate?: boolean;
  /** With `animate`, how many lines are there before it starts, so the phone is never blank to someone scrolling past. */
  startAt?: number;
  className?: string;
  style?: CSSProperties;
}

const HEADS = { reed: reedHeadNeutral, iris: irisHeadNeutral };

/**
 * An iMessage conversation with a coach, as markup: `<PhoneFrame screen={<MessagesThread …/>}>`.
 *
 * Fills whatever box it is in and measures everything in points of a 402pt-wide
 * iPhone, so it scales with the phone. `--messages-scale` (1.4) enlarges the
 * bubbles beyond life size, as the store frame does, so they read on a small
 * phone; `--messages-you`, `--messages-coach` and `--messages-ground` recolour it.
 * If the lines outgrow the screen, the oldest slide up under the contact bar.
 *
 * Screen readers get a list of messages with each speaker named; everything else
 * (status bar, contact, compose bar) is decoration, and there is no input.
 */
export function MessagesThread({ coach, lines, stamp, animate = false, startAt = 0, className = '', style }: MessagesThreadProps) {
  const root = useRef<HTMLDivElement>(null);
  const { shown, typing } = useArrival(root, lines, animate, startAt);
  const { name } = coaches[coach];
  const head = HEADS[coach];

  const stateOf = (index: number) => {
    if (index < shown) return undefined;
    return index === shown && typing ? 'typing' : 'waiting';
  };

  return (
    <div className={`messages ${className}`.trim()} style={style} ref={root}>
      <div className="messages-screen">
        <div className="messages-bar" aria-hidden="true">
          <StatusBar />
          <span className="messages-round messages-back">
            <svg viewBox="0 0 24 24"><path d="M14.5 5.5 8 12l6.5 6.5" /></svg>
          </span>
          <span className="messages-contact">
            <img width={head.sm.width} height={head.sm.height} alt="" decoding="async" loading="lazy" src={head.sm.src} />
            <span>
              {name}
              <svg viewBox="0 0 8 14"><path d="m1.5 1.5 5 5.5-5 5.5" /></svg>
            </span>
          </span>
          <span className="messages-round messages-video">
            <svg viewBox="0 0 24 24"><rect x="2.5" y="6" width="13" height="12" rx="3" /><path d="m15.5 10.8 6-3.3v9l-6-3.3" /></svg>
          </span>
        </div>

        <div className="messages-body">
          {stamp && <p className="messages-stamp">{stamp}</p>}
          <ul className="messages-lines" aria-label={`Messages with ${name}`}>
            {lines.map((line, index) => {
              const state = stateOf(index);
              return (
                <li
                  key={`${index}-${line.text}`}
                  className="messages-line"
                  data-from={line.from}
                  data-last={lines[index + 1]?.from === line.from ? undefined : ''}
                  data-state={state}
                >
                  <span className="messages-bubble">
                    <span className="messages-speaker">{line.from === 'coach' ? name : 'You'}: </span>
                    {line.text}
                    <Tail />
                  </span>
                  {state === 'typing' && (
                    <span className="messages-typing" aria-hidden="true"><i /><i /><i /><Tail /></span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        <div className="messages-compose" aria-hidden="true">
          <span className="messages-round messages-plus"><svg viewBox="0 0 24 24"><path d="M12 4.5v15M4.5 12h15" /></svg></span>
          <span className="messages-field">
            iMessage
            <svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M9 21h6" /></svg>
          </span>
        </div>
        <span className="messages-home" aria-hidden="true" />
      </div>
    </div>
  );
}

/** The curl at a bubble's lower corner, drawn for the right side; CSS mirrors it for the coach. */
function Tail() {
  return (
    <svg className="messages-tail" viewBox="0 0 34 20" aria-hidden="true" focusable="false">
      <path d="M24 0v5.5C24 12.5 26.8 17.2 33.6 19.6 28.8 20.7 24.4 20.2 21.6 18.3 19 19.5 15 20 1 20V0Z" />
    </svg>
  );
}

/** 9:41 and the icons, dark on light, placed where build_kit.py draws them on the app's captures. */
function StatusBar() {
  return (
    <svg className="messages-status" viewBox="0 0 402 62" focusable="false">
      <text x="69" y="38.5" textAnchor="middle">9:41</text>
      <g transform="translate(290 26)">
        <path d="M0 8.5h3V12H0zM4.8 6h3v6h-3zM9.6 3.2h3V12h-3zM14.4 0h3v12h-3z" />
        <path d="M32.3 2.4c2.3 0 4.4.9 6 2.4l1.4-1.5A10.7 10.7 0 0 0 32.3.4c-2.9 0-5.5 1.1-7.4 2.9l1.4 1.5a8.6 8.6 0 0 1 6-2.4Zm0 3.9c1.2 0 2.4.5 3.3 1.3L37 6.1a6.9 6.9 0 0 0-9.4 0L29 7.6a4.8 4.8 0 0 1 3.3-1.3Zm0 3.5L30.4 11.7h3.8Z" />
        <path fillRule="evenodd" d="M49.5 0h20A3.5 3.5 0 0 1 73 3.5v5a3.5 3.5 0 0 1-3.5 3.5h-20A3.5 3.5 0 0 1 46 8.5v-5A3.5 3.5 0 0 1 49.5 0Zm0 1A2.5 2.5 0 0 0 47 3.5v5A2.5 2.5 0 0 0 49.5 11h20A2.5 2.5 0 0 0 72 8.5v-5A2.5 2.5 0 0 0 69.5 1Z" opacity=".45" />
        <rect x="48" y="2" width="23" height="8" rx="1.8" />
        <path d="M74 4.2v3.6c.8-.3 1.4-1 1.4-1.8s-.6-1.5-1.4-1.8Z" opacity=".45" />
      </g>
    </svg>
  );
}

/**
 * How many lines have arrived, and whether the next is being typed. Everything
 * has, from the first render on, unless an animation will really run: so the
 * prerendered page, a reader without JavaScript or IntersectionObserver, one who
 * asked for less motion, and a thread already on screen when the page loads all
 * get the whole conversation. The lines are taken back only once the thread is
 * known to be off screen. They keep their space throughout, so nothing moves.
 */
function useArrival(root: RefObject<HTMLElement>, lines: readonly MessageLine[], enabled: boolean, startAt: number) {
  const [stage, setStage] = useState({ shown: Infinity, typing: false });
  // Kept in a ref: a new array with the same words must not restart it.
  const script = useRef(lines);
  useEffect(() => {
    script.current = lines;
  }, [lines]);

  useEffect(() => {
    const element = root.current;
    if (!enabled || !element || typeof IntersectionObserver === 'undefined' || prefersReducedMotion()) return;
    let timer = 0;
    let waiting = false;

    const arrive = (index: number) => {
      const line = script.current[index];
      if (!line) {
        setStage({ shown: Infinity, typing: false });
        return;
      }
      const land = () => arrive(index + 1);
      if (line.from === 'you') {
        setStage({ shown: index, typing: false });
        timer = window.setTimeout(land, index === 0 ? 300 : 900);
      } else {
        setStage({ shown: index, typing: false });
        timer = window.setTimeout(() => {
          setStage({ shown: index, typing: true });
          timer = window.setTimeout(land, Math.min(1700, 600 + line.text.length * 16));
        }, index === 0 ? 150 : 450);
      }
    };

    const observer = new IntersectionObserver((entries) => {
      const entry = entries[entries.length - 1];
      if (!waiting) {
        // The first report. On screen already: leave the conversation be.
        if (entry.isIntersecting) {
          observer.disconnect();
          return;
        }
        waiting = true;
        setStage({ shown: startAt, typing: false });
        return;
      }
      const enough = entry.intersectionRatio >= 0.4 || entry.intersectionRect.height >= window.innerHeight * 0.5;
      if (!enough) return;
      observer.disconnect();
      arrive(startAt);
    }, { threshold: [0, 0.2, 0.4, 0.6] });
    observer.observe(element);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
      setStage({ shown: Infinity, typing: false });
    };
  }, [root, enabled, startAt]);

  return stage;
}
