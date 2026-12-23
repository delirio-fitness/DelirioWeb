import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { coachVoices } from '../assets/kit';
import { coaches, type CoachId } from '../content';
import './VoiceButton.css';

/** `loading`: tapped, and the recording is on its way. */
export type VoiceState = 'idle' | 'loading' | 'playing';

export interface VoiceButtonProps {
  coach: CoachId;
  /**
   * What the button shows, if not its icon and "Hear Iris". Keep those words
   * visible or leave text out: they are the button's accessible name.
   */
  children?: ReactNode | ((state: VoiceState) => ReactNode);
  /** For a speech bubble or a pose that goes with the voice. */
  onStateChange?: (state: VoiceState) => void;
  className?: string;
  style?: CSSProperties;
}

/** Stops whichever button on the page is speaking. */
let stopSpeaker: (() => void) | null = null;

/**
 * Plays a coach's own recorded line (the one the app's coach picker plays), and
 * stops it when tapped again. Nothing is downloaded until the first tap, and one
 * coach speaks at a time across the page. The words are in the kit, as
 * `coachVoices[coach].transcript`: show them, for anyone who cannot hear it.
 *
 * Unstyled apart from a 44px minimum size. For CSS: `data-voice-state` is `idle`,
 * `loading` or `playing`, and `--voice-progress` runs from 0 to 1.
 */
export function VoiceButton({ coach, children, onStateChange, className = '', style }: VoiceButtonProps) {
  const button = useRef<HTMLButtonElement>(null);
  const stop = useRef<(() => void) | null>(null);
  const [state, setState] = useState<VoiceState>('idle');
  const report = useRef(onStateChange);
  useEffect(() => {
    report.current = onStateChange;
  });

  useEffect(() => () => stop.current?.(), []);

  const move = (next: VoiceState) => {
    setState(next);
    report.current?.(next);
  };

  const start = () => {
    stopSpeaker?.();
    const audio = new Audio(coachVoices[coach].src);
    let frame = 0;

    const progress = (value: number) => button.current?.style.setProperty('--voice-progress', value.toFixed(4));
    const tick = () => {
      if (audio.duration > 0) progress(Math.min(1, audio.currentTime / audio.duration));
      frame = window.requestAnimationFrame(tick);
    };
    const end = () => {
      if (stop.current !== end) return;
      stop.current = null;
      if (stopSpeaker === end) stopSpeaker = null;
      window.cancelAnimationFrame(frame);
      audio.removeEventListener('playing', speaking);
      audio.pause();
      progress(0);
      move('idle');
    };
    const speaking = () => {
      move('playing');
      window.cancelAnimationFrame(frame);
      tick();
    };

    stop.current = end;
    stopSpeaker = end;
    audio.addEventListener('playing', speaking);
    audio.addEventListener('ended', end);
    // Anything outside the page (a call, unplugged headphones) that pauses it ends it here too.
    audio.addEventListener('pause', end);
    move('loading');
    // Offline or blocked: back to idle, ready to be tapped again.
    audio.play().catch(end);
  };

  const { name } = coaches[coach];
  const label = state === 'idle' ? `Hear ${name}` : `Stop ${name}`;
  const content = typeof children === 'function' ? children(state) : children;

  return (
    <button
      type="button"
      ref={button}
      className={`voice-button ${className}`.trim()}
      style={style}
      data-voice-state={state}
      aria-label={label}
      onClick={() => (stop.current ? stop.current() : start())}
    >
      {content ?? (
        <>
          <svg className="voice-button-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d={state === 'idle' ? 'M8 5l11 7-11 7z' : 'M7 7h10v10H7z'} />
          </svg>
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
