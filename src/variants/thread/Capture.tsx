import { useEffect, useRef, useState } from 'react';
import { loopWorkoutSetIris, srcSet, type AppCapture } from '../../assets/kit';
import { copy } from './copy';

/** Phone width the captures are drawn at: phone layout, then wide layout. */
const SIZES = '(min-width: 960px) 300px, 260px';

/** A real app capture in a phone frame drawn in CSS, with a caption saying what it is. */
export function Capture({
  capture,
  caption,
  kind = copy.week.captureLabel,
  className = '',
}: {
  capture: AppCapture;
  caption: string;
  kind?: string;
  className?: string;
}) {
  return (
    <figure className={`thread-capture ${className}`}>
      <div className={`thread-phone${capture.theme === 'light' ? ' thread-phone-light' : ''}`}>
        <img
          src={capture.lg.src}
          srcSet={srcSet(capture)}
          sizes={SIZES}
          width={capture.sm.width}
          height={capture.sm.height}
          alt={capture.alt}
          loading="lazy"
          decoding="async"
        />
      </div>
      <figcaption>
        <span className="thread-capture-kind">{kind}</span> {caption}
      </figcaption>
    </figure>
  );
}

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * The silent loop of a coached set (one 9.7 s rep cycle). Until it is on screen (and
 * always with reduced motion) it is its first frame as a still image, so the
 * page never waits on it; on screen it plays, off screen it pauses, and a
 * visible control plays or pauses it at any time.
 */
export function Loop({ caption }: { caption: string }) {
  const frame = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const pausedByVisitor = useRef(false);
  const [mounted, setMounted] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const element = frame.current;
    if (!element || prefersReducedMotion() || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => {
      if (pausedByVisitor.current) return;
      if (entry.isIntersecting) {
        setMounted(true);
        video.current?.play().catch(() => {});
      } else {
        video.current?.pause();
      }
    }, { threshold: 0.35 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const toggle = () => {
    pausedByVisitor.current = playing;
    if (!mounted) {
      setMounted(true);
      return;
    }
    const element = video.current;
    if (!element) return;
    if (element.paused) element.play().catch(() => {});
    else element.pause();
  };

  const { poster } = loopWorkoutSetIris;
  return (
    <figure className="thread-capture thread-capture-loop">
      <div className="thread-phone" ref={frame}>
        {mounted ? (
          <video
            ref={video}
            autoPlay
            muted
            loop
            playsInline
            poster={poster.src}
            width={loopWorkoutSetIris.width}
            height={loopWorkoutSetIris.height}
            aria-label={loopWorkoutSetIris.alt}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
          >
            <source src={loopWorkoutSetIris.webm} type="video/webm" />
            <source src={loopWorkoutSetIris.mp4} type="video/mp4" />
          </video>
        ) : (
          <img
            src={poster.src}
            width={poster.width}
            height={poster.height}
            alt={loopWorkoutSetIris.alt}
            loading="lazy"
            decoding="async"
          />
        )}
      </div>
        <button
          type="button"
          className="thread-loop-toggle"
          onClick={toggle}
          aria-label={playing ? copy.week.videoPause : copy.week.videoPlay}
        >
          <svg aria-hidden="true" viewBox="0 0 16 16" width="14" height="14">
            {playing
              ? <path d="M4 2h3v12H4zM9 2h3v12H9z" fill="currentColor" />
              : <path d="M4 2l10 6-10 6z" fill="currentColor" />}
          </svg>
          <span aria-hidden="true">{playing ? copy.week.videoPauseShort : copy.week.videoPlayShort}</span>
        </button>
      <figcaption>
        <span className="thread-capture-kind">{copy.week.captureLabel}</span> {caption}
      </figcaption>
    </figure>
  );
}
