import type { CSSProperties, ReactNode } from 'react';
import './Callout.css';

export interface CalloutProps {
  /** The point being named, in percent of the frame: 0–100 from its left edge… */
  x: number;
  /** …and from its top. The arrow's tip lands exactly here. */
  y: number;
  /** Which way the arrow points. The label sits on the other side: `right` puts it to the left of the point. */
  point: 'left' | 'right' | 'up' | 'down';
  /** The label: two to four short words. */
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}

/**
 * A label with an arrow end that names something on a phone's screen, like the
 * store frames' "You, on camera". Goes in a `PhoneFrame`'s children.
 *
 * It scales with the frame and stops shrinking at 13px. It also never leaves the
 * frame's box, so a phone that fits the viewport has labels that do: a label with
 * too little room on its side of the point wraps instead of running out, which on
 * a 320px phone means two lines. Point it so the label has the larger side: aim
 * `right` at things right of the middle, `left` at things left of it. `up` and
 * `down` always have the frame's whole width.
 *
 * Styled by custom properties, all optional: `--callout-fill`, `--callout-ink`,
 * `--callout-outline`, `--callout-outline-width`, `--callout-shadow`,
 * `--callout-size` (floored at 13px), and `--callout-overhang`, how far a `left`
 * or `right` label may run past the frame's edge. The overhang gives way on
 * narrow screens, down to none, by assuming the phone is centred.
 */
export function Callout({ x, y, point, children, className = '', style }: CalloutProps) {
  const position = { '--callout-x': `${x}%`, '--callout-y': `${y}%`, '--callout-across': x / 100, ...style } as CSSProperties;
  return (
    <p className={`callout ${className}`.trim()} data-callout={point} style={position}>
      <span className="callout-text">{children}</span>
      <span className="callout-tail" aria-hidden="true" />
    </p>
  );
}
