import type { CSSProperties, ReactNode } from 'react';
import { srcSet, type AppCapture, type Coach } from '../../assets/kit';

/** A numbered pin on a capture: where it points, in percent of the screen, and what it names. */
export interface Pin {
  x: number;
  y: number;
  label: string;
  /** A pin that points at a coach takes the coach's colour; every other pin is white. */
  coach?: Coach;
}

/**
 * A phone body drawn in CSS around a real capture, with numbered pins on the
 * screen and a key that names what each pin points at.
 *
 * Each pin is a small dot placed beside the thing it names (never on top of
 * it, so the capture stays readable), with a hairline out to the right-hand
 * edge. On a phone the line ends at a numbered badge in the margin and the key
 * is a list under the device; from 900px the line runs on to the key, which
 * sits beside the device. The pins are decoration over the capture
 * (`aria-hidden`); the key is the readable version.
 */
export function Device({
  capture,
  screen,
  pins = [],
  sizes,
  eager = false,
  keyLabel,
  className = '',
}: {
  capture?: AppCapture;
  /** Custom screen content (the hero's video), instead of a capture. */
  screen?: ReactNode;
  pins?: readonly Pin[];
  sizes?: string;
  eager?: boolean;
  /** Accessible name for the key list. */
  keyLabel?: string;
  className?: string;
}) {
  return (
    <div className={`screen-stage ${className}`} data-pinned={pins.length > 0 ? 'true' : undefined}>
      <div className={`screen-device${capture?.theme === 'light' ? ' screen-device-light' : ''}`}>
        <div className="screen-device-screen">
          {screen ??
            (capture && (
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
            ))}
        </div>
        {pins.length > 0 && (
          <div className="screen-pins" aria-hidden="true">
            {pins.map((pin, index) => (
              <span
                key={pin.label}
                className="screen-pin"
                data-coach={pin.coach}
                style={{ '--screen-x': pin.x, '--screen-y': `${pin.y}%` } as CSSProperties}
              >
                <span className="screen-pin-dot" />
                <span className="screen-pin-badge">{index + 1}</span>
              </span>
            ))}
          </div>
        )}
      </div>
      {pins.length > 0 && (
        <ol className="screen-key" aria-label={keyLabel}>
          {pins.map((pin, index) => (
            <li
              key={pin.label}
              data-coach={pin.coach}
              style={{ '--screen-y': `${pin.y}%` } as CSSProperties}
            >
              <span className="screen-key-number" aria-hidden="true">
                {index + 1}
              </span>
              <span className="screen-key-label">{pin.label}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
