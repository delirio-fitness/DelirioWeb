import { Pause, Play } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { loopWorkoutSetIris as loop } from '../../assets/kit';
import { copy } from './copy';
import { Device, type Pin } from './Device';
import { usePrefersReducedMotion } from './hooks';

// Placed on the December take's first frame; the same places hold through the loop.
const PINS: readonly Pin[] = [
  { x: 97.5, y: 14.7, label: copy.hero.pins.progress },
  { x: 96, y: 72.7, label: copy.hero.pins.coach, coach: 'iris' },
  { x: 97.5, y: 94.6, label: copy.hero.pins.exercise },
];

/** The poster is the hero's largest paint: eager, high priority, real dimensions. */
const POSTER_PRIORITY = { fetchpriority: 'high' } as Record<string, string>;

/**
 * The coached-set loop (one 9.7 s rep cycle), in a phone body.
 *
 * The poster is an ordinary `<img>`, so it paints first at its own priority and
 * is the page's largest paint. The video is attached only after `load`, so it
 * never competes with the first paint, and fades in over the poster once it is
 * actually playing. Under `prefers-reduced-motion` nothing plays until asked.
 * It pauses itself while off screen, and a visible button pauses it for good.
 */
export function HeroLoop() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const [playing, setPlaying] = useState(false);
  const userPaused = useRef(false);
  const visible = useRef(true);

  const start = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!video.getAttribute('src')) {
      const webm =
        typeof video.canPlayType === 'function' && video.canPlayType('video/webm; codecs="vp9"');
      video.setAttribute('src', webm ? loop.webm : loop.mp4);
    }
    try {
      const attempt = video.play();
      if (attempt && typeof attempt.catch === 'function') attempt.catch(() => setPlaying(false));
    } catch {
      setPlaying(false);
    }
  }, []);

  // Autoplay, after `load`, unless the visitor prefers reduced motion.
  useEffect(() => {
    if (reduced) return;
    const arm = () => {
      if (!userPaused.current && visible.current) start();
    };
    if (document.readyState === 'complete') {
      const timer = window.setTimeout(arm, 300);
      return () => window.clearTimeout(timer);
    }
    window.addEventListener('load', arm, { once: true });
    return () => window.removeEventListener('load', arm);
  }, [reduced, start]);

  // Pause while scrolled away; resume on return unless the visitor paused it.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible.current = entry.isIntersecting;
        const video = videoRef.current;
        if (!video) return;
        if (!entry.isIntersecting && !video.paused) video.pause();
        else if (
          entry.isIntersecting &&
          video.getAttribute('src') &&
          video.paused &&
          !userPaused.current &&
          !reduced
        )
          start();
      },
      { threshold: 0.15 },
    );
    observer.observe(stage);
    return () => observer.disconnect();
  }, [reduced, start]);

  const toggle = () => {
    const video = videoRef.current;
    if (!video) return;
    if (playing) {
      userPaused.current = true;
      video.pause();
    } else {
      userPaused.current = false;
      start();
    }
  };

  return (
    <figure className="screen-hero-figure" ref={stageRef}>
      <Device
        className="screen-hero-device"
        pins={PINS}
        keyLabel={copy.how.pinsLabel}
        screen={
          <>
            <img
              className="screen-loop-poster"
              src={loop.poster.src}
              width={loop.poster.width}
              height={loop.poster.height}
              alt={loop.alt}
              loading="eager"
              {...POSTER_PRIORITY}
            />
            <video
              ref={videoRef}
              className="screen-loop-video"
              data-playing={playing ? 'true' : undefined}
              width={loop.width}
              height={loop.height}
              muted
              loop
              playsInline
              preload="none"
              aria-hidden="true"
              tabIndex={-1}
              onPlaying={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
            />
          </>
        }
      />
      <figcaption className="screen-hero-caption">
        <button
          type="button"
          className="screen-loop-toggle"
          onClick={toggle}
          aria-label={playing ? copy.video.pauseLabel : copy.video.playLabel}
        >
          {playing ? (
            <Pause aria-hidden="true" size={16} strokeWidth={2.25} />
          ) : (
            <Play aria-hidden="true" size={16} strokeWidth={2.25} />
          )}
          <span aria-hidden="true">{playing ? copy.video.pause : copy.video.play}</span>
        </button>
        <span>{copy.hero.caption}</span>
      </figcaption>
    </figure>
  );
}
